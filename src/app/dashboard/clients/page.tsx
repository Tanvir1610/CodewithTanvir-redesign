import { redirect } from 'next/navigation'
import { Clients } from '@/components/crm/Clients'
import { getAdmin } from '@/lib/server/auth'

export default async function ClientsPage() {
  if (!(await getAdmin())) redirect('/dashboard')
  return <Clients />
}
