import { crmRoute } from '@/lib/crm/server'
import { listNotices, markNoticesRead } from '@/lib/crm/service'

export const GET = crmRoute(async ({ db, viewer }) => ({ notices: await listNotices(db, viewer) }))
export const PATCH = crmRoute(({ db, viewer }) => markNoticesRead(db, viewer))
