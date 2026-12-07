'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { Globe, Layers, Server, Smartphone, Palette, BrainCircuit } from 'lucide-react'

const services = [
  { num:'01', icon:Layers,       title:'Full-Stack Development',   desc:'End-to-end web apps from database architecture to pixel-perfect frontend.', tech:['Next.js','TypeScript','Node.js','PostgreSQL'] },
  { num:'02', icon:Smartphone,   title:'Mobile App Development',   desc:'Cross-platform mobile apps with native performance for iOS & Android.',      tech:['React Native','Expo','TypeScript'] },
  { num:'03', icon:Palette,      title:'UI/UX Design',             desc:'Stunning interfaces and design systems users love and businesses need.',       tech:['Figma','Framer','Design Systems'] },
  { num:'04', icon:Server,       title:'Backend & APIs',           desc:'Scalable, secure APIs and microservices built for performance.',               tech:['Node.js','Python','FastAPI','Supabase'] },
  { num:'05', icon:BrainCircuit, title:'AI Integration',           desc:'Embed LLMs and AI capabilities directly into your product pipeline.',         tech:['OpenAI','Claude API','LangChain'] },
  { num:'06', icon:Globe,        title:'SaaS Products',            desc:'From idea to paying customers — auth, billing, dashboards, onboarding.',      tech:['Clerk','Stripe','Vercel','Analytics'] },
]

export function ServicesSection() {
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
      <div className="section-inner" style={{ paddingTop:60, paddingBottom:0 }}>
        <div className="section-label fade-up">What We Build</div>
        <h2 className="section-heading fade-up delay-1">Selected<br />Services</h2>
        <p className="fade-up delay-2" style={{ color:'var(--fg2)', fontSize:14, marginBottom:48, maxWidth:500 }}>
          From concept to deployment — complete digital solutions tailored to your needs.
        </p>
      </div>

      <div className="services-grid fade-up delay-2">
        {services.map(svc => {
          const Icon = svc.icon
          return (
            <div key={svc.num} className="service-card-item">
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:9,
                color:'var(--fg3)', letterSpacing:'0.15em', marginBottom:24 }}>{svc.num}</div>
              <Icon size={20} style={{ color:'var(--fg2)', marginBottom:14, display:'block' }} />
              <div style={{ fontWeight:700, fontSize:15, color:'var(--fg)', marginBottom:8, lineHeight:1.3 }}>{svc.title}</div>
              <p style={{ fontSize:13, color:'var(--fg2)', lineHeight:1.7, marginBottom:18 }}>{svc.desc}</p>
              <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                {svc.tech.map(t => (
                  <span key={t} style={{ fontFamily:"'Space Mono',monospace", fontSize:8,
                    letterSpacing:'0.12em', textTransform:'uppercase',
                    color:'var(--fg3)', border:'1px solid var(--border)', padding:'4px 9px' }}>{t}</span>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* CTA row */}
      <div className="section-inner" style={{ borderTop:'1px solid var(--border)', display:'flex',
        justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:16,
        paddingTop:20, paddingBottom:20 }}>
        <div style={{ padding:'20px 0' }}>
          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:9,
            letterSpacing:'0.2em', color:'var(--fg3)', textTransform:'uppercase' }}>
            Available for freelance &amp; contract work
          </span>
        </div>
        <Link href="/services" className="btn-ghost" style={{ padding:'10px 22px' }}>
          View All →
        </Link>
      </div>
    </section>
  )
}
