import { crmRoute } from '@/lib/crm/server'
import { readThread } from '@/lib/crm/service'

/** [id] is the project. Opening a conversation marks the other side's messages as read. */
export const GET = crmRoute(async ({ db, viewer, id }) => ({ messages: await readThread(db, viewer, id) }))
