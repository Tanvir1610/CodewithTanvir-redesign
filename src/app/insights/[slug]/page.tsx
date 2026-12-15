import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/ChatbotLazy'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { JsonLd, breadcrumbLd } from '@/components/seo/JsonLd'
import { RichText } from '@/components/insights/RichText'
import { pageMetadata } from '@/lib/seo'
import { SITE, absoluteUrl } from '@/lib/site'
import { AUTHOR, INSIGHTS, getInsight, wordCount } from '@/lib/insights'

export const dynamicParams = false

export function generateStaticParams() {
  return INSIGHTS.map(i => ({ slug: i.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const a = getInsight(slug)
  if (!a) return {}
  const meta = pageMetadata({ title: a.seoTitle, description: a.description, path: `/insights/${slug}`, absoluteTitle: true, ogType: 'article' })
  return {
    ...meta,
    authors: [{ name: AUTHOR.name, url: absoluteUrl(AUTHOR.url) }],
    openGraph: { ...meta.openGraph, type: 'article', publishedTime: a.published, modifiedTime: a.updated, authors: [absoluteUrl(AUTHOR.url)] },
  }
}

const fmt = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export default async function InsightPage({ params }: Props) {
  const { slug } = await params
  const a = getInsight(slug)
  if (!a) notFound()
  const path = `/insights/${slug}`
  const minutes = Math.max(1, Math.round(wordCount(a) / 220))
  const others = INSIGHTS.filter(i => i.slug !== slug)

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${absoluteUrl(path)}#article`,
    headline: a.h1,
    description: a.description,
    datePublished: a.published,
    dateModified: a.updated,
    author: { '@type': 'Person', '@id': `${SITE.url}/#founder`, name: AUTHOR.name, url: absoluteUrl(AUTHOR.url) },
    publisher: { '@id': `${SITE.url}/#org` },
    mainEntityOfPage: absoluteUrl(path),
    image: absoluteUrl('/opengraph-image'),
    inLanguage: 'en-IN',
    wordCount: wordCount(a),
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={articleLd} />
      <JsonLd data={breadcrumbLd([{ name: 'Insights', path: '/insights' }, { name: a.h1, path }])} />
      <ClientEffects />
      <Navbar />

      <main id="main">
        <article>
          <header className="page-hero dot-grid">
            <div className="section-inner" style={{ position: 'relative', maxWidth: 860 }}>
              <nav aria-label="Breadcrumb" style={{ marginBottom: 20 }}>
                <Link href="/insights" className="btn-ghost btn-sm"><ArrowLeft size={16} aria-hidden /> Insights</Link>
              </nav>
              <h1 className="page-title" style={{ fontSize: 'clamp(40px, 6vw, 72px)' }}>{a.h1}</h1>
              <p style={{ color: 'var(--fg3)', fontSize: 14, margin: '16px 0 0' }}>
                By <Link href={AUTHOR.url} className="hero-link">{AUTHOR.name}</Link>, {AUTHOR.role} ·{' '}
                <time dateTime={a.published}>{fmt(a.published)}</time>
                {a.updated !== a.published && <> · Updated <time dateTime={a.updated}>{fmt(a.updated)}</time></>}
                {' '}· {minutes} min read
              </p>
              <p style={{ color: 'var(--fg2)', fontSize: 15, margin: '10px 0 0' }}>
                Related service: <Link href={`/services/${a.service.slug}`} className="hero-link">{a.service.anchor}</Link>
              </p>
            </div>
          </header>

          <div className="section-inner" style={{ maxWidth: 860, paddingTop: 48, paddingBottom: 64 }}>
            <div className="card" style={{ padding: 24, marginBottom: 48 }}>
              <h2 style={{ fontSize: 16, fontFamily: 'var(--font-mono)', letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 10 }}>Short answer</h2>
              <p style={{ color: 'var(--fg)', fontSize: 18, lineHeight: 1.75, margin: 0 }}>{a.answer}</p>
            </div>

            {a.sections.map(sec => (
              <section key={sec.h} style={{ marginBottom: 40 }}>
                <h2 style={{ fontSize: 'clamp(22px, 2.6vw, 28px)', color: 'var(--fg)', marginBottom: 14 }}>{sec.h}</h2>
                {sec.p?.map(x => <p key={x} style={{ color: 'var(--fg2)', fontSize: 17, lineHeight: 1.8, margin: '0 0 14px' }}><RichText text={x} /></p>)}
                {sec.items && (
                  <ul style={{ listStyle: 'none', padding: 0, margin: '4px 0 0', display: 'grid', gap: 10 }}>
                    {sec.items.map(x => (
                      <li key={x} style={{ display: 'flex', gap: 12, color: 'var(--fg)', fontSize: 16, lineHeight: 1.65 }}>
                        <span aria-hidden style={{ width: 22, height: 22, marginTop: 2, borderRadius: 6, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'color-mix(in srgb, var(--accent) 16%, transparent)', color: 'var(--accent)', flexShrink: 0 }}><Check size={13} /></span>
                        <span><RichText text={x} /></span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <aside className="card" style={{ padding: 28, marginTop: 56, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
              <div>
                <p style={{ color: 'var(--fg)', fontSize: 18, fontWeight: 600, margin: '0 0 6px' }}>Need help with this?</p>
                <p style={{ color: 'var(--fg2)', fontSize: 15, margin: 0 }}>
                  See our <Link href={`/services/${a.service.slug}`} className="hero-link">{a.service.anchor}</Link>, or send your requirements for a fixed quote.
                </p>
              </div>
              <Link href={`/contact?service=${a.service.slug}`} className="btn-solid">Get a quote <ArrowRight size={18} className="btn-arrow" aria-hidden /></Link>
            </aside>
          </div>
        </article>

        {others.length > 0 && (
          <section className="section" style={{ background: 'var(--bg2)' }} aria-labelledby="more-insights">
            <div className="section-inner" style={{ paddingTop: 48, paddingBottom: 48, maxWidth: 860 }}>
              <h2 id="more-insights" style={{ fontSize: 22, color: 'var(--fg)', marginBottom: 16 }}>More insights</h2>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
                {others.map(o => <li key={o.slug}><Link href={`/insights/${o.slug}`} className="hero-link" style={{ fontSize: 17 }}>{o.h1}</Link></li>)}
              </ul>
            </div>
          </section>
        )}
      </main>
      <Footer />
      <Chatbot />
    </div>
  )
}
