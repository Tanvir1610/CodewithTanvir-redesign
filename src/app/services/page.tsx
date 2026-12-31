import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/ChatbotLazy'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { FaqSection }    from '@/components/shared/FaqSection'
import { JsonLd, breadcrumbLd, webPageLd } from '@/components/seo/JsonLd'
import { SERVICES, PROCESS, HOME_FAQS, SITE, absoluteUrl } from '@/lib/site'

const TITLE = 'Web, Mobile App, UI/UX & AI Development Services'
const DESCRIPTION =
  'Full-stack web development, React Native mobile apps, UI/UX design, backend APIs, AI integration, SaaS development and video editing, scoped and priced for your project.'

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/services' })

const servicesLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: `${SITE.name} services`,
  itemListElement: SERVICES.map((s, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'Service',
      '@id': `${absoluteUrl(`/services/${s.slug}`)}#service`,
      name: s.title,
      description: s.desc,
      serviceType: s.title,
      url: absoluteUrl(`/services/${s.slug}`),
      provider: { '@id': `${SITE.url}/#org` },
      areaServed: 'Worldwide',
    },
  })),
}

const SERVICE_FAQS = HOME_FAQS.filter(f => /technolog|long|cost|support/i.test(f.q))

export default function ServicesPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={webPageLd({ path: '/services', name: TITLE, description: DESCRIPTION })} />
      <JsonLd data={breadcrumbLd([{ name: 'Services', path: '/services' }])} />
      <JsonLd data={servicesLd} />
      <ClientEffects />
      <Navbar />

      <main id="main">
        <header className="page-hero dot-grid">
          <div className="glow-orb" aria-hidden style={{ width: 480, height: 480, background: 'var(--accent2)', top: '-20%', right: '-10%' }} />
          <div className="section-inner" style={{ position: 'relative' }}>
            <div className="section-label rise">What we offer</div>
            <h1 className="page-title rise rise-1">
              Services built<br /><span className="gradient-text">for scale</span>
            </h1>
            <p className="lead rise rise-2">
              We offer {SERVICES.length} services: web development, mobile apps, UI/UX design, backend APIs, AI integration,
              SaaS development and video editing. Hire us for one, or for the whole product. Looking for a{' '}
              <Link href="/web-development-company-india" className="hero-link">web development company in India</Link>? Here is how we work with businesses across the country.
            </p>

            {/* In-page navigation: helps users and gives Google sitelink-style jump links */}
            <nav aria-label="Services on this page" className="rise rise-3" style={{ marginTop: 32 }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {SERVICES.map(s => (
                  <li key={s.slug}><a href={`#${s.slug}`} className="chip" style={{ textDecoration: 'none', fontSize: 12, padding: '8px 14px' }}>{s.title}</a></li>
                ))}
              </ul>
            </nav>
          </div>
        </header>

        {SERVICES.map(svc => (
          <section key={svc.slug} id={svc.slug} className="section" aria-labelledby={`${svc.slug}-title`}>
            <div className="section-inner" style={{ paddingTop: 64, paddingBottom: 64 }}>
              <div className="service-detail-grid" style={{ alignItems: 'start' }}>
                <div className="fade-up">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--fg3)' }}>{svc.num}</span>
                    <span aria-hidden style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                  </div>
                  <h2 id={`${svc.slug}-title`} style={{ fontSize: 'clamp(26px, 3vw, 34px)', color: 'var(--fg)', marginBottom: 16, lineHeight: 1.15 }}>
                    {svc.title}
                  </h2>
                  <p style={{ color: 'var(--fg2)', lineHeight: 1.8, fontSize: 17, marginBottom: 24 }}>{svc.desc}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28 }}>
                    {svc.tech.map(t => <span key={t} className="chip">{t}</span>)}
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <Link href={`/services/${svc.slug}`} className="btn-solid btn-sm">
                      More about {svc.title} <ArrowRight size={16} className="btn-arrow" aria-hidden />
                    </Link>
                    <Link href={`/contact#service=${svc.slug}`} className="btn-ghost btn-sm">Get a quote</Link>
                  </div>
                </div>

                <div className="card fade-up delay-1" style={{ padding: 8 }}>
                  <h3 className="sr-only">What&apos;s included in {svc.title}</h3>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    {svc.features.map((feat, fi) => (
                      <li key={feat} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderBottom: fi < svc.features.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <span aria-hidden style={{ width: 24, height: 24, borderRadius: 7, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'color-mix(in srgb, var(--accent) 18%, transparent)', color: 'var(--accent)', flexShrink: 0 }}>
                          <Check size={14} />
                        </span>
                        <span style={{ color: 'var(--fg)', fontSize: 16 }}>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        ))}

        <section className="section" aria-labelledby="process-title">
          <div className="section-inner rpy">
            <div className="section-label fade-up">How it works</div>
            <h2 id="process-title" className="section-heading fade-up delay-1">Our process</h2>
            <ol className="process-grid" style={{ listStyle: 'none', padding: 0 }}>
              {PROCESS.map((step, i) => (
                <li key={step.step} className={`process-step-item fade-up delay-${i + 1}`}>
                  <div className="process-num" aria-hidden>{step.step}</div>
                  <h3 style={{ fontSize: 19, color: 'var(--fg)', marginBottom: 10 }}>{step.title}</h3>
                  <p style={{ fontSize: 15, color: 'var(--fg2)', lineHeight: 1.7, margin: 0 }}>{step.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <FaqSection faqs={SERVICE_FAQS} title="Pricing & timelines" label="Good to know" />

        <section className="section" style={{ background: 'var(--bg2)' }}>
          <div className="section-inner" style={{ paddingTop: 56, paddingBottom: 56, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24 }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: 'clamp(34px, 4vw, 48px)', color: 'var(--fg)', lineHeight: 1, textTransform: 'uppercase' }}>
                Ready to build something great?
              </h2>
              <p style={{ color: 'var(--fg2)', fontSize: 16, marginTop: 10 }}>Tell us about your project — free consultation, reply within 24 hours.</p>
            </div>
            <Link href="/contact" className="btn-grad">Start a project <ArrowRight size={18} className="btn-arrow" aria-hidden /></Link>
          </div>
        </section>
      </main>
      <Footer />
      <Chatbot />
    </div>
  )
}
