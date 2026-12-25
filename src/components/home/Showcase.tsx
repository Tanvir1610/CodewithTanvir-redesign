import Link from 'next/link'
import { ArrowUpRight, Rocket } from 'lucide-react'
import { SHOWCASE } from '@/lib/site'
import { WORK, testimonialOf } from '@/lib/work'
import { ClientQuote } from '@/components/shared/ClientQuote'
import { WorkCard } from '@/components/shared/WorkCard'

/**
 * Proof section built only from work that exists. A client's testimonial appears under the
 * projects once its quote is filled in in work.ts, and nothing is shown before that.
 */
export function Showcase() {
  const quotes = WORK.flatMap(w => {
    const testimonial = testimonialOf(w)
    return testimonial ? [{ project: w.name, slug: w.slug, testimonial }] : []
  })
  return (
    <section className="section" aria-labelledby="showcase-title">
      <div className="section-inner rpy">
        <div className="section-label fade-up">Our work</div>
        <h2 id="showcase-title" className="section-heading fade-up delay-1">Client work and our own products</h2>
        <p className="lead fade-up delay-2">
          We&apos;re a new studio, so this list is short and every item on it is real. Each one says whether we made
          it for a client or for ourselves.
        </p>

        <ul style={{ listStyle: 'none', padding: 0, margin: '40px 0 0', display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))' }}>
          {SHOWCASE.map((p, i) => {
            const external = p.url.startsWith('http')
            const work = WORK.find(w => w.name === p.name)
            return (
              <WorkCard key={p.name} shot={work?.screenshots[0]} className={`fade-up delay-${(i % 2) + 1}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
                  <span className="chip">{p.kind}</span>
                  <span className="chip" style={{ color: p.status === 'Live' ? 'var(--success)' : 'var(--accent)' }}>{p.status}</span>
                </div>
                <h3 style={{ fontSize: 24, color: 'var(--fg)', marginBottom: 10 }}>{p.name}</h3>
                <p style={{ fontSize: 16, color: 'var(--fg2)', lineHeight: 1.7, margin: '0 0 20px' }}>{p.desc}</p>
                {p.tech.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                    {p.tech.map(t => <span key={t} className="chip">{t}</span>)}
                  </div>
                )}
                <div style={{ marginTop: 'auto', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {work && (
                  <Link href={`/work/${work.slug}`} className={external && p.cta ? 'btn-ghost btn-sm' : 'btn-solid btn-sm'}>
                    How we built it <ArrowUpRight size={16} aria-hidden />
                  </Link>
                )}
                {external ? (
                  <a href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`${p.cta || 'Preview'} ${p.name} (opens in a new tab)`} className={p.cta ? 'btn-solid btn-sm' : 'btn-ghost btn-sm'}>
                    {p.cta || `Preview ${p.name}`} <ArrowUpRight size={16} aria-hidden />
                  </a>
                ) : null}
                </div>
              </WorkCard>
            )
          })}
        </ul>

        {quotes.length > 0 && (
          <div className="fade-up" style={{ display: 'grid', gap: 16, marginTop: 16 }}>
            {quotes.map(q => <ClientQuote key={q.slug} testimonial={q.testimonial} project={q.project} />)}
          </div>
        )}

        <div className="card fade-up" style={{ padding: '22px 24px', marginTop: 16, display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <p style={{ margin: 0, color: 'var(--fg)', fontSize: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
            <Rocket size={20} aria-hidden style={{ color: 'var(--accent)', flexShrink: 0 }} />
            Your project could be the next one here.
          </p>
          <Link href="/contact" className="btn-solid btn-sm">Book a free discovery call <ArrowUpRight size={16} aria-hidden /></Link>
        </div>
      </div>
    </section>
  )
}
