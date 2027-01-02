'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Copy, Mail, Plus, Users } from 'lucide-react'
import { toast } from 'sonner'
import { LEAD_STAGES, formatInr, type Invoice, type Lead, type Meeting, type Project } from '@/lib/crm/core'
import { SITE } from '@/lib/site'
import { InvoiceForm } from './Payments'
import { ProjectForm } from './Projects'
import { Avatar, Badge, Empty, Failed, Field, FormFoot, Loading, Modal, PageHead, Panel, Progress, Tabs, call, fields, label, showDay, showTime, useAction, useApi } from './ui'

type ClientRow = { id: string; full_name: string | null; email: string; phone: string | null; company: string | null; signed_in: boolean; projects: number; active_projects: number; progress: number | null; unpaid: number; overdue: boolean }
const TABS = [['clients', 'Clients'], ['leads', 'Enquiries']] as const
const SIGN_UP = `${SITE.url}/sign-up?redirect_url=/dashboard`

const copySignUp = async () => {
  try { await navigator.clipboard.writeText(SIGN_UP); toast.success('Sign-up link copied') }
  catch { toast.error(`Copy this link: ${SIGN_UP}`) }
}

function ClientForm({ open, onClose, onSaved, lead }: { open: boolean; onClose: () => void; onSaved: (id: string) => void; lead?: Lead | null }) {
  const { busy, act } = useAction()
  return (
    <Modal open={open} onClose={onClose} title="Add a client">
      <form className="crm-form" onSubmit={e => {
        const f = fields(e)
        void act(async () => {
          const r = await call<{ id: string; existed: boolean }>('/api/crm/clients', 'POST', { ...f, lead_id: lead?.id ?? '' })
          if (r.existed) toast.info('This email already has an account, so that client was opened.')
          onSaved(r.id)
        }, 'Client saved')
      }}>
        <Field name="Name" required><input name="full_name" className="field" required maxLength={120} defaultValue={lead?.name} /></Field>
        <Field name="Email they will sign in with" required><input name="email" type="email" className="field" required maxLength={200} defaultValue={lead?.email} /></Field>
        <div className="crm-two">
          <Field name="Phone"><input name="phone" type="tel" className="field" maxLength={30} /></Field>
          <Field name="Company"><input name="company" className="field" maxLength={160} /></Field>
        </div>
        <p className="crm-muted">Nothing is sent to them. When they sign up with this email, their projects and invoices are already in their dashboard.</p>
        <FormFoot busy={busy} onCancel={onClose} save="Add client" />
      </form>
    </Modal>
  )
}

