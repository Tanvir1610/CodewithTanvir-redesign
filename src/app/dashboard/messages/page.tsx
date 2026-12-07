'use client'

import { useEffect, useState, useRef } from 'react'
import { useUser }   from '@clerk/nextjs'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, MessageSquare, Search, FolderOpen, Paperclip } from 'lucide-react'
import { supabase }  from '@/lib/supabase'
import { toast }     from 'sonner'

export default function MessagesPage() {
  const { user } = useUser()
  const [projects, setProjects]           = useState<any[]>([])
  const [selectedProject, setSelectedProject] = useState<any>(null)
  const [messages, setMessages]           = useState<any[]>([])
  const [profile, setProfile]             = useState<any>(null)
  const [input, setInput]                 = useState('')
  const [sending, setSending]             = useState(false)
  const [search, setSearch]               = useState('')
  const [mobileView, setMobileView]       = useState<'list'|'chat'>('list')
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => { if (user) { loadProfile(); loadProjects() } }, [user])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior:'smooth' }) }, [messages])

  useEffect(() => {
    if (!selectedProject) return
    loadMessages(selectedProject.id)
    const ch = supabase.channel(`msgs:${selectedProject.id}`)
      .on('postgres_changes', { event:'INSERT', schema:'public', table:'messages', filter:`project_id=eq.${selectedProject.id}` },
        payload => setMessages(prev => [...prev, payload.new]))
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [selectedProject])

  const loadProfile = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('clerk_id', user!.id).single()
    setProfile(data)
  }
  const loadProjects = async () => {
    const { data } = await supabase.from('projects').select('id, title, status').order('updated_at', { ascending:false })
    setProjects(data || [])
  }
  const loadMessages = async (projectId: string) => {
    const { data } = await supabase.from('messages').select('*, profiles(id, full_name, avatar_url, role)').eq('project_id', projectId).order('created_at', { ascending:true })
    setMessages(data || [])
  }
  const sendMessage = async () => {
    if (!input.trim() || !selectedProject || !profile) return
    setSending(true)
    const { error } = await supabase.from('messages').insert({ project_id:selectedProject.id, sender_id:profile.id, content:input.trim(), read:false })
    if (error) toast.error('Failed to send')
    else setInput('')
    setSending(false)
  }

  const filteredProjects = projects.filter(p => p.title.toLowerCase().includes(search.toLowerCase()))

  const selectProject = (p: any) => { setSelectedProject(p); setMobileView('chat') }

  const threadSidebar = (
    <div style={{ width:'100%', borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', height:'100%' }}>
      <div style={{ padding:'16px 16px 12px', borderBottom:'1px solid var(--border)' }}>
        <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:22, color:'var(--fg)', marginBottom:10 }}>Messages</div>
        <div style={{ position:'relative' }}>
          <Search size={12} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'var(--fg3)' }} />
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search projects..." style={{ width:'100%', padding:'8px 10px 8px 30px', background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)', color:'var(--fg)', fontSize:12, outline:'none', fontFamily:"'Space Grotesk',sans-serif", boxSizing:'border-box' as const }} />
        </div>
      </div>
      <div style={{ flex:1, overflowY:'auto' }}>
        {filteredProjects.length === 0 ? (
          <div style={{ padding:24, textAlign:'center' }}>
            <FolderOpen size={24} style={{ color:'var(--fg3)', margin:'0 auto 8px' }} />
            <p style={{ color:'var(--fg3)', fontSize:12 }}>No projects yet</p>
          </div>
        ) : filteredProjects.map(p => (
          <div key={p.id} onClick={()=>selectProject(p)}
            style={{ padding:'14px 16px', borderBottom:'1px solid var(--border)', cursor:'pointer', background: selectedProject?.id===p.id ? 'rgba(79,124,255,0.06)' : 'transparent', borderLeft: selectedProject?.id===p.id ? '2px solid var(--accent)' : '2px solid transparent', transition:'all 0.2s' }}
            onMouseEnter={e=>{ if(selectedProject?.id!==p.id) e.currentTarget.style.background='rgba(255,255,255,0.02)' }}
            onMouseLeave={e=>{ if(selectedProject?.id!==p.id) e.currentTarget.style.background='transparent' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ width:32, height:32, background:'rgba(79,124,255,0.1)', border:'1px solid rgba(79,124,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <FolderOpen size={13} style={{ color:'var(--accent)' }} />
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ color:'var(--fg)', fontSize:13, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.title}</div>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.12em', color:'var(--fg3)', marginTop:2, textTransform:'uppercase' }}>{p.status?.replace('_',' ')}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const chatPanel = (
    <div style={{ flex:1, display:'flex', flexDirection:'column', height:'100%', minWidth:0 }}>
      {!selectedProject ? (
        <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', color:'var(--fg3)' }}>
          <MessageSquare size={32} style={{ marginBottom:12, opacity:0.5 }} />
          <p style={{ fontFamily:"'Space Mono',monospace", fontSize:11, letterSpacing:'0.15em', textTransform:'uppercase' }}>Select a project to start</p>
        </div>
      ) : (
        <>
          {/* Chat header */}
          <div style={{ padding:'14px 20px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', gap:12 }}>
            <button className="lg:hidden" onClick={()=>setMobileView('list')} style={{ background:'none', border:'1px solid var(--border)', color:'var(--fg2)', cursor:'pointer', padding:'4px 10px', fontSize:11, fontFamily:"'Space Mono',monospace" }}>← Back</button>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, fontSize:14, color:'var(--fg)' }}>{selectedProject.title}</div>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, color:'#00c87a', letterSpacing:'0.15em', marginTop:2 }}>
                <span style={{ display:'inline-block', width:6, height:6, borderRadius:'50%', background:'#00c87a', marginRight:5, boxShadow:'0 0 6px rgba(0,200,122,0.6)' }} />
                LIVE
              </div>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex:1, overflowY:'auto', padding:16, display:'flex', flexDirection:'column', gap:10 }}>
            {messages.length === 0 ? (
              <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', color:'var(--fg3)', textAlign:'center' }}>
                <MessageSquare size={24} style={{ marginBottom:8, opacity:0.4 }} />
                <p style={{ fontSize:12 }}>No messages yet. Start the conversation!</p>
              </div>
            ) : messages.map((msg, i) => {
              const isMe = msg.sender_id === profile?.id
              return (
                <motion.div key={msg.id || i} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }}
                  style={{ display:'flex', flexDirection: isMe ? 'row-reverse' : 'row', alignItems:'flex-end', gap:8 }}>
                  <div style={{ width:26, height:26, flexShrink:0, background: isMe ? 'var(--accent)' : 'rgba(255,255,255,0.06)', border:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'center', fontSize: 12, color:'var(--fg)', fontWeight:700 }}>
                    {(msg.profiles?.full_name || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div style={{ maxWidth:'72%', padding:'9px 13px', background: isMe ? 'var(--accent)' : 'rgba(255,255,255,0.04)', border:'1px solid var(--border)', fontSize:13, color: isMe ? '#fff' : 'var(--fg2)', lineHeight:1.55 }}>
                    {!isMe && <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, color:'var(--fg3)', marginBottom:4, letterSpacing:'0.1em' }}>{msg.profiles?.full_name || 'User'}</div>}
                    {msg.content}
                  </div>
                </motion.div>
              )
            })}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <div style={{ borderTop:'1px solid var(--border)', padding:12, display:'flex', gap:8 }}>
            <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&sendMessage()}
              placeholder="Type a message..." style={{ flex:1, padding:'10px 14px', background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)', color:'var(--fg)', fontSize:13, outline:'none', fontFamily:"'Space Grotesk',sans-serif", minWidth:0 }} />
            <button onClick={sendMessage} disabled={sending||!input.trim()} style={{ width:40, height:40, background:'var(--fg)', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', opacity:sending||!input.trim()?0.5:1, flexShrink:0 }}>
              <Send size={14} style={{ color:'var(--bg)' }} />
            </button>
          </div>
        </>
      )}
    </div>
  )

  return (
    <div style={{ height:'calc(100vh - 160px)', display:'flex', border:'1px solid var(--border)', background:'var(--bg2)', overflow:'hidden', minHeight:400 }}>
      {/* Desktop: both panels */}
      <div className="hidden lg:block" style={{ width:240, flexShrink:0, height:'100%' }}>{threadSidebar}</div>
      <div className="hidden lg:flex" style={{ flex:1, flexDirection:'column' as const, height:'100%' }}>{chatPanel}</div>

      {/* Mobile: toggle between list and chat */}
      <div className="lg:hidden" style={{ width:'100%', height:'100%' }}>
        {mobileView === 'list' ? threadSidebar : chatPanel}
      </div>
    </div>
  )
}
