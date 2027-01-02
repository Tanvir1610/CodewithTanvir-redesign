'use client'

import Link from 'next/link'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { Bell } from 'lucide-react'
import type { Notice } from '@/lib/crm/core'
import { call, showTime, useApi } from './ui'

/** Latest updates in the header. Opening it marks them as read. */
export function NoticeBell() {
  const { data, reload } = useApi<{ notices: Notice[] }>('/api/crm/notifications', 60_000)
  const list = data?.notices ?? []
  const unread = list.filter(n => !n.is_read).length
  return (
    <Menu.Root onOpenChange={open => { if (!open && unread) void call('/api/crm/notifications', 'PATCH', {}).then(reload, () => undefined) }}>
      <Menu.Trigger asChild>
        <button type="button" className="icon-btn crm-bell" aria-label={unread ? `Updates, ${unread} new` : 'Updates'}><Bell size={17} aria-hidden />{unread > 0 && <span className="crm-dot" aria-hidden>{unread > 9 ? '9+' : unread}</span>}</button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content className="crm-menu" align="end" sideOffset={8}>
          {list.length ? list.slice(0, 8).map(n => (
            <Menu.Item key={n.id} asChild><Link className="crm-menu-item" href={n.action_url?.startsWith('/dashboard') ? n.action_url : '/dashboard'}><strong>{n.title}</strong>{n.message} · {showTime(n.created_at)}</Link></Menu.Item>
          )) : <div className="crm-menu-item">No updates yet</div>}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}