export function Clients() {
  const router = useRouter()
  const clients = useApi<{ clients: ClientRow[] }>('/api/crm/clients')
  const leads = useApi<{ leads: Lead[] }>('/api/crm/leads')
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('clients')
  const [search, setSearch] = useState('')
  const [adding, setAdding] = useState(false)
  const [lead, setLead] = useState<Lead | null>(null)
  const { busy, act } = useAction()
  const q = search.trim().toLowerCase()
  const list = (clients.data?.clients ?? []).filter(c => `${c.full_name ?? ''} ${c.email} ${c.company ?? ''}`.toLowerCase().includes(q))
  const found = (leads.data?.leads ?? []).filter(l => `${l.name} ${l.email} ${l.message}`.toLowerCase().includes(q))
  const move = (l: Lead, status: string) => void act(async () => { await call(`/api/crm/leads/${l.id}`, 'PATCH', { status }); setLead({ ...l, status }); await leads.reload() })
  const state = tab === 'clients' ? clients : leads

  return (
    <div className="crm">
      <PageHead title="Clients" sub="People you work with, and enquiries from the contact form.">
        <button type="button" className="btn-solid btn-sm" onClick={() => { setLead(null); setAdding(true) }}><Plus size={16} aria-hidden /> Add client</button>
      </PageHead>
      <div className="crm-actions">
        <Tabs name="Show" value={tab} onChange={setTab} items={TABS} />
        <input className="field crm-field" style={{ width: 'min(260px, 100%)' }} type="search" aria-label="Search" placeholder="Search" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      {state.loading ? <Loading /> : !state.data ? <Failed error={state.error ?? ''} retry={state.reload} /> : tab === 'clients' ? (
        <Panel>
          {list.length ? (
            <div className="crm-scroll"><table className="crm-table">
              <thead><tr><th>Client</th><th>Progress</th><th>Open projects</th><th>Account</th><th className="end">Unpaid</th></tr></thead>
              <tbody>{list.map(c => (
                <tr key={c.id}>
                  <td style={{ minWidth: 200 }}><Link href={`/dashboard/clients/${c.id}`}>{c.full_name || c.email}</Link><div className="crm-muted">{c.company || c.email}</div></td>
                  <td>{c.progress === null ? '—' : <Progress value={c.progress} name={c.full_name || c.email} />}</td>
                  <td className="crm-num">{c.active_projects} of {c.projects}</td>
                  <td>{c.signed_in ? 'Signed up' : 'Not signed up yet'}</td>
                  <td className="end crm-num">{c.unpaid ? <span style={c.overdue ? { color: 'var(--crm-bad)' } : undefined}>{formatInr(c.unpaid)}{c.overdue ? ' overdue' : ''}</span> : '—'}</td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <Empty icon={Users} title={clients.data?.clients.length ? 'Nobody matches' : 'No clients yet'}>{!clients.data?.clients.length && <span>Add one here, or turn an enquiry into a client.</span>}</Empty>}
        </Panel>
      ) : (
        <div className="crm-board">
          {LEAD_STAGES.map(stage => {
            const lane = found.filter(l => l.status === stage)
            return (
              <section key={stage} className="crm-lane" aria-label={label(stage)}>
                <div className="crm-lane-head"><span>{label(stage)}</span><span className="crm-muted">{lane.length}</span></div>
                {lane.map(l => (
                  <button key={l.id} type="button" className="crm-card" onClick={() => setLead(l)}>
                    <strong>{l.name}</strong><span className="crm-cut">{l.message.replace(/\s+/g, ' ')}</span><span className="crm-muted">{[l.budget, showDay(l.created_at)].filter(Boolean).join(' · ')}</span>
                  </button>
                ))}
              </section>
            )
          })}
        </div>
      )}

      <Modal open={!!lead && !adding} onClose={() => setLead(null)} title={lead?.name ?? ''}>
        {lead && (
          <div className="crm-form">
            <dl className="crm-facts"><div><dt>Email</dt><dd>{lead.email}</dd></div>{lead.budget && <div><dt>Budget</dt><dd>{lead.budget}</dd></div>}<div><dt>Sent</dt><dd>{showTime(lead.created_at)}</dd></div><div><dt>Message</dt><dd className="crm-text">{lead.message}</dd></div></dl>
            <Field name="Stage"><select className="field" value={lead.status} disabled={busy} onChange={e => move(lead, e.target.value)}>{LEAD_STAGES.map(s => <option key={s} value={s}>{label(s)}</option>)}</select></Field>
            <div className="crm-modal-foot">
              <a className="btn-ghost btn-sm" href={`mailto:${encodeURIComponent(lead.email)}?subject=${encodeURIComponent(`Your enquiry to ${SITE.name}`)}`}><Mail size={15} aria-hidden /> Reply by email</a>
              <button type="button" className="btn-solid btn-sm" onClick={() => setAdding(true)}>Make a client</button>
            </div>
          </div>
        )}
      </Modal>
      <ClientForm key={lead?.id ?? 'new'} open={adding} lead={lead} onClose={() => setAdding(false)} onSaved={id => { setAdding(false); setLead(null); router.push(`/dashboard/clients/${id}`) }} />
    </div>
  )
}

type Detail = { client: { id: string; full_name: string | null; email: string; phone: string | null; company: string | null; bio: string | null; created_at: string; signed_in: boolean }; projects: Project[]; invoices: Invoice[]; meetings: Meeting[] }

export function ClientDetail({ id }: { id: string }) {
  const router = useRouter()
  const { data, error, loading, reload } = useApi<Detail>(`/api/crm/clients/${encodeURIComponent(id)}`)
  const [form, setForm] = useState<'project' | 'invoice' | null>(null)
  const back = <Link href="/dashboard/clients" className="crm-link" style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><ArrowLeft size={14} aria-hidden /> Clients</Link>
  if (loading) return <div className="crm">{back}<Loading /></div>
  if (!data) return <div className="crm">{back}<Failed error={error ?? ''} retry={reload} /></div>
  const { client: c, projects, invoices, meetings } = data
  const name = c.full_name || c.email

  return (
    <div className="crm">
      {back}
      <PageHead title={<span style={{ display: 'inline-flex', gap: 12, alignItems: 'center' }}><Avatar name={name} />{name}</span>} sub={c.company ?? undefined}>
        <button type="button" className="btn-ghost btn-sm" onClick={() => setForm('invoice')}>New invoice</button>
        <button type="button" className="btn-solid btn-sm" onClick={() => setForm('project')}>New project</button>
      </PageHead>
      {!c.signed_in && (
        <Panel><div className="crm-row" style={{ flexWrap: 'wrap' }}><div className="crm-row-main" style={{ flexBasis: 240 }}><div className="crm-row-title">{name} hasn&apos;t signed up yet</div><div className="crm-muted">Send them the sign-up link. They need to use {c.email}.</div></div>
          <button type="button" className="btn-ghost btn-sm" onClick={() => void copySignUp()}><Copy size={15} aria-hidden /> Copy sign-up link</button></div></Panel>
      )}
      <div className="crm-cols">
        <div className="crm-stack">
          <Panel title="Projects">
            {projects.length ? projects.map(p => (
              <Link key={p.id} href={`/dashboard/projects/${p.id}`} className="crm-row"><div className="crm-row-main"><div className="crm-row-title crm-cut">{p.title}</div><div className="crm-muted">{label(p.status)}{p.end_date ? ` · Due ${showDay(p.end_date)}` : ''}</div></div><div style={{ width: 130, flex: 'none' }}><Progress value={p.progress} name={p.title} /></div></Link>
            )) : <Empty icon={Users} title="No projects yet"><span>Add one to start messages, steps and meetings with {name}.</span></Empty>}
          </Panel>
          <Panel title="Invoices">
            {invoices.length ? invoices.map(i => (
              <Link key={i.id} href={`/dashboard/payments/${i.id}`} className="crm-row"><div className="crm-row-main"><div className="crm-row-title">{formatInr(i.amount)}</div><div className="crm-muted crm-cut">{[i.invoice_number, i.description].filter(Boolean).join(' · ')}</div></div><Badge status={i.status === 'pending' ? 'unpaid' : i.status} /></Link>
            )) : <Empty icon={Users} title="No invoices yet" />}
          </Panel>
        </div>
        <div className="crm-stack">
          <Panel title="Contact"><div className="crm-pad"><dl className="crm-facts">
            <div><dt>Email</dt><dd><a className="crm-link" href={`mailto:${encodeURIComponent(c.email)}`}>{c.email}</a></dd></div>
            {c.phone && <div><dt>Phone</dt><dd><a className="crm-link" href={`tel:${c.phone.replace(/[^+\d]/g, '')}`}>{c.phone}</a></dd></div>}
            {c.bio && <div><dt>About</dt><dd className="crm-text">{c.bio}</dd></div>}
            <div><dt>Added</dt><dd>{showDay(c.created_at)}</dd></div>
          </dl></div></Panel>
          <Panel title="Meetings">{meetings.length ? meetings.slice(0, 6).map(m => <div key={m.id} className="crm-row"><div className="crm-row-main"><div className="crm-row-title crm-cut">{m.title}</div><div className="crm-muted">{showTime(m.start_time)}</div></div><Badge status={m.status} /></div>) : <Empty icon={Users} title="No meetings yet" />}</Panel>
        </div>
      </div>
      <ProjectForm open={form === 'project'} clientId={c.id} onClose={() => setForm(null)} onSaved={pid => router.push(`/dashboard/projects/${pid}`)} />
      <InvoiceForm open={form === 'invoice'} clientId={c.id} onClose={() => setForm(null)} onSaved={iid => router.push(`/dashboard/payments/${iid}`)} />
    </div>
  )
}
