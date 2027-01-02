import { InvoiceDetail } from '@/components/crm/Payments'

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  return <InvoiceDetail id={(await params).id} />
}
