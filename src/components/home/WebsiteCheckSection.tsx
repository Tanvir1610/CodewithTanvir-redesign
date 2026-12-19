import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { WEBSITE_CHECK_PATH } from '@/lib/leads/websiteCheck'

/** Home page invitation to the free website check. A plain link, so the home page loads no extra form code. */
export function WebsiteCheckSection() {
  return (
    <section className="section" aria-labelledby="wc-home-title">
      <div className="section-inner rpy">
        <div className="card" style={{ padding: 'clamp(24px, 4vw, 40px)', display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ maxWidth: 620 }}>
            <div className="section-label">Free for small businesses</div>
            <h2 id="wc-home-title" style={{ fontSize: 'clamp(24px, 3vw, 32px)', color: 'var(--fg)', margin: '8px 0 10px' }}>Get a free website check</h2>
            <p style={{ color: 'var(--fg2)', fontSize: 17, lineHeight: 1.7, margin: 0 }}>
              We&apos;ll look at your site&apos;s speed, mobile view, Google visibility and enquiry buttons, and email you the fixes that matter most.
              No website yet? We&apos;ll tell you what a simple one should have.
            </p>
          </div>
          <Link href={`${WEBSITE_CHECK_PATH}?from=home`} className="btn-solid">
            Check my website <ArrowRight size={18} className="btn-arrow" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  )
}
