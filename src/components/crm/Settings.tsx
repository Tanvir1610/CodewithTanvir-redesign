'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useClerk } from '@clerk/nextjs'
import { Bell } from 'lucide-react'
import type { Notice } from '@/lib/crm/core'
import { useTheme, type Theme } from '@/components/shared/ThemeToggle'
import { Empty, Failed, Field, Loading, PageHead, Panel, Tabs, call, fields, showTime, useAction, useApi, useIsAdmin } from './ui'

const TABS = [['profile', 'Profile'], ['updates', 'Updates'], ['look', 'Appearance'], ['security', 'Security']] as const
const THEMES = [['dark', 'Dark'], ['light', 'Light']] as const satisfies readonly (readonly [Theme, string])[]
type Mine = { full_name: string | null; email: string; phone: string | null; company: string | null; bio: string | null }

function ProfileForm() {
  const isAdmin = useIsAdmin()
  const { data, error, loading, reload } = useApi<{ profile: Mine }>('/api/crm/profile')
  const { busy, act } = useAction()
  if (loading) return <Loading rows={3} />
  if (!data) return <Failed error={error ?? ''} retry={reload} />
  const p = data.profile
  return (
    <Panel title="Your details"><div className="crm-pad">
      <form className="crm-form" onSubmit={e => { const f = fields(e); void act(async () => { await call('/api/crm/profile', 'PATCH', f); await reload() }, 'Details saved') }}>
        <div className="crm-two">
          <Field name="Name"><input name="full_name" className="field" maxLength={120} defaultValue={p.full_name ?? ''} autoComplete="name" /></Field>
          <Field name="Phone"><input name="phone" type="tel" className="field" maxLength={30} defaultValue={p.phone ?? ''} autoComplete="tel" /></Field>
        </div>
        <Field name="Company"><input name="company" className="field" maxLength={160} defaultValue={p.company ?? ''} autoComplete="organization" /></Field>
        <Field name="About"><textarea name="bio" className="field" maxLength={1000} defaultValue={p.bio ?? ''} /></Field>
        <p className="crm-muted">Signed in as {p.email}{isAdmin ? ', the admin of this site' : ''}. You can change your sign-in email under Security.</p>
        <div><button type="submit" className="btn-solid btn-sm" disabled={busy}>{busy ? 'Saving…' : 'Save details'}</button></div>
      </form>
    </div></Panel>
  )
}

function Updates() {
  const { data, error, loading, reload } = useApi<{ notices: Notice[] }>('/api/crm/notifications')
  const { busy, act } = useAction()
  if (loading) return <Loading rows={3} />
  if (!data) return <Failed error={error ?? ''} retry={reload} />
  return (
    <Panel title="Updates" action={data.notices.some(n => !n.is_read) ? <button type="button" className="crm-link" disabled={busy} onClick={() => void act(async () => { await call('/api/crm/notifications', 'PATCH', {}); await reload() })}>Mark all as read</button> : undefined}>
      {data.notices.length ? data.notices.map(n => (
        <Link key={n.id} href={n.action_url?.startsWith('/dashboard') ? n.action_url : '/dashboard'} className="crm-row"><div className="crm-row-main"><div className="crm-row-title">{n.title}</div><div className="crm-muted">{n.message} · {showTime(n.created_at)}</div></div>{!n.is_read && <span className="crm-badge" data-tone="info">New</span>}</Link>
      )) : <Empty icon={Bell} title="No updates yet"><span>New messages, meetings, invoices and project changes show here.</span></Empty>}
    </Panel>
  )
}

export function Settings({ initial }: { initial?: string }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>(TABS.find(([k]) => k === initial)?.[0] ?? 'profile')
  const [theme, setTheme] = useTheme()
  const { openUserProfile } = useClerk()
  return (
    <div className="crm" style={{ maxWidth: 820 }}>
      <PageHead title="Settings" />
      <div><Tabs name="Settings" value={tab} onChange={setTab} items={TABS} /></div>
      {tab === 'profile' && <ProfileForm />}
      {tab === 'updates' && <Updates />}
      {tab === 'look' && <Panel title="Theme"><div className="crm-pad"><p className="crm-text">This is saved on this device.</p><div><Tabs name="Theme" value={theme} onChange={setTheme} items={THEMES} /></div></div></Panel>}
      {tab === 'security' && (
        <Panel title="Sign-in and security"><div className="crm-pad">
          <p className="crm-text">Change your password or sign-in email, see the devices you are signed in on, and sign out of ones you don&apos;t recognise.</p>
          <div><button type="button" className="btn-solid btn-sm" onClick={() => openUserProfile()}>Manage my account</button></div>
        </div></Panel>
      )}
    </div>
  )
}
