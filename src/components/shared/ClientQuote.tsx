import type { Testimonial } from '@/lib/work'

/** A client's own words. Pass only what testimonialOf() returns, so an empty quote never renders. */
export function ClientQuote({ testimonial, project }: { testimonial: Testimonial; project?: string }) {
  const { quote, name, role } = testimonial
  return (
    <figure className="card" style={{ margin: 0, padding: 28 }}>
      <blockquote style={{ margin: 0, color: 'var(--fg)', fontSize: 'clamp(18px, 2vw, 22px)', lineHeight: 1.6 }}>
        <p style={{ margin: 0 }}>“{quote.trim()}”</p>
      </blockquote>
      <figcaption style={{ marginTop: 18, color: 'var(--fg2)', fontSize: 15 }}>
        <strong style={{ color: 'var(--fg)' }}>{name.trim()}</strong>
        {[role.trim(), project].filter(Boolean).map(t => `, ${t}`).join('')}
      </figcaption>
    </figure>
  )
}
