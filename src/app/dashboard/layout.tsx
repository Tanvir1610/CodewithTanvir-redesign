import type { Metadata } from 'next'
import { DashboardShell } from '@/components/dashboard/DashboardShell'
import { getAdmin } from '@/lib/server/auth'
import './crm.css'

// The client dashboard is private: keep every page in it out of search results.
export const metadata: Metadata = { title: 'Dashboard', robots: { index: false, follow: false } }

// Whether to show admin screens is decided here, on the server. Each admin page and API checks again.
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell isAdmin={!!(await getAdmin())}>{children}</DashboardShell>
}
