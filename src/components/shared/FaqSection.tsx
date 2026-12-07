import { JsonLd, faqLd } from '@/components/seo/JsonLd'

type Faq = { q: string; a: string }

/**
 * Accessible FAQ built on native <details>/<summary>:
 * works without JavaScript, answers are in the HTML for crawlers,
 * and the same Q&A is emitted as FAQPage structured data.
 */
export function FaqSection({
  faqs,
  title = 'Frequently asked questions',
  label = 'FAQ',
  intro,
  withSchema = true,
}: { faqs: Faq[]; title?: string; label?: string; intro?: string; withSchema?: boolean }) {
  return (
    <section className="section" aria-labelledby="faq-title">
      {withSchema && <JsonLd data={faqLd(faqs)} />}
      <div className="section-inner rpy" style={{ maxWidth: 960 }}>
        <div className="section-label fade-up">{label}</div>
        <h2 id="faq-title" className="section-heading fade-up delay-1">{title}</h2>
        {intro && <p className="lead fade-up delay-2" style={{ marginBottom: 40 }}>{intro}</p>}
        <div className="faq-list" style={{ marginTop: intro ? 0 : 40 }}>
          {faqs.map((f, i) => (
            <details key={f.q} className="faq-item fade-up" open={i === 0}>
              <summary>
                <h3 style={{ fontSize: 'inherit', fontWeight: 'inherit', lineHeight: 1.4, margin: 0 }}>{f.q}</h3>
              </summary>
              <p className="faq-a">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
