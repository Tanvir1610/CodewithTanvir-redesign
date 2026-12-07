import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect }           from 'next/navigation'
import { supabase }           from '@/lib/supabase'
import { DashboardClient }    from '@/components/dashboard/DashboardClient'

async function getStats() {
  try {
    const [{ count: contacts }, { count: projects }] = await Promise.all([
      supabase.from('contacts').select('*', { count: 'exact', head: true }),
      supabase.from('projects').select('*', { count: 'exact', head: true }),
    ])
    return { contacts: contacts ?? 0, projects: projects ?? 0 }
  } catch {
    return { contacts: 0, projects: 0 }
  }
}

export default async function DashboardPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const user  = await currentUser()
  const stats = await getStats()

  return (
    <DashboardClient
      contactCount={stats.contacts}
      projectCount={stats.projects}
      userName={user?.firstName ?? 'Builder'}
    />
  )
}
