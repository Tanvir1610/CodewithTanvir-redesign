'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useUser } from '@clerk/nextjs'
import { Navbar }             from '@/components/layout/Navbar'
import { Footer }             from '@/components/layout/Footer'
import { ClientEffects }      from '@/components/shared/ClientEffects'
import { RazorpayButton }     from '@/components/shared/RazorpayButton'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play, Tag, CheckCircle, ChevronDown, ChevronUp,
  ArrowRight, Star, Users, Clock, BookOpen, BadgeCheck, Lock
} from 'lucide-react'
import { toast } from 'sonner'
import { CAREER_FAQS as faqs } from './faqs'

// Display price only — the amount actually charged is calculated on the server (/api/course/quote, /api/razorpay/create-order).
const FULL_PRICE  = 1000   // INR
const COURSE_SLUG = 'sales-bizdev-junior'

// Public lesson outline. Video IDs are NOT included here; they are served only to enrolled users by /api/course/content.
const videos = [
  {
    title: 'Sales Fundamentals & Client Acquisition',
    desc:  'Learn the core principles of sales, client outreach, and building a pipeline from scratch.',
    duration: '45 min',
  },
  {
    title: 'Business Development Strategy',
    desc:  'Master how to identify opportunities, pitch services, and close high-value deals.',
    duration: '38 min',
  },
]

const includes = [
  '2 in-depth AI-curated video lessons',
  'Sales scripts & email templates',
  'Client acquisition frameworks',
  'Business development playbook',
  'Certificate of completion',
  'Lifetime access to updates',
]


