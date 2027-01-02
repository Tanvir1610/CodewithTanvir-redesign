'use client'

import Link from 'next/link'
import { Bell, CalendarDays, FolderOpen, IndianRupee } from 'lucide-react'
import { formatInr, type Invoice, type Meeting, type Notice } from '@/lib/crm/core'
import { Badge, Empty, Failed, Loading, PageHead, Panel, Progress, Stat, label, showDay, showTime, useApi } from './ui'

type Data = {
  isAdmin: boolean
  stats: { activeProjects: number; unpaid: number; overdue: number; paidThisMonth: number; unreadMessages: number; newLeads: number }
  pipeline: { stage: string; count: number }[]
  projects: { id: string; title: string; status: string; progress: number; end_date: string | null; client_name: string | null }[]
  meetings: (Meeting & { project_title: string | null })[]
  invoices: (Invoice & { client_name: string | null })[]
  activity: Notice[]
}

export function Overview({ firstName }: { firstName: string | null }) {
  const { data, error, loading, reload } = useApi<Data>('/api/crm/overview', 60_000)
  const head = <PageHead title={firstName ? `Hello, ${firstName}` : 'Overview'} sub={data?.isAdmin === false ? 'Your projects, meetings and invoices with CodewithTanvir.' : 'What needs you, and where every project stands.'} />
  if (loading) return <div className="crm">{head}<Loading /></div>
  if (!data) return <div className="crm">{head}<Failed error={error ?? ''} retry={reload} /></div>
  const { stats, isAdmin } = data

  return (
    <div className="crm">
      {head}
      <div className="crm-stats">
        {isAdmin && <Stat name="New enquiries" value={stats.newLeads} hint={stats.newLeads ? 'Waiting for a reply' : 'All answered'} href="/dashboard/clients" />}
        <Stat name="Active projects" value={stats.activeProjects} href="/dashboard/projects" />
        <Stat name={isAdmin ? 'Waiting to be paid' : 'To pay'} value={formatInr(stats.unpaid)} hint={stats.overdue ? `${stats.overdue} overdue` : 'Nothing overdue'} bad={stats.overdue > 0} href="/dashboard/payments" />
        {isAdmin && <Stat name="Paid this month" value={formatInr(stats.paidThisMonth)} href="/dashboard/payments" />}
        {!isAdmin && <Stat name="Unread messages" value={stats.unreadMessages} href="/dashboard/messages" />}
        {!isAdmin && <Stat name="Coming meetings" value={data.meetings.length} href="/dashboard/meetings" />}
      </div>

      <div className="crm-cols">
        <div className="crm-stack">
          <Panel title="Projects" action={<Link href="/dashboard/projects">All projects</Link>}>
            {data.projects.length ? data.projects.map(p => (
              <Link key={p.id} href={`/dashboard/projects/${p.id}`} className="crm-row">
                <div className="crm-row-main">
                  <div className="crm-row-title crm-cut">{p.title}</div>
                  <div className="crm-muted crm-cut">{[p.client_name, p.end_date && `Due ${showDay(p.end_date)}`].filter(Boolean).join(' · ') || label(p.status)}</div>
                </div>
                <div style={{ width: 130, flex: 'none' }}><Progress value={p.progress} name={p.title} /></div>
              </Link>
            )) : <Empty icon={FolderOpen} title="No open projects">{isAdmin ? <Link className="btn-solid btn-sm" href="/dashboard/projects">Add a project</Link> : <span>Your project shows here once we start.</span>}</Empty>}
          </Panel>
          {isAdmin && (
            <Panel title="Enquiries by stage" action={<Link href="/dashboard/clients">Open pipeline</Link>}>
              {data.pipeline.map(s => <div key={s.stage} className="crm-row"><div className="crm-row-main"><Badge status={s.stage} /></div><span className="crm-num">{s.count}</span></div>)}
            </Panel>
          )}
        </div>
        <div className="crm-stack">
          <Panel title="Next meetings" action={<Link href="/dashboard/meetings">All meetings</Link>}>
            {data.meetings.length ? data.meetings.map(m => (
              <div key={m.id} className="crm-row"><div className="crm-row-main"><div className="crm-row-title crm-cut">{m.title}</div><div className="crm-muted">{showTime(m.start_time)}</div></div>
                {m.meeting_url && <a className="crm-link" href={m.meeting_url} target="_blank" rel="noopener noreferrer">Join</a>}</div>
            )) : <Empty icon={CalendarDays} title="No meetings coming up" />}
          </Panel>
          <Panel title={isAdmin ? 'Unpaid invoices' : 'Invoices to pay'} action={<Link href="/dashboard/payments">All invoices</Link>}>
            {data.invoices.length ? data.invoices.map(i => (
              <Link key={i.id} href={`/dashboard/payments/${i.id}`} className="crm-row"><div className="crm-row-main"><div className="crm-row-title">{formatInr(i.amount)}</div><div className="crm-muted crm-cut">{[i.invoice_number, i.client_name].filter(Boolean).join(' · ')}</div></div>
                <Badge status={i.status === 'pending' ? 'unpaid' : i.status} /></Link>
            )) : <Empty icon={IndianRupee} title="Nothing unpaid" />}
          </Panel>
          <Panel title="Recent updates">
            {data.activity.length ? data.activity.map(n => (
              <Link key={n.id} href={n.action_url?.startsWith('/dashboard') ? n.action_url : '/dashboard'} className="crm-row"><div className="crm-row-main"><div className="crm-row-title crm-cut">{n.title}</div><div className="crm-muted">{showTime(n.created_at)}</div></div></Link>
            )) : <Empty icon={Bell} title="No updates yet" />}
          </Panel>
        </div>
      </div>
    </div>
  )
}
