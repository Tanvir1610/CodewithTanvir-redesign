import Link from 'next/link'
import { ArrowRight, Mail } from 'lucide-react'
import { SITE } from '@/lib/site'

export function CTASection() {
  return (
    <section className="section" style={{ overflow: 'hidden' }} aria-labelledby="cta-title">
      <div className="glow-orb" aria-hidden style={{ width: 600, height: 400, background: 'var(--accent)', left: '50%', top: '30%', transform: 'translateX(-50%)', opacity: 0.16 }} />

      <div className="section-inner rpy" style={{ textAlign: 'center', position: 'relative' }}>
        <div className="section-label fade-up" style={{ justifyContent: 'center' }}>Let&apos;s talk</div>

        <h2 id="cta-title" className="fade-up delay-1" style={{ margin: '0 0 28px' }}>
          {["Let's", 'Build', 'Together'].map((word, i) => (
            <span key={word} className={`cta-big-text${i === 1 ? ' gradient-text' : ''}`} style={{
              display: 'block', fontFamily: 'var(--font-display)', fontWeight: 400, lineHeight: 0.9, textTransform: 'uppercase',
              color: i === 1 ? undefined : 'var(--fg)',
            }}>{word}</span>
          ))}
        </h2>

        <p className="lead fade-up delay-2" style={{ margin: '0 auto 36px', maxWidth: 520 }}>
          Tell us about your idea. You&apos;ll get a clear plan, timeline and quote — usually within 24 hours.
        </p>

        <div className="cta-row fade-up delay-3" style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/contact" className="btn-grad">
            Book a free discovery call <ArrowRight size={18} className="btn-arrow" aria-hidden />
          </Link>
          <a href={`mailto:${SITE.email}`} className="btn-ghost">
            <Mail size={18} aria-hidden /> {SITE.email}
          </a>
        </div>
      </div>

      <div aria-hidden style={{ overflow: 'hidden', paddingTop: 8 }}>
        <div className="footer-name-big">{SITE.name}</div>
      </div>
    </section>
  )
}
