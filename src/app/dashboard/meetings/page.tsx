'use client'

import { useEffect, useState } from 'react'
import { useUser }   from '@clerk/nextjs'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, Plus, Video, Clock, Users, ExternalLink, X, CheckCircle2, XCircle } from 'lucide-react'
import { supabase }  from '@/lib/supabase'
import { toast }     from 'sonner'
import { MEETING_STATUS_CONFIG } from '@/types/config'

const inp = { width:'100%', padding:'10px 14px', background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)', color:'var(--fg)', fontSize:13, fontFamily:"'Space Grotesk',sans-serif", outline:'none', boxSizing:'border-box' as const }
const lbl = { fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase' as const, color:'var(--fg3)', display:'block' as const, marginBottom:7 }
const platforms = ['google_meet','zoom','teams','phone','in_person','other']

export default function MeetingsPage() {
  const { user } = useUser()
  const [meetings, setMeetings] = useState<any[]>([])
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading]   = useState(true)
  const [filter, setFilter]     = useState<'all'|'scheduled'|'completed'|'cancelled'>('all')
  const [modal, setModal]       = useState(false)
  const [form, setForm]         = useState({ title:'', description:'', platform:'google_meet', meeting_url:'', start_time:'', end_time:'', project_id:'' })
  const [submitting, setSubmitting] = useState(false)
  const isAdmin = user?.emailAddresses?.[0]?.emailAddress === process.env.NEXT_PUBLIC_ADMIN_EMAIL

  const fetchMeetings = async () => {
    const { data } = await supabase.from('meetings').select('*, projects(title)').order('start_time', { ascending:true })
    setMeetings(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchMeetings()
    supabase.from('projects').select('id, title').then(({ data }) => setProjects(data || []))
    const ch = supabase.channel('meetings-live').on('postgres_changes', { event:'*', schema:'public', table:'meetings' }, fetchMeetings).subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [])

  const createMeeting = async () => {
    if (!form.title || !form.start_time || !form.end_time) return toast.error('Fill required fields')
    setSubmitting(true)
    const { error } = await supabase.from('meetings').insert({ ...form, status:'scheduled', attendees:[], project_id:form.project_id||null, meeting_url:form.meeting_url||null, description:form.description||null })
    if (error) toast.error('Failed to create')
    else { toast.success('Meeting scheduled!'); setModal(false); setForm({ title:'', description:'', platform:'google_meet', meeting_url:'', start_time:'', end_time:'', project_id:'' }) }
    setSubmitting(false)
  }

  const cancel = async (id: string) => {
    await supabase.from('meetings').update({ status:'cancelled' }).eq('id', id)
    toast.success('Meeting cancelled')
  }
  const complete = async (id: string) => {
    await supabase.from('meetings').update({ status:'completed' }).eq('id', id)
    toast.success('Marked as completed')
  }

  const filtered = filter === 'all' ? meetings : meetings.filter(m => m.status === filter)
  const now = new Date()
  const upcoming = meetings.filter(m => new Date(m.start_time) > now && m.status === 'scheduled').length
  const today = meetings.filter(m => m.start_time?.slice(0,10) === now.toISOString().slice(0,10)).length

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:16, marginBottom:24, borderBottom:'1px solid var(--border)', paddingBottom:20 }}>
        <div>
          <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:'clamp(28px,4vw,48px)', color:'var(--fg)', textTransform:'uppercase', lineHeight:0.95 }}>Meetings</h1>
          <p style={{ color:'var(--fg3)', fontSize:12, fontFamily:"'Space Mono',monospace", marginTop:6, letterSpacing:'0.1em' }}>SCHEDULE & TRACK</p>
        </div>
        {isAdmin && (
          <button onClick={()=>setModal(true)} className="btn-solid" style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 20px', fontSize:11 }}>
            <Plus size={13}/> Schedule Meeting
          </button>
        )}
      </div>

      {/* Quick stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(140px, 1fr))', gap:0, border:'1px solid var(--border)', marginBottom:24 }}>
        {[
          { label:'Total',    value:meetings.length,   color:'var(--fg2)' },
          { label:'Upcoming', value:upcoming,           color:'#4f7cff'   },
          { label:'Today',    value:today,              color:'#f5a623'   },
          { label:'Done',     value:meetings.filter(m=>m.status==='completed').length, color:'#00c87a' },
        ].map(({ label, value, color }, i) => (
          <div key={label} style={{ padding:'18px 20px', borderRight: i<3 ? '1px solid var(--border)' : 'none' }}>
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:36, color, lineHeight:1, marginBottom:4 }}>{value}</div>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.18em', textTransform:'uppercase', color:'var(--fg3)' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={{ display:'flex', gap:6, marginBottom:20, flexWrap:'wrap' }}>
        {(['all','scheduled','completed','cancelled'] as const).map(t => (
          <button key={t} onClick={()=>setFilter(t)} style={{ padding:'8px 14px', fontSize: 12, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', cursor:'pointer', border:'1px solid var(--border)', background:filter===t?'var(--fg)':'transparent', color:filter===t?'var(--bg)':'var(--fg2)', transition:'all 0.2s' }}>
            {t}
          </button>
        ))}
      </div>

      {/* Meeting cards */}
      {loading ? (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px,1fr))', gap:16 }}>
          {[...Array(4)].map((_,i) => <div key={i} style={{ height:140, border:'1px solid var(--border)', background:'var(--bg2)' }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign:'center', padding:'64px 20px', border:'1px solid var(--border)' }}>
          <Calendar size={32} style={{ color:'var(--fg3)', margin:'0 auto 12px' }} />
          <p style={{ color:'var(--fg2)' }}>No {filter === 'all' ? '' : filter} meetings</p>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px,1fr))', gap:16 }}>
          <AnimatePresence>
            {filtered.map(m => {
              const sc = MEETING_STATUS_CONFIG[m.status as keyof typeof MEETING_STATUS_CONFIG] || MEETING_STATUS_CONFIG.scheduled
              const start = new Date(m.start_time)
              const dur = Math.round((new Date(m.end_time).getTime() - start.getTime()) / 60000)
              return (
                <motion.div key={m.id} layout initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
                  style={{ border:'1px solid var(--border)', background:'var(--bg2)', padding:20, position:'relative', overflow:'hidden', transition:'border-color 0.3s' }}
                  onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.15)'}
                  onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border)'}>
                  <div style={{ position:'absolute', top:0, left:0, right:0, height:1, background:`linear-gradient(90deg, ${sc.color}, transparent)` }} />
                  
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                    <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                      <div style={{ width:36, height:36, background:sc.bg, border:`1px solid ${sc.border}`, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', flexShrink:0, textAlign:'center' }}>
                        <div style={{ fontSize: 11, color:sc.color, lineHeight:1, textTransform:'uppercase', fontFamily:"'Space Mono',monospace" }}>{start.toLocaleString('en',{month:'short'})}</div>
                        <div style={{ fontSize:16, color:'var(--fg)', fontFamily:"'Bebas Neue',sans-serif", lineHeight:1.1 }}>{start.getDate()}</div>
                      </div>
                      <div>
                        <div style={{ fontWeight:700, fontSize:14, color:'var(--fg)', lineHeight:1.3 }}>{m.title}</div>
                        <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, color:'var(--fg3)', marginTop:2, letterSpacing:'0.1em', textTransform:'uppercase' }}>{m.platform?.replace('_',' ')}</div>
                      </div>
                    </div>
                    <span style={{ fontSize: 11, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', padding:'3px 8px', border:`1px solid ${sc.border}`, background:sc.bg, color:sc.color, flexShrink:0 }}>{sc.label}</span>
                  </div>

                  <div style={{ display:'flex', flexWrap:'wrap', gap:12, fontSize:11, color:'var(--fg3)', marginBottom:12 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                      <Clock size={10}/> {start.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                      <Clock size={10}/> {dur}min
                    </div>
                    {m.projects?.title && <div style={{ display:'flex', alignItems:'center', gap:4 }}><Calendar size={10}/>{m.projects.title}</div>}
                  </div>

                  <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                    {m.meeting_url && (
                      <a href={m.meeting_url} target="_blank" rel="noopener noreferrer" style={{ display:'flex', alignItems:'center', gap:5, fontSize: 12, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--accent)', textDecoration:'none', border:'1px solid rgba(79,124,255,0.3)', padding:'4px 10px' }}>
                        <ExternalLink size={10}/> Join
                      </a>
                    )}
                    {isAdmin && m.status === 'scheduled' && (
                      <>
                        <button onClick={()=>complete(m.id)} style={{ display:'flex', alignItems:'center', gap:5, fontSize: 12, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', color:'#00c87a', border:'1px solid rgba(0,200,122,0.3)', background:'transparent', padding:'4px 10px', cursor:'pointer' }}>
                          <CheckCircle2 size={10}/> Done
                        </button>
                        <button onClick={()=>cancel(m.id)} style={{ display:'flex', alignItems:'center', gap:5, fontSize: 12, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', color:'#ff4d4d', border:'1px solid rgba(255,77,77,0.3)', background:'transparent', padding:'4px 10px', cursor:'pointer' }}>
                          <XCircle size={10}/> Cancel
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            style={{ position:'fixed', inset:0, zIndex:500, display:'flex', alignItems:'center', justifyContent:'center', padding:20, background:'rgba(0,0,0,0.7)', backdropFilter:'blur(8px)' }}
            onClick={e=>e.target===e.currentTarget&&setModal(false)}>
            <motion.div initial={{ scale:0.95, opacity:0 }} animate={{ scale:1, opacity:1 }} exit={{ scale:0.95, opacity:0 }}
              style={{ width:'100%', maxWidth:480, background:'var(--bg2)', border:'1px solid var(--border)', padding:28, position:'relative', maxHeight:'90vh', overflowY:'auto' }}>
              <button onClick={()=>setModal(false)} style={{ position:'absolute', top:16, right:16, background:'none', border:'none', color:'var(--fg3)', cursor:'pointer' }}><X size={16}/></button>
              <h2 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:28, color:'var(--fg)', marginBottom:20 }}>Schedule Meeting</h2>
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                <div><label style={lbl}>Title *</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Meeting title" style={inp} /></div>
                <div><label style={lbl}>Description</label><textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={2} placeholder="Agenda..." style={{ ...inp, resize:'vertical' }} /></div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  <div><label style={lbl}>Start *</label><input type="datetime-local" value={form.start_time} onChange={e=>setForm({...form,start_time:e.target.value})} style={inp} /></div>
                  <div><label style={lbl}>End *</label><input type="datetime-local" value={form.end_time} onChange={e=>setForm({...form,end_time:e.target.value})} style={inp} /></div>
                </div>
                <div>
                  <label style={lbl}>Platform</label>
                  <select value={form.platform} onChange={e=>setForm({...form,platform:e.target.value})} style={{ ...inp, cursor:'pointer' }}>
                    {platforms.map(p=><option key={p} value={p} style={{ background:'#0f0f0f' }}>{p.replace('_',' ').toUpperCase()}</option>)}
                  </select>
                </div>
                <div><label style={lbl}>Meeting URL</label><input value={form.meeting_url} onChange={e=>setForm({...form,meeting_url:e.target.value})} placeholder="https://meet.google.com/..." style={inp} /></div>
                <div>
                  <label style={lbl}>Project</label>
                  <select value={form.project_id} onChange={e=>setForm({...form,project_id:e.target.value})} style={{ ...inp, cursor:'pointer' }}>
                    <option value="" style={{ background:'#0f0f0f' }}>No project</option>
                    {projects.map(p=><option key={p.id} value={p.id} style={{ background:'#0f0f0f' }}>{p.title}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display:'flex', gap:10, marginTop:22 }}>
                <button onClick={()=>setModal(false)} className="btn-ghost" style={{ flex:1, padding:'11px 0', textAlign:'center' }}>Cancel</button>
                <button onClick={createMeeting} disabled={submitting} className="btn-solid" style={{ flex:1, padding:'11px 0', textAlign:'center', opacity:submitting?0.6:1 }}>
                  {submitting ? 'Scheduling...' : 'Schedule'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
