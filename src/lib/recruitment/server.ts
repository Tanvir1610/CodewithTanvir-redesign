import 'server-only'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'
import { JOBS } from '@/lib/jobs'
import { tokenMatches, normalizeReferenceId, REFERENCE_ID_RE } from './core'

export type Stage = { key: string; label: string; candidate_label: string; sort_order: number; is_terminal: boolean }

export type PublicStatus = {
  referenceId: string
  firstName: string
  jobTitle: string
  submittedAt: string
  status: { key: string; label: string; isTerminal: boolean }
  publishedAt: string | null
  timeline: { key: string; label: string; state: 'done' | 'current' | 'upcoming' }[]
}

export async function getStages(): Promise<Stage[]> {
  const { data, error } = await getSupabaseAdmin()
    .from('recruitment_stages').select('key,label,candidate_label,sort_order,is_terminal').order('sort_order')
  if (error) throw error
  return data as Stage[]
}

type Row = {
  reference_id: string; full_name: string; email: string; job_slug: string
  candidate_status: string; candidate_status_published_at: string | null
  submitted_at: string; status_token_hash: string
}

const COLUMNS = 'reference_id, full_name, email, job_slug, candidate_status, candidate_status_published_at, submitted_at, status_token_hash'

async function toPublic(row: Row): Promise<PublicStatus> {
  const stages = await getStages()
  const current = stages.find(s => s.key === row.candidate_status) ?? stages[0]
  // Candidate timeline: the non-terminal path, ending in the current terminal stage if there is one.
  const path = stages.filter(s => !s.is_terminal)
  const timeline = path.map(s => ({
    key: s.key,
    label: s.candidate_label,
    state: (current.is_terminal || s.sort_order < current.sort_order ? 'done' : s.key === current.key ? 'current' : 'upcoming') as 'done' | 'current' | 'upcoming',
  }))
  if (current.is_terminal) timeline.push({ key: current.key, label: current.candidate_label, state: 'current' })
  return {
    referenceId: row.reference_id,
    firstName: row.full_name.split(/\s+/)[0] ?? '',
    jobTitle: JOBS.find(j => j.slug === row.job_slug)?.title ?? row.job_slug,
    submittedAt: row.submitted_at,
    status: { key: current.key, label: current.candidate_label, isTerminal: current.is_terminal },
    publishedAt: row.candidate_status_published_at,
    timeline,
  }
}

/** Private link: reference ID + secret token. */
export async function statusByToken(ref: string, token: string): Promise<PublicStatus | null> {
  const referenceId = normalizeReferenceId(ref)
  if (!REFERENCE_ID_RE.test(referenceId) || token.length < 20 || token.length > 100) return null
  const { data, error } = await getSupabaseAdmin().from('job_applications').select(COLUMNS).eq('reference_id', referenceId).maybeSingle()
  if (error) throw error
  if (!data || !tokenMatches(token, (data as Row).status_token_hash)) return null
  return toPublic(data as Row)
}

/** Manual lookup: reference ID + the email used to apply (both must match). */
export async function statusByEmail(ref: string, email: string): Promise<PublicStatus | null> {
  const referenceId = normalizeReferenceId(ref)
  if (!REFERENCE_ID_RE.test(referenceId)) return null
  const { data, error } = await getSupabaseAdmin().from('job_applications').select(COLUMNS).eq('reference_id', referenceId).maybeSingle()
  if (error) throw error
  if (!data || (data as Row).email.toLowerCase() !== email.trim().toLowerCase()) return null
  return toPublic(data as Row)
}
