'use client'

import { useEffect, useState } from 'react'
import { useUser }   from '@clerk/nextjs'
import { User, Bell, Palette, Shield, Save } from 'lucide-react'
import { supabase }  from '@/lib/supabase'
import { toast }     from 'sonner'

const inp = { width:'100%', padding:'10px 14px', background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)', color:'var(--fg)', fontSize:13, fontFamily:"'Space Grotesk',sans-serif", outline:'none', boxSizing:'border-box' as const }
const lbl = { fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase' as const, color:'var(--fg3)', display:'block' as const, marginBottom:8 }

const tabs = [
  { id:'profile',       label:'Profile',       icon:User    },
  { id:'notifications', label:'Notifications', icon:Bell    },
  { id:'appearance',    label:'Appearance',    icon:Palette },
  { id:'security',      label:'Security',      icon:Shield  },
]

export default function SettingsPage() {
  const { user } = useUser()
  const [tab, setTab]         = useState('profile')
  const [profile, setProfile] = useState<any>(null)
  const [form, setForm]       = useState({ full_name:'', phone:'', bio:'', company:'' })
  const [notifs, setNotifs]   = useState({ email:true, push:true, projects:true, payments:true, meetings:true })
  const [theme, setTheme]     = useState('dark')
  const [saving, setSaving]   = useState(false)

  useEffect(() => {
    if (!user) return
    supabase.from('profiles').select('*').eq('clerk_id', user.id).single().then(({ data }) => {
      if (data) { setProfile(data); setForm({ full_name:data.full_name||'', phone:data.phone||'', bio:data.bio||'', company:data.company||'' }) }
    })
  }, [user])

  const saveProfile = async () => {
    if (!profile) return
    setSaving(true)
    const { error } = await supabase.from('profiles').update({ ...form, updated_at:new Date().toISOString() }).eq('id', profile.id)
    if (error) toast.error('Failed to save'); else toast.success('Profile updated!')
    setSaving(false)
  }

  const activeTab = tabs.find(t=>t.id===tab)

  return (
    <div>
      <div style={{ marginBottom:24, borderBottom:'1px solid var(--border)', paddingBottom:20 }}>
        <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:'clamp(28px,4vw,48px)', color:'var(--fg)', textTransform:'uppercase', lineHeight:0.95 }}>Settings</h1>
        <p style={{ color:'var(--fg3)', fontSize:12, fontFamily:"'Space Mono',monospace", marginTop:6, letterSpacing:'0.1em' }}>ACCOUNT & PREFERENCES</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'180px 1fr', gap:0, border:'1px solid var(--border)' }} className="settings-grid">
        {/* Tab list */}
        <div style={{ borderRight:'1px solid var(--border)' }}>
          {tabs.map(t => {
            const Icon = t.icon
            const active = tab === t.id
            return (
              <button key={t.id} onClick={()=>setTab(t.id)} style={{ width:'100%', display:'flex', alignItems:'center', gap:10, padding:'14px 16px', borderBottom:'1px solid var(--border)', borderLeft: active ? '2px solid var(--accent)' : '2px solid transparent', background: active ? 'rgba(79,124,255,0.06)' : 'transparent', color: active ? 'var(--fg)' : 'var(--fg2)', fontSize: 12, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', cursor:'pointer', transition:'all 0.2s', textAlign:'left' }}>
                <Icon size={13} style={{ color: active ? 'var(--accent)' : 'var(--fg3)', flexShrink:0 }} />
                {t.label}
              </button>
            )
          })}
        </div>

        {/* Content */}
        <div style={{ padding:28 }}>
          {tab === 'profile' && (
            <div>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, color:'var(--fg)', marginBottom:20 }}>Profile Info</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:16, marginBottom:16 }}>
                <div><label style={lbl}>Full Name</label><input value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} placeholder="Your full name" style={inp} /></div>
                <div><label style={lbl}>Phone</label><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+1 234 567 890" style={inp} /></div>
              </div>
              <div style={{ marginBottom:16 }}><label style={lbl}>Company</label><input value={form.company} onChange={e=>setForm({...form,company:e.target.value})} placeholder="Your company" style={inp} /></div>
              <div style={{ marginBottom:20 }}><label style={lbl}>Bio</label><textarea value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})} rows={4} placeholder="Tell us about yourself..." style={{ ...inp, resize:'vertical' }} /></div>
              <div style={{ borderTop:'1px solid var(--border)', paddingTop:16 }}>
                <div style={{ marginBottom:12 }}>
                  <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.15em', textTransform:'uppercase', color:'var(--fg3)', marginBottom:6 }}>Email</div>
                  <div style={{ color:'var(--fg2)', fontSize:14 }}>{user?.emailAddresses?.[0]?.emailAddress}</div>
                </div>
                <div>
                  <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.15em', textTransform:'uppercase', color:'var(--fg3)', marginBottom:6 }}>Role</div>
                  <span style={{ fontSize: 11, fontFamily:"'Space Mono',monospace", letterSpacing:'0.12em', padding:'3px 10px', border:'1px solid rgba(79,124,255,0.3)', background:'rgba(79,124,255,0.08)', color:'var(--accent)', textTransform:'uppercase' }}>
                    {profile?.role || 'client'}
                  </span>
                </div>
              </div>
              <button onClick={saveProfile} disabled={saving} className="btn-solid" style={{ marginTop:22, display:'flex', alignItems:'center', gap:8, padding:'11px 24px', opacity:saving?0.6:1 }}>
                <Save size={13}/> {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          )}

          {tab === 'notifications' && (
            <div>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, color:'var(--fg)', marginBottom:20 }}>Notifications</div>
              <div style={{ borderTop:'1px solid var(--border)' }}>
                {[
                  { key:'email',    label:'Email Notifications',   desc:'Receive updates via email' },
                  { key:'push',     label:'Push Notifications',    desc:'Browser push notifications' },
                  { key:'projects', label:'Project Updates',       desc:'When project status changes' },
                  { key:'payments', label:'Payment Alerts',        desc:'Invoice and payment activity' },
                  { key:'meetings', label:'Meeting Reminders',     desc:'Reminders before meetings' },
                ].map(({ key, label, desc }) => (
                  <div key={key} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'16px 0', borderBottom:'1px solid var(--border)' }}>
                    <div>
                      <div style={{ color:'var(--fg)', fontSize:14, fontWeight:500 }}>{label}</div>
                      <div style={{ color:'var(--fg3)', fontSize:12, marginTop:2 }}>{desc}</div>
                    </div>
                    <button onClick={()=>setNotifs({...notifs,[key]:!notifs[key as keyof typeof notifs]})} style={{ width:44, height:24, background: notifs[key as keyof typeof notifs] ? 'var(--accent)' : 'rgba(255,255,255,0.08)', border:'none', cursor:'pointer', position:'relative', transition:'background 0.3s', flexShrink:0 }}>
                      <div style={{ position:'absolute', top:3, left: notifs[key as keyof typeof notifs] ? 23 : 3, width:18, height:18, background:'#fff', transition:'left 0.3s' }} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'appearance' && (
            <div>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, color:'var(--fg)', marginBottom:20 }}>Appearance</div>
              <div style={{ marginBottom:24 }}>
                <div style={lbl}>Theme</div>
                <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
                  {[['dark','Dark'],['light','Light'],['system','System']].map(([val,label]) => (
                    <button key={val} onClick={()=>setTheme(val)} style={{ padding:'10px 24px', fontSize: 12, fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', textTransform:'uppercase', cursor:'pointer', border:'1px solid var(--border)', background: theme===val ? 'var(--fg)' : 'transparent', color: theme===val ? 'var(--bg)' : 'var(--fg2)', transition:'all 0.2s' }}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ padding:16, border:'1px solid rgba(79,124,255,0.2)', background:'rgba(79,124,255,0.04)', fontSize:13, color:'var(--fg2)' }}>
                This site uses a dark editorial theme by default. Light mode coming soon.
              </div>
            </div>
          )}

          {tab === 'security' && (
            <div>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, color:'var(--fg)', marginBottom:20 }}>Security</div>
              <div style={{ borderTop:'1px solid var(--border)' }}>
                {[
                  { label:'Password', desc:'Managed securely via Clerk authentication', action:'Change Password', color:'var(--accent)' },
                  { label:'Two-Factor Auth', desc:'Add an extra layer of security to your account', action:'Enable 2FA', color:'#00c87a' },
                  { label:'Active Sessions', desc:'View and revoke active login sessions', action:'Manage Sessions', color:'var(--fg2)' },
                ].map(({ label, desc, action, color }) => (
                  <div key={label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 0', borderBottom:'1px solid var(--border)', flexWrap:'wrap', gap:12 }}>
                    <div>
                      <div style={{ color:'var(--fg)', fontSize:14, fontWeight:500 }}>{label}</div>
                      <div style={{ color:'var(--fg3)', fontSize:12, marginTop:2, maxWidth:360 }}>{desc}</div>
                    </div>
                    <button className="btn-ghost" style={{ padding:'8px 18px', fontSize: 12, color, borderColor:`${color}40`, whiteSpace:'nowrap' as const }}>{action}</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
