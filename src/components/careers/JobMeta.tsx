import { Briefcase, MapPin, Clock, CalendarDays, GraduationCap, Wallet } from 'lucide-react'
import { type Job, formatDate, isOpen } from '@/lib/jobs'

export function JobStatusBadge({ job }: { job: Job }) {
  const open = isOpen(job)
  return (
    <span className="chip" style={{
      color: open ? 'var(--success)' : 'var(--fg3)',
      borderColor: open ? 'color-mix(in srgb, var(--success) 40%, transparent)' : 'var(--border)',
      background: open ? 'color-mix(in srgb, var(--success) 8%, transparent)' : 'transparent',
    }}>
      {open && <span className="status-dot" aria-hidden style={{ width: 6, height: 6 }} />}
      {open ? 'Accepting applications' : 'Applications closed'}
    </span>
  )
}

/** Key facts as a definition list — readable for people, screen readers and crawlers. */
export function JobFacts({ job, compact = false }: { job: Job; compact?: boolean }) {
  const facts = [
    { icon: Briefcase, label: 'Type', value: job.employmentType },
    { icon: MapPin, label: 'Work mode', value: job.workMode },
    job.duration && { icon: Clock, label: 'Duration', value: job.duration },
    { icon: GraduationCap, label: 'Experience', value: job.experience },
    job.compensation && { icon: Wallet, label: 'Compensation', value: job.compensation },
    job.deadline
      ? { icon: CalendarDays, label: 'Apply by', value: formatDate(job.deadline) }
      : { icon: CalendarDays, label: 'Applications', value: 'Open (rolling)' },
  ].filter(Boolean) as { icon: typeof Briefcase; label: string; value: string }[]

  return (
    <dl style={{ display: 'grid', gridTemplateColumns: compact ? 'repeat(auto-fill, minmax(150px, 1fr))' : 'repeat(auto-fill, minmax(min(100%, 165px), 1fr))', gap: compact ? '12px 16px' : 12, margin: 0 }}>
      {facts.map(({ icon: Icon, label, value }) => (
        <div key={label} style={compact ? { display: 'flex', gap: 8, alignItems: 'flex-start' } : { display: 'flex', gap: 12, alignItems: 'center', padding: '14px 16px', border: '1px solid var(--border)', borderRadius: 10, background: 'var(--card-bg)' }}>
          <Icon size={compact ? 16 : 18} aria-hidden style={{ color: 'var(--fg3)', flexShrink: 0, marginTop: compact ? 2 : 0 }} />
          <div>
            <dt style={{ fontSize: 12, color: 'var(--fg3)' }}>{label}</dt>
            <dd style={{ margin: 0, fontSize: compact ? 14 : 15, color: 'var(--fg)', fontWeight: 500 }}>{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  )
}
