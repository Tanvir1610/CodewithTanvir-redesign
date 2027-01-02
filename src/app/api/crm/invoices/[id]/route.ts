import { crmRoute } from '@/lib/crm/server'
import { getInvoice, setInvoiceStatus } from '@/lib/crm/service'

export const GET = crmRoute(async ({ db, viewer, id }) => ({ invoice: await getInvoice(db, viewer, id) }))
export const PATCH = crmRoute(({ db, viewer, id, body }) => setInvoiceStatus(db, viewer, id, body))
