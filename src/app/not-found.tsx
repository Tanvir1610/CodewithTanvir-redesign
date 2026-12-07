import Link from 'next/link'
import type { Metadata } from 'next'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { NAV_LINKS } from '@/lib/site'

export const metadata: Metadata = { title: 'Page not found', robots: { index: false, follow: true } }

export default function NotFound() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar />
      <main id="main" className="page-hero dot-grid" style={{ minHeight: '80vh', textAlign: 'center' }}>
        <div className="section-inner">
          <p className="hero-headline gradient-text" style={{ marginBottom: 12 }}>404</p>
          <h1 style={{ fontSize: 'clamp(26px, 4vw, 40px)', color: 'var(--fg)', marginBottom: 12 }}>This page doesn&apos;t exist</h1>
          <p className="lead" style={{ margin: '0 auto 32px' }}>The link may be broken or the page may have moved. Try one of these instead:</p>
          <nav aria-label="Helpful links" style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            {NAV_LINKS.map((l, i) => (
              <Link key={l.href} href={l.href} className={i === 0 ? 'btn-solid btn-sm' : 'btn-ghost btn-sm'}>{l.label}</Link>
            ))}
          </nav>
        </div>
      </main>
      <Footer />
    </div>
  )
}
