'use client'

import { useEffect, useState } from 'react'
import { useUser }             from '@clerk/nextjs'
import { motion, AnimatePresence } from 'framer-motion'
import { FolderOpen, Plus, Search, Calendar, ArrowUpRight, X } from 'lucide-react'
import { supabase }            from '@/lib/supabase'
import { formatDate, formatCurrency } from '@/lib/utils'
import { toast }               from 'sonner'
import { PROJECT_STATUS_CONFIG, PROJECT_PRIORITY_CONFIG } from '@/types/config'

const inp = {
  width:'100%', padding:'10px 14px', background:'rgba(255,255,255,0.03)',
  border:'1px solid var(--border)', color:'var(--fg)', fontSize:13,
  fontFamily:"'Space Grotesk',sans-serif", outline:'none',
} as React.CSSProperties

export default function ProjectsPage() {
  const { user }   = useUser()
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [filter, setFilter]     = useState('all')
  const [modal, setModal]       = useState(false)
  const [form, setForm]         = useState({ title:'', description:'', priority:'medium', tech_stack:'' })
  const [submitting, setSubmitting] = useState(false)
  const isAdmin = user?.emailAddresses?.[0]?.emailAddress === process.env.NEXT_PUBLIC_ADMIN_EMAIL

  const fetchProjects = async () => {
    const { data } = await supabase.from('projects').select('*').order('created_at', { ascending:false })
    setProjects(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchProjects()
    const ch = supabase.channel('projects-live')
      .on('postgres_changes', { event:'*', schema:'public', table:'projects' }, fetchProjects)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [])

  const createProject = async () => {
    if (!form.title) return toast.error('Title is required')
    setSubmitting(true)
    const { error } = await supabase.from('projects').insert({
      title: form.title, description: form.description || null,
      priority: form.priority, status:'pending', progress:0,
      tech_stack: form.tech_stack ? form.tech_stack.split(',').map(t=>t.trim()).filter(Boolean) : [],
    })
    if (error) toast.error('Failed to create project')
    else { toast.success('Project created!'); setModal(false); setForm({ title:'', description:'', priority:'medium', tech_stack:'' }) }
    setSubmitting(false)
  }

  const filtered = projects.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || p.status === filter
    return matchSearch && matchFilter
  })
  const counts = { all: projects.length, in_progress: projects.filter(p=>p.status==='in_progress').length, completed: projects.filter(p=>p.status==='completed').length, pending: projects.filter(p=>p.status==='pending').length }

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:16, marginBottom:28, borderBottom:'1px solid var(--border)', paddingBottom:24 }}>
        <div>
          <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:'clamp(28px,4vw,48px)', color:'var(--fg)', textTransform:'uppercase', lineHeight:0.95 }}>Projects</h1>
          <p style={{ color:'var(--fg3)', fontSize:12, fontFamily:"'Space Mono',monospace", marginTop:6, letterSpacing:'0.1em' }}>MANAGE & TRACK ALL PROJECTS</p>
        </div>
        {isAdmin && (
          <button onClick={() => setModal(true)} className="btn-solid" style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 20px', fontSize:11 }}>
            <Plus size={13} /> New Project
          </button>
        )}
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:12, marginBottom:24, flexWrap:'wrap' }}>
        <div style={{ position:'relative', flex:1, minWidth:180 }}>
          <Search size={13} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--fg3)' }} />
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search projects..."
            style={{ ...inp, paddingLeft:36 }} />
        </div>
        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
          {[['all',`All (${counts.all})`],['in_progress',`Active (${counts.in_progress})`],['completed',`Done (${counts.completed})`],['pending',`Pending (${counts.pending})`]].map(([key,label]) => (
            <button key={key} onClick={()=>setFilter(key)} style={{
              padding:'8px 14px', fontSize: 12, fontFamily:"'Space Mono',monospace",
              letterSpacing:'0.1em', textTransform:'uppercase', cursor:'pointer',
              border:'1px solid var(--border)',
              background: filter===key ? 'var(--fg)' : 'transparent',
              color: filter===key ? 'var(--bg)' : 'var(--fg2)',
              transition:'all 0.2s', whiteSpace:'nowrap',
            }}>{label}</button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px,1fr))', gap:16 }}>
          {[...Array(6)].map((_,i) => <div key={i} style={{ height:200, border:'1px solid var(--border)', background:'var(--bg2)', animation:'float 2s ease-in-out infinite' }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign:'center', padding:'64px 20px', border:'1px solid var(--border)' }}>
          <FolderOpen size={32} style={{ color:'var(--fg3)', margin:'0 auto 12px' }} />
          <p style={{ color:'var(--fg2)', fontWeight:600 }}>No projects found</p>
          <p style={{ color:'var(--fg3)', fontSize:13, marginTop:4 }}>{search ? 'Try a different search' : isAdmin ? 'Create your first project' : 'No projects assigned yet'}</p>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px,1fr))', gap:16 }}>
          <AnimatePresence mode="popLayout">
            {filtered.map(project => {
              const sc = PROJECT_STATUS_CONFIG[project.status as keyof typeof PROJECT_STATUS_CONFIG] || PROJECT_STATUS_CONFIG.pending
              const pc = PROJECT_PRIORITY_CONFIG[project.priority as keyof typeof PROJECT_PRIORITY_CONFIG] || PROJECT_PRIORITY_CONFIG.medium
              return (
                <motion.div key={project.id} layout initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-12 }}
                  style={{ border:'1px solid var(--border)', background:'var(--bg2)', padding:22, position:'relative', overflow:'hidden', transition:'border-color 0.3s' }}
                  onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.15)'}
                  onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border)'}>
                  {/* Top accent */}
                  <div style={{ position:'absolute', top:0, left:0, right:0, height:1, background:`linear-gradient(90deg, ${sc.color}, transparent)` }} />
                  
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                    <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.15em', color:pc.color, textTransform:'uppercase' }}>
                      {pc.label} PRIORITY
                    </div>
                    <span style={{ fontSize: 11, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', padding:'3px 8px', border:`1px solid ${sc.border}`, background:sc.bg, color:sc.color }}>
                      {sc.label}
                    </span>
                  </div>

                  <div style={{ fontWeight:700, fontSize:15, color:'var(--fg)', marginBottom:8 }}>{project.title}</div>
                  {project.description && <p style={{ fontSize:12, color:'var(--fg2)', lineHeight:1.6, marginBottom:12 }}>{project.description}</p>}

                  {/* Progress */}
                  <div style={{ marginBottom:14 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                      <span style={{ fontSize: 12, fontFamily:"'Space Mono',monospace", color:'var(--fg3)' }}>Progress</span>
                      <span style={{ fontSize: 12, fontFamily:"'Space Mono',monospace", color:'var(--fg)' }}>{project.progress || 0}%</span>
                    </div>
                    <div style={{ height:2, background:'rgba(255,255,255,0.06)', overflow:'hidden' }}>
                      <motion.div style={{ height:'100%', background: `linear-gradient(90deg, ${sc.color}, ${sc.color}88)` }}
                        initial={{ width:0 }} animate={{ width:`${project.progress||0}%` }} transition={{ duration:1, ease:'easeOut' }} />
                    </div>
                  </div>

                  {/* Tech stack */}
                  {project.tech_stack?.length > 0 && (
                    <div style={{ display:'flex', flexWrap:'wrap', gap:5, marginBottom:14 }}>
                      {project.tech_stack.slice(0,4).map((t:string) => (
                        <span key={t} style={{ fontSize: 11, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', border:'1px solid var(--border)', padding:'2px 8px', color:'var(--fg3)' }}>{t}</span>
                      ))}
                      {project.tech_stack.length > 4 && <span style={{ fontSize: 11, color:'var(--fg3)', padding:'2px 8px' }}>+{project.tech_stack.length-4}</span>}
                    </div>
                  )}

                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', paddingTop:12, borderTop:'1px solid var(--border)' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:5, fontSize:11, color:'var(--fg3)' }}>
                      <Calendar size={11} /> {project.deadline ? formatDate(project.deadline) : 'No deadline'}
                    </div>
                    {project.budget && <span style={{ fontSize:11, color:'var(--fg2)' }}>{formatCurrency(project.budget)}</span>}
                  </div>

                  {(project.live_url || project.repository_url) && (
                    <div style={{ display:'flex', gap:12, marginTop:10, paddingTop:10, borderTop:'1px solid var(--border)' }}>
                      {project.live_url && <a href={project.live_url} target="_blank" rel="noopener noreferrer" style={{ display:'flex', alignItems:'center', gap:4, fontSize:11, color:'var(--accent)', textDecoration:'none' }}><ArrowUpRight size={11}/>Live</a>}
                      {project.repository_url && <a href={project.repository_url} target="_blank" rel="noopener noreferrer" style={{ display:'flex', alignItems:'center', gap:4, fontSize:11, color:'var(--accent2)', textDecoration:'none', marginLeft:'auto' }}><ArrowUpRight size={11}/>Repo</a>}
                    </div>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Create Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            style={{ position:'fixed', inset:0, zIndex:500, display:'flex', alignItems:'center', justifyContent:'center', padding:20, background:'rgba(0,0,0,0.7)', backdropFilter:'blur(8px)' }}
            onClick={e => e.target === e.currentTarget && setModal(false)}>
            <motion.div initial={{ scale:0.95, opacity:0 }} animate={{ scale:1, opacity:1 }} exit={{ scale:0.95, opacity:0 }}
              style={{ width:'100%', maxWidth:440, background:'var(--bg2)', border:'1px solid var(--border)', padding:28, position:'relative' }}>
              <button onClick={()=>setModal(false)} style={{ position:'absolute', top:16, right:16, background:'none', border:'none', color:'var(--fg3)', cursor:'pointer' }}><X size={16}/></button>
              <h2 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:28, color:'var(--fg)', marginBottom:20 }}>Create Project</h2>
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                {[['title','Project Title *','e.g. E-commerce Platform','text'],['description','Description','Project description...','text']].map(([key,lbl,ph,type]) => (
                  <div key={key}>
                    <label style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--fg3)', display:'block', marginBottom:7 }}>{lbl}</label>
                    {key==='description'
                      ? <textarea value={form[key as keyof typeof form]} onChange={e=>setForm({...form,[key]:e.target.value})} rows={3} placeholder={ph} style={{ ...inp, resize:'vertical' }} />
                      : <input type={type} value={form[key as keyof typeof form]} onChange={e=>setForm({...form,[key]:e.target.value})} placeholder={ph} style={inp} />
                    }
                  </div>
                ))}
                <div>
                  <label style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--fg3)', display:'block', marginBottom:7 }}>Priority</label>
                  <select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})} style={{ ...inp, cursor:'pointer' }}>
                    {['low','medium','high','urgent'].map(p=><option key={p} value={p} style={{ background:'#0f0f0f' }}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--fg3)', display:'block', marginBottom:7 }}>Tech Stack (comma separated)</label>
                  <input value={form.tech_stack} onChange={e=>setForm({...form,tech_stack:e.target.value})} placeholder="Next.js, TypeScript, Supabase" style={inp} />
                </div>
              </div>
              <div style={{ display:'flex', gap:10, marginTop:22 }}>
                <button onClick={()=>setModal(false)} className="btn-ghost" style={{ flex:1, padding:'11px 0', textAlign:'center' }}>Cancel</button>
                <button onClick={createProject} disabled={submitting} className="btn-solid" style={{ flex:1, padding:'11px 0', textAlign:'center', opacity:submitting?0.6:1 }}>
                  {submitting ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
