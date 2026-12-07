'use client'

import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/Chatbot'
import { ClientEffects } from '@/components/shared/ClientEffects'

const timeline = [
  { year:'2021', title:'Started Freelancing',  desc:'Began building web applications for local businesses and startups.' },
  { year:'2022', title:'First Major Client',   desc:'Landed first enterprise client and built a full-stack SaaS platform.' },
  { year:'2023', title:'Team Expansion',       desc:'Grew the team to include designers and backend specialists.' },
  { year:'2024', title:'Studio Launch',        desc:'Officially launched CodewithTanvir as a professional digital product studio.' },
]
const techStack = ['Next.js','React','TypeScript','Node.js','Python','PostgreSQL','Supabase','Redis','Docker','AWS','Vercel','Figma','React Native','Tailwind CSS','GraphQL','Prisma']

export default function AboutPage() {
  return (
    <div className="min-h-screen" style={{ background:'var(--bg)' }}>
      <ClientEffects />
      <Navbar />
      <main style={{ paddingTop:80 }}>

        {/* Hero */}
        <div className="section-inner rpy">
          <div className="section-label">Our Story</div>
          <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:'clamp(44px,8vw,110px)',
            lineHeight:0.92, textTransform:'uppercase', color:'var(--fg)', marginBottom:24 }}>
            We Build<br />
            <span style={{ WebkitTextFillColor:'transparent', WebkitTextStroke:'1px rgba(255,255,255,0.2)' }}>
              Digital Excellence
            </span>
          </h1>
          <p style={{ color:'var(--fg2)', fontSize:16, maxWidth:560, lineHeight:1.8 }}>
            A passionate team of engineers and designers dedicated to creating exceptional
            digital products that shape the future.
          </p>
        </div>

        {/* Mission / Vision */}
        <div style={{ borderTop:'1px solid var(--border)' }}>
          <div className="section-inner" style={{ paddingTop:52, paddingBottom:52 }}>
            <div className="mission-grid" style={{ border:'1px solid var(--border)' }}>
              {[
                { title:'Our Mission', text:'To empower businesses and entrepreneurs with world-class digital products built on modern technology. We turn ideas into reality with precision, speed, and artistry.' },
                { title:'Our Vision',  text:'To be the most trusted digital product studio for startups and enterprises globally — known for technical excellence, creative design, and transformative user experiences.' },
              ].map((item, i) => (
                <div key={item.title} style={{ padding:'36px 28px', position:'relative',
                  borderBottom: i === 0 ? '1px solid var(--border)' : 'none' }}
                  className={i === 0 ? 'mission-left' : ''}>
                  <div style={{ fontFamily:"'Space Mono',monospace", fontSize:9, letterSpacing:'0.2em',
                    textTransform:'uppercase', color:'var(--accent)', marginBottom:14 }}>{item.title}</div>
                  <p style={{ color:'var(--fg2)', lineHeight:1.8, fontSize:14, margin:0 }}>{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div style={{ borderTop:'1px solid var(--border)' }}>
          <div className="section-inner" style={{ paddingTop:52, paddingBottom:52 }}>
            <div className="section-label">Journey</div>
            <h2 className="section-heading" style={{ marginBottom:40 }}>Our Story</h2>
            <div style={{ borderTop:'1px solid var(--border)' }}>
              {timeline.map(item => (
                <div key={item.year} style={{ display:'grid', gridTemplateColumns:'64px 1fr',
                  gap:24, padding:'24px 0', borderBottom:'1px solid var(--border)', alignItems:'start' }}>
                  <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:32,
                    color:'var(--fg3)', lineHeight:1 }}>{item.year}</div>
                  <div>
                    <div style={{ fontWeight:700, fontSize:15, color:'var(--fg)', marginBottom:5 }}>{item.title}</div>
                    <p style={{ color:'var(--fg2)', fontSize:14, lineHeight:1.7, margin:0 }}>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tech stack */}
        <div style={{ borderTop:'1px solid var(--border)' }}>
          <div className="section-inner" style={{ paddingTop:52, paddingBottom:72 }}>
            <div className="section-label">Technologies</div>
            <h2 className="section-heading" style={{ marginBottom:32 }}>Stack We Master</h2>
            <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
              {techStack.map(tech => (
                <span key={tech} style={{ fontFamily:"'Space Mono',monospace", fontSize:10,
                  letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--fg2)',
                  border:'1px solid var(--border)', padding:'8px 14px', transition:'all 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.color='var(--fg)'; e.currentTarget.style.borderColor='rgba(255,255,255,0.2)' }}
                  onMouseLeave={e => { e.currentTarget.style.color='var(--fg2)'; e.currentTarget.style.borderColor='var(--border)' }}>
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <Chatbot />
    </div>
  )
}
