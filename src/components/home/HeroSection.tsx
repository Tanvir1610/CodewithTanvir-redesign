import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { STATS } from '@/lib/site'

/**
 * Server component: the hero (and its <h1>, the LCP element) is in the initial HTML
 * and visible immediately — animations are CSS-only.
 */
export function HeroSection() {
  return (
    <section
      id="hero-section"
      className="relative flex flex-col items-center justify-center overflow-hidden dot-grid"
      style={{ textAlign: 'center', minHeight: '100svh' }}
      aria-labelledby="hero-title"
    >
      {/* Ambient light */}
      <div className="glow-orb" aria-hidden style={{ width: 520, height: 520, background: 'var(--accent)', top: '-8%', left: '-6%' }} />
      <div className="glow-orb" aria-hidden style={{ width: 460, height: 460, background: 'var(--accent2)', top: '22%', right: '-10%' }} />
      <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 40%, transparent 0%, var(--bg) 75%)', pointerEvents: 'none' }} />

      {/* Rotating badge */}
      <div className="absolute hidden xl:block" aria-hidden style={{ top: 150, right: 90, width: 104, height: 104, animation: 'spin-slow 18s linear infinite', opacity: 0.6 }}>
        <svg viewBox="0 0 100 100" width="104" height="104">
          <defs><path id="circ" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1,-72,0" /></defs>
          <text fill="var(--fg3)" fontFamily="'Space Mono', monospace" fontSize="10" letterSpacing="4.6">
            <textPath href="#circ">WE CODE · WE DESIGN · WE BUILD ·</textPath>
          </text>
        </svg>
      </div>

      <div className="relative" style={{ zIndex: 2, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div className="status-pill rise" style={{ marginBottom: 28 }}>
          <span className="status-dot" aria-hidden />
          Now booking new projects
        </div>

        <h1 id="hero-title" className="hero-headline rise rise-1" style={{ marginBottom: 28 }}>
          <span style={{ display: 'block', color: 'var(--fg)' }}>We Build</span>
          <span className="gradient-text" style={{ display: 'block', paddingBottom: '0.04em' }}>Future-Ready</span>
          <span style={{ display: 'block', color: 'var(--fg)' }}>Digital Products</span>
        </h1>

        {/* Answer-first summary: what we are, what we do, for whom (helps AI answer engines + users) */}
        <p className="lead rise rise-2" style={{ margin: '0 auto 36px', maxWidth: 640 }}>
          CodewithTanvir is a founder-led software studio. We design and build{' '}
          <strong style={{ color: 'var(--fg)', fontWeight: 600 }}>web apps, mobile apps, SaaS platforms and AI features</strong>{' '}
          for startups and growing businesses — from idea to launch.
        </p>

        <div className="cta-row rise rise-3" style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 64 }}>
          <Link href="/contact" className="btn-solid">
            Start your project <ArrowRight size={18} className="btn-arrow" aria-hidden />
          </Link>
          <Link href="/services" className="btn-ghost">
            Explore services <ArrowUpRight size={18} className="btn-arrow" aria-hidden />
          </Link>
        </div>

        <dl className="hero-stats-row rise rise-4" style={{ margin: 0 }}>
          {STATS.map(s => (
            <div key={s.lbl} className="hero-stat-cell" style={{ display: 'flex', flexDirection: 'column-reverse' }}>
              <dt className="hero-stat-lbl">{s.lbl}</dt>
              <dd className="hero-stat-val" style={{ margin: 0 }}>{s.val}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
