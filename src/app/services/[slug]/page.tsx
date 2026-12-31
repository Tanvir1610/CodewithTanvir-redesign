import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/ChatbotLazy'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { FaqSection }    from '@/components/shared/FaqSection'
import { JsonLd, breadcrumbLd, webPageLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo'
import { CUSTOM_QUOTES, FOUNDING_SPOTS_LEFT, PACKAGES, PROCESS, SERVICES, SITE, absoluteUrl, formatInr, listText } from '@/lib/site'
import { SERVICE_PAGES } from '@/lib/service-pages'
import { workForService } from '@/lib/work'
import { insightsForService } from '@/lib/insights'
import { RichText } from '@/components/insights/RichText'

export const dynamicParams = false

export function generateStaticParams() {
  return SERVICES.filter(s => SERVICE_PAGES[s.slug]).map(s => ({ slug: s.slug }))
}

type Props = { params: Promise<{ slug: string }> }

function find(slug: string) {
  const svc = SERVICES.find(s => s.slug === slug)
  const page = SERVICE_PAGES[slug]
  return svc && page ? { svc, page } : null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const f = find(slug)
  if (!f) return {}
  return pageMetadata({ title: f.page.seoTitle, description: f.page.metaDescription, path: `/services/${slug}`, absoluteTitle: true })
}

function Tick() {
  return (
    <span aria-hidden style={{ width: 22, height: 22, marginTop: 2, borderRadius: 6, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'color-mix(in srgb, var(--accent) 16%, transparent)', color: 'var(--accent)', flexShrink: 0 }}>
      <Check size={13} />
    </span>
  )
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params
  const f = find(slug)
  if (!f) notFound()
  const { svc, page } = f
  const path = `/services/${slug}`
  const packages = page.packages.map(p => PACKAGES.find(x => x.slug === p)).filter(p => p !== undefined)
  const customQuote = CUSTOM_QUOTES.find(q => q.slug === slug)
  const steps = page.process ?? PROCESS
  const built = workForService(slug)
  const reading = insightsForService(slug)
  const others = SERVICES.filter(s => s.slug !== slug && SERVICE_PAGES[s.slug])
  const founding = FOUNDING_SPOTS_LEFT > 0

  const serviceLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${absoluteUrl(path)}#service`,
    name: svc.title,
    serviceType: svc.title,
    description: page.intro,
    url: absoluteUrl(path),
    provider: { '@id': `${SITE.url}/#org` },
    areaServed: [{ '@type': 'Country', name: 'India' }, 'Worldwide'],
    ...(packages.length && {
      offers: packages.map(p => ({
        '@type': 'Offer',
        name: p.name,
        price: founding ? p.foundingInr : p.standardInr,
        priceCurrency: 'INR',
        url: absoluteUrl('/pricing'),
      })),
    }),
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={webPageLd({ path, name: page.seoTitle, description: page.metaDescription })} />
      <JsonLd data={breadcrumbLd([{ name: 'Services', path: '/services' }, { name: svc.title, path }])} />
      <JsonLd data={serviceLd} />
      <ClientEffects />
      <Navbar />

      <main id="main">
        <header className="page-hero dot-grid">
          <div className="glow-orb" aria-hidden style={{ width: 480, height: 480, background: 'var(--accent2)', top: '-20%', right: '-10%' }} />
          <div className="section-inner" style={{ position: 'relative' }}>
            <nav aria-label="Breadcrumb" className="rise" style={{ marginBottom: 20 }}>
              <Link href="/services" className="btn-ghost btn-sm"><ArrowLeft size={16} aria-hidden /> All services</Link>
            </nav>
            <div className="section-label rise">{svc.title}</div>
            <h1 className="page-title rise rise-1" style={{ maxWidth: 900 }}>{page.h1}</h1>
            <p className="lead rise rise-2" style={{ maxWidth: 760 }}>{page.intro}</p>
            <div className="rise rise-3" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 32 }}>
              <Link href={`/contact#service=${slug}`} className="btn-solid">Get a free quote <ArrowRight size={18} className="btn-arrow" aria-hidden /></Link>
              <Link href="/pricing" className="btn-ghost">See prices</Link>
            </div>
          </div>
        </header>

        {page.depth && (
          <section className="section" aria-label={`${svc.title} in depth`}>
            <div className="section-inner" style={{ paddingTop: 64, paddingBottom: 24, maxWidth: 860 }}>
              {page.depth.map(sec => (
                <div key={sec.h} style={{ marginBottom: 40 }}>
                  <h2 style={{ fontSize: 'clamp(22px, 2.6vw, 28px)', color: 'var(--fg)', marginBottom: 14 }}>{sec.h}</h2>
                  {sec.p?.map(x => <p key={x} style={{ color: 'var(--fg2)', fontSize: 17, lineHeight: 1.8, margin: '0 0 14px' }}><RichText text={x} /></p>)}
                  {sec.items && (
                    <ul style={{ listStyle: 'none', padding: 0, margin: '4px 0 0', display: 'grid', gap: 10 }}>
                      {sec.items.map(x => <li key={x} style={{ display: 'flex', gap: 12, color: 'var(--fg)', fontSize: 16, lineHeight: 1.6 }}><Tick />{x}</li>)}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="section" aria-labelledby="included-title">
          <div className="section-inner" style={{ paddingTop: 64, paddingBottom: 64 }}>
            <div className="service-detail-grid" style={{ alignItems: 'start' }}>
              <div>
                <h2 id="included-title" style={{ fontSize: 'clamp(24px, 3vw, 32px)', color: 'var(--fg)', marginBottom: 20 }}>What&apos;s included</h2>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
                  {svc.features.map(x => <li key={x} style={{ display: 'flex', gap: 12, color: 'var(--fg)', fontSize: 16, lineHeight: 1.6 }}><Tick />{x}</li>)}
                </ul>
                <h3 style={{ fontSize: 18, color: 'var(--fg)', margin: '32px 0 14px' }}>{svc.techLabel ?? 'Technology'}</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {svc.tech.map(t => <span key={t} className="chip">{t}</span>)}
                </div>
              </div>
              <div className="card" style={{ padding: 28 }}>
                <h2 style={{ fontSize: 22, color: 'var(--fg)', marginBottom: 16 }}>Who it&apos;s for</h2>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
                  {page.whoFor.map(x => <li key={x} style={{ display: 'flex', gap: 12, color: 'var(--fg2)', fontSize: 16, lineHeight: 1.6 }}><Tick />{x}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {packages.length > 0 && (
          <section className="section" style={{ background: 'var(--bg2)' }} aria-labelledby="price-title">
            <div className="section-inner rpy">
              <div className="section-label">Pricing</div>
              <h2 id="price-title" className="section-heading">Packages for this service</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginTop: 32 }}>
                {packages.map(p => (
                  <div key={p.slug} className="card" style={{ padding: 24 }}>
                    <h3 style={{ fontSize: 19, color: 'var(--fg)', marginBottom: 6 }}>{p.name}</h3>
                    <p style={{ color: 'var(--fg2)', fontSize: 15, margin: '0 0 14px' }}>{p.for}</p>
                    <p style={{ fontSize: 26, fontWeight: 700, color: 'var(--fg)', margin: 0 }}>
                      {p.from ? 'From ' : ''}{formatInr(founding ? p.foundingInr : p.standardInr)}{p.unit ?? ''}
                    </p>
                    <p style={{ color: 'var(--fg3)', fontSize: 13, margin: '4px 0 0' }}>{founding ? 'Founding-client price' : 'No GST charged'} · {p.timeline}</p>
                  </div>
                ))}
              </div>
              <p style={{ color: 'var(--fg2)', fontSize: 15, marginTop: 20 }}>
                What each package includes and excludes is on the <Link href="/pricing" style={{ color: 'var(--accent)' }}>pricing page</Link>.
              </p>
            </div>
          </section>
        )}

        {customQuote && (
          <section className="section" style={{ background: 'var(--bg2)' }} aria-labelledby="quote-title">
            <div className="section-inner rpy">
              <div className="section-label">Pricing</div>
              <h2 id="quote-title" className="section-heading">Custom price for every client</h2>
              <p className="lead" style={{ maxWidth: 760 }}>
                There is no fixed price. Your quote depends on {listText(customQuote.dependsOn)}. You get it in writing, and
                work starts only after you agree to it.
              </p>
              <Link href={`/contact#service=${slug}`} className="btn-solid" style={{ marginTop: 28 }}>Get a custom quote <ArrowRight size={18} className="btn-arrow" aria-hidden /></Link>
            </div>
          </section>
        )}

        <section className="section" aria-labelledby="process-title">
          <div className="section-inner rpy">
            <div className="section-label">How it works</div>
            <h2 id="process-title" className="section-heading">Our process</h2>
            <ol className="process-grid" style={{ listStyle: 'none', padding: 0 }}>
              {steps.map(step => (
                <li key={step.step} className="process-step-item">
                  <div className="process-num" aria-hidden>{step.step}</div>
                  <h3 style={{ fontSize: 19, color: 'var(--fg)', marginBottom: 10 }}>{step.title}</h3>
                  <p style={{ fontSize: 15, color: 'var(--fg2)', lineHeight: 1.7, margin: 0 }}>{step.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {built.length > 0 && (
          <section className="section" aria-labelledby="built-title">
            <div className="section-inner rpy">
              <div className="section-label">Built by us</div>
              <h2 id="built-title" className="section-heading">Our work in this area</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginTop: 32 }}>
                {built.map(b => (
                  <div key={b.slug} className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column' }}>
                    <p style={{ color: 'var(--fg3)', fontSize: 13, margin: '0 0 6px' }}>{b.label} · {b.status}</p>
                    <h3 style={{ fontSize: 20, color: 'var(--fg)', marginBottom: 10 }}>{b.name}</h3>
                    <p style={{ color: 'var(--fg2)', fontSize: 15, lineHeight: 1.7, margin: '0 0 18px' }}>{b.summary}</p>
                    <Link href={`/work/${b.slug}`} className="btn-ghost btn-sm" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
                      How we built {b.name} <ArrowRight size={16} className="btn-arrow" aria-hidden />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {reading.length > 0 && (
          <section className="section" aria-labelledby="reading-title">
            <div className="section-inner" style={{ paddingTop: 48, paddingBottom: 48, maxWidth: 860 }}>
              <h2 id="reading-title" style={{ fontSize: 22, color: 'var(--fg)', marginBottom: 16 }}>Related reading</h2>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
                {reading.map(r => <li key={r.slug}><Link href={`/insights/${r.slug}`} className="hero-link" style={{ fontSize: 17 }}>{r.h1}</Link></li>)}
              </ul>
            </div>
          </section>
        )}

        <FaqSection faqs={page.faqs} title={`${svc.title}: common questions`} />

        <section className="section" style={{ background: 'var(--bg2)' }} aria-labelledby="more-title">
          <div className="section-inner" style={{ paddingTop: 56, paddingBottom: 56 }}>
            <h2 id="more-title" style={{ fontSize: 22, color: 'var(--fg)', marginBottom: 16 }}>Other services</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 32px', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {others.map(s => <li key={s.slug}><Link href={`/services/${s.slug}`} className="chip" style={{ textDecoration: 'none', padding: '8px 14px' }}>{s.title}</Link></li>)}
            </ul>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24 }}>
              <p style={{ color: 'var(--fg2)', fontSize: 16, margin: 0 }}>Tell us about your project. Free consultation, reply within 24 hours.</p>
              <Link href={`/contact#service=${slug}`} className="btn-grad">Start a project <ArrowRight size={18} className="btn-arrow" aria-hidden /></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <Chatbot />
    </div>
  )
}
