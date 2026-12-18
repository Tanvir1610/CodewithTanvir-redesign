import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/ChatbotLazy'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { FaqSection }    from '@/components/shared/FaqSection'
import { JsonLd, breadcrumbLd, webPageLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo'
import { formatInr } from '@/lib/site'
import { TEMPLATES } from '@/lib/templates'
import { TEMPLATE_FAQS } from './faqs'

const TITLE = 'Website Templates for Indian Salons, Clinics, Gyms and Coaching Classes'
const DESCRIPTION =
  'Ready-made Next.js, React and Tailwind website templates for Indian local businesses: prices in rupees, WhatsApp booking and Google-ready SEO. Buy once, download instantly.'

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/templates' })

export default function TemplatesPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={webPageLd({ path: '/templates', name: TITLE, description: DESCRIPTION, type: 'CollectionPage' })} />
      <JsonLd data={breadcrumbLd([{ name: 'Templates', path: '/templates' }])} />
      <ClientEffects />
      <Navbar />
      <main id="main">
        <header className="page-hero dot-grid">
          <div className="section-inner" style={{ position: 'relative' }}>
            <div className="section-label rise">Templates</div>
            <h1 className="page-title rise rise-1">Websites for local business,<br /><span className="gradient-text">ready to launch</span></h1>
            <p className="lead rise rise-2">
              Next.js and Tailwind templates made for Indian salons, clinics, gyms and coaching classes. Prices in rupees,
              WhatsApp booking built in, and one file to edit. Buy once and download straight away.
            </p>
          </div>
        </header>

        <section className="section" aria-labelledby="tpl-list">
          <div className="section-inner rpy" style={{ paddingTop: 48 }}>
            <h2 id="tpl-list" className="sr-only">All templates</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 20, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))' }}>
              {TEMPLATES.map(t => {
                const live = t.status === 'available'
                return (
                  <li key={t.slug} className="card card-hover" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    {t.image ? (
                      <Image src={t.image} alt={`${t.name} template preview`} width={1200} height={750} style={{ width: '100%', height: 'auto', display: 'block' }} />
                    ) : (
                      <div aria-hidden style={{ aspectRatio: '16 / 10', display: 'grid', placeItems: 'center', background: 'var(--hover-bg)', color: 'var(--fg3)', fontSize: 14 }}>Coming soon</div>
                    )}
                    <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                      <p style={{ margin: 0, fontSize: 13, color: 'var(--fg3)' }}>{t.niche}</p>
                      <h3 style={{ margin: 0, fontSize: 22, color: 'var(--fg)' }}>{t.name}</h3>
                      <p style={{ margin: 0, fontSize: 15, color: 'var(--fg2)', lineHeight: 1.6 }}>{t.summary}</p>
                      <p style={{ margin: '8px 0 14px', fontSize: 15, color: 'var(--fg)' }}>
                        {live ? <><strong style={{ fontSize: 24 }}>{formatInr(t.standardInr)}</strong> <span style={{ color: 'var(--fg3)' }}>one-time</span></> : <span style={{ color: 'var(--fg3)' }}>Coming soon · from {formatInr(t.standardInr)}</span>}
                      </p>
                      {live && (
                        <Link href={`/templates/${t.slug}`} className="btn-solid btn-sm" style={{ marginTop: 'auto' }}>
                          See {t.name} <ArrowRight size={16} aria-hidden />
                        </Link>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
            <p style={{ marginTop: 24, fontSize: 14, color: 'var(--fg3)', textAlign: 'center' }}>
              Want one built for you instead? See <Link href="/pricing" className="link-underline">website packages</Link>.
            </p>
          </div>
        </section>

        <FaqSection faqs={TEMPLATE_FAQS} title="Template questions" label="Good to know" />
      </main>
      <Footer />
      <Chatbot />
    </div>
  )
}
