import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { JsonLd, breadcrumbLd } from '@/components/seo/JsonLd'
import { SITE } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: 'Terms of Service',
  description: `Terms of Service for ${SITE.name} — the rules for using our website, courses and development services.`,
  path: '/terms',
})

// NOTE: general-purpose starting point — have it reviewed by a lawyer for your jurisdiction.
const sections = [
  { title: '1. Acceptance of terms', body: [`By accessing ${SITE.url.replace('https://', '')} or using any ${SITE.name} service, course or client dashboard, you agree to these Terms. If you do not agree, please do not use the site or services.`] },
  { title: '2. Services', body: ['We provide software development, design, AI integration and related consulting services. The scope, deliverables, timeline and fees for each client project are defined in a written proposal or agreement, which takes precedence over these Terms where they differ.'] },
  { title: '3. Payments', body: ['Fees, milestones and payment schedules are set out in each proposal. Online payments are processed by Razorpay; we do not store card details. Course purchases are final once access has been granted, as stated on the course page.'] },
  { title: '4. Intellectual property', body: ['On full payment, clients own the custom code and design deliverables created specifically for their project. We retain ownership of pre-existing tools, libraries and know-how, and may use open-source software under its own licence. Course content remains our property and is licensed for personal, non-commercial use only.'] },
  { title: '5. Client responsibilities', body: ['Clients agree to provide accurate information, timely feedback and any content, credentials or assets needed to deliver the work, and confirm they have the rights to any material they supply.'] },
  { title: '6. Accounts', body: ['You are responsible for keeping your login credentials secure and for activity under your account. We may suspend accounts that are used for abuse, fraud or illegal activity.'] },
  { title: '7. Limitation of liability', body: [`To the maximum extent permitted by law, ${SITE.name} is not liable for indirect, incidental or consequential losses. Our total liability for any claim is limited to the fees paid for the specific service giving rise to the claim.`] },
  { title: '8. Changes', body: ['We may update these Terms from time to time. The latest version will always be published on this page.'] },
  { title: '9. Contact', body: [`Questions about these Terms? Email ${SITE.email}.`] },
]

export default function TermsPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={breadcrumbLd([{ name: 'Terms of Service', path: '/terms' }])} />
      <ClientEffects />
      <Navbar />
      <main id="main">
        <header className="page-hero">
          <div className="section-inner">
            <div className="section-label">Legal</div>
            <h1 className="page-title">Terms of<br /><span className="gradient-text">service</span></h1>
            <p style={{ color: 'var(--fg3)', fontSize: 14 }}>Last updated: December 2026</p>
          </div>
        </header>
        <section className="section">
          <div className="section-inner prose-legal" style={{ maxWidth: 820, paddingTop: 24, paddingBottom: 96 }}>
            {sections.map(s => (
              <div key={s.title}>
                <h2>{s.title}</h2>
                {s.body.map(p => <p key={p}>{p}</p>)}
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