export default function SalesBizDevCoursePage() {
  const { user, isSignedIn } = useUser()
  const [code, setCode]               = useState('')
  const [applied, setApplied]         = useState(false)
  const [price, setPrice]             = useState(FULL_PRICE)
  const [openFaq, setOpenFaq]         = useState<number | null>(null)
  const [activeVideo, setActiveVideo] = useState<number | null>(null)
  const [buyerName, setBuyerName]     = useState(user?.fullName || '')
  const [buyerEmail, setBuyerEmail]   = useState(user?.primaryEmailAddress?.emailAddress || '')
  const [paid, setPaid]               = useState(false)
  const [paymentId, setPaymentId]     = useState('')

  const [appliedCode, setAppliedCode] = useState('')
  const [checking, setChecking]       = useState(false)

  // Coupon is validated on the server, so valid codes are never shipped in the page's JavaScript.
  const applyCode = async () => {
    if (!code.trim() || checking) return
    setChecking(true)
    try {
      const res = await fetch('/api/course/quote', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: COURSE_SLUG, coupon: code.trim() }),
      })
      const q = await res.json()
      if (res.ok && q.couponApplied) {
        setApplied(true); setAppliedCode(q.couponApplied); setPrice(q.price)
        toast.success(`Code applied! ₹${q.discount} OFF unlocked 🎉`)
      } else {
        toast.error(q?.error || 'Invalid code. Follow @CodewithTanvir on Instagram for valid codes.')
      }
    } catch {
      toast.error('Could not check the code. Please try again.')
    } finally {
      setChecking(false)
    }
  }

  const handlePaymentSuccess = (pid: string) => {
    setPaymentId(pid)
    setPaid(true)
    toast.success(`Enrolled! Payment ID: ${pid}`)
  }

  const inp = {
    width: '100%', padding: '10px 14px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--border)',
    color: 'var(--fg)', fontSize: 13,
    fontFamily: "'Space Grotesk',sans-serif",
    outline: 'none', boxSizing: 'border-box' as const,
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <ClientEffects />
      <Navbar />
      <main id="main" style={{ paddingTop: 80 }}>

        {/* ── HERO ── */}
        <div className="section-inner rpy" style={{ paddingBottom: 0 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase', padding:'4px 12px', border:'1px solid rgba(79,124,255,0.35)', background:'rgba(79,124,255,0.08)', color:'var(--accent)' }}>NOW HIRING — JUNIOR ROLES</span>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase', padding:'4px 12px', border:'1px solid rgba(0,200,122,0.3)', background:'rgba(0,200,122,0.06)', color:'#00c87a' }}>AI-POWERED COURSE</span>
          </div>

          <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:'clamp(44px,8vw,110px)', lineHeight:0.92, textTransform:'uppercase', color:'var(--fg)', marginBottom:24 }}>
            Sales &<br />
            <span style={{ WebkitTextFillColor:'transparent', WebkitTextStroke:'1.5px var(--stroke)' }}>Business Dev</span><br />
            Junior Role
          </h1>

          <p style={{ color:'var(--fg2)', fontSize:16, maxWidth:580, lineHeight:1.8, marginBottom:40 }}>
            Join CodewithTanvir as a <strong style={{ color:'var(--fg)' }}>Junior Sales & Business Development</strong> professional. Complete our AI-powered foundational course and start closing deals for a growing digital product studio.
          </p>

          <div style={{ display:'flex', gap:32, flexWrap:'wrap', marginBottom:48, paddingBottom:48, borderBottom:'1px solid var(--border)' }}>
            {[
              { icon:BookOpen, label:'2 Video Lessons', color:'#4f7cff' },
              { icon:Clock,    label:'Self-paced',      color:'#a259ff' },
              { icon:Users,    label:'Open to All',     color:'#00c87a' },
              { icon:Star,     label:'AI-Curated',      color:'#f5a623' },
            ].map(({ icon:Icon, label, color }) => (
              <div key={label} style={{ display:'flex', alignItems:'center', gap:8 }}>
                <Icon size={14} style={{ color }} />
                <span style={{ fontFamily:"'Space Mono',monospace", fontSize: 12, letterSpacing:'0.12em', color:'var(--fg2)', textTransform:'uppercase' }}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── VIDEOS ── */}
        <div style={{ borderTop:'1px solid var(--border)' }}>
          <div className="section-inner" style={{ paddingTop:60, paddingBottom:60 }}>
            <div className="section-label">Course Curriculum</div>
            <h2 className="section-heading" style={{ marginBottom:36 }}>What You'll<br />Learn</h2>

            <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
              {videos.map((v, i) => (
                <motion.div key={v.title} initial={{ opacity:0, y:16 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ delay:i*0.1 }}>
                  <div style={{ border:'1px solid var(--border)', background:'var(--bg2)', overflow:'hidden' }}>
                    <div style={{ padding:'20px 24px', display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:16, flexWrap:'wrap' }}>
                      <div style={{ flex:1, minWidth:200 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                          <div style={{ width:28, height:28, background:'rgba(79,124,255,0.1)', border:'1px solid rgba(79,124,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                            <span style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:14, color:'var(--accent)' }}>0{i+1}</span>
                          </div>
                          <span style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, color:'var(--fg3)', letterSpacing:'0.15em', textTransform:'uppercase' }}>Lesson {i+1} · {v.duration}</span>
                        </div>
                        <h3 style={{ fontWeight:700, fontSize:17, color:'var(--fg)', marginBottom:6, lineHeight:1.3 }}>{v.title}</h3>
                        <p style={{ color:'var(--fg2)', fontSize:13, lineHeight:1.65 }}>{v.desc}</p>
                      </div>
                      <div style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', border:'1px solid var(--border)', color:'var(--fg3)', fontFamily:"'Space Mono',monospace", fontSize: 12, letterSpacing:'0.12em', textTransform:'uppercase', flexShrink:0 }}>
                        <Lock size={12} /> Locked
                      </div>
                    </div>
                    {/* Blurred preview strip */}
                    <div style={{ borderTop:'1px solid var(--border)', position:'relative', height:120, overflow:'hidden' }}>
                      <div aria-hidden style={{ width:'100%', height:'100%', background:'linear-gradient(135deg, rgba(91,132,255,0.25), rgba(162,107,255,0.2))', filter:'blur(2px)' }} />
                      <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:6 }}>
                        <Lock size={18} style={{ color:'rgba(255,255,255,0.7)' }} />
                        <span style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, color:'rgba(255,255,255,0.7)', letterSpacing:'0.15em', textTransform:'uppercase' }}>Enroll to unlock</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            <p style={{ color:'var(--fg3)', fontSize:12, marginTop:18, fontFamily:"'Space Mono',monospace", letterSpacing:'0.05em' }}>
              🔒 Full videos unlock instantly in your dashboard after successful payment.
            </p>
          </div>
        </div>

        {/* ── PRICING ── */}
        <div style={{ borderTop:'1px solid var(--border)', background:'var(--bg2)' }}>
          <div className="section-inner" style={{ paddingTop:60, paddingBottom:60 }}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))', gap:48, alignItems:'start' }}>

              {/* What's included */}
              <div>
                <div className="section-label">Course Package</div>
                <h2 className="section-heading" style={{ marginBottom:28 }}>What's<br />Included</h2>
                <div style={{ borderTop:'1px solid var(--border)' }}>
                  {includes.map((item, i) => (
                    <div key={i} style={{ display:'flex', alignItems:'flex-start', gap:12, padding:'13px 0', borderBottom:'1px solid var(--border)' }}>
                      <CheckCircle size={14} style={{ color:'#00c87a', flexShrink:0, marginTop:2 }} />
                      <span style={{ color:'var(--fg2)', fontSize:14 }}>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing card */}
              <div>
                {/* ── SUCCESS STATE ── */}
                {paid ? (
                  <motion.div initial={{ opacity:0, scale:0.96 }} animate={{ opacity:1, scale:1 }}
                    style={{ border:'1px solid rgba(0,200,122,0.3)', background:'rgba(0,200,122,0.04)', padding:32, textAlign:'center' }}>
                    <BadgeCheck size={40} style={{ color:'#00c87a', margin:'0 auto 16px' }} />
                    <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:32, color:'var(--fg)', marginBottom:8 }}>Enrolled Successfully!</div>
                    <p style={{ color:'var(--fg2)', fontSize:14, lineHeight:1.7, marginBottom:20 }}>
                      Your payment was confirmed. Access your course videos and resources right now from your dashboard.
                    </p>
                    <Link href="/dashboard/course" className="btn-solid" style={{ display:'inline-flex', alignItems:'center', gap:8, marginBottom:16 }}>
                      <Play size={13} /> Start Learning Now
                    </Link>
                    <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 12, color:'var(--fg3)', letterSpacing:'0.1em', marginTop:8 }}>
                      PAYMENT ID: {paymentId}
                    </div>
                    <a href="mailto:tanvir@codewithtanvir.in" style={{ display:'inline-block', marginTop:14, fontSize:12, color:'var(--accent)', textDecoration:'none' }}>
                      Questions? tanvir@codewithtanvir.in
                    </a>
                  </motion.div>
                ) : (
                  <div style={{ border:'1px solid var(--border)', background:'var(--bg)', padding:32, position:'relative' }}>
                    <span style={{ position:'absolute', top:-6, left:-4, fontFamily:"'Space Mono',monospace", fontSize:11, color:'var(--fg3)' }}>+</span>
                    <span style={{ position:'absolute', bottom:-6, right:-4, fontFamily:"'Space Mono',monospace", fontSize:11, color:'var(--fg3)' }}>+</span>

                    <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.25em', textTransform:'uppercase', color:'var(--fg3)', marginBottom:20 }}>
                      Sales & BizDev Junior Course
                    </div>

                    {/* Price */}
                    <div style={{ marginBottom:24 }}>
                      <div style={{ display:'flex', alignItems:'flex-end', gap:12, flexWrap:'wrap' }}>
                        <motion.div key={price} initial={{ scale:1.1 }} animate={{ scale:1 }} style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:72, color:'var(--fg)', lineHeight:1 }}>
                          ₹{price}
                        </motion.div>
                        {applied && (
                          <div style={{ marginBottom:12 }}>
                            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:11, textDecoration:'line-through', color:'var(--fg3)' }}>₹{FULL_PRICE}</div>
                            <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, color:'#00c87a', letterSpacing:'0.15em' }}>50% OFF APPLIED ✓</div>
                          </div>
                        )}
                      </div>
                      <div style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, color:'var(--fg3)', letterSpacing:'0.15em', marginTop:6 }}>
                        ONE-TIME · LIFETIME ACCESS · SECURE VIA RAZORPAY
                      </div>
                    </div>

                    {/* Invitation code */}
                    {!applied && (
                      <div style={{ marginBottom:20 }}>
                        <label style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--fg3)', display:'block', marginBottom:8 }}>
                          <Tag size={10} style={{ display:'inline', marginRight:5 }} />
                          Invitation Code (save ₹500)
                        </label>
                        <div style={{ display:'flex', gap:0 }}>
                          <input value={code} onChange={e => setCode(e.target.value.toUpperCase())} onKeyDown={e => e.key==='Enter'&&applyCode()}
                            placeholder="Enter code" style={{ ...inp, flex:1, borderRight:'none', fontFamily:"'Space Mono',monospace", letterSpacing:'0.1em', fontSize:12, minWidth:0 }} />
                          <button onClick={applyCode} disabled={checking} style={{ padding:'10px 16px', background:'var(--fg)', color:'var(--bg)', border:'none', cursor:'pointer', fontFamily:"'Space Mono',monospace", fontSize: 12, letterSpacing:'0.1em', textTransform:'uppercase', flexShrink:0 }}>Apply</button>
                        </div>
                        <p style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, color:'var(--fg3)', marginTop:7, letterSpacing:'0.08em' }}>
                          Get codes via Instagram @CodewithTanvir
                        </p>
                      </div>
                    )}

                    {applied && (
                      <div style={{ marginBottom:20, padding:'11px 14px', border:'1px solid rgba(0,200,122,0.25)', background:'rgba(0,200,122,0.05)', display:'flex', alignItems:'center', gap:10 }}>
                        <CheckCircle size={13} style={{ color:'#00c87a', flexShrink:0 }} />
                        <div>
                          <div style={{ color:'#00c87a', fontSize:12, fontWeight:600 }}>Code &ldquo;{appliedCode}&rdquo; applied — ₹{FULL_PRICE - price} saved</div>
                          <div style={{ color:'var(--fg3)', fontSize: 12, fontFamily:"'Space Mono',monospace", marginTop:1 }}>Discount will reflect in Razorpay checkout</div>
                        </div>
                      </div>
                    )}

                    {/* Buyer info */}
                    <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:20 }}>
                      <div>
                        <label style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--fg3)', display:'block', marginBottom:7 }}>Your Name *</label>
                        <input value={buyerName} onChange={e => setBuyerName(e.target.value)} placeholder="Full name" style={inp} />
                      </div>
                      <div>
                        <label style={{ fontFamily:"'Space Mono',monospace", fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--fg3)', display:'block', marginBottom:7 }}>Email Address *</label>
                        <input type="email" value={buyerEmail} onChange={e => setBuyerEmail(e.target.value)} placeholder="you@example.com" style={inp} />
                      </div>
                    </div>

                    {/* Pay button */}
                    <RazorpayButton
                      courseSlug={COURSE_SLUG}
                      coupon={applied ? appliedCode : undefined}
                      label={`Enroll Now — ₹${price}`}
                      description="Sales & Business Development Junior Course — CodewithTanvir"
                      name={buyerName}
                      email={buyerEmail}
                      onSuccess={handlePaymentSuccess}
                      disabled={!buyerName.trim() || !buyerEmail.trim() || !isSignedIn}
                      style={{ width:'100%', padding:'14px 24px', fontSize:11 }}
                    />

                    <p style={{ marginTop:10, color:'var(--fg3)', fontSize:12, textAlign:'center' }}>
                      Full refund within 7 days of purchase. See our <Link href="/refund-policy" className="link-underline">refund policy</Link>.
                    </p>

                    {!isSignedIn && (
                      <div style={{ marginTop:14, padding:'12px 16px', border:'1px solid rgba(79,124,255,0.25)', background:'rgba(79,124,255,0.05)', textAlign:'center' }}>
                        <p style={{ color:'var(--fg2)', fontSize:12, marginBottom:10 }}>Sign in to enroll — course access is tied to your account</p>
                        <Link href="/sign-in" rel="nofollow" className="btn-ghost" style={{ fontSize: 12, padding:'8px 18px', display:'inline-flex' }}>Sign In to Continue</Link>
                      </div>
                    )}

                    {isSignedIn && (!buyerName.trim() || !buyerEmail.trim()) && (
                      <p style={{ textAlign:'center', fontFamily:"'Space Mono',monospace", fontSize: 11, color:'var(--fg3)', marginTop:10, letterSpacing:'0.08em' }}>
                        Enter your name and email above to enable payment
                      </p>
                    )}

                    {/* Trust badges */}
                    <div style={{ marginTop:18, paddingTop:16, borderTop:'1px solid var(--border)', display:'flex', justifyContent:'center', alignItems:'center', gap:16, flexWrap:'wrap' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:5, fontFamily:"'Space Mono',monospace", fontSize: 11, color:'var(--fg3)', letterSpacing:'0.1em' }}>
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                        SSL SECURED
                      </div>
                      <div style={{ display:'flex', alignItems:'center', gap:5, fontFamily:"'Space Mono',monospace", fontSize: 11, color:'var(--fg3)', letterSpacing:'0.1em' }}>
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
                        UPI · CARDS · NETBANKING
                      </div>
                      <div style={{ display:'flex', alignItems:'center', gap:5, fontFamily:"'Space Mono',monospace", fontSize: 11, color:'var(--fg3)', letterSpacing:'0.1em' }}>
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                        PCI-DSS COMPLIANT
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── ROLE DESCRIPTION ── */}
        <div style={{ borderTop:'1px solid var(--border)' }}>
          <div className="section-inner" style={{ paddingTop:60, paddingBottom:60 }}>
            <div className="section-label">About the Role</div>
            <h2 className="section-heading" style={{ marginBottom:36 }}>Junior Sales &<br />BizDev Position</h2>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:0, border:'1px solid var(--border)' }}>
              {[
                { title:"What You'll Do", items:['Identify and reach out to potential clients','Present CodewithTanvir\'s services','Manage lead pipeline and follow-ups','Collaborate on proposals','Build long-term client relationships'] },
                { title:'Requirements',   items:['Completion of this course','Strong communication skills','Basic understanding of web/app dev','Self-motivated and target-oriented','Available for remote part-time'] },
                { title:'What You Get',   items:['Commission-based earnings (10–20%)','Letter of recommendation','Real client exposure','Mentorship from Tanvir','Flexible remote schedule'] },
              ].map((col, i) => (
                <div key={col.title} style={{ padding:'28px 24px', borderRight: i<2 ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ fontWeight:700, fontSize:15, color:'var(--fg)', marginBottom:16 }}>{col.title}</div>
                  <div style={{ borderTop:'1px solid var(--border)' }}>
                    {col.items.map(item => (
                      <div key={item} style={{ display:'flex', alignItems:'flex-start', gap:10, padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
                        <span style={{ color:'var(--accent)', fontSize:12, flexShrink:0, marginTop:1 }}>→</span>
                        <span style={{ color:'var(--fg2)', fontSize:13, lineHeight:1.55 }}>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── FAQ ── */}
        <div style={{ borderTop:'1px solid var(--border)', background:'var(--bg2)' }}>
          <div className="section-inner" style={{ paddingTop:60, paddingBottom:60 }}>
            <div className="section-label">FAQs</div>
            <h2 className="section-heading" style={{ marginBottom:36 }}>Common<br />Questions</h2>
            <div style={{ maxWidth:700, borderTop:'1px solid var(--border)' }}>
              {faqs.map((faq, i) => (
                <div key={i} style={{ borderBottom:'1px solid var(--border)' }}>
                  <button onClick={() => setOpenFaq(openFaq===i ? null : i)} style={{ width:'100%', display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 0', background:'none', border:'none', cursor:'pointer', textAlign:'left', gap:16 }}>
                    <span style={{ color:'var(--fg)', fontWeight:600, fontSize:15, lineHeight:1.35 }}>{faq.q}</span>
                    {openFaq===i ? <ChevronUp size={15} style={{ color:'var(--fg3)', flexShrink:0 }} /> : <ChevronDown size={15} style={{ color:'var(--fg3)', flexShrink:0 }} />}
                  </button>
                  <AnimatePresence>
                    {openFaq===i && (
                      <motion.div initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.25 }} style={{ overflow:'hidden' }}>
                        <p style={{ color:'var(--fg2)', fontSize:14, lineHeight:1.75, paddingBottom:18 }}>{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── CONTACT CTA ── */}
        <div style={{ borderTop:'1px solid var(--border)' }}>
          <div className="section-inner" style={{ paddingTop:52, paddingBottom:64, textAlign:'center' }}>
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:'clamp(36px,6vw,80px)', color:'var(--fg)', lineHeight:0.95, textTransform:'uppercase', marginBottom:24 }}>
              Still Have<br />
              <span style={{ WebkitTextFillColor:'transparent', WebkitTextStroke:'1.5px var(--stroke)' }}>Questions?</span>
            </div>
            <p style={{ color:'var(--fg2)', fontSize:15, marginBottom:32, maxWidth:440, margin:'0 auto 32px' }}>Reach out directly. We respond within 24 hours.</p>
            <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
              <a href="mailto:tanvir@codewithtanvir.in" className="btn-solid" style={{ display:'flex', alignItems:'center', gap:8 }}>Email Us</a>
              <a href="https://www.instagram.com/CodewithTanvir" target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ display:'flex', alignItems:'center', gap:8 }}>@CodewithTanvir</a>
              <a href="https://www.linkedin.com/in/tanvir-vhora-400086414/" target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ display:'flex', alignItems:'center', gap:8 }}>LinkedIn</a>
            </div>
          </div>
        </div>

      </main>
      <Footer />
    </div>
  )
}
