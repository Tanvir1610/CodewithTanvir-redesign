'use client'

import { useState }      from 'react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/Chatbot'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { toast }         from 'sonner'
import { supabase }      from '@/lib/supabase'
import { Mail, MapPin, Clock, Send } from 'lucide-react'

const inp = {
  width:'100%', padding:'12px 14px',
  background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)',
  color:'var(--fg)', fontSize:14, fontFamily:"'Space Grotesk',sans-serif", outline:'none',
  transition:'border-color 0.2s', boxSizing:'border-box' as const,
}
const lbl = {
  fontFamily:"'Space Mono',monospace", fontSize:9, letterSpacing:'0.2em',
  textTransform:'uppercase' as const, color:'var(--fg3)', display:'block' as const, marginBottom:8,
}
const contactInfo = [
  { icon:Mail,   label:'Email',    value:'tanvir@codewithtanvir.in', href:'mailto:tanvir@codewithtanvir.in' },
  { icon:MapPin, label:'Location', value:'Bangladesh (Remote Worldwide)', href:'#' },
  { icon:Clock,  label:'Response', value:'Within 24 hours', href:'#' },
]

export default function ContactPage() {
  const [form, setForm]       = useState({ name:'', email:'', budget:'', message:'' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) { toast.error('Please fill required fields.'); return }
    setLoading(true)
    try {
      const { error } = await supabase.from('contacts').insert([{ ...form }])
      if (error) throw error
      toast.success("Message sent! I'll get back to you within 24 hours.")
      setForm({ name:'', email:'', budget:'', message:'' })
    } catch { toast.error('Something went wrong. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen" style={{ background:'var(--bg)' }}>
      <ClientEffects />
      <Navbar />
      <main style={{ paddingTop:80 }}>

        {/* Hero */}
        <div className="section-inner rpy">
          <div className="section-label">Get In Touch</div>
          <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:'clamp(44px,8vw,110px)',
            lineHeight:0.92, textTransform:'uppercase', color:'var(--fg)', marginBottom:20 }}>
            Let's Build<br />
            <span style={{ WebkitTextFillColor:'transparent', WebkitTextStroke:'1px rgba(255,255,255,0.2)' }}>
              Something Great
            </span>
          </h1>
          <p style={{ color:'var(--fg2)', fontSize:16, maxWidth:480, lineHeight:1.8 }}>
            Available for full-time roles, contract work, and high-impact freelance projects.
          </p>
        </div>

        {/* Main */}
        <div style={{ borderTop:'1px solid var(--border)' }}>
          <div className="section-inner" style={{ paddingTop:52, paddingBottom:72 }}>
            <div className="contact-grid">

              {/* Left */}
              <div>
                <h2 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:28,
                  color:'var(--fg)', marginBottom:20 }}>Contact Info</h2>
                <div style={{ borderTop:'1px solid var(--border)' }}>
                  {contactInfo.map(({ icon:Icon, label, value, href }) => (
                    <a key={label} href={href} style={{ display:'flex', alignItems:'center', gap:14,
                      padding:'16px 0', borderBottom:'1px solid var(--border)', textDecoration:'none' }}>
                      <div style={{ width:34, height:34, border:'1px solid var(--border)',
                        display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                        <Icon size={13} style={{ color:'var(--fg2)' }} />
                      </div>
                      <div>
                        <div style={{ fontFamily:"'Space Mono',monospace", fontSize:8,
                          letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--fg3)', marginBottom:3 }}>{label}</div>
                        <div style={{ color:'var(--fg2)', fontSize:13 }}>{value}</div>
                      </div>
                    </a>
                  ))}
                </div>

                {/* Availability */}
                <div style={{ marginTop:28, padding:'14px 18px',
                  border:'1px solid rgba(0,200,122,0.2)', background:'rgba(0,200,122,0.05)' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={{ width:8, height:8, borderRadius:'50%', background:'#00c87a',
                      boxShadow:'0 0 8px rgba(0,200,122,0.6)', flexShrink:0 }} />
                    <div>
                      <div style={{ color:'#00c87a', fontSize:12, fontWeight:600 }}>Available for new projects</div>
                      <div style={{ color:'var(--fg3)', fontSize:11, fontFamily:"'Space Mono',monospace", marginTop:2 }}>
                        Open to full-time &amp; freelance
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right — form */}
              <div>
                <h2 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:28,
                  color:'var(--fg)', marginBottom:28 }}>Send a Message</h2>
                <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
                  <div className="contact-name-email">
                    <div>
                      <label style={lbl}>Name *</label>
                      <input type="text" placeholder="Your full name" required value={form.name}
                        onChange={e => setForm({...form,name:e.target.value})} style={inp}
                        onFocus={e => e.target.style.borderColor='rgba(255,255,255,0.2)'}
                        onBlur={e  => e.target.style.borderColor='var(--border)'} />
                    </div>
                    <div>
                      <label style={lbl}>Email *</label>
                      <input type="email" placeholder="your@email.com" required value={form.email}
                        onChange={e => setForm({...form,email:e.target.value})} style={inp}
                        onFocus={e => e.target.style.borderColor='rgba(255,255,255,0.2)'}
                        onBlur={e  => e.target.style.borderColor='var(--border)'} />
                    </div>
                  </div>
                  <div>
                    <label style={lbl}>Budget Range</label>
                    <select value={form.budget} onChange={e => setForm({...form,budget:e.target.value})}
                      style={{ ...inp, cursor:'pointer' }}
                      onFocus={e => e.target.style.borderColor='rgba(255,255,255,0.2)'}
                      onBlur={e  => e.target.style.borderColor='var(--border)'}>
                      <option value="" style={{ background:'#0f0f0f' }}>Select budget range</option>
                      {['$500–$1,000','$1,000–$5,000','$5,000–$15,000','$15,000–$50,000','$50,000+'].map(b => (
                        <option key={b} value={b} style={{ background:'#0f0f0f' }}>{b}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={lbl}>Message *</label>
                    <textarea placeholder="Tell me about your project..." required rows={5}
                      value={form.message} onChange={e => setForm({...form,message:e.target.value})}
                      style={{ ...inp, resize:'vertical', minHeight:120 }}
                      onFocus={e => e.target.style.borderColor='rgba(255,255,255,0.2)'}
                      onBlur={e  => e.target.style.borderColor='var(--border)'} />
                  </div>
                  <button type="submit" disabled={loading} className="btn-solid"
                    style={{ alignSelf:'flex-start', opacity:loading?0.6:1,
                      cursor:loading?'not-allowed':'pointer',
                      display:'flex', alignItems:'center', gap:8, padding:'13px 24px' }}>
                    <Send size={13} />
                    {loading ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <Chatbot />
    </div>
  )
}
