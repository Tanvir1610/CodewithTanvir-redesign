import { redirect } from 'next/navigation'
import { currentUser } from '@clerk/nextjs/server'
import { Overview } from '@/components/crm/Overview'

export default async function DashboardPage() {
  const user = await currentUser()
  if (!user) redirect('/sign-in?redirect_url=/dashboard')
  return <Overview firstName={user.firstName} />
}
