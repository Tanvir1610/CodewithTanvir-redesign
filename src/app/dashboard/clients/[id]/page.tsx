import { redirect } from 'next/navigation'
import { ClientDetail } from '@/components/crm/Clients'
import { getAdmin } from '@/lib/server/auth'

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) redirect('/dashboard')
  return <ClientDetail id={(await params).id} />
}
