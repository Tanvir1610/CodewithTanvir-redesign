'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import * as Dialog from '@radix-ui/react-dialog'
import { X, type LucideIcon } from 'lucide-react'
import { toast } from 'sonner'

/* ---------- who is looking ---------- */

const AdminContext = createContext(false)
/** Set from the server-side admin check in dashboard/layout.tsx. It only changes what is shown; every API checks again. */
export const AdminProvider = AdminContext.Provider
export const useIsAdmin = () => useContext(AdminContext)

/* ---------- talking to /api/crm ---------- */

export async function call<T>(url: string, method: 'GET' | 'POST' | 'PATCH' | 'DELETE' = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method, cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || data === null) throw new Error((data as { error?: string } | null)?.error || 'Could not reach the server. Please try again.')
  return data as T
}

const reason = (err: unknown) => err instanceof Error ? err.message : 'Something went wrong'

/** Loads a URL, keeps the last good answer while refreshing, and can refresh itself while the tab is open. */
export function useApi<T>(url: string | null, everyMs = 0) {
  const [state, setState] = useState<{ url: string | null; data: T | null; error: string | null }>({ url: null, data: null, error: null })
  const current = useRef(url)

  const reload = useCallback(async () => {
    if (!url) return
    try {
      const data = await call<T>(url)
      if (current.current === url) setState({ url, data, error: null })
    } catch (err) {
      if (current.current === url) setState(s => ({ url, data: s.url === url ? s.data : null, error: reason(err) }))
    }
  }, [url])

  useEffect(() => {
    current.current = url
    void reload()
    if (!everyMs) return
    const t = setInterval(() => { if (document.visibilityState === 'visible') void reload() }, everyMs)
    return () => clearInterval(t)
  }, [url, reload, everyMs])

  const fresh = state.url === url
  return { data: fresh ? state.data : null, error: fresh ? state.error : null, loading: !!url && (!fresh || (!state.data && !state.error)), reload }
}

/** Runs a change once at a time and reports how it went. Returns true when it worked. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const act = useCallback(async (fn: () => Promise<unknown>, done?: string) => {
    setBusy(true)
    try { await fn(); if (done) toast.success(done); return true }
    catch (err) { toast.error(reason(err)); return false }
    finally { setBusy(false) }
  }, [])
  return { busy, act }
}

/** Form fields by name, as plain strings. */
export const fields = (e: FormEvent<HTMLFormElement>): Record<string, string> => {
  e.preventDefault()
  return Object.fromEntries([...new FormData(e.currentTarget).entries()].map(([k, v]) => [k, String(v)]))
}

/* ---------- words and dates ---------- */

export type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'alt' | 'off'
const LABELS: Record<string, [string, Tone]> = {
  pending: ['Not started', 'off'], in_progress: ['In progress', 'info'], review: ['In review', 'alt'], completed: ['Completed', 'ok'], paused: ['Paused', 'warn'],
  scheduled: ['Scheduled', 'info'], ongoing: ['Happening now', 'ok'], cancelled: ['Cancelled', 'off'],
  paid: ['Paid', 'ok'], overdue: ['Overdue', 'bad'], refunded: ['Refunded', 'alt'],
  new: ['New', 'info'], contacted: ['Contacted', 'alt'], proposal: ['Proposal sent', 'warn'], won: ['Won', 'ok'], lost: ['Lost', 'off'],
  unpaid: ['Unpaid', 'warn'],
}
export const label = (key: string) => LABELS[key]?.[0] ?? key.replace(/_/g, ' ')

/** A plain date (YYYY-MM-DD) has no time zone, so it is shown as written. */
export const showDay = (d: string | null | undefined) => d
  ? new Date(d.length === 10 ? `${d}T00:00:00Z` : d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', ...(d.length === 10 ? { timeZone: 'UTC' } : {}) })
  : '—'
export const showTime = (d: string) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

/* ---------- pieces ---------- */

export function PageHead({ title, sub, children }: { title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="crm-head">
      <div style={{ minWidth: 0 }}><h1>{title}</h1>{sub && <p className="crm-sub">{sub}</p>}</div>
      {children && <div className="crm-actions crm-noprint">{children}</div>}
    </div>
  )
}

export function Panel({ title, action, children }: { title?: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="crm-panel">
      {title && <div className="crm-panel-head"><h2>{title}</h2>{action}</div>}
      {children}
    </section>
  )
}

export function Stat({ name, value, hint, bad, href }: { name: string; value: ReactNode; hint?: string; bad?: boolean; href?: string }) {
  const inner = (
    <>
      <div className="crm-stat-label">{name}</div>
      <div className="crm-stat-value">{value}</div>
      {hint && <div className="crm-stat-hint" data-tone={bad ? 'bad' : undefined}>{hint}</div>}
    </>
  )
  return href ? <Link href={href} className="crm-stat">{inner}</Link> : <div className="crm-stat">{inner}</div>
}

export function Badge({ status }: { status: string }) {
  return <span className="crm-badge" data-tone={LABELS[status]?.[1] ?? 'off'}>{label(status)}</span>
}

export function Progress({ value, name }: { value: number; name: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value || 0)))
  return (
    <div className="crm-progress">
      <div className="crm-track" role="progressbar" aria-label={`Progress of ${name}`} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
        <span className="crm-fill" style={{ width: `${v}%` }} />
      </div>
      <span className="crm-muted crm-num">{v}%</span>
    </div>
  )
}

export function Avatar({ name }: { name: string | null | undefined }) {
  return <span className="crm-avatar" aria-hidden>{(name || '?').trim().charAt(0).toUpperCase()}</span>
}

export function Empty({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return <div className="crm-empty"><Icon size={26} aria-hidden /><strong>{title}</strong>{children}</div>
}

export function Loading({ rows = 4 }: { rows?: number }) {
  return <div className="crm-stack" role="status" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <div key={i} className="crm-skel" />)}</div>
}

export function Failed({ error, retry }: { error: string; retry: () => void }) {
  return (
    <div className="crm-panel"><div className="crm-empty" role="alert">
      <strong>This didn&apos;t load</strong><span>{error}</span>
      <button type="button" className="btn-ghost btn-sm" onClick={retry}>Try again</button>
    </div></div>
  )
}

export function Tabs<T extends string>({ value, onChange, items, name }: { value: T; onChange: (v: T) => void; items: readonly (readonly [T, string])[]; name: string }) {
  return (
    <div className="crm-tabs" role="group" aria-label={name}>
      {items.map(([key, text]) => <button key={key} type="button" className="crm-tab" aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>)}
    </div>
  )
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return (
    <Dialog.Root open={open} onOpenChange={o => { if (!o) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="crm-overlay" />
        <Dialog.Content className="crm-modal" aria-describedby={undefined}>
          <div className="crm-modal-head">
            <Dialog.Title className="crm-modal-title">{title}</Dialog.Title>
            <Dialog.Close asChild><button type="button" className="icon-btn" aria-label="Close"><X size={18} aria-hidden /></button></Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function Field({ name, required, children }: { name: string; required?: boolean; children: ReactNode }) {
  return <label style={{ display: 'block' }}><span className="field-label">{name}{required && <span className="req"> *</span>}</span>{children}</label>
}

export function FormFoot({ busy, onCancel, save }: { busy: boolean; onCancel: () => void; save: string }) {
  return (
    <div className="crm-modal-foot">
      <button type="button" className="btn-ghost btn-sm" onClick={onCancel}>Cancel</button>
      <button type="submit" className="btn-solid btn-sm" disabled={busy}>{busy ? 'Saving…' : save}</button>
    </div>
  )
}
