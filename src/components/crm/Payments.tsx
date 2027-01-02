'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, IndianRupee, Plus, Printer } from 'lucide-react'
import { PAYMENT_METHODS, formatInr, type Invoice, type Person } from '@/lib/crm/core'
import { SITE } from '@/lib/site'
import type { ProjectRow } from './Projects'
import { Badge, Empty, Failed, Field, FormFoot, Loading, Modal, PageHead, Panel, Stat, Tabs, call, fields, showDay, useAction, useApi, useIsAdmin } from './ui'

type Row = Invoice & { client_name: string | null; project_title: string | null }
type Online = { id: string; description: string | null; type: string; amount_inr: number; payment_id: string; paid_at: string; buyer: string | null }
const METHOD: Record<string, string> = { upi: 'UPI', bank_transfer: 'Bank transfer', razorpay: 'Razorpay', cash: 'Cash', other: 'Other' }
const shown = (s: string) => s === 'pending' ? 'unpaid' : s
const TABS = [['all', 'All'], ['unpaid', 'Unpaid'], ['paid', 'Paid']] as const

export function InvoiceForm({ open, onClose, onSaved, clientId }: { open: boolean; onClose: () => void; onSaved: (id: string) => void; clientId?: string }) {
  const { busy, act } = useAction()
  const clients = useApi<{ clients: { id: string; full_name: string | null; email: string }[] }>(open ? '/api/crm/clients' : null)
  const projects = useApi<{ projects: ProjectRow[] }>(open ? '/api/crm/projects' : null)
  const [client, setClient] = useState(clientId ?? '')
  return (
    <Modal open={open} onClose={onClose} title="New invoice">
      {clients.loading || projects.loading ? <Loading rows={3} /> : !clients.data ? <Failed error={clients.error ?? ''} retry={clients.reload} /> : !clients.data.clients.length ? (
        <Empty icon={IndianRupee} title="Add a client first"><Link className="btn-solid btn-sm" href="/dashboard/clients">Go to clients</Link></Empty>
      ) : (
        <form className="crm-form" onSubmit={e => {
          const f = fields(e)
          void act(async () => { const r = await call<{ id: string }>('/api/crm/invoices', 'POST', f); onSaved(r.id) }, 'Invoice created')
        }}>
          <Field name="Client" required>
            <select name="client_id" className="field" required value={client} onChange={e => setClient(e.target.value)}>
              <option value="" disabled>Pick a client</option>
              {clients.data.clients.map(c => <option key={c.id} value={c.id}>{c.full_name ? `${c.full_name} (${c.email})` : c.email}</option>)}
            </select>
          </Field>
          <Field name="Project"><select name="project_id" className="field" defaultValue="" key={client}><option value="">No project</option>{projects.data?.projects.filter(p => p.client_id === client).map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select></Field>
          <Field name="What it is for" required><textarea name="description" className="field" required maxLength={1000} /></Field>
          <div className="crm-two">
            <Field name="Amount (₹)" required><input name="amount" inputMode="decimal" className="field" required /></Field>
            <Field name="Due date"><input name="due_date" type="date" className="field" /></Field>
          </div>
          <p className="crm-muted">The client sees it in their dashboard straight away. No email is sent.</p>
          <FormFoot busy={busy} onCancel={onClose} save="Create invoice" />
        </form>
      )}
    </Modal>
  )
}

export function Payments() {
  const isAdmin = useIsAdmin()
  const router = useRouter()
  const { data, error, loading, reload } = useApi<{ invoices: Row[]; online: Online[] }>('/api/crm/invoices')
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('all')
  const [adding, setAdding] = useState(false)
  const all = data?.invoices ?? []
  const unpaid = all.filter(i => i.status === 'pending' || i.status === 'overdue')
  const overdue = unpaid.filter(i => i.status === 'overdue')
  const sum = (l: Row[]) => formatInr(l.reduce((s, i) => s + i.amount, 0))
  const list = tab === 'all' ? all : tab === 'unpaid' ? unpaid : all.filter(i => i.status === 'paid')

  return (
    <div className="crm">
      <PageHead title="Payments" sub={isAdmin ? 'Client invoices, and what was bought on the site.' : 'Your invoices and purchases.'}>
        {isAdmin && <button type="button" className="btn-solid btn-sm" onClick={() => setAdding(true)}><Plus size={16} aria-hidden /> New invoice</button>}
      </PageHead>
      {loading ? <Loading /> : !data ? <Failed error={error ?? ''} retry={reload} /> : (
        <>
          <div className="crm-stats">
            <Stat name="Unpaid" value={sum(unpaid)} hint={`${unpaid.length} ${unpaid.length === 1 ? 'invoice' : 'invoices'}`} />
            <Stat name="Overdue" value={sum(overdue)} hint={`${overdue.length} ${overdue.length === 1 ? 'invoice' : 'invoices'}`} bad={overdue.length > 0} />
            <Stat name="Invoices paid" value={sum(all.filter(i => i.status === 'paid'))} />
            <Stat name={isAdmin ? 'Bought on the site' : 'Your purchases'} value={formatInr(data.online.reduce((s, p) => s + p.amount_inr, 0))} hint="Courses and templates" />
          </div>
          <Panel title="Invoices" action={<Tabs name="Show" value={tab} onChange={setTab} items={TABS} />}>
            {list.length ? (
              <div className="crm-scroll"><table className="crm-table">
                <thead><tr><th>Invoice</th>{isAdmin && <th>Client</th>}<th>For</th><th>Due</th><th>Status</th><th className="end">Amount</th></tr></thead>
                <tbody>{list.map(i => (
                  <tr key={i.id}><td className="crm-num"><Link href={`/dashboard/payments/${i.id}`}>{i.invoice_number ?? 'Invoice'}</Link></td>{isAdmin && <td>{i.client_name ?? '—'}</td>}
                    <td style={{ minWidth: 160 }}>{i.description ?? i.project_title ?? '—'}</td><td className="crm-num">{showDay(i.due_date)}</td><td><Badge status={shown(i.status)} /></td><td className="end crm-num">{formatInr(i.amount)}</td></tr>
                ))}</tbody>
              </table></div>
            ) : <Empty icon={IndianRupee} title={all.length ? 'Nothing here' : 'No invoices yet'} />}
          </Panel>
          {data.online.length > 0 && (
            <Panel title={isAdmin ? 'Bought on the site' : 'Courses and templates'}>
              <div className="crm-scroll"><table className="crm-table">
                <thead><tr><th>Item</th>{isAdmin && <th>Buyer</th>}<th>Payment ID</th><th>Paid</th><th className="end">Amount</th></tr></thead>
                <tbody>{data.online.map(p => <tr key={p.id}><td>{p.description ?? p.type}</td>{isAdmin && <td>{p.buyer ?? '—'}</td>}<td>{p.payment_id}</td><td className="crm-num">{showDay(p.paid_at)}</td><td className="end crm-num">{formatInr(p.amount_inr)}</td></tr>)}</tbody>
              </table></div>
            </Panel>
          )}
        </>
      )}
      {isAdmin && <InvoiceForm open={adding} onClose={() => setAdding(false)} onSaved={id => { setAdding(false); router.push(`/dashboard/payments/${id}`) }} />}
    </div>
  )
}

export function InvoiceDetail({ id }: { id: string }) {
  const isAdmin = useIsAdmin()
  const url = `/api/crm/invoices/${encodeURIComponent(id)}`
  const { data, error, loading, reload } = useApi<{ invoice: Invoice & { client: Person | null; project_title: string | null } }>(url)
  const { busy, act } = useAction()
  const [paying, setPaying] = useState(false)
  const back = <Link href="/dashboard/payments" className="crm-link crm-noprint" style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><ArrowLeft size={14} aria-hidden /> Payments</Link>
  if (loading) return <div className="crm">{back}<Loading /></div>
  if (!data) return <div className="crm">{back}<Failed error={error ?? ''} retry={reload} /></div>
  const i = data.invoice
  const open = i.status === 'pending' || i.status === 'overdue'
  const set = (body: object, done: string) => act(async () => { await call(url, 'PATCH', body); await reload() }, done)

  return (
    <div className="crm">
      {back}
      <div className="crm-head crm-noprint">
        <Badge status={shown(i.status)} />
        <div className="crm-actions">
          {isAdmin && open && <button type="button" className="btn-solid btn-sm" disabled={busy} onClick={() => setPaying(true)}>Mark as paid</button>}
          {isAdmin && open && <button type="button" className="btn-ghost btn-sm" disabled={busy} onClick={() => { if (window.confirm(`Cancel ${i.invoice_number}? The client will see it as cancelled.`)) void set({ status: 'cancelled' }, 'Invoice cancelled') }}>Cancel invoice</button>}
          {isAdmin && !open && <button type="button" className="btn-ghost btn-sm" disabled={busy} onClick={() => { if (window.confirm(`Set ${i.invoice_number} back to unpaid?`)) void set({ status: 'pending' }, 'Set back to unpaid') }}>Set back to unpaid</button>}
          <button type="button" className="btn-ghost btn-sm" onClick={() => window.print()}><Printer size={15} aria-hidden /> Print or save as PDF</button>
        </div>
      </div>
      <article className="crm-panel crm-invoice">
        <div className="crm-invoice-top">
          <div><h1>Invoice</h1><p className="crm-sub">{i.invoice_number}</p></div>
          <dl className="crm-facts"><div><dt>From</dt><dd>{SITE.legalName}<br />{SITE.region}<br />{SITE.email}<br />{SITE.phone}<br />Udyam {SITE.udyam}</dd></div></dl>
        </div>
        <div className="crm-invoice-top">
          <dl className="crm-facts"><div><dt>Billed to</dt><dd>{i.client ? <>{i.client.full_name || i.client.email}{i.client.company && <><br />{i.client.company}</>}{i.client.full_name && <><br />{i.client.email}</>}</> : '—'}</dd></div></dl>
          <dl className="crm-facts"><div><dt>Date</dt><dd>{showDay(i.created_at)}</dd></div><div><dt>Due</dt><dd>{showDay(i.due_date)}</dd></div></dl>
        </div>
        <div><p className="crm-text">{i.description}</p>{i.project_title && <p className="crm-muted" style={{ marginTop: 6 }}>Project: {i.project_title}</p>}</div>
        <div className="crm-total"><span>{i.status === 'paid' ? 'Paid' : 'Total'}</span><span className="crm-num">{formatInr(i.amount)}</span></div>
        {i.status === 'paid' && <p className="crm-muted">Received on {showDay(i.paid_date)}{i.payment_method ? ` by ${METHOD[i.payment_method] ?? i.payment_method}` : ''}. Thank you.</p>}
        {i.status === 'cancelled' && <p className="crm-muted">This invoice is cancelled. Nothing is due.</p>}
        {open && !isAdmin && <p className="crm-muted">To pay or ask about this invoice, write to {SITE.email}.</p>}
      </article>
      <Modal open={paying} onClose={() => setPaying(false)} title={`Mark ${i.invoice_number} as paid`}>
        <form className="crm-form" onSubmit={e => { const f = fields(e); void set({ status: 'paid', payment_method: f.payment_method }, 'Marked as paid').then(ok => { if (ok) setPaying(false) }) }}>
          <p className="crm-text">{formatInr(i.amount)} from {i.client?.full_name || i.client?.email || 'the client'}. Do this once the money has reached you.</p>
          <Field name="How it was paid"><select name="payment_method" className="field" defaultValue="upi">{PAYMENT_METHODS.map(m => <option key={m} value={m}>{METHOD[m]}</option>)}</select></Field>
          <FormFoot busy={busy} onCancel={() => setPaying(false)} save="Mark as paid" />
        </form>
      </Modal>
    </div>
  )
}
