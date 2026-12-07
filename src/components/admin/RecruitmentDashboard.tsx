'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  Search, Download, RefreshCw, X, ExternalLink, Send, Eye, EyeOff, Plus, Loader2, ChevronLeft, ChevronRight, Settings2,
} from 'lucide-react'
import { ANSWER_SECTIONS, KNOWN_KEYS } from '@/lib/recruitment/fields'

type Stage = { key: string; label: string; candidate_label: string; sort_order: number; is_terminal: boolean }
type AppRow = {
  id: string; reference_id: string; job_slug: string; full_name: string; email: string; phone: string | null
  city_state: string | null; resume_url: string | null; status: string; candidate_status: string
  candidate_status_published_at: string | null; submitted_at: string; updated_at: string
}
type Detail = {
  application: AppRow & { linkedin_url: string | null; github_url: string | null; portfolio_url: string | null; answers: Record<string, string | string[]> }
  notes: { id: string; author_email: string; note: string; created_at: string }[]
  history: { id: string; field: string; from_status: string | null; to_status: string; changed_by: string; created_at: string }[]
}
type ListResponse = { applications: AppRow[]; total: number; page: number; pageSize: number; counts: Record<string, number>; stages: Stage[] }

const fmt = (iso: string, time = false) => new Date(iso).toLocaleString('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', ...(time ? { hour: '2-digit', minute: '2-digit' } : {}), timeZone: 'Asia/Kolkata',
})

const STAGE_COLORS: Record<string, string> = {
  submitted: '#7d7d88', under_review: '#5b84ff', shortlisted: '#a26bff', interview: '#22d3ee', selected: '#22c55e', rejected: '#f87171',
}
const color = (k: string) => STAGE_COLORS[k] ?? '#f5a623'

function Badge({ stage, stages }: { stage: string; stages: Stage[] }) {
  const s = stages.find(x => x.key === stage)
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, padding: '3px 10px', borderRadius: 999, whiteSpace: 'nowrap',
      color: color(stage), background: `color-mix(in srgb, ${color(stage)} 14%, transparent)`, border: `1px solid color-mix(in srgb, ${color(stage)} 35%, transparent)` }}>
      <span aria-hidden style={{ width: 6, height: 6, borderRadius: '50%', background: color(stage) }} />{s?.label ?? stage}
    </span>
  )
}

/** Only http(s) links are rendered as links — anything else (e.g. javascript:) is shown as text. */
function SafeLink({ href, children }: { href: string | null | undefined; children?: React.ReactNode }) {
  if (!href) return <span style={{ color: 'var(--fg3)' }}>—</span>
  let ok = false
  try { ok = ['http:', 'https:'].includes(new URL(href).protocol) } catch { ok = false }
  if (!ok) return <span style={{ color: 'var(--fg2)', wordBreak: 'break-all' }}>{href}</span>
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="link-underline" style={{ color: 'var(--accent)', display: 'inline-flex', gap: 4, alignItems: 'center', wordBreak: 'break-all' }}>
      {children ?? href} <ExternalLink size={13} aria-hidden />
    </a>
  )
}

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { cache: 'no-store', ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error((data as { error?: string }).error || `Request failed (${res.status})`)
  return data as T
}

