import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'
import { ArrowLeft } from 'lucide-react'
import { getAdmin } from '@/lib/server/auth'
import { JOBS } from '@/lib/jobs'
import { RecruitmentDashboard } from '@/components/admin/RecruitmentDashboard'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Recruitment', robots: { index: false, follow: false } }

/** Server-side gate: non-admins never receive this page (the APIs check again on every call). */
export default async function RecruitmentPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in?redirect_url=/admin/recruitment')
  const admin = await getAdmin()
  if (!admin) redirect('/dashboard')

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <header style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg2)', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
            <Link href="/dashboard" className="icon-btn" aria-label="Back to dashboard"><ArrowLeft size={18} /></Link>
            <div style={{ minWidth: 0 }}>
              <h1 style={{ fontSize: 20, color: 'var(--fg)', margin: 0 }}>Recruitment</h1>
              <p style={{ fontSize: 13, color: 'var(--fg3)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Signed in as {admin.email}</p>
            </div>
          </div>
          <Link href="/careers" className="btn-ghost btn-sm" target="_blank">View careers page</Link>
        </div>
      </header>
      <main id="main" style={{ maxWidth: 1400, margin: '0 auto', padding: '24px 20px 80px' }}>
        <RecruitmentDashboard jobs={JOBS.map(j => ({ slug: j.slug, title: j.title }))} />
      </main>
    </div>
  )
}
