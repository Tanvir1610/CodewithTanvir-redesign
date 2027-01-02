import { crmRoute } from '@/lib/crm/server'
import { getClient } from '@/lib/crm/service'

export const GET = crmRoute(({ db, viewer, id }) => getClient(db, viewer, id))