export function RecruitmentDashboard({ jobs }: { jobs: { slug: string; title: string }[] }) {
  const [q, setQ] = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')
  const [job, setJob] = useState('')
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<ListResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [stagesOpen, setStagesOpen] = useState(false)

  useEffect(() => { const t = setTimeout(() => setDebouncedQ(q.trim()), 300); return () => clearTimeout(t) }, [q])

  const params = useMemo(() => {
    const p = new URLSearchParams()
    if (debouncedQ) p.set('q', debouncedQ)
    if (job) p.set('job', job)
    if (status) p.set('status', status)
    p.set('sort', sort)
    return p
  }, [debouncedQ, job, status, sort])

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const p = new URLSearchParams(params); p.set('page', String(page))
      setData(await api<ListResponse>(`/api/admin/recruitment/applications?${p}`))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [params, page])

  // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on filter change
  useEffect(() => { load() }, [load])

  const stages = data?.stages ?? []
  const counts = data?.counts ?? {}
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1
  const setFilter = (fn: () => void) => { fn(); setPage(1) }

  return (
    <div>
      {/* Overview */}
      <section aria-label="Overview" style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', marginBottom: 24 }}>
        <button type="button" onClick={() => setFilter(() => setStatus(''))} className="card" aria-pressed={status === ''}
          style={{ padding: '14px 16px', textAlign: 'left', cursor: 'pointer', borderColor: status === '' ? 'var(--fg)' : undefined }}>
          <div style={{ fontSize: 13, color: 'var(--fg3)' }}>Total applicants</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--fg)' }}>{total}</div>
        </button>
        {stages.map(s => (
          <button key={s.key} type="button" onClick={() => setFilter(() => setStatus(status === s.key ? '' : s.key))} className="card" aria-pressed={status === s.key}
            style={{ padding: '14px 16px', textAlign: 'left', cursor: 'pointer', borderColor: status === s.key ? color(s.key) : undefined }}>
            <div style={{ fontSize: 13, color: 'var(--fg3)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span aria-hidden style={{ width: 7, height: 7, borderRadius: '50%', background: color(s.key) }} />{s.key === 'submitted' ? 'New' : s.label}
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--fg)' }}>{counts[s.key] ?? 0}</div>
          </button>
        ))}
      </section>

      {/* Filters */}
      <section aria-label="Filters" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 16 }}>
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <Search size={16} aria-hidden style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--fg3)' }} />
          <label htmlFor="rc-q" className="sr-only">Search by name, email or reference ID</label>
          <input id="rc-q" className="field" placeholder="Search name, email or reference ID" value={q} onChange={e => { setQ(e.target.value); setPage(1) }} style={{ paddingLeft: 38 }} />
        </div>
        <label className="sr-only" htmlFor="rc-job">Position</label>
        <select id="rc-job" className="field" value={job} onChange={e => setFilter(() => setJob(e.target.value))} style={{ flex: '0 1 240px', width: 'auto' }}>
          <option value="">All positions</option>
          {jobs.map(j => <option key={j.slug} value={j.slug}>{j.title}</option>)}
        </select>
        <label className="sr-only" htmlFor="rc-status">Status</label>
        <select id="rc-status" className="field" value={status} onChange={e => setFilter(() => setStatus(e.target.value))} style={{ flex: '0 1 180px', width: 'auto' }}>
          <option value="">All statuses</option>
          {stages.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
        <label className="sr-only" htmlFor="rc-sort">Sort</label>
        <select id="rc-sort" className="field" value={sort} onChange={e => setFilter(() => setSort(e.target.value as 'newest' | 'oldest'))} style={{ flex: '0 1 150px', width: 'auto' }}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
        <button type="button" className="icon-btn" onClick={load} aria-label="Refresh" title="Refresh"><RefreshCw size={16} /></button>
        <button type="button" className="icon-btn" onClick={() => setStagesOpen(true)} aria-label="Manage stages" title="Manage stages"><Settings2 size={16} /></button>
        <a href={`/api/admin/recruitment/export?${params}`} className="btn-ghost btn-sm"><Download size={16} aria-hidden /> Export CSV</a>
      </section>

      {/* List */}
      {error ? (
        <div className="card" role="alert" style={{ padding: 24 }}>
          <p style={{ margin: '0 0 12px', color: 'var(--fg)' }}>{error}</p>
          <button type="button" className="btn-ghost btn-sm" onClick={load}>Try again</button>
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden', borderRadius: 'var(--r)', position: 'relative' }}>
          {loading && <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'color-mix(in srgb, var(--bg) 50%, transparent)', zIndex: 1 }} />}
          <div className="table-scroll">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, minWidth: 760 }}>
              <caption className="sr-only">Applicants</caption>
              <thead>
                <tr style={{ textAlign: 'left', color: 'var(--fg3)', borderBottom: '1px solid var(--border)' }}>
                  {['Candidate', 'Reference', 'Position', 'Submitted', 'Status', 'Candidate sees'].map(h => (
                    <th key={h} scope="col" style={{ padding: '12px 16px', fontWeight: 500, whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data?.applications.length === 0 && !loading && (
                  <tr><td colSpan={6} style={{ padding: 32, textAlign: 'center', color: 'var(--fg2)' }}>
                    {debouncedQ || status || job ? 'No applicants match these filters.' : 'No applications yet. They appear here as soon as someone submits the form.'}
                  </td></tr>
                )}
                {data?.applications.map(a => {
                  const unpublished = a.candidate_status !== a.status
                  return (
                    <tr key={a.id} onClick={() => setOpenId(a.id)} style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--hover-bg)')} onMouseLeave={e => (e.currentTarget.style.background = '')}>
                      <td style={{ padding: '12px 16px' }}>
                        <button type="button" onClick={e => { e.stopPropagation(); setOpenId(a.id) }}
                          style={{ all: 'unset', cursor: 'pointer', color: 'var(--fg)', fontWeight: 600 }}>{a.full_name}</button>
                        <div style={{ color: 'var(--fg3)', fontSize: 13 }}>{a.email}</div>
                      </td>
                      <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--fg2)', whiteSpace: 'nowrap' }}>{a.reference_id}</td>
                      <td style={{ padding: '12px 16px', color: 'var(--fg2)' }}>{jobs.find(j => j.slug === a.job_slug)?.title ?? a.job_slug}</td>
                      <td style={{ padding: '12px 16px', color: 'var(--fg2)', whiteSpace: 'nowrap' }}>{fmt(a.submitted_at)}</td>
                      <td style={{ padding: '12px 16px' }}><Badge stage={a.status} stages={stages} /></td>
                      <td style={{ padding: '12px 16px', color: unpublished ? '#f5a623' : 'var(--fg3)', fontSize: 13, whiteSpace: 'nowrap' }}>
                        {unpublished
                          ? <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><EyeOff size={14} aria-hidden /> Not published</span>
                          : (stages.find(s => s.key === a.candidate_status)?.candidate_label ?? a.candidate_status)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', color: 'var(--fg3)', fontSize: 13, gap: 12, flexWrap: 'wrap' }}>
            <span>{data ? `${data.total} result${data.total === 1 ? '' : 's'}` : 'Loading…'}</span>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button type="button" className="icon-btn" disabled={page <= 1} onClick={() => setPage(p => p - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button>
              <span>Page {page} of {pages}</span>
              <button type="button" className="icon-btn" disabled={page >= pages} onClick={() => setPage(p => p + 1)} aria-label="Next page"><ChevronRight size={16} /></button>
            </div>
          </div>
        </div>
      )}

      {openId && <DetailPanel id={openId} stages={stages} jobs={jobs} onClose={() => setOpenId(null)} onChanged={load} />}
      {stagesOpen && <StagesPanel stages={stages} onClose={() => setStagesOpen(false)} onChanged={load} />}
    </div>
  )
}

// ───────────────────────────── Detail drawer ─────────────────────────────

function Drawer({ title, onClose, children, wide = true }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; prev?.focus() }
  }, [onClose])
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 900 }}>
      <div onClick={onClose} aria-hidden style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)' }} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: wide ? 'min(760px, 100%)' : 'min(480px, 100%)', background: 'var(--bg)', borderLeft: '1px solid var(--border)', overflowY: 'auto', outline: 'none' }}>
        <div style={{ position: 'sticky', top: 0, background: 'var(--bg)', borderBottom: '1px solid var(--border)', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 2 }}>
          <h2 style={{ fontSize: 18, margin: 0, color: 'var(--fg)' }}>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div style={{ padding: 20 }}>{children}</div>
      </div>
    </div>
  )
}

