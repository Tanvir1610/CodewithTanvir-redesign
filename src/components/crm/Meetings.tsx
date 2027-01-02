'use client'

import { useState } from 'react'
import { CalendarDays, Plus, Video } from 'lucide-react'
import type { Meeting } from '@/lib/crm/core'
import type { ProjectRow } from './Projects'
import { Badge, Empty, Failed, Field, FormFoot, Loading, Modal, PageHead, Panel, Tabs, call, fields, showTime, useAction, useApi, useIsAdmin } from './ui'

type Row = Meeting & { project_title: string | null }
const TABS = [['next', 'Coming up'], ['past', 'Past'], ['cancelled', 'Cancelled']] as const
type Tab = (typeof TABS)[number][0]

/** The box gives a time with no zone. Reading it as this device's local time keeps the hour the person typed. */
const asInstant = (local: string) => { const d = new Date(local); return Number.isNaN(d.getTime()) ? '' : d.toISOString() }

export function Meetings() {
  const isAdmin = useIsAdmin()
  const { data, error, loading, reload } = useApi<{ meetings: Row[] }>('/api/crm/meetings', 120_000)
  const [tab, setTab] = useState<Tab>('next')
  const [adding, setAdding] = useState(false)
  const projects = useApi<{ projects: ProjectRow[] }>(adding ? '/api/crm/projects' : null)
  const { busy, act } = useAction()

  const now = new Date().toISOString()
  const where = (m: Row): Tab => m.status === 'cancelled' ? 'cancelled' : m.status === 'completed' || m.end_time < now ? 'past' : 'next'
  const list = (data?.meetings ?? []).filter(m => where(m) === tab)
  if (tab === 'past') list.reverse()
  const set = (m: Row, status: string, done: string) => void act(async () => { await call(`/api/crm/meetings/${m.id}`, 'PATCH', { status }); await reload() }, done)

  return (
    <div className="crm">
      <PageHead title="Meetings" sub="Times are shown in your own time zone.">
        {isAdmin && <button type="button" className="btn-solid btn-sm" onClick={() => setAdding(true)}><Plus size={16} aria-hidden /> Schedule meeting</button>}
      </PageHead>
      {loading ? <Loading /> : !data ? <Failed error={error ?? ''} retry={reload} /> : (
        <>
          <div><Tabs name="Show" value={tab} onChange={setTab} items={TABS} /></div>
          <Panel>
            {list.length ? list.map(m => (
              <div key={m.id} className="crm-row" style={{ flexWrap: 'wrap' }}>
                <div className="crm-row-main" style={{ flexBasis: 220 }}>
                  <div className="crm-row-title">{m.title}</div>
                  <div className="crm-muted">{showTime(m.start_time)}, {Math.round((Date.parse(m.end_time) - Date.parse(m.start_time)) / 60_000)} min{m.project_title ? ` · ${m.project_title}` : ''}</div>
                  {m.description && <p className="crm-text" style={{ marginTop: 6 }}>{m.description}</p>}
                </div>
                <div className="crm-actions">
                  {tab === 'next' && m.meeting_url && <a className="btn-solid btn-sm" href={m.meeting_url} target="_blank" rel="noopener noreferrer"><Video size={15} aria-hidden /> Join</a>}
                  {isAdmin && where(m) !== 'cancelled' && m.status !== 'completed' && <button type="button" className="btn-ghost btn-sm" disabled={busy} onClick={() => set(m, 'completed', 'Marked as done')}>Mark done</button>}
                  {isAdmin && tab === 'next' && <button type="button" className="btn-ghost btn-sm" disabled={busy} onClick={() => { if (window.confirm(`Cancel ${m.title}?`)) set(m, 'cancelled', 'Meeting cancelled') }}>Cancel</button>}
                  {tab !== 'next' && <Badge status={m.status === 'scheduled' ? 'completed' : m.status} />}
                </div>
              </div>
            )) : <Empty icon={CalendarDays} title={tab === 'next' ? 'No meetings coming up' : 'Nothing here'} />}
          </Panel>
        </>
      )}
      <Modal open={adding} onClose={() => setAdding(false)} title="Schedule meeting">
        {projects.loading ? <Loading rows={3} /> : (
          <form className="crm-form" onSubmit={e => {
            const f = fields(e)
            void act(async () => {
              await call('/api/crm/meetings', 'POST', { ...f, start_time: asInstant(f.start_time), end_time: asInstant(f.end_time) })
              setAdding(false); await reload()
            }, 'Meeting scheduled')
          }}>
            <Field name="Title" required><input name="title" className="field" required maxLength={160} /></Field>
            <div className="crm-two">
              <Field name="Starts" required><input name="start_time" type="datetime-local" className="field" required /></Field>
              <Field name="Ends" required><input name="end_time" type="datetime-local" className="field" required /></Field>
            </div>
            <Field name="Project"><select name="project_id" className="field" defaultValue=""><option value="">Only me</option>{projects.data?.projects.map(p => <option key={p.id} value={p.id}>{p.client_name ? `${p.title} (${p.client_name})` : p.title}</option>)}</select></Field>
            <Field name="Meeting link"><input name="meeting_url" className="field" placeholder="https://meet.google.com/…" /></Field>
            <Field name="Agenda"><textarea name="description" className="field" maxLength={2000} /></Field>
            <p className="crm-muted">The client of the project you pick sees this in their dashboard. No email or calendar invite is sent.</p>
            <FormFoot busy={busy} onCancel={() => setAdding(false)} save="Schedule" />
          </form>
        )}
      </Modal>
    </div>
  )
}
