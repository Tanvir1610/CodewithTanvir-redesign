import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check, Minus, Sparkles } from 'lucide-react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/ChatbotLazy'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { FaqSection }    from '@/components/shared/FaqSection'
import { JsonLd, breadcrumbLd, webPageLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo'
import { CUSTOM_QUOTES, FOUNDING_SPOTS_LEFT, PACKAGES, PRICING_FAQS, SITE, absoluteUrl, formatInr, listText } from '@/lib/site'

const TITLE = 'Pricing — Website, App & AI Development Packages in India'
const DESCRIPTION =
  'Fixed-price packages in INR: Starter Website from ₹14,999, Business Website, monthly Website Care, SEO setup, AI website assistant, UI/UX design, and web or Android app MVPs. Video editing is quoted for each client. No GST.'

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/pricing' })

const founding = FOUNDING_SPOTS_LEFT > 0

// Offer data for search engines — the same prices people see on the page.
const offersLd = {
  '@context': 'https://schema.org',
  '@type': 'OfferCatalog',
  name: `${SITE.name} packages`,
  url: absoluteUrl('/pricing'),
  itemListElement: PACKAGES.map(p => ({
    '@type': 'Offer',
    name: p.name,
    description: p.includes.join('; '),
    url: `${absoluteUrl('/pricing')}#${p.slug}`,
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: founding ? p.foundingInr : p.standardInr,
      priceCurrency: 'INR',
      ...(p.from ? { minPrice: founding ? p.foundingInr : p.standardInr } : {}),
      ...(p.unit === '/month' ? { unitText: 'MONTH' } : {}),
    },
    seller: { '@id': `${SITE.url}/#org` },
    itemOffered: { '@type': 'Service', name: p.name, provider: { '@id': `${SITE.url}/#org` } },
  })),
}

