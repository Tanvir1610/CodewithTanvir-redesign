'use client'

import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const testimonials = [
  { name: 'Sarah Chen',      role: 'CEO, TechVentures', av: 'SC', rating: 5,
    text: 'CodewithTanvir transformed our startup with a world-class product. The animations, smooth transitions, and overall UX are beyond anything we imagined. Delivered ahead of schedule!' },
  { name: 'Alex Rodriguez',  role: 'CTO, FinStack',     av: 'AR', rating: 5,
    text: 'The technical expertise here is exceptional. Clean code, scalable architecture, and real-time features that actually work. This is engineering at its finest.' },
  { name: 'Priya Sharma',    role: 'Founder, EduSpace', av: 'PS', rating: 5,
    text: 'We needed a modern platform fast. Not only did they deliver in 3 weeks, but the result exceeded every expectation. The UI is absolutely stunning.' },
  { name: 'Marcus Williams', role: 'PM, CloudCo',       av: 'MW', rating: 5,
    text: 'Working with CodewithTanvir was a game-changer. Professional, communicative, and the code quality is enterprise-grade. Highly recommend for any serious project.' },
]

export function Testimonials() {
  const [cur, setCur]     = useState(0)
  const [dir, setDir]     = useState(1)

  const next = () => { setDir(1);  setCur(c => (c + 1) % testimonials.length) }
  const prev = () => { setDir(-1); setCur(c => (c - 1 + testimonials.length) % testimonials.length) }

  useEffect(() => {
    const t = setInterval(next, 5500)
    return () => clearInterval(t)
  }, [])

  const t = testimonials[cur]

  return (
    <section style={{ borderTop: '1px solid var(--border)' }}>
      <div className="testimonial-section-pad" style={{ maxWidth: 800, margin: '0 auto', padding: '80px 40px', textAlign: 'center' }}>

        <div className="section-label" style={{ justifyContent: 'center' }}>Client Stories</div>
        <h2 className="section-heading" style={{ marginBottom: 52 }}>
          What Clients<br />Say
        </h2>

        <div style={{ position: 'relative', border: '1px solid var(--border)', background: 'var(--bg2)' }}>
          {/* Corner marks */}
          <span style={{ position: 'absolute', top: -6, left: -4, fontFamily: "'Space Mono',monospace", fontSize: 10, color: 'var(--fg3)' }}>+</span>
          <span style={{ position: 'absolute', bottom: -6, right: -4, fontFamily: "'Space Mono',monospace", fontSize: 10, color: 'var(--fg3)' }}>+</span>

          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={cur}
              custom={dir}
              initial={{ opacity: 0, x: dir * 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -50 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="testimonial-card-inner"
              style={{ padding: '48px 44px' }}
            >
              {/* Stars */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 3, marginBottom: 28 }}>
                {Array.from({ length: t.rating }).map((_, i) => (
                  <span key={i} style={{ color: '#f5a623', fontSize: 12 }}>★</span>
                ))}
              </div>

              <p style={{ color: 'var(--fg)', fontSize: 17, lineHeight: 1.75, marginBottom: 36, fontStyle: 'italic' }}>
                "{t.text}"
              </p>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
                <div style={{
                  width: 38, height: 38,
                  background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: "'Space Mono',monospace", fontSize: 11, color: 'var(--bg)', fontWeight: 700
                }}>
                  {t.av}
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ color: 'var(--fg)', fontWeight: 700, fontSize: 13 }}>{t.name}</div>
                  <div style={{ color: 'var(--fg3)', fontSize: 10, fontFamily: "'Space Mono',monospace",
                    letterSpacing: '0.1em', marginTop: 2 }}>{t.role}</div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 24 }}>
          <button onClick={prev} className="glass" style={{
            width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--fg2)', cursor: 'pointer', border: '1px solid var(--border)'
          }}>
            <ChevronLeft size={14} />
          </button>
          <div style={{ display: 'flex', gap: 6 }}>
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => { setDir(i > cur ? 1 : -1); setCur(i) }}
                style={{
                  width: i === cur ? 22 : 6, height: 6,
                  background: i === cur ? 'var(--fg)' : 'var(--fg3)',
                  border: 'none', cursor: 'pointer', transition: 'all 0.3s'
                }}
              />
            ))}
          </div>
          <button onClick={next} className="glass" style={{
            width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--fg2)', cursor: 'pointer', border: '1px solid var(--border)'
          }}>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  )
}
