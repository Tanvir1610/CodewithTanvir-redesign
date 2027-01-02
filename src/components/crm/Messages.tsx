'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, MessageSquare, Send } from 'lucide-react'
import { Avatar, Empty, Failed, Loading, PageHead, call, showTime, useAction, useApi, useIsAdmin } from './ui'

type Thread = { project_id: string; title: string; client_name: string | null; has_client: boolean; unread: number; last: { content: string; created_at: string; mine: boolean } | null }
type Msg = { id: string; content: string; created_at: string; mine: boolean; sender: string; is_read: boolean }

export function Messages({ initial }: { initial: string | null }) {
  const isAdmin = useIsAdmin()
  const [open, setOpen] = useState<string | null>(initial)
  const threads = useApi<{ threads: Thread[] }>('/api/crm/messages', 30_000)
  const chat = useApi<{ messages: Msg[] }>(open ? `/api/crm/messages/${encodeURIComponent(open)}` : null, 15_000)
  const [text, setText] = useState('')
  const { busy, act } = useAction()
  const end = useRef<HTMLDivElement>(null)
  const count = chat.data?.messages.length ?? 0
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [count, open])

  const list = threads.data?.threads ?? []
  const active = list.find(t => t.project_id === open)
  const send = () => {
    const content = text.trim()
    if (!content || !open || busy) return
    void act(async () => {
      await call('/api/crm/messages', 'POST', { project_id: open, content })
      setText('')
      await Promise.all([chat.reload(), threads.reload()])
    })
  }

  return (
    <div className="crm">
      <PageHead title="Messages" sub={isAdmin ? 'One conversation for each project.' : 'Ask anything about your project. We reply here.'} />
      {threads.loading ? <Loading /> : !threads.data ? <Failed error={threads.error ?? ''} retry={threads.reload} /> : !list.length ? (
        <div className="crm-panel"><Empty icon={MessageSquare} title="No conversations yet">
          {isAdmin ? <><span>Conversations belong to a project. Add a project for a client to start one.</span><Link className="btn-solid btn-sm" href="/dashboard/projects">Go to projects</Link></>
            : <span>Your conversation opens with your project. Until then, write to us from the <Link className="crm-link" href="/contact">contact page</Link>.</span>}
        </Empty></div>
      ) : (
        <div className="crm-panel crm-chat" data-open={!!open}>
          <div className="crm-chat-list">
            {list.map(t => (
              <button key={t.project_id} type="button" className="crm-row" aria-current={open === t.project_id} onClick={() => { setOpen(t.project_id); setText('') }}>
                <Avatar name={t.client_name ?? t.title} />
                <span className="crm-row-main">
                  <span className="crm-row-title crm-cut" style={{ display: 'block' }}>{t.title}</span>
                  <span className="crm-muted crm-cut" style={{ display: 'block' }}>{t.last ? `${t.last.mine ? 'You: ' : ''}${t.last.content}` : t.client_name ?? 'No messages yet'}</span>
                </span>
                {t.unread > 0 && open !== t.project_id && <span className="crm-badge" data-tone="info">{t.unread} new</span>}
              </button>
            ))}
          </div>
          <div className="crm-chat-main">
            {!open ? <Empty icon={MessageSquare} title="Pick a conversation" /> : (
              <>
                <div className="crm-panel-head">
                  <button type="button" className="icon-btn crm-chat-back" aria-label="Back to conversations" onClick={() => setOpen(null)}><ArrowLeft size={16} aria-hidden /></button>
                  <div className="crm-row-main"><h2 className="crm-cut">{active?.title ?? 'Conversation'}</h2>{active?.client_name && <div className="crm-muted crm-cut">{active.client_name}</div>}</div>
                  <Link href={`/dashboard/projects/${open}`}>Open project</Link>
                </div>
                <div className="crm-chat-log" role="log" aria-live="polite">
                  {chat.loading ? <Loading rows={3} /> : !chat.data ? <Failed error={chat.error ?? ''} retry={chat.reload} /> : chat.data.messages.length ? chat.data.messages.map(m => (
                    <div key={m.id} className="crm-bubble" data-mine={m.mine}>{m.content}<span className="crm-bubble-meta">{m.mine ? (m.is_read ? 'Seen · ' : '') : `${m.sender} · `}{showTime(m.created_at)}</span></div>
                  )) : <Empty icon={MessageSquare} title="No messages yet" />}
                  <div ref={end} />
                </div>
                {active && !active.has_client && <p className="crm-muted" style={{ padding: '0 18px 10px' }}>This project has no client yet, so nobody else can read this.</p>}
                <form className="crm-chat-form" onSubmit={e => { e.preventDefault(); send() }}>
                  <textarea className="field crm-field" rows={1} maxLength={4000} aria-label="Message" placeholder="Write a message" value={text} onChange={e => setText(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send() } }} />
                  <button type="submit" className="btn-solid btn-sm" disabled={busy || !text.trim()}><Send size={15} aria-hidden /> Send</button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
