/**
 * Client stories shown as a grid instead of an auto-rotating carousel:
 * visitors can read every quote at their own pace, and nothing moves under their cursor.
 *
 * ⚠️ Replace these with real, attributable client quotes (with permission) before relying on them.
 * Review/AggregateRating structured data is intentionally NOT emitted for testimonials,
 * because Google treats self-serving reviews markup as spam.
 */
const testimonials = [
  { name: 'Sarah Chen',      role: 'CEO, TechVentures', av: 'SC',
    text: 'CodewithTanvir transformed our startup with a world-class product. The animations, transitions and overall UX are beyond anything we imagined — and it shipped ahead of schedule.' },
  { name: 'Alex Rodriguez',  role: 'CTO, FinStack',     av: 'AR',
    text: 'Exceptional technical expertise. Clean code, scalable architecture and real-time features that actually work. Engineering at its finest.' },
  { name: 'Priya Sharma',    role: 'Founder, EduSpace', av: 'PS',
    text: 'We needed a modern platform fast. They delivered in 3 weeks and the result exceeded every expectation. The UI is stunning.' },
  { name: 'Marcus Williams', role: 'PM, CloudCo',       av: 'MW',
    text: 'Professional, communicative, and the code quality is enterprise-grade. Highly recommended for any serious project.' },
]

export function Testimonials() {
  return (
    <section className="section" aria-labelledby="testimonials-title">
      <div className="section-inner rpy">
        <div className="section-label fade-up">Client stories</div>
        <h2 id="testimonials-title" className="section-heading fade-up delay-1">What clients say</h2>

        <ul style={{ listStyle: 'none', padding: 0, margin: '40px 0 0', display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))' }}>
          {testimonials.map((t, i) => (
            <li key={t.name} className={`card fade-up delay-${(i % 2) + 1}`} style={{ padding: 28, display: 'flex', flexDirection: 'column' }}>
              <figure style={{ margin: 0, display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div aria-label="Rated 5 out of 5" role="img" style={{ color: '#f5a623', fontSize: 15, letterSpacing: 2, marginBottom: 16 }}>★★★★★</div>
                <blockquote style={{ margin: '0 0 24px', color: 'var(--fg)', fontSize: 17, lineHeight: 1.7 }}>
                  &ldquo;{t.text}&rdquo;
                </blockquote>
                <figcaption style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 'auto' }}>
                  <span aria-hidden style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--grad)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                    {t.av}
                  </span>
                  <span>
                    <span style={{ display: 'block', color: 'var(--fg)', fontWeight: 600, fontSize: 15 }}>{t.name}</span>
                    <span style={{ display: 'block', color: 'var(--fg3)', fontSize: 14 }}>{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
