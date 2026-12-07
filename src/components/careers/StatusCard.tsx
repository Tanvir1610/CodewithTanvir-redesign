import { CheckCircle2, Circle, CircleDot } from 'lucide-react'
import type { PublicStatus } from '@/lib/recruitment/server'

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })

/** Presentational: works in server and client components. */
export function StatusCard({ s }: { s: PublicStatus }) {
  const positive = s.status.key === 'selected'
  const negative = s.status.key === 'rejected'
  const tone = positive ? 'var(--success)' : negative ? 'var(--fg2)' : 'var(--accent)'

  return (
    <div className="card" style={{ padding: 'clamp(20px, 4vw, 36px)', borderRadius: 'var(--r-lg)' }}>
      <p style={{ margin: '0 0 6px', color: 'var(--fg3)', fontSize: 14 }}>
        {s.firstName ? `Hi ${s.firstName} — ` : ''}{s.jobTitle}
      </p>
      <h2 style={{ fontSize: 'clamp(26px, 4vw, 36px)', color: 'var(--fg)', margin: '0 0 8px' }}>
        <span className="sr-only">Current status: </span>
        <span style={{ color: tone }}>{s.status.label}</span>
      </h2>
      <dl style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 24px', margin: '0 0 28px', fontSize: 14 }}>
        <div><dt style={{ display: 'inline', color: 'var(--fg3)' }}>Reference: </dt><dd style={{ display: 'inline', margin: 0, fontFamily: 'var(--font-mono)', color: 'var(--fg)' }}>{s.referenceId}</dd></div>
        <div><dt style={{ display: 'inline', color: 'var(--fg3)' }}>Applied: </dt><dd style={{ display: 'inline', margin: 0, color: 'var(--fg)' }}>{fmt(s.submittedAt)}</dd></div>
        {s.publishedAt && <div><dt style={{ display: 'inline', color: 'var(--fg3)' }}>Last update: </dt><dd style={{ display: 'inline', margin: 0, color: 'var(--fg)' }}>{fmt(s.publishedAt)}</dd></div>}
      </dl>

      <ol aria-label="Application progress" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {s.timeline.map((t, i) => {
          const Icon = t.state === 'done' ? CheckCircle2 : t.state === 'current' ? CircleDot : Circle
          const color = t.state === 'upcoming' ? 'var(--fg3)' : t.state === 'current' ? tone : 'var(--success)'
          return (
            <li key={t.key} style={{ display: 'flex', gap: 14, position: 'relative', paddingBottom: i < s.timeline.length - 1 ? 22 : 0 }}>
              {i < s.timeline.length - 1 && <span aria-hidden style={{ position: 'absolute', left: 10, top: 24, bottom: 0, width: 2, background: t.state === 'done' ? 'var(--success)' : 'var(--border)' }} />}
              <Icon size={22} aria-hidden style={{ color, flexShrink: 0, background: 'var(--bg2)', borderRadius: '50%' }} />
              <span style={{ color: t.state === 'upcoming' ? 'var(--fg3)' : 'var(--fg)', fontWeight: t.state === 'current' ? 600 : 400, fontSize: 16, lineHeight: '22px' }}>
                {t.label}
                <span className="sr-only"> ({t.state === 'done' ? 'completed' : t.state === 'current' ? 'current step' : 'not yet'})</span>
              </span>
            </li>
          )
        })}
      </ol>

      <p style={{ margin: '28px 0 0', fontSize: 14, color: 'var(--fg2)', lineHeight: 1.7 }}>
        {positive && 'Congratulations! Please check your email for the next steps.'}
        {negative && 'Thank you for applying. We encourage you to apply again for future openings.'}
        {!positive && !negative && 'We’ll email you whenever there is an update. This page always shows your latest status.'}
      </p>
    </div>
  )
}
