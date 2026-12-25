import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/ChatbotLazy'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { FaqSection }    from '@/components/shared/FaqSection'
import { JsonLd, breadcrumbLd, webPageLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo'
import { PACKAGES, SITE, absoluteUrl, formatInr } from '@/lib/site'
import { WORK } from '@/lib/work'

/**
 * One focused landing page for "web development company in India". It must stay distinct from
 * the homepage and the full-stack service page: it answers what an Indian business wants to know
 * before hiring a studio (location, remote delivery, payment, registration, price ranges, proof).
 * Facts only: no invented results or figures. The work list comes from src/lib/work.ts.
 */
const PATH = '/web-development-company-india'
const TITLE = 'Web Development Company in India | CodewithTanvir'
const DESCRIPTION =
  'A founder-led web development company in Anand, Gujarat, building websites, web apps and SaaS for businesses across India. Fixed prices, UPI payments, no GST added.'

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH, absoluteTitle: true })

const std = (slug: string) => {
  const p = PACKAGES.find(x => x.slug === slug)
  return p ? `${p.from ? 'from ' : ''}${formatInr(p.standardInr)}${p.unit ?? ''}` : ''
}

const FAQS = [
  { q: 'Do you work with businesses outside Gujarat?', a: `Yes. ${SITE.name} is based in ${SITE.address.locality}, Gujarat, and works remotely, so clients anywhere in India work with us the same way: video calls, email and a demo every week.` },
  { q: 'Do you add GST to your prices?', a: `No. ${SITE.name} is not registered under GST, so no GST is added to the quoted price.` },
  { q: 'How do I pay?', a: 'By UPI, bank transfer or Razorpay. Projects up to ₹50,000 are paid 50% in advance and 50% before launch; larger projects are paid 30% in advance, 40% at the mid-project demo and 30% before handover.' },
  { q: 'Is CodewithTanvir a registered business?', a: `Yes. ${SITE.name} is registered as a micro enterprise under Udyam, registration number ${SITE.udyam}.` },
  { q: 'Who will build my website?', a: `The founder, ${SITE.founder}, works on your project directly, from the first call to launch.` },
]

const ITEMS = (items: string[]) => (
  <ul style={{ listStyle: 'none', padding: 0, margin: '4px 0 0', display: 'grid', gap: 10 }}>
    {items.map(x => (
      <li key={x} style={{ display: 'flex', gap: 12, color: 'var(--fg)', fontSize: 16, lineHeight: 1.65 }}>
        <span aria-hidden style={{ width: 22, height: 22, marginTop: 2, borderRadius: 6, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'color-mix(in srgb, var(--accent) 16%, transparent)', color: 'var(--accent)', flexShrink: 0 }}><Check size={13} /></span>
        <span>{x}</span>
      </li>
    ))}
  </ul>
)

const H2 = ({ children }: { children: React.ReactNode }) =>
  <h2 style={{ fontSize: 'clamp(22px, 2.6vw, 28px)', color: 'var(--fg)', margin: '0 0 14px' }}>{children}</h2>
const Para = ({ children }: { children: React.ReactNode }) =>
  <p style={{ color: 'var(--fg2)', fontSize: 17, lineHeight: 1.8, margin: '0 0 14px' }}>{children}</p>

