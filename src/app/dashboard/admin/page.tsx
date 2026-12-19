'use client'

import { useEffect, useState } from 'react'
import { useUser }   from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Users, FolderOpen, CreditCard, TrendingUp, Trash2, Edit3, RefreshCw, Download } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import { toast }     from 'sonner'
import { PROJECT_STATUS_CONFIG, PAYMENT_STATUS_CONFIG } from '@/types/config'

export default function AdminPage() {
  const { user } = useUser()
  const router   = useRouter()
  const [users, setUsers]       = useState<any[]>([])
  const [projects, setProjects] = useState<any[]>([])
  const [payments, setPayments] = useState<any[]>([])
  const [loading, setLoading]   = useState(true)
  const [tab, setTab]           = useState<'overview'|'users'|'projects'|'payments'>('overview')
  // Website check sign-ups who agreed to emails, as a CSV for Hostinger Reach (docs/WEBSITE_CHECK_SIGNUPS.md)
  const [reachSince, setReachSince] = useState('')
  // All admin data now comes from server routes that verify the admin role on every request.
  // The browser never reads or writes these tables directly.
  const fetchAll = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' })
      if (res.status === 401 || res.status === 403) { router.push('/dashboard'); return }
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error)
      setUsers(data.users); setProjects(data.projects); setPayments(data.payments)
    } catch {
      toast.error('Could not load admin data')
    } finally {
      setLoading(false)
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (user) fetchAll() }, [user])

  const updateRole = async (id: string, role: string) => {
    const res = await fetch(`/api/admin/users/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role }) })
    if (!res.ok) toast.error('Failed'); else { toast.success('Role updated!'); fetchAll() }
  }
  const deleteProject = async (id: string) => {
    if (!confirm('Delete this project?')) return
    const res = await fetch(`/api/admin/projects/${id}`, { method: 'DELETE' })
    if (!res.ok) toast.error('Delete failed'); else { toast.success('Deleted'); fetchAll() }
  }

  const totalRevenue = payments.filter(p=>p.status==='paid').reduce((s,p)=>s+p.amount,0)
  const overviewStats = [
    { icon:Users,      label:'Total Users',    value:users.length,   color:'#4f7cff' },
    { icon:FolderOpen, label:'Projects',       value:projects.length,color:'#a259ff' },
    { icon:CreditCard, label:'Revenue',        value:formatCurrency(totalRevenue), color:'#00c87a' },
    { icon:TrendingUp, label:'Pending Pay.',   value:payments.filter(p=>p.status==='pending').length, color:'#f5a623' },
  ]

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:16, marginBottom:24, borderBottom:'1px solid var(--border)', paddingBottom:20 }}>
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
            <span style={{ fontSize: 11, fontFamily:"'Space Mono',monospace", letterSpacing:'0.15em', textTransform:'uppercase', padding:'3px 10px', border:'1px solid rgba(79,124,255,0.3)', background:'rgba(79,124,255,0.08)', color:'var(--accent)' }}>ADMIN</span>
          </div>
          <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:'clamp(28px,4vw,48px)', color:'var(--fg)', textTransform:'uppercase', lineHeight:0.95 }}>Admin Panel</h1>
        </div>
        <button onClick={fetchAll} style={{ display:'flex', alignItems:'center', gap:8, padding:'9px 18px', fontSize: 12, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', border:'1px solid var(--border)', background:'transparent', color:'var(--fg2)', cursor:'pointer' }}>
          <RefreshCw size={12}/> Refresh
        </button>
      </div>

      {/* Hostinger Reach export: only website-check sign-ups who ticked the email box */}
      <div className="card" style={{ display:'flex', flexWrap:'wrap', alignItems:'flex-end', gap:12, padding:16, marginBottom:24 }}>
        <div style={{ flex:'1 1 260px' }}>
          <div style={{ color:'var(--fg)', fontSize:15, fontWeight:600, marginBottom:4 }}>Email list for Hostinger Reach</div>
          <div style={{ color:'var(--fg3)', fontSize:13 }}>Website check sign-ups who agreed to emails. Pick a date to get only people who joined since your last import.</div>
        </div>
        <label style={{ display:'flex', flexDirection:'column', gap:4, color:'var(--fg3)', fontSize:12 }}>
          Joined since (optional)
          <input type="date" value={reachSince} onChange={e => setReachSince(e.target.value)} className="field" style={{ padding:'6px 10px' }} />
        </label>
        <a href={`/api/admin/website-checks/export${reachSince ? `?since=${reachSince}` : ''}`} className="btn-solid btn-sm" download>
          <Download size={14} aria-hidden/> Download CSV
        </a>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:6, marginBottom:24, flexWrap:'wrap' }}>
        {(['overview','users','projects','payments'] as const).map(t => (
          <button key={t} onClick={()=>setTab(t)} style={{ padding:'8px 16px', fontSize: 12, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', cursor:'pointer', border:'1px solid var(--border)', background:tab===t?'var(--fg)':'transparent', color:tab===t?'var(--bg)':'var(--fg2)', transition:'all 0.2s' }}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(160px, 1fr))', gap:0, border:'1px solid var(--border)', marginBottom:28 }}>
            {overviewStats.map(({ icon:Icon, label, value, color }, i) => (
              <div key={label} className="dash-stat-card" style={{ padding:'20px', borderRight: i<overviewStats.length-1 ? '1px solid var(--border)' : 'none' }}>
                <Icon size={14} style={{ color, marginBottom:12 }} />
                <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:38, color:'var(--fg)', lineHeight:1, marginBottom:4 }}>{value}</div>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.18em', textTransform:'uppercase', color:'var(--fg3)' }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Recent projects */}
          <div style={{ marginBottom:24 }}>
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:24, color:'var(--fg)', marginBottom:14 }}>Recent Projects</div>
            <div style={{ border:'1px solid var(--border)' }}>
              {projects.slice(0,5).map((p, i) => {
                const sc = PROJECT_STATUS_CONFIG[p.status as keyof typeof PROJECT_STATUS_CONFIG] || PROJECT_STATUS_CONFIG.pending
                return (
                  <div key={p.id} style={{ display:'flex', alignItems:'center', gap:16, padding:'13px 18px', borderBottom: i<4 ? '1px solid var(--border)' : 'none', flexWrap:'wrap' }}>
                    <div style={{ flex:1, minWidth:120 }}>
                      <div style={{ color:'var(--fg)', fontWeight:600, fontSize:14 }}>{p.title}</div>
                      <div style={{ color:'var(--fg3)', fontSize:11, marginTop:2 }}>{formatDate(p.created_at)}</div>
                    </div>
                    <span style={{ fontSize: 11, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', padding:'3px 8px', border:`1px solid ${sc.border}`, background:sc.bg, color:sc.color, flexShrink:0 }}>{sc.label}</span>
                    <div style={{ fontSize:12, color:'var(--fg2)', fontFamily:"'Space Mono',monospace", flexShrink:0 }}>{p.progress || 0}%</div>
                  </div>
                )
              })}
              {projects.length === 0 && <div style={{ padding:24, textAlign:'center', color:'var(--fg3)', fontSize:13 }}>No projects yet</div>}
            </div>
          </div>
        </div>
      )}

      {/* Users */}
      {tab === 'users' && (
        <div style={{ border:'1px solid var(--border)' }}>
          {/* Table header */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 120px 100px 120px', padding:'10px 16px', borderBottom:'1px solid var(--border)' }}>
            {['User','Role','Status','Action'].map(h=>(
              <div key={h} style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--fg3)' }}>{h}</div>
            ))}
          </div>
          {loading ? <div style={{ padding:32, textAlign:'center', color:'var(--fg3)', fontFamily:"'Space Mono',monospace", fontSize:11 }}>Loading...</div>
          : users.map((u, i) => (
            <div key={u.id} style={{ display:'grid', gridTemplateColumns:'1fr 120px 100px 120px', alignItems:'center', padding:'14px 16px', borderBottom: i<users.length-1 ? '1px solid var(--border)' : 'none', transition:'background 0.2s' }}
              onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.018)'}
              onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
              <div>
                <div style={{ color:'var(--fg)', fontWeight:600, fontSize:13 }}>{u.full_name || 'Unnamed'}</div>
                <div style={{ color:'var(--fg3)', fontSize:11, marginTop:2 }}>{u.email}</div>
              </div>
              <div>
                <select value={u.role} onChange={e=>updateRole(u.id, e.target.value)} style={{ padding:'4px 8px', background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)', color:'var(--fg)', fontSize: 12, fontFamily:"'Space Mono',monospace", cursor:'pointer', outline:'none', letterSpacing:'0.1em', textTransform:'uppercase' }}>
                  {['admin','client','intern'].map(r=><option key={r} value={r} style={{ background:'#0f0f0f', textTransform:'uppercase' }}>{r}</option>)}
                </select>
              </div>
              <div><div style={{ width:7, height:7, borderRadius:'50%', background:'#00c87a', display:'inline-block', marginRight:6, boxShadow:'0 0 5px rgba(0,200,122,0.5)' }} /><span style={{ fontSize: 12, color:'var(--fg3)', fontFamily:"'Space Mono',monospace", letterSpacing:'0.08em' }}>Active</span></div>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, color:'var(--fg3)', letterSpacing:'0.08em' }}>{formatDate(u.created_at)}</div>
            </div>
          ))}
          {users.length === 0 && !loading && <div style={{ padding:32, textAlign:'center', color:'var(--fg3)', fontSize:13 }}>No users yet</div>}
        </div>
      )}

      {/* Projects */}
      {tab === 'projects' && (
        <div style={{ border:'1px solid var(--border)', overflowX:'auto' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 100px 90px 90px 80px', padding:'10px 16px', borderBottom:'1px solid var(--border)', minWidth:500 }}>
            {['Project','Status','Progress','Budget','Action'].map(h=>(
              <div key={h} style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--fg3)' }}>{h}</div>
            ))}
          </div>
          {loading ? <div style={{ padding:32, textAlign:'center', color:'var(--fg3)' }}>Loading...</div>
          : projects.map((p, i) => {
            const sc = PROJECT_STATUS_CONFIG[p.status as keyof typeof PROJECT_STATUS_CONFIG] || PROJECT_STATUS_CONFIG.pending
            return (
              <div key={p.id} style={{ display:'grid', gridTemplateColumns:'1fr 100px 90px 90px 80px', alignItems:'center', padding:'13px 16px', borderBottom: i<projects.length-1 ? '1px solid var(--border)' : 'none', minWidth:500, transition:'background 0.2s' }}
                onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.018)'}
                onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                <div>
                  <div style={{ color:'var(--fg)', fontWeight:600, fontSize:13 }}>{p.title}</div>
                  <div style={{ color:'var(--fg3)', fontSize:11, marginTop:2 }}>{formatDate(p.created_at)}</div>
                </div>
                <span style={{ fontSize: 11, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', padding:'3px 8px', border:`1px solid ${sc.border}`, background:sc.bg, color:sc.color }}>{sc.label}</span>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:11, color:'var(--fg2)' }}>{p.progress||0}%</div>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:11, color:'var(--fg2)' }}>{p.budget ? formatCurrency(p.budget) : '—'}</div>
                <button onClick={()=>deleteProject(p.id)} style={{ display:'flex', alignItems:'center', gap:4, fontSize: 11, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', color:'#ff4d4d', border:'1px solid rgba(255,77,77,0.3)', background:'transparent', padding:'4px 10px', cursor:'pointer' }}>
                  <Trash2 size={10}/> Del
                </button>
              </div>
            )
          })}
          {projects.length === 0 && !loading && <div style={{ padding:32, textAlign:'center', color:'var(--fg3)' }}>No projects</div>}
        </div>
      )}

      {/* Payments */}
      {tab === 'payments' && (
        <div style={{ border:'1px solid var(--border)', overflowX:'auto' }}>
          <div style={{ display:'grid', gridTemplateColumns:'120px 1fr 100px 100px 100px', padding:'10px 16px', borderBottom:'1px solid var(--border)', minWidth:500 }}>
            {['Invoice','Description','Amount','Status','Date'].map(h=>(
              <div key={h} style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--fg3)' }}>{h}</div>
            ))}
          </div>
          {loading ? <div style={{ padding:32, textAlign:'center', color:'var(--fg3)' }}>Loading...</div>
          : payments.map((p, i) => {
            const sc = PAYMENT_STATUS_CONFIG[p.status as keyof typeof PAYMENT_STATUS_CONFIG] || PAYMENT_STATUS_CONFIG.pending
            return (
              <div key={p.id} style={{ display:'grid', gridTemplateColumns:'120px 1fr 100px 100px 100px', alignItems:'center', padding:'13px 16px', borderBottom: i<payments.length-1 ? '1px solid var(--border)' : 'none', minWidth:500, transition:'background 0.2s' }}
                onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.018)'}
                onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 12, color:'var(--fg2)' }}>{p.invoice_number}</div>
                <div style={{ color:'var(--fg)', fontSize:13 }}>{p.description || '—'}</div>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:12, color:'var(--fg)', fontWeight:600 }}>{formatCurrency(p.amount)}</div>
                <span style={{ fontSize: 11, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', padding:'3px 8px', border:`1px solid ${sc.border}`, background:sc.bg, color:sc.color }}>{sc.label}</span>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 12, color:'var(--fg3)' }}>{formatDate(p.created_at)}</div>
              </div>
            )
          })}
          {payments.length === 0 && !loading && <div style={{ padding:32, textAlign:'center', color:'var(--fg3)' }}>No payments</div>}
        </div>
      )}
    </div>
  )
}
