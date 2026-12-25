import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/ChatbotLazy'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { ClientQuote }   from '@/components/shared/ClientQuote'
import { JsonLd, breadcrumbLd, webPageLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo'
import { SERVICES, SITE, absoluteUrl } from '@/lib/site'
import { SERVICE_ANCHORS, WORK, getWork, testimonialOf } from '@/lib/work'

export const dynamicParams = false

export function generateStaticParams() {
  return WORK.map(w => ({ slug: w.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const w = getWork(slug)
  if (!w) return {}
  return pageMetadata({ title: w.seoTitle, description: w.metaDescription, path: `/work/${slug}`, absoluteTitle: true, ogType: 'article' })
}

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} style={{ fontSize: 'clamp(22px, 2.6vw, 28px)', color: 'var(--fg)', marginBottom: 16 }}>{children}</h2>
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params
  const w = getWork(slug)
  if (!w) notFound()
  const path = `/work/${slug}`
  const services = SERVICES.filter(s => w.services.includes(s.slug))
  const ownProduct = w.label === 'Our product'
  const clientProject = w.label === 'Client project'
  const testimonial = testimonialOf(w)
  const firstExternal = w.links.find(l => l.href.startsWith('http'))

  const itemLd = ownProduct
    ? {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': `${absoluteUrl(path)}#app`,
        name: w.name,
        description: w.summary,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Web, Android',
        ...(firstExternal && { url: firstExternal.href }),
        author: { '@id': `${SITE.url}/#founder` },
        publisher: { '@id': `${SITE.url}/#org` },
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        '@id': `${absoluteUrl(path)}#work`,
        name: w.name,
        description: w.summary,
        ...(clientProject && firstExternal && { url: firstExternal.href }),
        creator: { '@id': `${SITE.url}/#org` },
      }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={webPageLd({ path, name: w.seoTitle, description: w.metaDescription })} />
      <JsonLd data={breadcrumbLd([{ name: 'Selected work', path: '/work' }, { name: w.name, path }])} />
      <JsonLd data={itemLd} />
      <ClientEffects />
      <Navbar />

      <main id="main">
        <header className="page-hero dot-grid">
          <div className="glow-orb" aria-hidden style={{ width: 480, height: 480, background: 'var(--accent2)', top: '-20%', right: '-10%' }} />
          <div className="section-inner" style={{ position: 'relative' }}>
            <nav aria-label="Breadcrumb" className="rise" style={{ marginBottom: 20 }}>
              <Link href="/work" className="btn-ghost btn-sm"><ArrowLeft size={16} aria-hidden /> Selected work</Link>
            </nav>
            <div className="rise" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              <span className="chip">{w.label}</span>
              <span className="chip" style={{ color: w.status === 'Live' ? 'var(--success)' : 'var(--accent)' }}>{w.status}</span>
            </div>
            <h1 className="page-title rise rise-1" style={{ maxWidth: 920 }}>{w.h1}</h1>
            <p className="lead rise rise-2" style={{ maxWidth: 780 }}>{w.summary}</p>
            {w.links.length > 0 && (
              <div className="rise rise-3" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 32 }}>
                {w.links.map((l, i) => l.href.startsWith('http') ? (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={i === 0 ? 'btn-solid' : 'btn-ghost'}>
                    {l.label} <ArrowUpRight size={18} aria-hidden /><span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <Link key={l.href} href={l.href} className={i === 0 ? 'btn-solid' : 'btn-ghost'}>{l.label}</Link>
                ))}
              </div>
            )}
          </div>
        </header>

        {w.screenshots.length > 0 && (
          <section className="section" aria-label={`${w.name} screenshots`}>
            <div className="section-inner" style={{ paddingTop: 56, paddingBottom: 24, display: 'grid', gap: 20, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))' }}>
              {w.screenshots.map(s => (
                <figure key={s.src} className="card" style={{ margin: 0, padding: 8, overflow: 'hidden' }}>
                  <Image src={s.src} alt={s.alt} width={s.width} height={s.height} sizes="(max-width: 900px) 100vw, 50vw" style={{ width: '100%', height: 'auto', borderRadius: 10 }} />
                  <figcaption style={{ color: 'var(--fg3)', fontSize: 14, padding: '10px 6px 4px' }}>{s.alt}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {testimonial && (
          <section className="section" aria-label={`What ${w.name} says`}>
            <div className="section-inner" style={{ paddingTop: 56, maxWidth: 960 }}>
              <ClientQuote testimonial={testimonial} />
            </div>
          </section>
        )}

        <section className="section" aria-labelledby="glance-title">
          <div className="section-inner" style={{ paddingTop: 56, paddingBottom: 56, maxWidth: 960 }}>
            <div className="card" style={{ padding: 28 }}>
              <h2 id="glance-title" style={{ fontSize: 22, color: 'var(--fg)', marginBottom: 18 }}>At a glance</h2>
              <dl className="glance-list">
                {([
                  [clientProject ? 'Project' : 'Product', w.glance.product],
                  ['Problem', w.problem],
                  ['Scope', w.glance.scope],
                  ['Technology', w.stack.join(', ')],
                  ['Outcome', w.glance.outcome],
                  ...(w.glance.timeline ? [['Timeline', w.glance.timeline]] : []),
                  ['Founder role', w.role],
                ] as [string, string][]).map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="section" style={{ background: 'var(--bg2)' }} aria-labelledby="decisions-title">
          <div className="section-inner rpy">
            <div className="section-label">How it&apos;s built</div>
            <h2 id="decisions-title" className="section-heading">Technical decisions</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: '32px 0 0', display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))' }}>
              {w.decisions.map(d => (
                <li key={d.title} className="card" style={{ padding: 24 }}>
                  <h3 style={{ fontSize: 19, color: 'var(--fg)', marginBottom: 10 }}>{d.title}</h3>
                  <p style={{ color: 'var(--fg2)', fontSize: 15, lineHeight: 1.75, margin: 0 }}>{d.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section" aria-labelledby="features-title">
          <div className="section-inner" style={{ paddingTop: 64, paddingBottom: 64 }}>
            <div className="service-detail-grid" style={{ alignItems: 'start' }}>
              <div>
                <H2 id="features-title">Features</H2>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
                  {w.features.map(f => (
                    <li key={f} style={{ display: 'flex', gap: 12, color: 'var(--fg)', fontSize: 16, lineHeight: 1.6 }}>
                      <span aria-hidden style={{ width: 22, height: 22, marginTop: 2, borderRadius: 6, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'color-mix(in srgb, var(--accent) 16%, transparent)', color: 'var(--accent)', flexShrink: 0 }}><Check size={13} /></span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card" style={{ padding: 28 }}>
                <h2 style={{ fontSize: 22, color: 'var(--fg)', marginBottom: 16 }}>Stack</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28 }}>
                  {w.stack.map(t => <span key={t} className="chip">{t}</span>)}
                </div>
                <h2 style={{ fontSize: 22, color: 'var(--fg)', marginBottom: 10 }}>Status</h2>
                <p style={{ color: 'var(--fg2)', fontSize: 15, lineHeight: 1.75, margin: 0 }}>{w.statusNote}</p>
                {w.next && <p style={{ color: 'var(--fg2)', fontSize: 15, lineHeight: 1.75, margin: '12px 0 0' }}><strong style={{ color: 'var(--fg)' }}>What&apos;s next:</strong> {w.next}</p>}
              </div>
            </div>
          </div>
        </section>

        <section className="section" style={{ background: 'var(--bg2)' }} aria-labelledby="services-title">
          <div className="section-inner" style={{ paddingTop: 56, paddingBottom: 56 }}>
            <h2 id="services-title" style={{ fontSize: 22, color: 'var(--fg)', marginBottom: 16 }}>Want something like this built for you?</h2>
            <p style={{ color: 'var(--fg2)', fontSize: 16, margin: '0 0 20px' }}>{clientProject ? `We made this for ${w.name}.` : `${w.name} is our own work.`} The same skills are available as services:</p>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 28px', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {services.map(s => <li key={s.slug}><Link href={`/services/${s.slug}`} className="chip" style={{ textDecoration: 'none', padding: '8px 14px' }}>{SERVICE_ANCHORS[s.slug] ?? s.title}</Link></li>)}
            </ul>
            <Link href="/contact" className="btn-grad">Start a project <ArrowRight size={18} className="btn-arrow" aria-hidden /></Link>
          </div>
        </section>
      </main>
      <Footer />
      <Chatbot />
    </div>
  )
}
