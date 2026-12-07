'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'

function seed(s: number) { const x = Math.sin(s + 1) * 10000; return x - Math.floor(x) }
const codeSnippets = ['</>','{}','()','[]','=>','&&','const','async','fn','API','tsx','npm']
const PARTICLES = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  snippet: codeSnippets[Math.floor(seed(i * 7) * codeSnippets.length)],
  x: Math.round(seed(i * 13) * 10000) / 100,
  y: Math.round(seed(i * 17) * 10000) / 100,
  size: Math.round((10 + seed(i * 19) * 14) * 10) / 10,
  delay: Math.round(seed(i * 23) * 50) / 10,
  dur: Math.round((4 + seed(i * 29) * 5) * 10) / 10,
}))

export function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const els = containerRef.current?.querySelectorAll('.fade-up')
    if (!els) return
    els.forEach((el, i) => setTimeout(() => el.classList.add('visible'), 200 + i * 130))
  }, [])

  return (
    <section
      id="hero-section"
      ref={containerRef}
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden dot-grid"
      style={{ textAlign: 'center' }}
    >
      {/* Ambient orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div style={{ position:'absolute', width:480, height:480, borderRadius:'50%',
          background:'#4f7cff', filter:'blur(90px)', opacity:0.055, top:'10%', left:'15%' }} />
        <div style={{ position:'absolute', width:380, height:380, borderRadius:'50%',
          background:'#a259ff', filter:'blur(90px)', opacity:0.055, top:'30%', right:'10%' }} />
      </div>

      {/* Floating code particles */}
      {mounted && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          {PARTICLES.map(p => (
            <motion.span key={p.id} className="font-mono absolute select-none"
              style={{ left:`${p.x}%`, top:`${p.y}%`, fontSize:p.size,
                color:'rgba(79,124,255,0.12)', fontFamily:"'Space Mono', monospace" }}
              animate={{ opacity:[0,0.7,0.7,0], y:[20,-80] }}
              transition={{ duration:p.dur, delay:p.delay, repeat:Infinity, repeatDelay:2 }}>
              {p.snippet}
            </motion.span>
          ))}
        </div>
      )}

      {/* Rotating badge */}
      <div className="absolute hidden lg:block" style={{ top:140, right:80, width:92, height:92,
        animation:'spin-slow 14s linear infinite', opacity:0.4 }}>
        <svg viewBox="0 0 100 100" width="92" height="92">
          <defs><path id="circ" d="M50,50 m-35,0 a35,35 0 1,1 70,0 a35,35 0 1,1,-70,0"/></defs>
          <text fill="#3a3a3a" fontFamily="'Space Mono', monospace" fontSize="10.5" letterSpacing="4.8">
            <textPath href="#circ">WE CODE · WE DESIGN · WE BUILD ·</textPath>
          </text>
        </svg>
      </div>

      {/* Tags */}
      <div className="fade-up" style={{ fontFamily:"'Space Mono',monospace", fontSize:9,
        letterSpacing:'0.28em', color:'var(--fg3)', textTransform:'uppercase',
        display:'flex', gap:8, flexWrap:'wrap', justifyContent:'center', marginBottom:24,
        padding:'0 16px' }}>
        {['Full Stack Dev','App Development','UI/UX Design','AI Integration'].map((t,i,a) => (
          <span key={t} style={{ display:'flex', gap:8, alignItems:'center' }}>
            <span style={{ color:'var(--fg2)' }}>{t}</span>
            {i < a.length-1 && <span>/</span>}
          </span>
        ))}
      </div>

      {/* Headline */}
      <h1 className="hero-headline fade-up delay-1" style={{ position:'relative', zIndex:1, marginBottom:28, padding:'0 16px' }}>
        <span style={{ display:'block', color:'var(--fg)' }}>We Build</span>
        <span className="text-stroke" style={{ display:'block' }}>Future-Ready</span>
        <span style={{ display:'block', color:'var(--fg)' }}>Digital Products</span>
      </h1>

      {/* Subtitle */}
      <p className="fade-up delay-2" style={{ maxWidth:540, color:'var(--fg2)', fontSize:15,
        lineHeight:1.75, margin:'0 auto 36px', padding:'0 20px' }}>
        I'm <strong style={{ color:'var(--fg)' }}>Tanvir</strong> — crafting exceptional web apps,
        mobile experiences, and design systems for startups and businesses.
      </p>

      {/* CTAs */}
      <div className="fade-up delay-3" style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap', padding:'0 20px' }}>
        <Link href="/services" className="btn-solid">View Services</Link>
        <Link href="/contact"  className="btn-ghost">Start a Project</Link>
      </div>

      {/* Stats */}
      <div className="hero-stats-row fade-up delay-4" style={{ marginTop:56 }}>
        {[
          { val:'50+', lbl:'Projects Delivered' },
          { val:'30+', lbl:'Happy Clients'       },
          { val:'3+',  lbl:'Years Experience'    },
          { val:'99%', lbl:'Satisfaction Rate'   },
        ].map(s => (
          <div key={s.lbl} className="hero-stat-cell">
            <div className="hero-stat-val">{s.val}</div>
            <div className="hero-stat-lbl">{s.lbl}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
