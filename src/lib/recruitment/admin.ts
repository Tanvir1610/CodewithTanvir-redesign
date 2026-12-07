import 'server-only'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'
import { sanitizeSearch } from './core'

export type Filters = { q: string; job: string; status: string; sort: 'newest' | 'oldest' }

export function parseFilters(sp: URLSearchParams): Filters {
  const clean = (v: string | null) => (v && /^[a-z0-9_-]{1,64}$/.test(v) ? v : '')
  return {
    q: sanitizeSearch(sp.get('q')),
    job: clean(sp.get('job')),
    status: clean(sp.get('status')),
    sort: sp.get('sort') === 'oldest' ? 'oldest' : 'newest',
  }
}

export const LIST_COLUMNS =
  'id, reference_id, job_slug, full_name, email, phone, city_state, resume_url, status, candidate_status, candidate_status_published_at, submitted_at, updated_at'

/** Applications matching the filters (newest/oldest first), with exact total count. */
export async function queryApplications(f: Filters, columns: string, range?: { from: number; to: number }) {
  let q = getSupabaseAdmin().from('job_applications').select(columns, { count: 'exact' })
  if (f.job) q = q.eq('job_slug', f.job)
  if (f.status) q = q.eq('status', f.status)
  if (f.q) q = q.or(`full_name.ilike.%${f.q}%,email.ilike.%${f.q}%,reference_id.ilike.%${f.q}%`)
  q = q.order('submitted_at', { ascending: f.sort === 'oldest' })
  if (range) q = q.range(range.from, range.to)
  return q
}

/** Count per internal status (respecting the job filter only, so the overview cards stay stable while searching). */
export async function statusCounts(job: string): Promise<Record<string, number>> {
  let q = getSupabaseAdmin().from('job_applications').select('status').limit(20000)
  if (job) q = q.eq('job_slug', job)
  const { data, error } = await q
  if (error) throw error
  const counts: Record<string, number> = {}
  for (const r of (data ?? []) as { status: string }[]) counts[r.status] = (counts[r.status] ?? 0) + 1
  return counts
}
