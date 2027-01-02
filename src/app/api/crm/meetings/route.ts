import { crmRoute } from '@/lib/crm/server'
import { createMeeting, listMeetings } from '@/lib/crm/service'

export const GET = crmRoute(async ({ db, viewer }) => ({ meetings: await listMeetings(db, viewer) }))
export const POST = crmRoute(({ db, viewer, body }) => createMeeting(db, viewer, body))
