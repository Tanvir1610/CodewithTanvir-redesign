import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin, ServerConfigError } from '@/lib/server/supabaseAdmin'
import { clientIp, rateLimit } from '@/lib/server/rateLimit'
import { JOBS } from '@/lib/jobs'
import {
  WebhookPayload, extractCore, generateReferenceId, generateStatusToken, hashToken, verifySignature,
} from '@/lib/recruitment/core'

/**
 * Receives each Google Form submission from the Apps Script (see apps-script/CareersForm.gs).
 * Security: HMAC-SHA256 signature over `${timestamp}.${body}` with CAREERS_WEBHOOK_SECRET,
 * 5-minute replay window, strict payload validation, idempotent on the Google response ID.
 * Responds with the applicant's reference ID and private status link (the Apps Script emails them).
 */
export async function POST(req: NextRequest) {
  const rl = rateLimit(`careers-webhook:${clientIp(req)}`, 120, 60_000)
  if (!rl.ok) return NextResponse.json({ error: 'rate limited' }, { status: 429 })

  const rawBody = await req.text()
  if (rawBody.length > 200_000) return NextResponse.json({ error: 'payload too large' }, { status: 413 })

  const sig = verifySignature({
    secret: process.env.CAREERS_WEBHOOK_SECRET ?? '',
    timestamp: req.headers.get('x-cwt-timestamp'),
    signature: req.headers.get('x-cwt-signature'),
    rawBody,
  })
  if (!sig.ok) {
    console.warn('Careers webhook rejected:', sig.reason)
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  let payload: WebhookPayload
  try {
    const parsed = WebhookPayload.safeParse(JSON.parse(rawBody))
    if (!parsed.success) return NextResponse.json({ error: 'invalid payload', issues: parsed.error.issues.slice(0, 5) }, { status: 422 })
    payload = parsed.data
  } catch {
    return NextResponse.json({ error: 'invalid json' }, { status: 400 })
  }

  const job = JOBS.find(j => j.slug === payload.jobSlug)
  if (!job) return NextResponse.json({ error: 'unknown job' }, { status: 422 })

  const core = extractCore(payload.answers)
  if (!core.success) return NextResponse.json({ error: 'invalid applicant fields', issues: core.error.issues.slice(0, 5) }, { status: 422 })

  const origin = new URL(req.url).origin
  const statusUrl = (ref: string, token: string) => `${origin}/application-status?ref=${encodeURIComponent(ref)}&token=${encodeURIComponent(token)}`

  try {
    const db = getSupabaseAdmin()
    const token = generateStatusToken()

    // Idempotency: the same Google response delivered twice (Apps Script retry) → same application.
    const { data: existing, error: findErr } = await db.from('job_applications')
      .select('id, reference_id').eq('form_response_id', payload.formResponseId).maybeSingle()
    if (findErr) throw findErr
    if (existing) {
      // Token can't be recovered (only its hash is stored), so issue a fresh link.
      const { error } = await db.from('job_applications').update({ status_token_hash: hashToken(token) }).eq('id', existing.id)
      if (error) throw error
      return NextResponse.json({ referenceId: existing.reference_id, statusUrl: statusUrl(existing.reference_id, token), duplicate: true })
    }

    const c = core.data
    for (let attempt = 0; attempt < 5; attempt++) {
      const referenceId = generateReferenceId(job.code)
      const { data, error } = await db.from('job_applications').insert({
        reference_id: referenceId,
        job_slug: job.slug,
        form_response_id: payload.formResponseId,
        full_name: c.full_name,
        email: c.email,
        phone: c.phone ?? null,
        city_state: c.city_state ?? null,
        linkedin_url: c.linkedin ?? null,
        resume_url: c.resume_url ?? null,
        github_url: c.github ?? null,
        portfolio_url: c.portfolio ?? null,
        answers: payload.answers,
        status_token_hash: hashToken(token),
        submitted_at: payload.submittedAt ?? new Date().toISOString(),
      }).select('id').single()

      if (error) {
        // 23505 = unique violation. Reference ID collision → retry; response ID race → treat as duplicate.
        if (error.code === '23505' && /reference_id/.test(error.message)) continue
        if (error.code === '23505' && /form_response_id/.test(error.message)) {
          return NextResponse.json({ error: 'duplicate in flight, retry' }, { status: 409 })
        }
        throw error
      }

      await db.from('application_status_history').insert({ application_id: data.id, to_status: 'submitted', changed_by: 'system' })
      return NextResponse.json({ referenceId, statusUrl: statusUrl(referenceId, token) }, { status: 201 })
    }
    throw new Error('could not allocate a unique reference ID')
  } catch (err) {
    console.error('Careers webhook error:', err)
    const status = err instanceof ServerConfigError ? 503 : 500
    return NextResponse.json({ error: 'server error' }, { status })
  }
}
