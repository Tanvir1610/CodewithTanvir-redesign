'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ExternalLink, FolderOpen, MessageSquare, Plus, Trash2 } from 'lucide-react'
import { PRIORITIES, PROJECT_STATUSES, formatInr, type Project, type Task } from '@/lib/crm/core'
import { Badge, Empty, Failed, Field, FormFoot, Loading, Modal, PageHead, Panel, Progress, Tabs, call, fields, label, showDay, useAction, useApi, useIsAdmin } from './ui'

export type ProjectRow = Project & { client_name: string | null }
type ClientOption = { id: string; full_name: string | null; email: string }

export function ProjectForm({ open, onClose, onSaved, project, clientId }: { open: boolean; onClose: () => void; onSaved: (id: string) => void; project?: Project; clientId?: string }) {
  const { busy, act } = useAction()
  const clients = useApi<{ clients: ClientOption[] }>(open ? '/api/crm/clients' : null)
  return (
    <Modal open={open} onClose={onClose} title={project ? 'Edit project' : 'New project'}>
      {clients.loading ? <Loading rows={3} /> : !clients.data ? <Failed error={clients.error ?? ''} retry={clients.reload} /> : (
        <form className="crm-form" onSubmit={e => {
          const f = fields(e)
          void act(async () => {
            const r = await call<{ id?: string }>(project ? `/api/crm/projects/${project.id}` : '/api/crm/projects', project ? 'PATCH' : 'POST', f.progress === undefined ? f : { ...f, progress: Number(f.progress) })
            onSaved(project?.id ?? r.id ?? '')
          }, project ? 'Project saved' : 'Project added')
        }}>
          <Field name="Project name" required><input name="title" className="field" required maxLength={160} defaultValue={project?.title} /></Field>
          <Field name="Client">
            <select name="client_id" className="field" defaultValue={project?.client_id ?? clientId ?? ''}>
              <option value="">No client yet</option>
              {clients.data.clients.map(c => <option key={c.id} value={c.id}>{c.full_name ? `${c.full_name} (${c.email})` : c.email}</option>)}
            </select>
          </Field>
          <Field name="Description"><textarea name="description" className="field" maxLength={4000} defaultValue={project?.description ?? ''} /></Field>
          <div className="crm-two">
            <Field name="Status"><select name="status" className="field" defaultValue={project?.status ?? 'pending'}>{PROJECT_STATUSES.map(s => <option key={s} value={s}>{label(s)}</option>)}</select></Field>
            <Field name="Priority"><select name="priority" className="field" defaultValue={project?.priority ?? 'medium'}>{PRIORITIES.map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}</select></Field>
            <Field name="Start date"><input name="start_date" type="date" className="field" defaultValue={project?.start_date ?? ''} /></Field>
            <Field name="Deadline"><input name="end_date" type="date" className="field" defaultValue={project?.end_date ?? ''} /></Field>
            <Field name="Budget (₹)"><input name="budget" inputMode="decimal" className="field" defaultValue={project?.budget ?? ''} /></Field>
            <Field name="Progress (%)"><input name="progress" type="number" min={0} max={100} className="field" defaultValue={project?.progress ?? 0} /></Field>
            <Field name="Live link"><input name="live_url" className="field" defaultValue={project?.live_url ?? ''} /></Field>
            <Field name="Code link"><input name="repository_url" className="field" defaultValue={project?.repository_url ?? ''} /></Field>
          </div>
          <Field name="Tools used, separated by commas"><input name="tech_stack" className="field" defaultValue={project?.tech_stack?.join(', ') ?? ''} /></Field>
          <p className="crm-muted">Once a project has steps, progress is counted from the steps that are done.</p>
          <FormFoot busy={busy} onCancel={onClose} save={project ? 'Save project' : 'Add project'} />
        </form>
      )}
    </Modal>
  )
}

