import Link from 'next/link'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { JsonLd, breadcrumbLd } from '@/components/seo/JsonLd'
import type { LegalDoc } from '@/lib/legal'

/** Shared layout for the Terms, Privacy and Refund pages. Content lives in src/lib/legal.ts. */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={breadcrumbLd([{ name: doc.title, path: doc.path }])} />
      <ClientEffects />
      <Navbar />
      <main id="main">
        <header className="page-hero">
          <div className="section-inner">
            <div className="section-label">Legal</div>
            <h1 className="page-title">{doc.heading[0]}<br /><span className="gradient-text">{doc.heading[1]}</span></h1>
            <p style={{ color: 'var(--fg3)', fontSize: 14 }}>Last updated: {doc.updated}</p>
            <p style={{ color: 'var(--fg2)', fontSize: 16, maxWidth: 720, lineHeight: 1.7 }}>{doc.intro}</p>
          </div>
        </header>
        <section className="section">
          <div className="section-inner prose-legal" style={{ maxWidth: 820, paddingTop: 24, paddingBottom: 96 }}>
            {doc.sections.map(s => (
              <div key={s.title}>
                <h2>{s.title}</h2>
                {s.body.map((b, i) => Array.isArray(b)
                  ? <ul key={i}>{b.map(li => <li key={li}>{li}</li>)}</ul>
                  : <p key={i}>{b}</p>)}
              </div>
            ))}
            <p style={{ marginTop: 40, color: 'var(--fg3)', fontSize: 14 }}>
              See also: {doc.related.map((r, i) => (
                <span key={r.href}>{i > 0 && ' · '}<Link href={r.href} className="link-underline">{r.label}</Link></span>
              ))}
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
