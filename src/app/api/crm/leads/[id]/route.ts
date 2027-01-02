import { crmRoute } from '@/lib/crm/server'
import { setLeadStage } from '@/lib/crm/service'

export const PATCH = crmRoute(({ db, viewer, id, body }) => setLeadStage(db, viewer, id, body))
