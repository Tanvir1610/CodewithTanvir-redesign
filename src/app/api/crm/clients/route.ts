import { crmRoute } from '@/lib/crm/server'
import { addClient, listClients } from '@/lib/crm/service'

export const GET = crmRoute(async ({ db, viewer }) => ({ clients: await listClients(db, viewer) }))
export const POST = crmRoute(({ db, viewer, body }) => addClient(db, viewer, body))
