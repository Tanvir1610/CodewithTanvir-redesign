'use client'

import { useEffect, useState } from 'react'
import { useUser }     from '@clerk/nextjs'
import { motion, AnimatePresence } from 'framer-motion'
import { CreditCard, Plus, TrendingUp, Clock, CheckCircle, X } from 'lucide-react'
import { supabase }    from '@/lib/supabase'
import { formatCurrency, formatDate } from '@/lib/utils'
import { toast }       from 'sonner'
import { PAYMENT_STATUS_CONFIG } from '@/types/config'

const inp = { width:'100%', padding:'10px 14px', background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)', color:'var(--fg)', fontSize:13, fontFamily:"'Space Grotesk',sans-serif", outline:'none', boxSizing:'border-box' as const }
const lbl = { fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase' as const, color:'var(--fg3)', display:'block' as const, marginBottom:7 }

export default function PaymentsPage() {
  const { user } = useUser()
  const [payments, setPayments]   = useState<any[]>([])
  const [projects, setProjects]   = useState<any[]>([])
  const [loading, setLoading]     = useState(true)
  const [tab, setTab]             = useState<'all'|'pending'|'paid'|'overdue'>('all')
  const [modal, setModal]         = useState(false)
  const [form, setForm]           = useState({ amount:'', description:'', due_date:'', project_id:'', status:'pending' })
  const [submitting, setSubmitting] = useState(false)
  const isAdmin = user?.emailAddresses?.[0]?.emailAddress === process.env.NEXT_PUBLIC_ADMIN_EMAIL

  const fetchPayments = async () => {
    const { data } = await supabase.from('payments').select('*, projects(title)').order('created_at', { ascending:false })
    setPayments(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchPayments()
    supabase.from('projects').select('id, title').then(({ data }) => setProjects(data || []))
    const ch = supabase.channel('payments-live').on('postgres_changes', { event:'*', schema:'public', table:'payments' }, fetchPayments).subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [])

  const createInvoice = async () => {
    if (!form.amount || parseFloat(form.amount) <= 0) return toast.error('Enter a valid amount')
    setSubmitting(true)
    const inv = `INV-${Date.now().toString().slice(-6)}`
    const { error } = await supabase.from('payments').insert({ amount:parseFloat(form.amount), description:form.description||null, due_date:form.due_date||null, project_id:form.project_id||null, status:form.status, invoice_number:inv })
    if (error) toast.error('Failed')
    else { toast.success(`Invoice ${inv} created!`); setModal(false); setForm({ amount:'', description:'', due_date:'', project_id:'', status:'pending' }) }
    setSubmitting(false)
  }

  const markPaid = async (id: string) => {
    const { error } = await supabase.from('payments').update({ status:'paid', paid_at:new Date().toISOString() }).eq('id', id)
    if (error) toast.error('Failed'); else toast.success('Marked as paid!')
  }

  const filtered = tab === 'all' ? payments : payments.filter(p => p.status === tab)
  const totalRevenue = payments.filter(p=>p.status==='paid').reduce((s,p)=>s+p.amount,0)
  const pendingAmt   = payments.filter(p=>p.status==='pending').reduce((s,p)=>s+p.amount,0)
  const overdueCount = payments.filter(p=>p.status==='overdue').length

  const stats = [
    { icon:TrendingUp, label:'Total Revenue',    value:formatCurrency(totalRevenue), color:'#00c87a' },
    { icon:Clock,      label:'Pending',          value:formatCurrency(pendingAmt),   color:'#f5a623' },
    { icon:CreditCard, label:'Overdue',          value:overdueCount,                 color:'#ff4d4d' },
    { icon:CheckCircle,label:'Paid Invoices',    value:payments.filter(p=>p.status==='paid').length, color:'#4f7cff' },
  ]

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:16, marginBottom:24, borderBottom:'1px solid var(--border)', paddingBottom:20 }}>
        <div>
          <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:'clamp(28px,4vw,48px)', color:'var(--fg)', textTransform:'uppercase', lineHeight:0.95 }}>Payments</h1>
          <p style={{ color:'var(--fg3)', fontSize:12, fontFamily:"'Space Mono',monospace", marginTop:6, letterSpacing:'0.1em' }}>INVOICES & BILLING</p>
        </div>
        {isAdmin && (
          <button onClick={()=>setModal(true)} className="btn-solid" style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 20px', fontSize:11 }}>
            <Plus size={13}/> New Invoice
          </button>
        )}
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(160px, 1fr))', gap:0, border:'1px solid var(--border)', marginBottom:24 }}>
        {stats.map(({ icon:Icon, label, value, color }, i) => (
          <div key={label} className="dash-stat-card" style={{ padding:'18px 20px', borderRight: i<stats.length-1 ? '1px solid var(--border)' : 'none' }}>
            <Icon size={14} style={{ color, marginBottom:12 }} />
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:36, color:'var(--fg)', lineHeight:1, marginBottom:4 }}>{value}</div>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.18em', textTransform:'uppercase', color:'var(--fg3)' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:6, marginBottom:20, flexWrap:'wrap' }}>
        {(['all','pending','paid','overdue'] as const).map(t => (
          <button key={t} onClick={()=>setTab(t)} style={{ padding:'8px 16px', fontSize: 12, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', cursor:'pointer', border:'1px solid var(--border)', background:tab===t?'var(--fg)':'transparent', color:tab===t?'var(--bg)':'var(--fg2)', transition:'all 0.2s' }}>
            {t}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={{ border:'1px solid var(--border)', overflowX:'auto' }}>
        {/* Table header */}
        <div style={{ display:'grid', gridTemplateColumns:'120px 1fr 100px 100px 110px 100px', borderBottom:'1px solid var(--border)', padding:'10px 16px' }}>
          {['Invoice','Description','Project','Amount','Status','Action'].map(h => (
            <div key={h} style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--fg3)' }}>{h}</div>
          ))}
        </div>

        {loading ? (
          <div style={{ padding:32, textAlign:'center', color:'var(--fg3)', fontFamily:"'Space Mono',monospace", fontSize:11 }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding:32, textAlign:'center' }}>
            <CreditCard size={28} style={{ color:'var(--fg3)', margin:'0 auto 10px' }} />
            <p style={{ color:'var(--fg2)' }}>No {tab === 'all' ? '' : tab} invoices</p>
          </div>
        ) : (
          <AnimatePresence>
            {filtered.map((pay, i) => {
              const sc = PAYMENT_STATUS_CONFIG[pay.status as keyof typeof PAYMENT_STATUS_CONFIG] || PAYMENT_STATUS_CONFIG.pending
              return (
                <motion.div key={pay.id} initial={{ opacity:0 }} animate={{ opacity:1 }}
                  style={{ display:'grid', gridTemplateColumns:'120px 1fr 100px 100px 110px 100px', alignItems:'center', padding:'14px 16px', borderBottom:'1px solid var(--border)', transition:'background 0.2s', minWidth:600 }}
                  onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.018)'}
                  onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                  <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 12, color:'var(--fg2)' }}>{pay.invoice_number}</div>
                  <div>
                    <div style={{ color:'var(--fg)', fontSize:13, fontWeight:500 }}>{pay.description || 'No description'}</div>
                    <div style={{ color:'var(--fg3)', fontSize:11, marginTop:2 }}>{pay.due_date ? formatDate(pay.due_date) : '—'}</div>
                  </div>
                  <div style={{ fontSize:12, color:'var(--fg2)' }}>{pay.projects?.title || '—'}</div>
                  <div style={{ fontFamily:"'Space Mono',monospace", fontSize:12, color:'var(--fg)', fontWeight:600 }}>{formatCurrency(pay.amount)}</div>
                  <div>
                    <span style={{ fontSize: 11, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', padding:'3px 8px', border:`1px solid ${sc.border}`, background:sc.bg, color:sc.color }}>
                      {sc.label}
                    </span>
                  </div>
                  <div>
                    {isAdmin && pay.status === 'pending' && (
                      <button onClick={()=>markPaid(pay.id)} style={{ fontSize: 11, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', padding:'4px 10px', border:'1px solid rgba(0,200,122,0.3)', background:'rgba(0,200,122,0.06)', color:'#00c87a', cursor:'pointer', textTransform:'uppercase' }}>
                        Mark Paid
                      </button>
                    )}
                    {pay.status === 'paid' && <span style={{ fontSize: 11, color:'#00c87a', fontFamily:"'Space Mono',monospace" }}>✓ Paid</span>}
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            style={{ position:'fixed', inset:0, zIndex:500, display:'flex', alignItems:'center', justifyContent:'center', padding:20, background:'rgba(0,0,0,0.7)', backdropFilter:'blur(8px)' }}
            onClick={e=>e.target===e.currentTarget&&setModal(false)}>
            <motion.div initial={{ scale:0.95, opacity:0 }} animate={{ scale:1, opacity:1 }} exit={{ scale:0.95, opacity:0 }}
              style={{ width:'100%', maxWidth:420, background:'var(--bg2)', border:'1px solid var(--border)', padding:28, position:'relative' }}>
              <button onClick={()=>setModal(false)} style={{ position:'absolute', top:16, right:16, background:'none', border:'none', color:'var(--fg3)', cursor:'pointer' }}><X size={16}/></button>
              <h2 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:28, color:'var(--fg)', marginBottom:20 }}>New Invoice</h2>
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                <div><label style={lbl}>Amount (USD) *</label><input type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="0.00" style={inp} /></div>
                <div><label style={lbl}>Description</label><input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Service description" style={inp} /></div>
                <div><label style={lbl}>Due Date</label><input type="date" value={form.due_date} onChange={e=>setForm({...form,due_date:e.target.value})} style={inp} /></div>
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
                <button onClick={createInvoice} disabled={submitting} className="btn-solid" style={{ flex:1, padding:'11px 0', textAlign:'center', opacity:submitting?0.6:1 }}>
                  {submitting ? 'Creating...' : 'Create Invoice'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