const FILTERS = [['open', 'Open'], ['completed', 'Completed'], ['all', 'All']] as const

export function Projects() {
  const isAdmin = useIsAdmin()
  const router = useRouter()
  const { data, error, loading, reload } = useApi<{ projects: ProjectRow[] }>('/api/crm/projects')
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>('open')
  const [search, setSearch] = useState('')
  const [adding, setAdding] = useState(false)
  const list = (data?.projects ?? []).filter(p =>
    (filter === 'all' || (filter === 'completed') === (p.status === 'completed')) &&
    `${p.title} ${p.client_name ?? ''}`.toLowerCase().includes(search.trim().toLowerCase()))

  return (
    <div className="crm">
      <PageHead title="Projects" sub={isAdmin ? 'Every client project, with its progress and deadline.' : 'How your projects are coming along.'}>
        {isAdmin && <button type="button" className="btn-solid btn-sm" onClick={() => setAdding(true)}><Plus size={16} aria-hidden /> New project</button>}
      </PageHead>
      {loading ? <Loading /> : !data ? <Failed error={error ?? ''} retry={reload} /> : (
        <>
          <div className="crm-actions">
            <Tabs name="Show" value={filter} onChange={setFilter} items={FILTERS} />
            <input className="field crm-field" style={{ width: 'min(260px, 100%)' }} type="search" aria-label="Search projects" placeholder="Search projects" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {list.length ? (
            <div className="crm-grid">
              {list.map(p => (
                <Link key={p.id} href={`/dashboard/projects/${p.id}`} className="crm-tile">
                  <div><Badge status={p.status} /></div>
                  <div><div className="crm-tile-title">{p.title}</div>{p.client_name && <div className="crm-muted">{p.client_name}</div>}</div>
                  <Progress value={p.progress} name={p.title} />
                  <div className="crm-muted">{p.end_date ? `Due ${showDay(p.end_date)}` : 'No deadline set'}</div>
                </Link>
              ))}
            </div>
          ) : (
            <Panel><Empty icon={FolderOpen} title={data.projects.length ? 'No project matches' : 'No projects yet'}>
              {!data.projects.length && <span>{isAdmin ? 'Add one and pick its client, and the client sees it in their own dashboard.' : 'Your project shows here once we start.'}</span>}
            </Empty></Panel>
          )}
        </>
      )}
      {isAdmin && <ProjectForm open={adding} onClose={() => setAdding(false)} onSaved={id => { setAdding(false); router.push(`/dashboard/projects/${id}`) }} />}
    </div>
  )
}

