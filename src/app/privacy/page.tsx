import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { ClientEffects } from '@/components/shared/ClientEffects'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy | CodewithTanvir',
  description: 'Privacy Policy for CodewithTanvir — how we collect, use, and protect your personal information.',
  alternates: { canonical: 'https://codewithtanvir.in/privacy' },
  robots: { index: true, follow: true },
}

const sections = [
  {
    title: '1. Information We Collect',
    content: `We collect information you provide directly to us, such as when you fill out a contact form, create an account, or communicate with us. This may include:
• Name and email address
• Company name and project details
• Payment information (processed securely via Stripe)
• Messages and files you share with us
• Usage data and analytics (via privacy-safe tools)`,
  },
  {
    title: '2. How We Use Your Information',
    content: `We use the information we collect to:
• Respond to your inquiries and provide requested services
• Process payments and send invoices
• Send project updates and notifications
• Improve our website and services
• Comply with legal obligations
We never sell your personal data to third parties.`,
  },
  {
    title: '3. Data Storage & Security',
    content: `Your data is stored securely using Supabase (PostgreSQL), hosted on infrastructure that complies with industry security standards. We use:
• Encrypted connections (HTTPS/TLS)
• Row-Level Security (RLS) on all database tables
• Clerk for secure authentication
• Regular security audits and updates`,
  },
  {
    title: '4. Cookies & Tracking',
    content: `We use minimal, necessary cookies for authentication and session management via Clerk. We use privacy-respecting analytics to understand site usage without tracking individuals. You can disable cookies in your browser settings, though this may affect site functionality.`,
  },
  {
    title: '5. Third-Party Services',
    content: `We use the following trusted third-party services:
• Clerk — Authentication & user management
• Supabase — Database & real-time features
• Stripe — Payment processing
• Vercel — Hosting & deployment
• Anthropic — AI chatbot assistant
Each service has its own privacy policy and handles your data according to their terms.`,
  },
  {
    title: '6. Your Rights',
    content: `You have the right to:
• Access the personal data we hold about you
• Request correction of inaccurate data
• Request deletion of your data ("right to be forgotten")
• Object to or restrict how we process your data
• Data portability
To exercise any of these rights, contact us at tanvir@codewithtanvir.in`,
  },
  {
    title: '7. Data Retention',
    content: `We retain your personal data only as long as necessary to provide our services and comply with legal obligations. Project-related data is retained for 3 years after project completion. Account data is deleted within 30 days of account closure upon request.`,
  },
  {
    title: '8. Children\'s Privacy',
    content: `Our services are not directed to individuals under the age of 13. We do not knowingly collect personal information from children. If you believe we have inadvertently collected such information, please contact us immediately.`,
  },
  {
    title: '9. Changes to This Policy',
    content: `We may update this Privacy Policy from time to time. We will notify you of significant changes by posting the new policy on this page with an updated "Last Modified" date. Continued use of our services after changes constitutes acceptance of the updated policy.`,
  },
  {
    title: '10. Contact Us',
    content: `If you have any questions about this Privacy Policy or our data practices, please contact us:\n\nEmail: tanvir@codewithtanvir.in\nInstagram: @CodewithTanvir\nLinkedIn: linkedin.com/in/tanvir-vhora-400086414\nWebsite: codewithtanvir.in`,
  },
]

export default function PrivacyPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <ClientEffects />
      <Navbar />
      <main style={{ paddingTop: 80 }}>
        {/* Hero */}
        <div className="section-inner rpy" style={{ paddingBottom: 40 }}>
          <div className="section-label">Legal</div>
          <h1 style={{
            fontFamily: "'Bebas Neue',sans-serif",
            fontSize: 'clamp(40px,7vw,90px)',
            lineHeight: 0.92, textTransform: 'uppercase',
            color: 'var(--fg)', marginBottom: 20,
          }}>Privacy<br />
            <span style={{ WebkitTextFillColor: 'transparent', WebkitTextStroke: '1px rgba(255,255,255,0.2)' }}>
              Policy
            </span>
          </h1>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: 'var(--fg3)', letterSpacing: '0.15em' }}>
              EFFECTIVE DATE: JANUARY 1, 2024
            </span>
            <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: 'var(--fg3)', letterSpacing: '0.15em' }}>
              LAST MODIFIED: JUNE 2025
            </span>
          </div>
        </div>

        {/* Content */}
        <div style={{ borderTop: '1px solid var(--border)' }}>
          <div className="section-inner" style={{ paddingTop: 52, paddingBottom: 80 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 0, maxWidth: 800 }}>
              {sections.map((s, i) => (
                <div key={s.title} style={{
                  paddingTop: 32, paddingBottom: 32,
                  borderBottom: i < sections.length - 1 ? '1px solid var(--border)' : 'none',
                  display: 'grid', gridTemplateColumns: '1fr', gap: 16,
                }}>
                  <h2 style={{
                    fontFamily: "'Space Grotesk',sans-serif",
                    fontWeight: 700, fontSize: 18, color: 'var(--fg)',
                  }}>{s.title}</h2>
                  <p style={{
                    color: 'var(--fg2)', fontSize: 14, lineHeight: 1.85,
                    whiteSpace: 'pre-line',
                  }}>{s.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
