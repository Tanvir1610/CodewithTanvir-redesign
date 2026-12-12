'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth, SignInButton } from '@clerk/nextjs'
import { MessageSquare, X, Send, Trash2, LogIn, Mail } from 'lucide-react'
import intentRules from '@/data/chatbot/intent-rules.json'
import type { KbLink } from '@/lib/chatbot/engine'
import { SITE } from '@/lib/site'

/**
 * CodewithTanvir Client Assistant (signed-in clients only).
 *
 * - Signed out: login-required panel with a working sign-in button (returns to the current page).
 * - Signed in: asks /api/chat, which re-checks the Clerk session on the server. Answers come from the local
 *   knowledge base; nothing is sent to a third-party AI service.
 * - History lives only in this component's state: it disappears on refresh and when the user signs out, and is
 *   never stored on the server or in the browser (no localStorage), so nothing can leak between users.
 */

type Message = { id: number; role: 'user' | 'assistant'; text: string; links?: KbLink[]; error?: boolean; retry?: string }

const MAX_LEN = 500
const SUGGESTIONS: string[] = intentRules.suggestions
const WELCOME: Message = {
  id: 0,
  role: 'assistant',
  text: "Hi! I'm the CodewithTanvir Client Assistant. I can answer questions about our company, services, pricing packages, the Errorless product and how to start a project. I answer from information published on this website.",
}

