import type { Metadata } from 'next'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { JsonLd, breadcrumbLd, webPageLd } from '@/components/seo/JsonLd'
import { WebsiteCheckForm } from '@/components/website-check/WebsiteCheckForm'
import { pageMetadata } from '@/lib/seo'
import { WEBSITE_CHECK_PATH, WEBSITE_CHECK_PROMISE } from '@/lib/leads/websiteCheck'

const TITLE = 'Free Website Check for Small Businesses in India'
const DESCRIPTION =
  'Get a free, plain-English check of your business website: speed, mobile, Google visibility and WhatsApp enquiries. No website yet? We will tell you what a simple site should have.'

const CHECKS = [
  { title: 'Speed and mobile', desc: 'How fast it opens on a phone, and whether buttons and text are easy to use.' },
  { title: 'Found on Google', desc: 'Your page titles, Google Business Profile link and the basics search engines look for.' },
  { title: 'Enquiries', desc: 'Whether visitors can call, WhatsApp or book you in one tap.' },
  { title: 'Trust', desc: 'Reviews, photos, address and the details that make people choose you.' },
]

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: WEBSITE_CHECK_PATH })

export default function WebsiteCheckPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={webPageLd({ path: WEBSITE_CHECK_PATH, name: TITLE, description: DESCRIPTION })} />
      <JsonLd data={breadcrumbLd([{ name: 'Free website check', path: WEBSITE_CHECK_PATH }])} />
      <ClientEffects />
      <Navbar />
      <main id="main">
        <header className="page-hero dot-grid">
          <div className="section-inner" style={{ position: 'relative' }}>
            <div className="section-label rise">Free website check</div>
            <h1 className="page-title rise rise-1">Is your website<br /><span className="gradient-text">bringing you customers?</span></h1>
            <p className="lead rise rise-2">
              Tell us about your business and you&apos;ll get {WEBSITE_CHECK_PROMISE}. It&apos;s free, with no obligation to buy anything.
            </p>
          </div>
        </header>

        <section className="section">
          <div className="section-inner rpy" style={{ paddingTop: 56 }}>
            <div className="contact-grid">
              <aside aria-labelledby="wc-what-title">
                <h2 id="wc-what-title" style={{ fontSize: 22, color: 'var(--fg)', marginBottom: 20 }}>What we look at</h2>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
                  {CHECKS.map(c => (
                    <li key={c.title} className="card" style={{ padding: 16 }}>
                      <span style={{ display: 'block', color: 'var(--fg)', fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{c.title}</span>
                      <span style={{ display: 'block', color: 'var(--fg2)', fontSize: 15, lineHeight: 1.6 }}>{c.desc}</span>
                    </li>
                  ))}
                </ul>
              </aside>
              <div className="card" style={{ padding: 'clamp(20px, 4vw, 36px)', borderRadius: 'var(--r-lg)' }}>
                <h2 style={{ fontSize: 22, color: 'var(--fg)', marginBottom: 6 }}>Request your free check</h2>
                <p style={{ color: 'var(--fg3)', fontSize: 14, marginBottom: 24 }}>Fields marked <span style={{ color: 'var(--accent)' }}>*</span> are required.</p>
                <WebsiteCheckForm />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
