import type { Metadata } from 'next'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { StatusCard }    from '@/components/careers/StatusCard'
import { StatusLookup }  from '@/components/careers/StatusLookup'
import { statusByToken, type PublicStatus } from '@/lib/recruitment/server'
import { SITE } from '@/lib/site'

// Personal page: never indexed, never cached, and the private token is not leaked via Referer.
export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Application status',
  description: 'Check the status of your CodewithTanvir job or internship application.',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

type Props = { searchParams: Promise<{ ref?: string; token?: string }> }

export default async function ApplicationStatusPage({ searchParams }: Props) {
  const { ref, token } = await searchParams
  let status: PublicStatus | null = null
  let linkError = ''
  if (ref && token) {
    try {
      status = await statusByToken(ref, token)
      if (!status) linkError = 'This status link is invalid or has been replaced by a newer one. Look up your application below.'
    } catch (err) {
      console.error('Status page error:', err)
      linkError = 'We couldn’t load your status right now. Please try again in a few minutes.'
    }
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar />
      <main id="main" className="page-hero" style={{ paddingBottom: 96 }}>
        <div className="section-inner" style={{ maxWidth: 720 }}>
          <div className="section-label">Careers</div>
          <h1 style={{ fontSize: 'clamp(32px, 5vw, 52px)', color: 'var(--fg)', marginBottom: 12, lineHeight: 1.1 }}>Application status</h1>
          <p className="lead" style={{ marginBottom: 32 }}>
            {status ? 'Here’s the latest on your application.' : 'Enter your reference ID and email to see where your application stands.'}
          </p>
          {status ? <StatusCard s={status} /> : <StatusLookup initialError={linkError} />}
          <p style={{ marginTop: 24, fontSize: 14, color: 'var(--fg3)' }}>
            Questions? Email <a href={`mailto:${SITE.email}`} className="link-underline" style={{ color: 'var(--fg2)' }}>{SITE.email}</a> with your reference ID.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}
