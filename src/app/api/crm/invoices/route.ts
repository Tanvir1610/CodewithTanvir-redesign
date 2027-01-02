import { crmRoute } from '@/lib/crm/server'
import { createInvoice, listInvoices, listOnlinePayments } from '@/lib/crm/service'

export const GET = crmRoute(async ({ db, viewer }) => {
  const [invoices, online] = await Promise.all([listInvoices(db, viewer), listOnlinePayments(db, viewer)])
  return { invoices, online }
})
export const POST = crmRoute(({ db, viewer, body }) => createInvoice(db, viewer, body))