function DetailPanel({ id, stages, jobs, onClose, onChanged }: { id: string; stages: Stage[]; jobs: { slug: string; title: string }[]; onClose: () => void; onChanged: () => void }) {
  const [d, setD] = useState<Detail | null>(null)
  const [err, setErr] = useState('')
  const [nextStatus, setNextStatus] = useState('')
  const [busy, setBusy] = useState<'' | 'status' | 'publish' | 'note'>('')
  const [note, setNote] = useState('')

  const load = useCallback(async () => {
    try {
      const res = await api<Detail>(`/api/admin/recruitment/applications/${id}`)
      setD(res); setNextStatus(res.application.status)
    } catch (e) { setErr((e as Error).message) }
  }, [id])
  // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch
  useEffect(() => { load() }, [load])

  const label = (k: string | null) => (k ? stages.find(s => s.key === k)?.label ?? k : '—')
  const candLabel = (k: string) => stages.find(s => s.key === k)?.candidate_label ?? k

  const saveStatus = async () => {
    if (!d || nextStatus === d.application.status) return
    setBusy('status')
    try {
      await api(`/api/admin/recruitment/applications/${id}`, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) })
      toast.success(`Status set to ${label(nextStatus)} (not yet visible to the candidate)`)
      await load(); onChanged()
    } catch (e) { toast.error((e as Error).message) } finally { setBusy('') }
  }

  const publish = async () => {
    if (!d) return
    const shown = candLabel(d.application.status)
    if (!confirm(`Publish to the candidate?\n\n${d.application.full_name} will see "${shown}" on their status page.`)) return
    setBusy('publish')
    try {
      await api(`/api/admin/recruitment/applications/${id}/publish`, { method: 'POST', body: JSON.stringify({ expectedStatus: d.application.status }) })
      toast.success(`Published: candidate now sees "${shown}"`)
      await load(); onChanged()
    } catch (e) { toast.error((e as Error).message) } finally { setBusy('') }
  }

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!note.trim()) return
    setBusy('note')
    try {
      const { note: n } = await api<{ note: Detail['notes'][number] }>(`/api/admin/recruitment/applications/${id}/notes`, { method: 'POST', body: JSON.stringify({ note }) })
      setD(cur => (cur ? { ...cur, notes: [n, ...cur.notes] } : cur)); setNote('')
    } catch (e2) { toast.error((e2 as Error).message) } finally { setBusy('') }
  }

  const a = d?.application
  const unpublished = a && a.candidate_status !== a.status
  const extraKeys = a ? Object.keys(a.answers ?? {}).filter(k => !KNOWN_KEYS.has(k)) : []

  return (
    <Drawer title={a ? a.full_name : 'Application'} onClose={onClose}>
      {err && <p role="alert" style={{ color: '#f87171' }}>{err}</p>}
      {!a && !err && <p style={{ display: 'flex', gap: 8, color: 'var(--fg2)' }}><Loader2 size={18} className="animate-spin" aria-hidden /> Loading…</p>}
      {a && (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 16 }}>
            <Badge stage={a.status} stages={stages} />
            <span className="chip" style={{ textTransform: 'none', letterSpacing: 0 }}>{a.reference_id}</span>
            <span style={{ fontSize: 13, color: 'var(--fg3)' }}>{jobs.find(j => j.slug === a.job_slug)?.title} · applied {fmt(a.submitted_at, true)}</span>
          </div>

          {/* Contact & links */}
          <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, margin: '0 0 20px' }}>
            {[
              ['Email', <a key="e" href={`mailto:${a.email}`} className="link-underline" style={{ color: 'var(--accent)' }}>{a.email}</a>],
              ['Phone', a.phone ? <a key="p" href={`tel:${a.phone.replace(/[^+\d]/g, '')}`} className="link-underline" style={{ color: 'var(--fg)' }}>{a.phone}</a> : '—'],
              ['City', a.city_state || '—'],
              ['Résumé', <SafeLink key="r" href={a.resume_url}>Open résumé</SafeLink>],
              ['LinkedIn', <SafeLink key="l" href={a.linkedin_url} />],
              ['GitHub', <SafeLink key="g" href={a.github_url} />],
              ['Portfolio', <SafeLink key="pf" href={a.portfolio_url} />],
            ].map(([k, v]) => (
              <div key={k as string}><dt style={{ fontSize: 12, color: 'var(--fg3)' }}>{k}</dt><dd style={{ margin: 0, fontSize: 14, color: 'var(--fg)' }}>{v}</dd></div>
            ))}
          </dl>

          {/* Status workflow */}
          <section className="card" style={{ padding: 16, marginBottom: 20 }} aria-labelledby="wf-title">
            <h3 id="wf-title" style={{ fontSize: 15, margin: '0 0 12px', color: 'var(--fg)' }}>Status</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <label htmlFor="wf-status" className="sr-only">Internal status</label>
              <select id="wf-status" className="field" value={nextStatus} onChange={e => setNextStatus(e.target.value)} style={{ flex: '1 1 200px', width: 'auto' }}>
                {stages.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
              <button type="button" className="btn-solid btn-sm" disabled={busy !== '' || nextStatus === a.status} onClick={saveStatus}>
                {busy === 'status' ? <Loader2 size={16} className="animate-spin" aria-hidden /> : null} Save status
              </button>
            </div>
            <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--fg2)' }}>
                <Eye size={14} aria-hidden style={{ verticalAlign: '-2px' }} /> Candidate sees: <strong style={{ color: 'var(--fg)' }}>{candLabel(a.candidate_status)}</strong>
                {a.candidate_status_published_at && <> · since {fmt(a.candidate_status_published_at)}</>}
              </p>
              {unpublished && (
                <button type="button" className="btn-ghost btn-sm" disabled={busy !== ''} onClick={publish}>
                  {busy === 'publish' ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Send size={16} aria-hidden />}
                  Publish &ldquo;{candLabel(a.status)}&rdquo; to candidate
                </button>
              )}
            </div>
          </section>

          {/* Notes */}
          <section style={{ marginBottom: 24 }} aria-labelledby="notes-title">
            <h3 id="notes-title" style={{ fontSize: 15, margin: '0 0 10px', color: 'var(--fg)' }}>Private notes <span style={{ color: 'var(--fg3)', fontWeight: 400, fontSize: 13 }}>· never shown to the candidate</span></h3>
            <form onSubmit={addNote} style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
              <label htmlFor="note" className="sr-only">Add a note</label>
              <textarea id="note" className="field" rows={3} maxLength={5000} placeholder="Add a note for the team…" value={note} onChange={e => setNote(e.target.value)} style={{ minHeight: 80 }} />
              <button type="submit" className="btn-ghost btn-sm" disabled={busy !== '' || !note.trim()} style={{ justifySelf: 'start' }}>
                {busy === 'note' ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Plus size={16} aria-hidden />} Add note
              </button>
            </form>
            {d.notes.length === 0 ? <p style={{ fontSize: 14, color: 'var(--fg3)', margin: 0 }}>No notes yet.</p> : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
                {d.notes.map(n => (
                  <li key={n.id} className="card" style={{ padding: '10px 14px' }}>
                    <p style={{ margin: '0 0 4px', fontSize: 14, color: 'var(--fg)', whiteSpace: 'pre-wrap' }}>{n.note}</p>
                    <p style={{ margin: 0, fontSize: 12, color: 'var(--fg3)' }}>{n.author_email} · {fmt(n.created_at, true)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Answers */}
          <section aria-labelledby="ans-title" style={{ marginBottom: 24 }}>
            <h3 id="ans-title" style={{ fontSize: 15, margin: '0 0 10px', color: 'var(--fg)' }}>Application answers</h3>
            {ANSWER_SECTIONS.map(sec => {
              const fields = sec.fields.filter(([k]) => a.answers?.[k] !== undefined && a.answers[k] !== '')
              if (!fields.length) return null
              return (
                <details key={sec.title} open className="faq-item" style={{ marginBottom: 8 }}>
                  <summary style={{ padding: '12px 16px', fontSize: 15 }}>{sec.title}</summary>
                  <dl style={{ margin: 0, padding: '0 16px 14px', display: 'grid', gap: 12 }}>
                    {fields.map(([k, l]) => {
                      const v = a.answers[k]
                      return (
                        <div key={k}>
                          <dt style={{ fontSize: 12, color: 'var(--fg3)' }}>{l}</dt>
                          <dd style={{ margin: 0, fontSize: 14, color: 'var(--fg)', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{Array.isArray(v) ? v.join(', ') : v}</dd>
                        </div>
                      )
                    })}
                  </dl>
                </details>
              )
            })}
            {extraKeys.length > 0 && (
              <details className="faq-item"><summary style={{ padding: '12px 16px', fontSize: 15 }}>Other</summary>
                <dl style={{ margin: 0, padding: '0 16px 14px', display: 'grid', gap: 12 }}>
                  {extraKeys.map(k => <div key={k}><dt style={{ fontSize: 12, color: 'var(--fg3)' }}>{k}</dt><dd style={{ margin: 0, fontSize: 14, color: 'var(--fg)', whiteSpace: 'pre-wrap' }}>{String(a.answers[k])}</dd></div>)}
                </dl>
              </details>
            )}
          </section>

          {/* History */}
          <section aria-labelledby="hist-title">
            <h3 id="hist-title" style={{ fontSize: 15, margin: '0 0 10px', color: 'var(--fg)' }}>History</h3>
            <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6, fontSize: 13, color: 'var(--fg2)' }}>
              {d.history.map(h => (
                <li key={h.id}>
                  {fmt(h.created_at, true)} — {h.field === 'candidate_status' ? <>published <strong style={{ color: 'var(--fg)' }}>{candLabel(h.to_status)}</strong> to candidate</>
                    : h.from_status ? <>{label(h.from_status)} → <strong style={{ color: 'var(--fg)' }}>{label(h.to_status)}</strong></> : <>application <strong style={{ color: 'var(--fg)' }}>{label(h.to_status).toLowerCase()}</strong></>}
                  {' '}<span style={{ color: 'var(--fg3)' }}>by {h.changed_by}</span>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </Drawer>
  )
}

// ───────────────────────────── Stage management ─────────────────────────────

function StagesPanel({ stages, onClose, onChanged }: { stages: Stage[]; onClose: () => void; onChanged: () => void }) {
  const [labelText, setLabelText] = useState('')
  const [candidateLabel, setCandidateLabel] = useState('')
  const [afterKey, setAfterKey] = useState(stages.filter(s => !s.is_terminal).at(-1)?.key ?? 'submitted')
  const [isTerminal, setIsTerminal] = useState(false)
  const [busy, setBusy] = useState(false)

  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await api('/api/admin/recruitment/stages', { method: 'POST', body: JSON.stringify({ label: labelText, candidateLabel: candidateLabel || labelText, afterKey, isTerminal }) })
      toast.success(`Stage "${labelText}" added`)
      setLabelText(''); setCandidateLabel(''); onChanged()
    } catch (e2) { toast.error((e2 as Error).message) } finally { setBusy(false) }
  }

  return (
    <Drawer title="Pipeline stages" onClose={onClose} wide={false}>
      <ol style={{ listStyle: 'none', padding: 0, margin: '0 0 24px', display: 'grid', gap: 8 }}>
        {stages.map(s => (
          <li key={s.key} className="card" style={{ padding: '10px 14px', display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
            <span><Badge stage={s.key} stages={stages} /></span>
            <span style={{ fontSize: 13, color: 'var(--fg3)', textAlign: 'right' }}>Candidate sees: {s.candidate_label}{s.is_terminal ? ' · final' : ''}</span>
          </li>
        ))}
      </ol>
      <form onSubmit={add} className="card" style={{ padding: 16, display: 'grid', gap: 12 }}>
        <h3 style={{ fontSize: 15, margin: 0, color: 'var(--fg)' }}>Add a stage</h3>
        <div><label htmlFor="st-label" className="field-label">Name (for recruiters)</label>
          <input id="st-label" className="field" required maxLength={40} placeholder="e.g. Assignment" value={labelText} onChange={e => setLabelText(e.target.value)} /></div>
        <div><label htmlFor="st-cand" className="field-label">What the candidate sees</label>
          <input id="st-cand" className="field" maxLength={60} placeholder="e.g. Assignment Sent" value={candidateLabel} onChange={e => setCandidateLabel(e.target.value)} /></div>
        <div><label htmlFor="st-after" className="field-label">Place after</label>
          <select id="st-after" className="field" value={afterKey} onChange={e => setAfterKey(e.target.value)}>
            {stages.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select></div>
        <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, color: 'var(--fg)' }}>
          <input type="checkbox" checked={isTerminal} onChange={e => setIsTerminal(e.target.checked)} style={{ width: 18, height: 18 }} /> Final outcome (like Selected / Rejected)
        </label>
        <button type="submit" className="btn-solid btn-sm" disabled={busy || labelText.trim().length < 2}>
          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Plus size={16} aria-hidden />} Add stage
        </button>
      </form>
    </Drawer>
  )
}