export default function WebDevelopmentCompanyIndiaPage() {
  const serviceLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${absoluteUrl(PATH)}#service`,
    name: 'Web development in India',
    serviceType: 'Web development',
    description: DESCRIPTION,
    url: absoluteUrl(PATH),
    provider: { '@id': `${SITE.url}/#org` },
    areaServed: { '@type': 'Country', name: 'India' },
  }
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={webPageLd({ path: PATH, name: TITLE, description: DESCRIPTION })} />
      <JsonLd data={breadcrumbLd([{ name: 'Web development company in India', path: PATH }])} />
      <JsonLd data={serviceLd} />
      <ClientEffects />
      <Navbar />

      <main id="main">
        <header className="page-hero dot-grid">
          <div className="section-inner" style={{ position: 'relative' }}>
            <div className="section-label rise">Web development in India</div>
            <h1 className="page-title rise rise-1" style={{ maxWidth: 920 }}>A web development company in India that you deal with directly</h1>
            <p className="lead rise rise-2" style={{ maxWidth: 780 }}>
              {SITE.name} is a founder-led web development studio in {SITE.address.locality}, Gujarat. We build business websites, web apps
              and SaaS products for startups and businesses across India, remotely, with a written scope, a fixed price and a demo every week.
            </p>
            <div className="rise rise-3" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 32 }}>
              <Link href="/contact?service=full-stack-development" className="btn-solid">Book a free discovery call <ArrowRight size={18} className="btn-arrow" aria-hidden /></Link>
              <Link href="/pricing" className="btn-ghost">See prices</Link>
            </div>
          </div>
        </header>

        <div className="section-inner" style={{ maxWidth: 860, paddingTop: 64, paddingBottom: 24 }}>
          <section style={{ marginBottom: 44 }}>
            <H2>Who we work with</H2>
            {ITEMS([
              'Shops, clinics, coaches and local service businesses that need a website bringing in enquiries',
              'Startups that need a web app or MVP to launch and test with real customers',
              'Growing businesses that need a portal, dashboard or internal tool instead of spreadsheets',
              'Founders planning a SaaS product with sign-up, billing and an admin panel',
            ])}
          </section>

          <section style={{ marginBottom: 44 }}>
            <H2>Based in Gujarat, working across India</H2>
            <Para>
              We are based in {SITE.address.locality}, Gujarat, and every project is run remotely, so it works the same way whether you are in
              Ahmedabad, Mumbai, Bengaluru or a smaller town. You get a free discovery call, a written scope and price before any work starts,
              a working demo every week and a reply to every message within 24 hours.
            </Para>
            <Para>
              {SITE.name} is registered as a micro enterprise under Udyam (registration number {SITE.udyam}). Payment is by UPI, bank transfer or
              Razorpay, in milestones, and because we are not registered under GST, no GST is added to our prices.
            </Para>
          </section>

          <section style={{ marginBottom: 44 }}>
            <H2>What it costs</H2>
            <Para>Our standard prices, so you can compare like for like. The <Link href="/pricing" className="hero-link">pricing page</Link> lists exactly what each package includes and any founding-client offer that is open.</Para>
            {ITEMS([
              `Starter Website, up to 5 pages: ${std('starter-website')}`,
              `Business Website, up to 10 pages with a blog and SEO: ${std('business-website')}`,
              `Web App MVP with login, database, dashboard and admin panel: ${std('web-app-mvp')}`,
              `Website Care Plan for hosting, backups and small changes: ${std('website-care')}`,
            ])}
            <p style={{ color: 'var(--fg2)', fontSize: 15, margin: '16px 0 0' }}>
              For what drives these prices and the running costs to plan for, read <Link href="/insights/website-cost-in-india" className="hero-link">how much a business website costs in India</Link>.
            </p>
          </section>

          <section style={{ marginBottom: 44 }}>
            <H2>How a project runs</H2>
            {ITEMS([
              'Free discovery call: goals, pages or features, timeline',
              'Written scope and fixed price, agreed before any work starts',
              'Design in Figma, approved by you',
              'Build in Next.js and TypeScript, with a working demo every week',
              'Launch on your domain, with search basics set up: titles, descriptions, sitemap and Search Console',
              'Post-launch support window, then an optional monthly care plan',
            ])}
            <p style={{ color: 'var(--fg2)', fontSize: 15, margin: '16px 0 0' }}>
              The technical detail is on our <Link href="/services/full-stack-development" className="hero-link">full-stack web development</Link> page.
            </p>
          </section>

          <section style={{ marginBottom: 44 }}>
            <H2>Proof: what we have built</H2>
            <Para>We are a new studio, so this list is short. Each item says whether it was made for a client or is our own product:</Para>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 16 }}>
              {WORK.map(w => (
                <li key={w.slug} className="card" style={{ padding: 22 }}>
                  <p style={{ color: 'var(--fg3)', fontSize: 13, margin: '0 0 6px' }}>{w.label} · {w.status}</p>
                  <h3 style={{ fontSize: 19, color: 'var(--fg)', margin: '0 0 8px' }}>{w.name}</h3>
                  <p style={{ color: 'var(--fg2)', fontSize: 15, lineHeight: 1.7, margin: '0 0 12px' }}>{w.glance.outcome}.</p>
                  <Link href={`/work/${w.slug}`} className="hero-link" style={{ fontSize: 15 }}>How we built {w.name}</Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <FaqSection faqs={FAQS} title="Hiring a web development company in India: common questions" />

        <section className="section" style={{ background: 'var(--bg2)' }} aria-labelledby="india-cta">
          <div className="section-inner" style={{ paddingTop: 56, paddingBottom: 56, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24 }}>
            <div>
              <h2 id="india-cta" style={{ fontSize: 24, color: 'var(--fg)', margin: '0 0 6px' }}>Tell us what you need</h2>
              <p style={{ color: 'var(--fg2)', fontSize: 16, margin: 0 }}>Free discovery call, a fixed quote and a reply within 24 hours.</p>
            </div>
            <Link href="/contact?service=full-stack-development" className="btn-grad">Book a free discovery call <ArrowRight size={18} className="btn-arrow" aria-hidden /></Link>
          </div>
        </section>
      </main>
      <Footer />
      <Chatbot />
    </div>
  )
}
