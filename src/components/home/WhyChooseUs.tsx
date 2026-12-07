'use client'

import { useEffect, useRef } from 'react'
import { Zap, Code2, BrainCircuit, Shield, MonitorSmartphone, Layers } from 'lucide-react'

const features = [
  { icon:Zap,              title:'Fast Delivery',        desc:'Agile process, weekly deliverables, on-time launches without quality cuts.',   col:'#f5a623' },
  { icon:Code2,            title:'Modern Tech Stack',    desc:'Next.js 15, TypeScript, React Native — built for 2025 and beyond.',            col:'#4f7cff' },
  { icon:BrainCircuit,     title:'AI Integration',       desc:'Seamlessly embed LLMs, automation, and smart features into any product.',       col:'#a259ff' },
  { icon:Layers,           title:'Scalable Architecture',desc:'Clean code, microservices, cloud-ready — designed to grow with you.',           col:'#00e5ff' },
  { icon:MonitorSmartphone,title:'Premium UI/UX',        desc:'Cinematic interfaces that captivate users and drive real conversions.',         col:'#ff6b9d' },
  { icon:Shield,           title:'Secure Backend',       desc:'Enterprise-grade RLS, encryption, and secure API patterns throughout.',         col:'#00c87a' },
]

export function WhyChooseUs() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') })
    }, { threshold:0.1 })
    ref.current?.querySelectorAll('.fade-up').forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  return (
    <section ref={ref} style={{ borderTop:'1px solid var(--border)' }}>
      <div className="section-inner rpy">
        <div className="why-two-col">

          {/* Left */}
          <div>
            <div className="section-label fade-up">Why Choose Us</div>
            <h2 className="section-heading fade-up delay-1">We Build<br />Products That<br />Actually Work</h2>
            <p className="fade-up delay-2" style={{ color:'var(--fg2)', fontSize:14, lineHeight:1.8, marginBottom:36 }}>
              We combine technical excellence with creative vision to deliver digital products that not only look
              stunning but perform flawlessly. Every line of code crafted with care; every pixel placed with intent.
            </p>
            <div className="fade-up delay-3" style={{ display:'flex', gap:28, borderTop:'1px solid var(--border)', paddingTop:28, flexWrap:'wrap' }}>
              {[['50+','Projects Done'],['3+','Years Active'],['100%','Commitment']].map(([v,l]) => (
                <div key={l}>
                  <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:40, color:'var(--fg)', lineHeight:1 }}>{v}</div>
                  <div style={{ fontFamily:"'Space Mono',monospace", fontSize:8, letterSpacing:'0.2em',
                    color:'var(--fg3)', textTransform:'uppercase', marginTop:4 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right feature grid */}
          <div className="why-feature-grid">
            {features.map((f,i) => {
              const Icon = f.icon
              return (
                <div key={f.title} className="fade-up" style={{
                  padding:'22px 18px',
                  borderRight: i % 2 === 0 ? '1px solid var(--border)' : 'none',
                  borderBottom: i < 4 ? '1px solid var(--border)' : 'none',
                  transition:'background 0.3s',
                }}
                  onMouseEnter={e => (e.currentTarget.style.background='rgba(255,255,255,0.02)')}
                  onMouseLeave={e => (e.currentTarget.style.background='')}
                >
                  <Icon size={16} style={{ color:f.col, marginBottom:8, display:'block' }} />
                  <div style={{ fontWeight:700, fontSize:13, color:'var(--fg)', marginBottom:5 }}>{f.title}</div>
                  <p style={{ fontSize:11, color:'var(--fg2)', lineHeight:1.65, margin:0 }}>{f.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