export function ProjectDetail({ id }: { id: string }) {
  const isAdmin = useIsAdmin()
  const router = useRouter()
  const { data, error, loading, reload } = useApi<{ project: ProjectRow; tasks: Task[] }>(`/api/crm/projects/${encodeURIComponent(id)}`)
  const { busy, act } = useAction()
  const [editing, setEditing] = useState(false)
  const back = <Link href="/dashboard/projects" className="crm-link" style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><ArrowLeft size={14} aria-hidden /> Projects</Link>
  if (loading) return <div className="crm">{back}<Loading /></div>
  if (!data) return <div className="crm">{back}<Failed error={error ?? ''} retry={reload} /></div>
  const { project: p, tasks } = data
  const change = (fn: () => Promise<unknown>, done?: string) => act(async () => { await fn(); await reload() }, done)

  return (
    <div className="crm">
      {back}
      <PageHead title={p.title} sub={p.client_name ?? undefined}>
        {p.client_id && <Link href={`/dashboard/messages?project=${p.id}`} className="btn-ghost btn-sm"><MessageSquare size={16} aria-hidden /> Messages</Link>}
        {isAdmin && <button type="button" className="btn-solid btn-sm" onClick={() => setEditing(true)}>Edit project</button>}
      </PageHead>
      <div className="crm-cols">
        <div className="crm-stack">
          <Panel title="Progress" action={<Badge status={p.status} />}>
            <div className="crm-pad"><Progress value={p.progress} name={p.title} />{p.description && <p className="crm-text">{p.description}</p>}</div>
          </Panel>
          <Panel title="Steps" action={<span className="crm-muted">{tasks.filter(t => t.status === 'done').length} of {tasks.length} done</span>}>
            {tasks.map(t => (
              <div key={t.id} className="crm-row">
                <input type="checkbox" className="crm-check" id={`t-${t.id}`} checked={t.status === 'done'} disabled={!isAdmin || busy}
                  onChange={e => { const status = e.target.checked ? 'done' : 'todo'; void change(() => call(`/api/crm/tasks/${t.id}`, 'PATCH', { status })) }} />
                <label htmlFor={`t-${t.id}`} className="crm-row-main"><span className={t.status === 'done' ? 'crm-done' : 'crm-row-title'}>{t.title}</span>{t.due_date && t.status !== 'done' && <span className="crm-muted" style={{ display: 'block' }}>Due {showDay(t.due_date)}</span>}</label>
                {isAdmin && <button type="button" className="icon-btn" aria-label={`Remove ${t.title}`} disabled={busy} onClick={() => void change(() => call(`/api/crm/tasks/${t.id}`, 'DELETE'))}><Trash2 size={15} aria-hidden /></button>}
              </div>
            ))}
            {!tasks.length && <Empty icon={FolderOpen} title="No steps yet">{isAdmin && <span>Add the steps of this project, and the client can follow them.</span>}</Empty>}
            {isAdmin && (
              <form className="crm-row crm-form" style={{ display: 'flex', flexWrap: 'wrap' }} onSubmit={e => {
                const form = e.currentTarget, f = fields(e)
                void change(async () => { await call(`/api/crm/projects/${p.id}/tasks`, 'POST', f); form.reset() })
              }}>
                <input name="title" className="field" style={{ flex: '1 1 200px', width: 'auto' }} required maxLength={200} placeholder="Add a step" aria-label="New step" />
                <input name="due_date" type="date" className="field" style={{ flex: '0 1 160px', width: 'auto' }} aria-label="Due date" />
                <button type="submit" className="btn-ghost btn-sm" disabled={busy}>Add step</button>
              </form>
            )}
          </Panel>
        </div>
        <Panel title="Details">
          <div className="crm-pad">
            <dl className="crm-facts">
              <div><dt>Start</dt><dd>{showDay(p.start_date)}</dd></div>
              <div><dt>Deadline</dt><dd>{showDay(p.end_date)}</dd></div>
              {p.budget ? <div><dt>Budget</dt><dd>{formatInr(p.budget)}</dd></div> : null}
              {p.tech_stack?.length ? <div><dt>Tools</dt><dd>{p.tech_stack.join(', ')}</dd></div> : null}
              {p.live_url && <div><dt>Live link</dt><dd><a className="crm-link" href={p.live_url} target="_blank" rel="noopener noreferrer">Open the site <ExternalLink size={12} aria-hidden /></a></dd></div>}
              {p.repository_url && <div><dt>Code</dt><dd><a className="crm-link" href={p.repository_url} target="_blank" rel="noopener noreferrer">Open the code <ExternalLink size={12} aria-hidden /></a></dd></div>}
            </dl>
            {isAdmin && <button type="button" className="crm-link" data-tone="bad" disabled={busy} style={{ justifySelf: 'start' }} onClick={() => {
              if (!window.confirm(`Delete ${p.title}, with its steps and messages? This can't be undone.`)) return
              void act(async () => { await call(`/api/crm/projects/${p.id}`, 'DELETE'); router.push('/dashboard/projects') }, 'Project deleted')
            }}>Delete project</button>}
          </div>
        </Panel>
      </div>
      {isAdmin && <ProjectForm open={editing} project={p} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); void reload() }} />}
    </div>
  )
}
