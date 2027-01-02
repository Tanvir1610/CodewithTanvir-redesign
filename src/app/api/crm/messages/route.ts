import { crmRoute } from '@/lib/crm/server'
import { listThreads, sendMessage } from '@/lib/crm/service'

export const GET = crmRoute(async ({ db, viewer }) => ({ threads: await listThreads(db, viewer) }))
export const POST = crmRoute(({ db, viewer, body }) => sendMessage(db, viewer, body))
