import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/server/auth'
import { parseFilters, queryApplications } from '@/lib/recruitment/admin'
import { toCsv } from '@/lib/recruitment/core'
import { ANSWER_SECTIONS } from '@/lib/recruitment/fields'

/** Admin: CSV export of the currently filtered applicants (all form answers included). */
export async function GET(req: NextRequest) {
  const admin = await requireAdmin()
  if (admin instanceof NextResponse) return admin
  try {
    const f = parseFilters(req.nextUrl.searchParams)
    const { data, error } = await queryApplications(f, 'reference_id, job_slug, status, candidate_status, submitted_at, full_name, email, phone, city_state, linkedin_url, resume_url, github_url, portfolio_url, answers', { from: 0, to: 9999 })
    if (error) throw error
    const answerFields = ANSWER_SECTIONS.flatMap(s => s.fields).filter(([k]) => !['full_name', 'email', 'phone', 'city_state', 'linkedin', 'resume_url', 'github', 'portfolio'].includes(k))
    const headers = ['Reference ID', 'Job', 'Status', 'Status shown to candidate', 'Submitted at', 'Full name', 'Email', 'Phone', 'City & state', 'LinkedIn', 'Résumé', 'GitHub', 'Portfolio', ...answerFields.map(([, l]) => l)]
    type Row = Record<string, unknown> & { answers: Record<string, unknown> }
    const rows = ((data ?? []) as unknown as Row[]).map(r => [
      r.reference_id, r.job_slug, r.status, r.candidate_status, r.submitted_at, r.full_name, r.email, r.phone, r.city_state,
      r.linkedin_url, r.resume_url, r.github_url, r.portfolio_url, ...answerFields.map(([k]) => r.answers?.[k]),
    ])
    const csv = '﻿' + toCsv(headers, rows) // BOM so Excel opens UTF-8 correctly
    const stamp = new Date().toISOString().slice(0, 10)
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="applications-${f.job || 'all'}-${stamp}.csv"`,
        'Cache-Control': 'private, no-store',
      },
    })
  } catch (err) {
    console.error('Recruitment export error:', err)
    return NextResponse.json({ error: 'Export failed' }, { status: 500 })
  }
}
