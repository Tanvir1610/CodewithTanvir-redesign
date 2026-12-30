import Link from 'next/link'
import { Globe, Layers, Server, Smartphone, Palette, BrainCircuit, Film, ArrowUpRight, type LucideIcon } from 'lucide-react'
import { SERVICES } from '@/lib/site'

const ICONS: Record<string, LucideIcon> = {
  'full-stack-development': Layers,
  'mobile-app-development': Smartphone,
  'ui-ux-design': Palette,
  'backend-api-development': Server,
  'ai-integration': BrainCircuit,
  'saas-development': Globe,
  'video-editing': Film,
}

export function ServicesSection() {
  return (
    <section className="section" aria-labelledby="services-title">
      <div className="section-inner rpy">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, flexWrap: 'wrap', marginBottom: 48 }}>
          <div>
            <div className="section-label fade-up">What we build</div>
            <h2 id="services-title" className="section-heading fade-up delay-1">Web, mobile app &amp; AI development<br />for startups and businesses in India</h2>
            <p className="lead fade-up delay-2" style={{ margin: 0, maxWidth: 760 }}>
              Based in Anand, Gujarat, we work remotely with startups and businesses across India: business websites, web apps,
              Android and iOS apps, SaaS products and AI features. We also edit videos, at a custom price. You deal directly with the founder, from the first call to launch.
              See <Link href="/services" className="hero-link">all our services</Link>, <Link href="/pricing" className="hero-link">our prices</Link>,
              why we are a <Link href="/web-development-company-india" className="hero-link">web development company in India</Link> you deal with directly,
              or <Link href="/contact" className="hero-link">book a free discovery call</Link>.
            </p>
          </div>
          <Link href="/services" className="btn-ghost fade-up delay-2">
            All services <ArrowUpRight size={18} className="btn-arrow" aria-hidden />
          </Link>
        </div>

        <ul className="services-grid" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {SERVICES.map((svc, i) => {
            const Icon = ICONS[svc.slug] ?? Layers
            return (
              <li key={svc.slug} className={`fade-up delay-${(i % 3) + 1}`} style={{ display: 'flex' }}>
                <Link href={`/services/${svc.slug}`} className="service-card-item" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <span className="svc-icon"><Icon size={20} aria-hidden /></span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--fg3)' }}>{svc.num}</span>
                  </div>
                  <h3 style={{ fontSize: 20, color: 'var(--fg)', marginBottom: 10, lineHeight: 1.25 }}>{svc.title}</h3>
                  <p style={{ fontSize: 15, color: 'var(--fg2)', lineHeight: 1.7, marginBottom: 20 }}>{svc.short}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 'auto' }}>
                    {svc.tech.slice(0, 4).map(t => <span key={t} className="chip">{t}</span>)}
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
