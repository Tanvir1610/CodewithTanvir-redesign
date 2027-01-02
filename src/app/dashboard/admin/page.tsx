import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ReachExport } from '@/components/crm/ReachExport'
import { PageHead, Panel } from '@/components/crm/ui'
import { getAdmin } from '@/lib/server/auth'

export default async function AdminPage() {
  const admin = await getAdmin()
  if (!admin) redirect('/dashboard')
  return (
    <div className="crm">
      <PageHead title="Admin" sub={`Signed in as ${admin.email}.`} />
      <div className="crm-cols">
        <ReachExport />
        <Panel title="Also for admins">
          <Link className="crm-row" href="/dashboard/clients"><div className="crm-row-main"><div className="crm-row-title">Clients and enquiries</div><div className="crm-muted">Contact form messages, by stage</div></div></Link>
          <Link className="crm-row" href="/dashboard/payments"><div className="crm-row-main"><div className="crm-row-title">Payments</div><div className="crm-muted">Invoices, courses and templates</div></div></Link>
          <Link className="crm-row" href="/admin/recruitment"><div className="crm-row-main"><div className="crm-row-title">Recruitment</div><div className="crm-muted">Job applications and stages</div></div></Link>
        </Panel>
      </div>
    </div>
  )
}
