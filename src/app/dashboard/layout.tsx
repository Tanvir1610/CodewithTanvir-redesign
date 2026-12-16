import type { Metadata } from 'next'
import { DashboardShell } from '@/components/dashboard/DashboardShell'

// The client dashboard is private: keep every page in it out of search results.
export const metadata: Metadata = { robots: { index: false, follow: false } }

// Server component: all interactive sidebar/header logic lives in the client DashboardShell.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>
}
