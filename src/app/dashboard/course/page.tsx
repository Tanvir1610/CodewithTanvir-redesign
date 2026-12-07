'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play, CheckCircle, Lock, BookOpen, Clock,
  Download, Award, ArrowLeft, GraduationCap
} from 'lucide-react'

const courseSlug = 'sales-bizdev-junior'

const videos = [
  {
    id: 'StVqS0jD7Ls', si: 'J1kmjdlkkFYmwTE0',
    title: 'Sales Fundamentals & Client Acquisition',
    desc:  'Learn the core principles of sales, client outreach, and building a pipeline from scratch.',
    duration: '45 min',
  },
  {
    id: 'xQuKdFNK7tk', si: '82mOJrraY1eKEPzr',
    title: 'Business Development Strategy',
    desc:  'Master how to identify opportunities, pitch services, and close high-value deals.',
    duration: '38 min',
  },
]

const resources = [
  { label: 'Sales Scripts & Email Templates', type: 'PDF' },
  { label: 'Client Acquisition Framework',    type: 'PDF' },
  { label: 'Business Development Playbook',   type: 'PDF' },
]

export default function CoursePage() {
  const { user, isLoaded } = useUser()
  const [loading, setLoading]       = useState(true)
  const [enrolled, setEnrolled]     = useState(false)
  const [activeVideo, setActiveVideo] = useState<number | null>(null)
  const [watched, setWatched]       = useState<number[]>(() => {
    if (typeof window === 'undefined') return []
    try { return JSON.parse(localStorage.getItem(`course_progress_${courseSlug}`) || '[]') } catch { return [] }
  })

  useEffect(() => {
    if (!isLoaded) return
    if (!user) { setLoading(false); return }

    fetch(`/api/course/enrollment-status?slug=${courseSlug}`)
      .then(res => res.json())
      .then(data => { setEnrolled(data.enrolled); setLoading(false) })
      .catch(() => setLoading(false))
  }, [isLoaded, user])

  const markWatched = (i: number) => {
    if (watched.includes(i)) return
    const updated = [...watched, i]
    setWatched(updated)
    localStorage.setItem(`course_progress_${courseSlug}`, JSON.stringify(updated))
  }

  const progress = Math.round((watched.length / videos.length) * 100)

  // ── Loading state ──
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, gap: 14 }}>
        <div style={{ width: 28, height: 28, border: '2px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: 'var(--fg3)', letterSpacing: '0.1em' }}>CHECKING ACCESS...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  // ── Not enrolled — lock screen ──
  if (!enrolled) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', border: '1px solid var(--border)', maxWidth: 560, margin: '40px auto' }}>
        <Lock size={32} style={{ color: 'var(--fg3)', margin: '0 auto 20px' }} />
        <h1 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 32, color: 'var(--fg)', marginBottom: 12 }}>
          Course Locked
        </h1>
        <p style={{ color: 'var(--fg2)', fontSize: 14, lineHeight: 1.75, marginBottom: 28, maxWidth: 400, margin: '0 auto 28px' }}>
          You haven't enrolled in the <strong style={{ color: 'var(--fg)' }}>Sales & Business Development Junior</strong> course yet.
          Complete your enrollment to unlock all video lessons and resources.
        </p>
        <Link href="/career" className="btn-solid" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          View Course & Enroll <ArrowLeft size={13} style={{ transform: 'rotate(180deg)' }} />
        </Link>
      </div>
    )
  }

  // ── Enrolled — full course access ──
  return (
    <div>
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
        flexWrap: 'wrap', gap: 16, marginBottom: 28,
        borderBottom: '1px solid var(--border)', paddingBottom: 24
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <span style={{
              fontSize: 11, fontFamily: "'Space Mono',monospace", letterSpacing: '0.15em',
              textTransform: 'uppercase', padding: '3px 10px',
              border: '1px solid rgba(0,200,122,0.3)', background: 'rgba(0,200,122,0.06)', color: '#00c87a'
            }}>
              <CheckCircle size={9} style={{ display: 'inline', marginRight: 4, marginBottom: -1 }} />
              ENROLLED
            </span>
          </div>
          <h1 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(28px,4vw,48px)', color: 'var(--fg)', textTransform: 'uppercase', lineHeight: 0.95 }}>
            Sales & BizDev<br />Junior Course
          </h1>
        </div>

        {/* Progress ring */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 28, color: 'var(--fg)', lineHeight: 1 }}>{progress}%</div>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: 'var(--fg3)', letterSpacing: '0.15em', marginTop: 2 }}>COMPLETE</div>
          </div>
          <div style={{ width: 44, height: 44, position: 'relative' }}>
            <svg width="44" height="44" viewBox="0 0 44 44" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
              <circle cx="22" cy="22" r="18" fill="none" stroke="#00c87a" strokeWidth="3"
                strokeDasharray={`${2 * Math.PI * 18}`}
                strokeDashoffset={`${2 * Math.PI * 18 * (1 - progress / 100)}`}
                strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.5s' }} />
            </svg>
          </div>
        </div>
      </div>

      {/* Video lessons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 36 }}>
        {videos.map((v, i) => (
          <div key={v.id} style={{ border: '1px solid var(--border)', background: 'var(--bg2)', overflow: 'hidden' }}>
            <div style={{ padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 180 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <div style={{
                    width: 26, height: 26,
                    background: watched.includes(i) ? 'rgba(0,200,122,0.1)' : 'rgba(79,124,255,0.1)',
                    border: `1px solid ${watched.includes(i) ? 'rgba(0,200,122,0.3)' : 'rgba(79,124,255,0.2)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                  }}>
                    {watched.includes(i)
                      ? <CheckCircle size={12} style={{ color: '#00c87a' }} />
                      : <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 13, color: 'var(--accent)' }}>0{i + 1}</span>}
                  </div>
                  <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: 'var(--fg3)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                    Lesson {i + 1} · {v.duration}
                  </span>
                </div>
                <h3 style={{ fontWeight: 700, fontSize: 15, color: 'var(--fg)', marginBottom: 5 }}>{v.title}</h3>
                <p style={{ color: 'var(--fg2)', fontSize: 12, lineHeight: 1.6 }}>{v.desc}</p>
              </div>
              <button
                onClick={() => { setActiveVideo(activeVideo === i ? null : i); markWatched(i) }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '9px 16px',
                  background: activeVideo === i ? 'var(--fg)' : 'transparent',
                  border: '1px solid var(--border)', color: activeVideo === i ? 'var(--bg)' : 'var(--fg2)',
                  cursor: 'pointer', fontFamily: "'Space Mono',monospace", fontSize: 12,
                  letterSpacing: '0.1em', textTransform: 'uppercase', transition: 'all 0.2s', flexShrink: 0
                }}
              >
                <Play size={11} /> {activeVideo === i ? 'Hide' : 'Watch'}
              </button>
            </div>

            <AnimatePresence>
              {activeVideo === i && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}
                  style={{ overflow: 'hidden', borderTop: '1px solid var(--border)' }}>
                  <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, background: '#000' }}>
                    <iframe
                      src={`https://www.youtube.com/embed/${v.id}?si=${v.si}&autoplay=1`}
                      title={v.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* Resources */}
      <div style={{ marginBottom: 36 }}>
        <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 22, color: 'var(--fg)', marginBottom: 14 }}>Resources</h2>
        <div style={{ border: '1px solid var(--border)' }}>
          {resources.map((r, i) => (
            <div key={r.label} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '13px 18px',
              borderBottom: i < resources.length - 1 ? '1px solid var(--border)' : 'none'
            }}>
              <div style={{ width: 30, height: 30, border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Download size={12} style={{ color: 'var(--fg3)' }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ color: 'var(--fg)', fontSize: 13, fontWeight: 500 }}>{r.label}</div>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: 'var(--fg3)', marginTop: 2 }}>{r.type}</div>
              </div>
              <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: 'var(--fg3)', letterSpacing: '0.1em' }}>COMING SOON</span>
            </div>
          ))}
        </div>
      </div>

      {/* Certificate CTA */}
      {progress === 100 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          style={{ border: '1px solid rgba(245,166,35,0.3)', background: 'rgba(245,166,35,0.05)', padding: 24, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <Award size={28} style={{ color: '#f5a623', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--fg)', marginBottom: 4 }}>Course Completed! 🎉</div>
            <p style={{ color: 'var(--fg2)', fontSize: 13 }}>You've finished all lessons. Email us for your certificate and next steps for the Junior role.</p>
          </div>
          <a href="mailto:tanvir@codewithtanvir.in?subject=Course%20Completed%20-%20Request%20Certificate" className="btn-solid" style={{ flexShrink: 0 }}>
            Request Certificate
          </a>
        </motion.div>
      )}
    </div>
  )
}