function ReplyLinks({ links }: { links?: KbLink[] }) {
  if (!links?.length) return null
  return (
    <ul className="cb-links">
      {links.map(l => (
        <li key={l.href}>
          {l.href.startsWith('/') ? (
            <Link href={l.href} className="cb-link">{l.label}</Link>
          ) : (
            <a href={l.href} className="cb-link" {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{l.label}</a>
          )}
        </li>
      ))}
    </ul>
  )
}

function Conversation({ inputRef, onSessionLost }: { inputRef: React.RefObject<HTMLInputElement | null>; onSessionLost: () => void }) {
  const [messages, setMessages] = useState<Message[]>([WELCOME])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')
  const nextId = useRef(1)
  const busy = useRef(false) // set synchronously: React state would not block two clicks in the same tick
  const logRef = useRef<HTMLDivElement>(null)

  const scrollDown = () => requestAnimationFrame(() => { const el = logRef.current; if (el) el.scrollTop = el.scrollHeight })
  const push = (m: Omit<Message, 'id'>) => setMessages(prev => [...prev, { ...m, id: nextId.current++ }])

  async function ask(textRaw: string, isRetry = false) {
    const text = textRaw.trim()
    if (busy.current) return
    if (!text) { setNotice('Please type a question first.'); return }
    busy.current = true
    setNotice('')
    if (!isRetry) { push({ role: 'user', text }); setInput('') }
    setLoading(true); scrollDown()
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: text }) })
      if (res.status === 401) { onSessionLost(); return }
      const data = await res.json().catch(() => ({}))
      if (res.ok && data?.reply?.text) {
        setMessages(prev => [...prev.filter(m => !(m.error && m.retry === text)), { id: nextId.current++, role: 'assistant', text: data.reply.text, links: data.reply.links }])
      } else {
        push({ role: 'assistant', error: true, retry: text, text: data?.error || 'Something went wrong. Please try again, or email us if it keeps happening.' })
      }
    } catch {
      push({ role: 'assistant', error: true, retry: text, text: "I couldn't reach the server. Please check your connection and try again." })
    } finally {
      busy.current = false
      setLoading(false); scrollDown()
    }
  }

  const hasChatted = messages.length > 1

  return (
    <>
      <div ref={logRef} className="cb-log" role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation">
        {messages.map(m => (
          <div key={m.id} className="cb-row" data-role={m.role}>
            <div className="cb-msg" data-role={m.role} data-error={m.error || undefined}>
              <p>{m.text}</p>
              <ReplyLinks links={m.links} />
              {m.error && m.retry && (
                <button type="button" className="cb-retry" onClick={() => ask(m.retry!, true)} disabled={loading}>Try again</button>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="cb-row" data-role="assistant" role="status" aria-label="The assistant is typing">
            <div className="cb-msg cb-typing" data-role="assistant" aria-hidden><span /><span /><span /></div>
          </div>
        )}
        {!hasChatted && (
          <div className="cb-suggest" role="group" aria-label="Suggested questions">
            {SUGGESTIONS.map(s => <button key={s} type="button" className="cb-chip" onClick={() => ask(s)} disabled={loading}>{s}</button>)}
          </div>
        )}
      </div>

      <form className="cb-form" onSubmit={e => { e.preventDefault(); void ask(input) }} noValidate>
        {notice && <p className="cb-notice" role="alert">{notice}</p>}
        <div className="cb-inputrow">
          <label htmlFor="cb-input" className="sr-only">Your question</label>
          <input
            id="cb-input" ref={inputRef} data-autofocus className="cb-input" type="text" value={input} maxLength={MAX_LEN}
            onChange={e => { setInput(e.target.value); if (notice) setNotice('') }}
            placeholder="Ask about our services…" autoComplete="off" enterKeyHint="send"
          />
          <button type="submit" className="cb-send" disabled={loading} aria-label="Send message"><Send size={16} aria-hidden /></button>
        </div>
        <div className="cb-footer">
          <span>Answers come from information on this website.</span>
          {hasChatted && (
            <button type="button" className="cb-clear" onClick={() => { setMessages([WELCOME]); setNotice(''); inputRef.current?.focus() }}>
              <Trash2 size={12} aria-hidden /> Clear conversation
            </button>
          )}
        </div>
      </form>
    </>
  )
}

function SignedOut({ expired, onRetry }: { expired: boolean; onRetry: () => void }) {
  const pathname = usePathname() || '/'
  return (
    <div className="cb-gate">
      <LogIn size={28} aria-hidden />
      <h2 className="cb-gate-title">{expired ? 'Please sign in again' : 'Sign in to chat'}</h2>
      <p>
        {expired ? 'Your session has ended. ' : ''}The client assistant is available to signed-in clients. Sign in to ask about our
        services, pricing packages, Errorless and how to start a project.
      </p>
      <SignInButton mode="modal" forceRedirectUrl={pathname} signUpForceRedirectUrl={pathname}>
        <button type="button" className="btn-solid btn-sm" data-autofocus><LogIn size={16} aria-hidden /> Sign in</button>
      </SignInButton>
      {expired && <button type="button" className="cb-clear" onClick={onRetry}>I&apos;m already signed in, try again</button>}
      <p className="cb-gate-alt">
        Not a client yet? <Link href="/contact" className="cb-link">Contact us</Link> or email{' '}
        <a href={`mailto:${SITE.email}`} className="cb-link"><Mail size={12} aria-hidden /> {SITE.email}</a>
      </p>
    </div>
  )
}

export function Chatbot() {
  const { isLoaded, isSignedIn } = useAuth()
  const [open, setOpen] = useState(false)
  const [expired, setExpired] = useState(false)
  const launcherRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const focusFirst = () => setTimeout(() => panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus(), 30)
  const openPanel = () => { setOpen(true); focusFirst() }
  const closePanel = () => { setOpen(false); launcherRef.current?.focus() }

  const signedIn = isLoaded && isSignedIn && !expired

  return (
    <>
      <button
        ref={launcherRef} type="button" className="cb-launcher" onClick={() => (open ? closePanel() : openPanel())}
        aria-label={open ? 'Close client assistant' : 'Open client assistant'} aria-expanded={open} aria-controls="client-assistant"
      >
        {open ? <X size={22} aria-hidden /> : <MessageSquare size={22} aria-hidden />}
      </button>

      <section
        id="client-assistant" ref={panelRef} className="cb-panel" role="dialog" aria-modal="false" aria-label="CodewithTanvir Client Assistant"
        hidden={!open} onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); closePanel() } }}
      >
        <div className="cb-head">
          <div>
            <h2 className="cb-title">Client Assistant</h2>
            <p className="cb-sub">CodewithTanvir</p>
          </div>
          <button type="button" className="icon-btn" onClick={closePanel} aria-label="Close client assistant"><X size={18} aria-hidden /></button>
        </div>

        {!isLoaded ? (
          <div className="cb-gate" role="status"><p>Loading…</p></div>
        ) : signedIn ? (
          <Conversation inputRef={inputRef} onSessionLost={() => setExpired(true)} />
        ) : (
          <SignedOut expired={expired} onRetry={() => setExpired(false)} />
        )}
      </section>
    </>
  )
}
