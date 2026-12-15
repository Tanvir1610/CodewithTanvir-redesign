import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/ChatbotLazy'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { JsonLd, breadcrumbLd, webPageLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo'
import { absoluteUrl } from '@/lib/site'
import { AUTHOR, INSIGHTS } from '@/lib/insights'

const TITLE = 'Insights: Guides on Websites, Apps and AI'
const DESCRIPTION =
  'Plain-language guides on website costs in India, choosing Next.js and using AI in your business, written by the founder of CodewithTanvir.'

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/insights' })

export default function InsightsPage() {
  const listLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Insights',
    itemListElement: INSIGHTS.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.h1, url: absoluteUrl(`/insights/${a.slug}`) })),
  }
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={webPageLd({ path: '/insights', name: TITLE, description: DESCRIPTION, type: 'CollectionPage' })} />
      <JsonLd data={breadcrumbLd([{ name: 'Insights', path: '/insights' }])} />
      <JsonLd data={listLd} />
      <ClientEffects />
      <Navbar />
      <main id="main">
        <header className="page-hero dot-grid">
          <div className="section-inner" style={{ position: 'relative' }}>
            <div className="section-label rise">Insights</div>
            <h1 className="page-title rise rise-1">Guides for business owners</h1>
            <p className="lead rise rise-2" style={{ maxWidth: 720 }}>
              Straight answers on websites, apps and AI: what things cost, what to choose and what to watch out for. Written by {AUTHOR.name}, founder of CodewithTanvir.
            </p>
          </div>
        </header>
        <section className="section" aria-label="Articles">
          <div className="section-inner rpy">
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))' }}>
              {INSIGHTS.map(a => (
                <li key={a.slug} className="card card-hover" style={{ padding: 28, display: 'flex', flexDirection: 'column' }}>
                  <h2 style={{ fontSize: 22, color: 'var(--fg)', marginBottom: 10 }}>{a.h1}</h2>
                  <p style={{ color: 'var(--fg2)', fontSize: 15, lineHeight: 1.7, margin: '0 0 20px' }}>{a.description}</p>
                  <Link href={`/insights/${a.slug}`} className="btn-ghost btn-sm" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
                    Read the guide <ArrowRight size={16} className="btn-arrow" aria-hidden /><span className="sr-only">: {a.h1}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
      <Chatbot />
    </div>
  )
}
