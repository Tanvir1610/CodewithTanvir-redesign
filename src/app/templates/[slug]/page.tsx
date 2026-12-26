import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/ChatbotLazy'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { FaqSection }    from '@/components/shared/FaqSection'
import { JsonLd, breadcrumbLd } from '@/components/seo/JsonLd'
import { BuyBox } from '@/components/templates/BuyBox'
import { pageMetadata } from '@/lib/seo'
import { SITE, absoluteUrl, formatInr } from '@/lib/site'
import { availableTemplates, findTemplate, kindLabel, kindOf, licencesFor } from '@/lib/templates'
import { websiteFaqs, workflowFaqs } from '../faqs'

export const dynamicParams = false

export function generateStaticParams() {
  return availableTemplates().map(t => ({ slug: t.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const t = findTemplate(slug)
  if (!t) return {}
  return pageMetadata({
    title: kindOf(t) === 'workflow' ? `${t.name}: ${kindLabel('workflow')}` : `${t.name}: ${t.stack.some(s => s.startsWith('Next.js')) ? 'Next.js ' : ''}website template for ${t.niche.toLowerCase()}`,
    description: `${t.summary} ${formatInr(t.standardInr)}, instant download.`.slice(0, 160),
    path: `/templates/${slug}`,
  })
}

const h2 = { fontSize: 'clamp(22px, 2.6vw, 28px)', color: 'var(--fg)', margin: '0 0 16px' } as const

export default async function TemplatePage({ params }: Props) {
  const { slug } = await params
  const t = findTemplate(slug)
  if (!t || t.status !== 'available') notFound()
  const path = `/templates/${slug}`
  const kind = kindOf(t)
  const LICENCES = licencesFor(kind)
  const isWorkflow = kind === 'workflow'

  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${t.name} ${kindLabel(kind)}`,
    description: t.summary,
    image: t.image ? absoluteUrl(t.image) : undefined,
    brand: { '@type': 'Brand', name: SITE.name },
    offers: (['standard', 'agency'] as const).map(l => ({
      '@type': 'Offer',
      name: `${LICENCES[l].label} licence`,
      price: l === 'agency' ? t.agencyInr : t.standardInr,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url: absoluteUrl(path),
    })),
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={productLd} />
      <JsonLd data={breadcrumbLd([{ name: 'Templates', path: '/templates' }, { name: t.name, path }])} />
      <ClientEffects />
      <Navbar />
      <main id="main">
        <header className="page-hero" style={{ paddingBottom: 32 }}>
          <div className="section-inner">
            <Link href="/templates" className="link-underline" style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: 14, color: 'var(--fg2)', marginBottom: 20 }}>
              <ArrowLeft size={15} aria-hidden /> All templates
            </Link>
            <p style={{ margin: '0 0 8px', color: 'var(--fg3)', fontSize: 14 }}>{t.niche}</p>
            <h1 className="page-title" style={{ marginBottom: 16 }}>{t.name}</h1>
            <p className="lead">{t.summary}</p>
          </div>
        </header>

        <section className="section">
          <div className="section-inner" style={{ display: 'grid', gap: 32, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', alignItems: 'start', paddingBottom: 48 }}>
            <div style={{ display: 'grid', gap: 16 }}>
              {t.image && (
                <a href={t.demo} target="_blank" rel="noopener" aria-label={isWorkflow ? `See how ${t.name} works` : `Open the ${t.name} live demo`}>
                  <Image src={t.image} alt={isWorkflow ? `${t.name} workflow overview` : `${t.name} template home page`} width={1200} height={750} priority className="card" style={{ width: '100%', height: 'auto', padding: 0, overflow: 'hidden' }} />
                </a>
              )}
              {t.demo && (
                <a href={t.demo} target="_blank" rel="noopener" className="btn-ghost" style={{ justifySelf: 'start' }}>
                  {isWorkflow ? 'See how it works' : 'View live demo'} <ArrowUpRight size={16} aria-hidden />
                </a>
              )}
            </div>
            <BuyBox slug={t.slug} name={t.name} standardInr={t.standardInr} agencyInr={t.agencyInr} kind={kind} />
          </div>
        </section>

        <section className="section">
          <div className="section-inner" style={{ display: 'grid', gap: 40, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', paddingBottom: 56 }}>
            <div>
              <h2 style={h2}>What you get</h2>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10 }}>
                {t.features.map(f => (
                  <li key={f} style={{ display: 'flex', gap: 10, fontSize: 16, color: 'var(--fg)', lineHeight: 1.55 }}>
                    <Check size={17} aria-hidden style={{ color: 'var(--success)', flexShrink: 0, marginTop: 3 }} />{f}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 style={h2}>{isWorkflow ? 'What it does, step by step' : 'Sections on the page'}</h2>
              {isWorkflow ? (
                <ol style={{ margin: '0 0 24px', paddingLeft: 22, display: 'grid', gap: 6, color: 'var(--fg)', fontSize: 16, lineHeight: 1.55 }}>
                  {t.sections.map(s => <li key={s}>{s}</li>)}
                </ol>
              ) : (
                <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 8, listStyle: 'none', padding: 0, margin: '0 0 24px' }}>
                  {t.sections.map(s => <li key={s} className="chip">{s}</li>)}
                </ul>
              )}
              <h2 style={h2}>{isWorkflow ? 'Works with' : 'Built with'}</h2>
              <p style={{ color: 'var(--fg2)', margin: 0 }}>{t.stack.join(' · ')}{t.version && ` · version ${t.version}`}</p>
            </div>
          </div>
        </section>

        <FaqSection faqs={isWorkflow ? workflowFaqs(t.slug) : websiteFaqs(t.slug)} title="Before you buy" label="Good to know" />
      </main>
      <Footer />
      <Chatbot />
    </div>
  )
}
