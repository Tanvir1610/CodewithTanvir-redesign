import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SERVICES, SITE } from '@/lib/site'
import { SERVICE_PAGES } from '@/lib/service-pages'

/**
 * Who runs the studio and who each service is for: visible proof of the person behind the work
 * (entity signals for search and AI answers), built only from facts on the site.
 */
export function FounderSection() {
  const map = SERVICES.filter(s => SERVICE_PAGES[s.slug]).map(s => ({ s, who: SERVICE_PAGES[s.slug].whoFor[0] }))
  return (
    <section className="section" aria-labelledby="founder-title">
      <div className="section-inner rpy">
        <div className="about-two-col" style={{ alignItems: 'start' }}>
          <div className="card" style={{ padding: 32 }}>
            <div className="section-label">About the founder</div>
            <h2 id="founder-title" style={{ fontSize: 'clamp(26px, 3vw, 34px)', color: 'var(--fg)', margin: '8px 0 14px' }}>{SITE.founder}</h2>
            <p style={{ color: 'var(--fg2)', fontSize: 17, lineHeight: 1.75, margin: '0 0 14px' }}>
              {SITE.name} is a founder-led studio run by {SITE.founder}, a full-stack engineer based in {SITE.address.locality}, {SITE.address.region}.
              You work with him directly, from the first call to launch.
            </p>
            <p style={{ color: 'var(--fg2)', fontSize: 17, lineHeight: 1.75, margin: '0 0 22px' }}>
              He built <Link href="/work/errorless" className="hero-link">Errorless, an AI code debugging tool</Link>, and{' '}
              <Link href="/work/codewithtanvir-platform" className="hero-link">this platform</Link>, with its client dashboard, payments and recruitment system.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link href="/about" className="btn-solid btn-sm">About {SITE.name} <ArrowRight size={16} className="btn-arrow" aria-hidden /></Link>
              <a href={SITE.socials.linkedin} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm">LinkedIn<span className="sr-only"> (opens in a new tab)</span></a>
            </div>
          </div>
          <div>
            <h2 style={{ fontSize: 'clamp(22px, 2.6vw, 28px)', color: 'var(--fg)', marginBottom: 16 }}>Who we build for</h2>
            <dl className="glance-list">
              {map.map(({ s, who }) => (
                <div key={s.slug}>
                  <dt><Link href={`/services/${s.slug}`} style={{ color: 'inherit' }}>{s.title}</Link></dt>
                  <dd>{who}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
