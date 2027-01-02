import { crmRoute } from '@/lib/crm/server'
import { listLeads } from '@/lib/crm/service'

export const GET = crmRoute(async ({ db, viewer }) => ({ leads: await listLeads(db, viewer) }))
