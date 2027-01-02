import { crmRoute } from '@/lib/crm/server'
import { setMeetingStatus } from '@/lib/crm/service'

export const PATCH = crmRoute(({ db, viewer, id, body }) => setMeetingStatus(db, viewer, id, body))
