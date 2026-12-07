import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/server/auth'
import { LIST_COLUMNS, parseFilters, queryApplications, statusCounts } from '@/lib/recruitment/admin'
import { getStages } from '@/lib/recruitment/server'

const PAGE_SIZE = 50

/** Admin: paginated, filtered applicant list + stage counts + stage definitions. */
export async function GET(req: NextRequest) {
  const admin = await requireAdmin()
  if (admin instanceof NextResponse) return admin
  try {
    const sp = req.nextUrl.searchParams
    const f = parseFilters(sp)
    const page = Math.max(1, Math.min(1000, Number(sp.get('page')) || 1))
    const [{ data, count, error }, counts, stages] = await Promise.all([
      queryApplications(f, LIST_COLUMNS, { from: (page - 1) * PAGE_SIZE, to: page * PAGE_SIZE - 1 }),
      statusCounts(f.job),
      getStages(),
    ])
    if (error) throw error
    return NextResponse.json(
      { applications: data ?? [], total: count ?? 0, page, pageSize: PAGE_SIZE, counts, stages },
      { headers: { 'Cache-Control': 'private, no-store' } },
    )
  } catch (err) {
    console.error('Recruitment list error:', err)
    return NextResponse.json({ error: 'Could not load applications' }, { status: 500 })
  }
}