export default function PricingPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={webPageLd({ path: '/pricing', name: TITLE, description: DESCRIPTION })} />
      <JsonLd data={breadcrumbLd([{ name: 'Pricing', path: '/pricing' }])} />
      <JsonLd data={offersLd} />
      <ClientEffects />
      <Navbar />

      <main id="main">
        <header className="page-hero dot-grid">
          <div className="glow-orb" aria-hidden style={{ width: 460, height: 460, background: 'var(--accent)', top: '-20%', right: '-10%' }} />
          <div className="section-inner" style={{ position: 'relative' }}>
            <div className="section-label rise">Pricing</div>
            <h1 className="page-title rise rise-1">Clear prices,<br /><span className="gradient-text">fixed scope</span></h1>
            <p className="lead rise rise-2">
              Every package has a fixed price in rupees and a written scope. Video editing gets a custom price for each
              client. No GST is charged, and anything outside a package is quoted before work starts.
            </p>
            {founding && (
              <div className="status-pill rise rise-3" style={{ marginTop: 24 }}>
                <Sparkles size={15} aria-hidden style={{ color: 'var(--accent)' }} />
                Founding-client prices for our first 3 clients — {FOUNDING_SPOTS_LEFT} {FOUNDING_SPOTS_LEFT === 1 ? 'spot' : 'spots'} left
              </div>
            )}
          </div>
        </header>

        <section className="section" aria-labelledby="packages-title">
          <div className="section-inner rpy" style={{ paddingTop: 56 }}>
            <h2 id="packages-title" className="sr-only">Packages</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))' }}>
              {PACKAGES.map(p => {
                const price = founding ? p.foundingInr : p.standardInr
                return (
                  <li key={p.slug} id={p.slug} className="card fade-up" style={{ padding: 24, display: 'flex', flexDirection: 'column', position: 'relative',
                    borderColor: p.featured ? 'var(--accent)' : undefined, boxShadow: p.featured ? 'var(--glow)' : undefined }}>
                    {p.featured && <span className="chip" style={{ position: 'absolute', top: -12, left: 20, background: 'var(--bg)', color: 'var(--accent)', borderColor: 'var(--accent)' }}>Most popular</span>}
                    <h3 style={{ fontSize: 20, color: 'var(--fg)', margin: '0 0 4px' }}>{p.name}</h3>
                    <p style={{ fontSize: 14, color: 'var(--fg3)', margin: '0 0 18px' }}>{p.for}</p>
                    <p style={{ margin: '0 0 4px', display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                      {p.from && <span style={{ fontSize: 14, color: 'var(--fg2)' }}>from</span>}
                      <span style={{ fontSize: 34, fontWeight: 700, color: 'var(--fg)', letterSpacing: '-0.02em' }}>{formatInr(price)}</span>
                      {p.unit && <span style={{ fontSize: 15, color: 'var(--fg2)' }}>{p.unit}</span>}
                    </p>
                    <p style={{ fontSize: 13, color: 'var(--fg3)', margin: '0 0 20px', minHeight: 20 }}>
                      {founding ? <>Founding price · standard <s>{formatInr(p.standardInr)}</s>{p.unit ?? ''}</> : 'No GST charged'}
                    </p>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px', display: 'grid', gap: 8 }}>
                      {p.includes.map(i => (
                        <li key={i} style={{ display: 'flex', gap: 10, fontSize: 15, color: 'var(--fg)', lineHeight: 1.5 }}>
                          <Check size={16} aria-hidden style={{ color: 'var(--success)', flexShrink: 0, marginTop: 3 }} />{i}
                        </li>
                      ))}
                      {p.excludes.map(i => (
                        <li key={i} style={{ display: 'flex', gap: 10, fontSize: 14, color: 'var(--fg3)', lineHeight: 1.5 }}>
                          <Minus size={16} aria-hidden style={{ flexShrink: 0, marginTop: 2 }} /><span><span className="sr-only">Not included: </span>{i}</span>
                        </li>
                      ))}
                    </ul>
                    <dl style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13, color: 'var(--fg2)', margin: '0 0 20px' }}>
                      <div><dt style={{ display: 'inline', color: 'var(--fg3)' }}>Timeline: </dt><dd style={{ display: 'inline', margin: 0 }}>{p.timeline}</dd></div>
                      {p.revisions !== '—' && <div><dt style={{ display: 'inline', color: 'var(--fg3)' }}>Revisions: </dt><dd style={{ display: 'inline', margin: 0 }}>{p.revisions}</dd></div>}
                    </dl>
                    <Link href={`/contact#package=${p.slug}`} className={p.featured ? 'btn-solid btn-sm' : 'btn-ghost btn-sm'} style={{ marginTop: 'auto' }}>
                      Enquire about {p.name} <ArrowRight size={16} aria-hidden />
                    </Link>
                  </li>
                )
              })}
              {CUSTOM_QUOTES.map(q => (
                <li key={q.slug} id={q.slug} className="card fade-up" style={{ padding: 24, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ fontSize: 20, color: 'var(--fg)', margin: '0 0 4px' }}>{q.name}</h3>
                  <p style={{ fontSize: 14, color: 'var(--fg3)', margin: '0 0 18px' }}>{q.for}</p>
                  <p style={{ fontSize: 34, fontWeight: 700, color: 'var(--fg)', letterSpacing: '-0.02em', margin: '0 0 4px' }}>Custom price</p>
                  <p style={{ fontSize: 13, color: 'var(--fg3)', margin: '0 0 20px', minHeight: 20 }}>Based on what you need</p>
                  <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px', display: 'grid', gap: 8 }}>
                    {q.includes.map(i => (
                      <li key={i} style={{ display: 'flex', gap: 10, fontSize: 15, color: 'var(--fg)', lineHeight: 1.5 }}>
                        <Check size={16} aria-hidden style={{ color: 'var(--success)', flexShrink: 0, marginTop: 3 }} />{i}
                      </li>
                    ))}
                  </ul>
                  <p style={{ fontSize: 13, color: 'var(--fg2)', lineHeight: 1.6, margin: '0 0 20px' }}>Your quote depends on {listText(q.dependsOn)}.</p>
                  <Link href={`/contact#service=${q.slug}`} className="btn-ghost btn-sm" style={{ marginTop: 'auto' }}>
                    Get a quote for {q.name} <ArrowRight size={16} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            <p style={{ marginTop: 24, fontSize: 14, color: 'var(--fg3)', textAlign: 'center' }}>
              Prices in Indian rupees. CodewithTanvir is not registered under GST, so no GST is added. International clients are quoted in US dollars.
            </p>
          </div>
        </section>

        <FaqSection faqs={PRICING_FAQS} title="Pricing questions" label="Good to know" />
      </main>

      <Footer />
      <Chatbot />
    </div>
  )
}
