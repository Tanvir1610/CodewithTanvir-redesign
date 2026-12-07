'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'

export function CTASection() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') })
    }, { threshold:0.1 })
    ref.current?.querySelectorAll('.fade-up').forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  return (
    <section ref={ref} style={{ borderTop:'1px solid var(--border)', overflow:'hidden', position:'relative' }}>
      <div style={{ position:'absolute', inset:0, pointerEvents:'none',
        background:'radial-gradient(ellipse at 50% 60%, rgba(79,124,255,0.055) 0%, transparent 70%)' }} />

      <div className="section-inner" style={{ paddingTop:72, paddingBottom:48, textAlign:'center' }}>
        <div className="section-label fade-up" style={{ justifyContent:'center' }}>Contact</div>

        <p className="fade-up delay-1" style={{ color:'var(--fg2)', fontSize:15, maxWidth:440,
          margin:'0 auto 36px', lineHeight:1.75 }}>
          Got an idea? Let's build something remarkable together.
          Available for full-time roles and selected contract work.
        </p>

        {/* Big CTA text */}
        <div className="fade-up delay-2" style={{ margin:'0 0 40px', position:'relative', zIndex:1 }}>
          {['Let\'s','Build','Together'].map((word, i) => (
            <div key={word} className="cta-big-text" style={{
              fontFamily:"'Bebas Neue',sans-serif", lineHeight:0.92, textTransform:'uppercase',
              ...(i === 1
                ? { WebkitTextFillColor:'transparent', WebkitTextStroke:'1px rgba(255,255,255,0.18)' }
                : { color:'var(--fg)' })
            }}>{word}</div>
          ))}
        </div>

        <div className="fade-up delay-3" style={{ display:'flex', gap:12, justifyContent:'center',
          flexWrap:'wrap', marginBottom:64 }}>
          <a href="mailto:tanvir@codewithtanvir.in" className="btn-solid">Write to Email</a>
          <Link href="/contact" className="btn-ghost">Book a Meeting</Link>
        </div>
      </div>

      {/* Big footer name */}
      <div style={{ borderTop:'1px solid var(--border)', overflow:'hidden', paddingTop:28 }}>
        <div className="footer-name-big">CODEWITHTANVIR</div>
      </div>
    </section>
  )
}
