import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/ChatbotLazy'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { JsonLd, breadcrumbLd, webPageLd } from '@/components/seo/JsonLd'
import { WorkCard }      from '@/components/shared/WorkCard'
import { pageMetadata } from '@/lib/seo'
import { absoluteUrl } from '@/lib/site'
import { WORK } from '@/lib/work'

const TITLE = 'Selected Work: Client Work and Our Own Products'
const DESCRIPTION =
  'A website for Rutu Ice Cream in Anand, plus our own products: Errorless, an AI code debugging tool, and this platform. The problem, stack and decisions behind each.'

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/work' })

export default function WorkIndexPage() {
  const listLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Selected work',
    itemListElement: WORK.map((w, i) => ({ '@type': 'ListItem', position: i + 1, name: w.name, url: absoluteUrl(`/work/${w.slug}`) })),
  }
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={webPageLd({ path: '/work', name: TITLE, description: DESCRIPTION, type: 'CollectionPage' })} />
      <JsonLd data={breadcrumbLd([{ name: 'Selected work', path: '/work' }])} />
      <JsonLd data={listLd} />
      <ClientEffects />
      <Navbar />

      <main id="main">
        <header className="page-hero dot-grid">
          <div className="glow-orb" aria-hidden style={{ width: 480, height: 480, background: 'var(--accent2)', top: '-20%', right: '-10%' }} />
          <div className="section-inner" style={{ position: 'relative' }}>
            <div className="section-label rise">Selected work</div>
            <h1 className="page-title rise rise-1">Client work and our own products</h1>
            <p className="lead rise rise-2" style={{ maxWidth: 760 }}>
              CodewithTanvir is a new studio, so this list is short and every item on it is real. Each one says whether we made it for a
              client or for ourselves, with the problem, the stack and the decisions behind it.
            </p>
          </div>
        </header>

        <section className="section" aria-label="Projects">
          <div className="section-inner rpy">
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))' }}>
              {WORK.map(w => (
                <WorkCard key={w.slug} shot={w.screenshots[0]}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                    <span className="chip">{w.label}</span>
                    <span className="chip" style={{ color: w.status === 'Live' ? 'var(--success)' : 'var(--accent)' }}>{w.status}</span>
                  </div>
                  <h2 style={{ fontSize: 24, color: 'var(--fg)', marginBottom: 10 }}>{w.name}</h2>
                  <p style={{ fontSize: 16, color: 'var(--fg2)', lineHeight: 1.7, margin: '0 0 20px' }}>{w.summary}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 24 }}>
                    {w.stack.slice(0, 6).map(t => <span key={t} className="chip">{t}</span>)}
                  </div>
                  <Link href={`/work/${w.slug}`} className="btn-solid btn-sm" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
                    How we built {w.name} <ArrowRight size={16} className="btn-arrow" aria-hidden />
                  </Link>
                </WorkCard>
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
