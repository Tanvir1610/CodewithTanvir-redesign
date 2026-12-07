'use client'

import { useState, useRef, useEffect } from 'react'
import { MessageSquare, X, Send, Bot, User } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Message { role: 'user' | 'assistant'; content: string }

const INITIAL: Message = {
  role: 'assistant',
  content: "Hi! I'm Tanvir's AI assistant. Ask me anything about services, pricing, timelines, or how to start a project. 👋"
}

export function Chatbot() {
  const [open, setOpen]       = useState(false)
  const [input, setInput]     = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<Message[]>([INITIAL])
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    const next: Message[] = [...messages, { role: 'user', content: text }]
    setMessages(next)
    setLoading(true)
    try {
      const res  = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next }),
      })
      const data = await res.json()
      setMessages([...next, { role: 'assistant', content: data.reply ?? 'Sorry, I could not process that.' }])
    } catch {
      setMessages([...next, { role: 'assistant', content: 'Error reaching the AI. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="chatbot-panel"
        style={{ borderRadius: 16,
          position: 'fixed', bottom: 28, right: 28, zIndex: 1000,
          width: 56, height: 56,
          background: open ? 'var(--fg)' : 'var(--bg2)',
          border: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', transition: 'all 0.3s',
          boxShadow: '0 4px 24px rgba(0,0,0,0.4)'
        }}
        aria-label={open ? 'Close chat assistant' : 'Open chat assistant'}
        id="chatbot-trigger"
      >
        <AnimatePresence mode="wait">
          {open
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <X size={18} style={{ color: 'var(--bg)' }} />
              </motion.div>
            : <motion.div key="m" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <MessageSquare size={18} style={{ color: 'var(--fg2)' }} />
              </motion.div>
          }
        </AnimatePresence>
      </button>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            id="chatbot-panel"
            role="dialog"
            aria-label="Chat assistant"
            style={{
              position: 'fixed', bottom: 96, right: 28, zIndex: 999,
              width: 360, maxHeight: 'min(540px, calc(100vh - 140px))', borderRadius: 16, overflow: 'hidden',
              background: 'var(--bg2)', border: '1px solid var(--border)',
              display: 'flex', flexDirection: 'column',
              boxShadow: '0 24px 48px rgba(0,0,0,0.5)'
            }}
          >
            {/* Header */}
            <div style={{
              padding: '14px 16px', borderBottom: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', gap: 10
            }}>
              <div style={{
                width: 28, height: 28, background: 'var(--accent)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Bot size={13} style={{ color: '#fff' }} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--fg)' }}>Tanvir's Assistant</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 1 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#00c87a' }} />
                  <span style={{ fontFamily:"'Space Mono',monospace", fontSize: 11,
                    letterSpacing: '0.15em', color: '#00c87a' }}>ONLINE</span>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {messages.map((msg, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 8, flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                  alignItems: 'flex-start'
                }}>
                  <div style={{
                    width: 24, height: 24, flexShrink: 0,
                    background: msg.role === 'user' ? 'var(--accent)' : 'var(--fg3)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {msg.role === 'user'
                      ? <User size={11} style={{ color: '#fff' }} />
                      : <Bot  size={11} style={{ color: '#fff' }} />
                    }
                  </div>
                  <div style={{
                    maxWidth: '76%', padding: '9px 12px', fontSize: 13, lineHeight: 1.55,
                    background: msg.role === 'user' ? 'var(--accent)' : 'rgba(255,255,255,0.04)',
                    border: '1px solid var(--border)',
                    color: msg.role === 'user' ? '#fff' : 'var(--fg2)',
                  }}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <div style={{ width: 24, height: 24, background: 'var(--fg3)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Bot size={11} style={{ color: '#fff' }} />
                  </div>
                  <div style={{ padding: '9px 14px', background: 'rgba(255,255,255,0.04)',
                    border: '1px solid var(--border)', display: 'flex', gap: 4, alignItems: 'center' }}>
                    {[0,0.18,0.36].map((d,i) => (
                      <div key={i} style={{
                        width: 5, height: 5, borderRadius: '50%', background: 'var(--fg3)',
                        animation: 'float 1.2s ease-in-out infinite', animationDelay: `${d}s`
                      }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{
              borderTop: '1px solid var(--border)',
              display: 'flex', padding: 10, gap: 8
            }}>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                placeholder="Ask me anything..."
                aria-label="Message the assistant"
                style={{
                  flex: 1, padding: '10px 12px', fontSize: 16, borderRadius: 10, minHeight: 44,
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border)', color: 'var(--fg)',
                  outline: 'none', fontFamily: "'Space Grotesk', sans-serif"
                }}
              />
              <button
                type="button"
                onClick={send}
                aria-label="Send message"
                disabled={loading || !input.trim()}
                style={{
                  width: 44, height: 44, borderRadius: 10, background: 'var(--fg)',
                  border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: loading || !input.trim() ? 0.5 : 1,
                  transition: 'opacity 0.2s'
                }}
              >
                <Send size={16} style={{ color: 'var(--bg)' }} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
