import { DashboardShell } from '@/components/dashboard/DashboardShell'

// Server component: all interactive sidebar/header logic lives in the client DashboardShell.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>
}
