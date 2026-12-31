'use client'

import { useEffect, useState } from 'react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/ChatbotLazy'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { toast }         from 'sonner'
import { SITE, SERVICES, PACKAGES, FOUNDING_SPOTS_LEFT, formatInr } from '@/lib/site'
import { Mail, Phone, Clock, Globe2, Send, CheckCircle2, Loader2 } from 'lucide-react'
import { openAtTop, prefillChoice } from '@/lib/prefill'
import { BUDGETS, CUSTOM_BUDGET_HINT, isCustomBudget } from '@/lib/leads/budget'

const contactInfo = [
  { icon: Mail,   label: 'Email',         value: SITE.email,                     href: `mailto:${SITE.email}` },
  { icon: Phone,  label: 'Phone',         value: SITE.phone,                     href: SITE.phoneHref },
  { icon: Clock,  label: 'Response time', value: 'Within 24 hours (Mon–Sat)' },
  { icon: Globe2, label: 'Where we work', value: 'Remote — clients worldwide' },
]

/** e.g. "Business Website package (₹34,999 founding price)" — goes into the enquiry message. */
const packageLabel = (p: (typeof PACKAGES)[number]) =>
  `${p.name} package (${p.from ? 'from ' : ''}${formatInr(FOUNDING_SPOTS_LEFT > 0 ? p.foundingInr : p.standardInr)}${p.unit ?? ''}${FOUNDING_SPOTS_LEFT > 0 ? ' founding price' : ''})`

const EMPTY = { name: '', email: '', service: '', budget: '', message: '', website: '' }

export default function ContactPage() {
  const [form, setForm]       = useState(EMPTY)
  const [loading, setLoading] = useState(false)
  const [sent, setSent]       = useState(false)
  // Set when the sent enquiry picked "Not sure yet", so the thank-you note can promise a custom plan.
  const [customPlan, setCustomPlan] = useState(false)
  const customBudget = isCustomBudget(form.budget)

  // Pre-select a service or package when arriving at /contact#service=<slug> or /contact#package=<slug>
  useEffect(() => {
    const service = prefillChoice('service', window.location)
    const packageSlug = prefillChoice('package', window.location)
    const svc = SERVICES.find(s => s.slug === service)
    const pkg = PACKAGES.find(p => p.slug === packageSlug)
    const value = pkg ? packageLabel(pkg) : svc?.title
    if (!value) return
    openAtTop()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL after hydration
    setForm(f => ({ ...f, service: value }))
  }, [])

  const update = (k: keyof typeof EMPTY) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }))

  /** Sends the enquiry. Resolves with a confirmation message, rejects with a user-facing error. */
  const send = async (data: typeof EMPTY): Promise<string> => {
    if (!data.name.trim() || !data.email.trim() || !data.message.trim()) {
      const msg = 'Please fill in your name, email and message.'
      toast.error(msg)
      throw new Error(msg)
    }
    setLoading(true)
    try {
      // Sent through a validated, rate-limited server route (no direct database writes from the browser).
      const res = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        throw new Error(body?.error)
      }
      const custom = isCustomBudget(data.budget)
      setCustomPlan(custom)
      setSent(true)
      setForm(EMPTY)
      const msg = custom
        ? "Message sent! We'll get back to you within 24 hours with a plan that fits your budget."
        : "Message sent! We'll get back to you within 24 hours."
      toast.success(msg)
      return msg
    } catch (err) {
      const msg = (err as Error)?.message || `Something went wrong. Please email us at ${SITE.email}.`
      toast.error(msg)
      throw new Error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Read what is actually in the form, not only React state: a browser agent using the
    // declarative WebMCP tool may fill fields without firing React's change events.
    const fields = Object.fromEntries(new FormData(e.currentTarget)) as Partial<typeof EMPTY>
    const result = send({ ...EMPTY, ...form, ...fields })
    // WebMCP: when an agent submitted the form, hand the outcome back to it as the tool result.
    const native = e.nativeEvent as SubmitEvent & { agentInvoked?: boolean; respondWith?: (p: Promise<unknown>) => void }
    if (native.agentInvoked && typeof native.respondWith === 'function') native.respondWith(result)
    result.catch(() => {}) // already shown to the user as a toast
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <ClientEffects />
      <Navbar />
      <main id="main">
        <header className="page-hero dot-grid">
          <div className="glow-orb" aria-hidden style={{ width: 480, height: 480, background: 'var(--accent)', top: '-20%', right: '-10%' }} />
          <div className="section-inner" style={{ position: 'relative' }}>
            <div className="section-label rise">Get in touch</div>
            <h1 className="page-title rise rise-1">
              Let&apos;s build<br /><span className="gradient-text">something great</span>
            </h1>
            <p className="lead rise rise-2">
              Share a few details about your project. You&apos;ll get a reply with next steps, a rough timeline and a
              quote — usually within 24 hours. Consultations are free.
            </p>
          </div>
        </header>

        <section className="section">
          <div className="section-inner rpy" style={{ paddingTop: 56 }}>
            <div className="contact-grid">
              {/* Left — info */}
              <aside aria-labelledby="contact-info-title">
                <h2 id="contact-info-title" style={{ fontSize: 22, color: 'var(--fg)', marginBottom: 20 }}>Contact details</h2>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
                  {contactInfo.map(({ icon: Icon, label, value, href }) => {
                    const body = (
                      <>
                        <span aria-hidden style={{ width: 44, height: 44, borderRadius: 11, border: '1px solid var(--border)', background: 'var(--bg3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Icon size={18} style={{ color: 'var(--fg)' }} />
                        </span>
                        <span>
                          <span style={{ display: 'block', fontSize: 13, color: 'var(--fg3)', marginBottom: 2 }}>{label}</span>
                          <span style={{ display: 'block', color: 'var(--fg)', fontSize: 16, fontWeight: 500 }}>{value}</span>
                        </span>
                      </>
                    )
                    const style = { display: 'flex', alignItems: 'center', gap: 14, padding: 16, textDecoration: 'none' } as const
                    return (
                      <li key={label}>
                        {href
                          ? <a href={href} className="card card-hover" style={style}>{body}</a>
                          : <div className="card" style={style}>{body}</div>}
                      </li>
                    )
                  })}
                </ul>

                <div className="card" style={{ marginTop: 16, padding: '16px 18px', borderColor: 'color-mix(in srgb, var(--success) 35%, transparent)', background: 'color-mix(in srgb, var(--success) 7%, transparent)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="status-dot" aria-hidden />
                    <div>
                      <div style={{ color: 'var(--success)', fontSize: 15, fontWeight: 600 }}>Available for new projects</div>
                      <div style={{ color: 'var(--fg2)', fontSize: 14, marginTop: 2 }}>Freelance, contract & long-term partnerships</div>
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 28 }}>
                  <h3 style={{ fontSize: 16, color: 'var(--fg)', marginBottom: 12 }}>What happens next?</h3>
                  <ol style={{ margin: 0, paddingLeft: 20, listStyle: 'decimal', color: 'var(--fg2)', fontSize: 15, lineHeight: 1.9 }}>
                    <li>We read your message and reply within 24 hours.</li>
                    <li>A free 30-minute discovery call to understand your goals.</li>
                    <li>You receive a written proposal with scope, timeline and price.</li>
                  </ol>
                </div>
              </aside>

              {/* Right — form */}
              <div className="card" style={{ padding: 'clamp(20px, 4vw, 36px)', borderRadius: 'var(--r-lg)' }}>
                {sent ? (
                  <div role="status" style={{ textAlign: 'center', padding: '48px 8px' }}>
                    <CheckCircle2 size={48} style={{ color: 'var(--success)', margin: '0 auto 16px' }} aria-hidden />
                    <h2 style={{ fontSize: 26, color: 'var(--fg)', marginBottom: 10 }}>Thanks — message received!</h2>
                    <p style={{ color: 'var(--fg2)', fontSize: 16, marginBottom: 24 }}>
                      {customPlan
                        ? <>We&apos;ll reply within 24 hours with a custom plan that fits your budget.</>
                        : <>We&apos;ll reply to you within 24 hours.</>}
                    </p>
                    <button type="button" className="btn-ghost" onClick={() => setSent(false)}>Send another message</button>
                  </div>
                ) : (
                  <>
                    <h2 style={{ fontSize: 22, color: 'var(--fg)', marginBottom: 6 }}>Tell us about your project</h2>
                    <p style={{ color: 'var(--fg3)', fontSize: 14, marginBottom: 24 }}>Fields marked <span style={{ color: 'var(--accent)' }}>*</span> are required.</p>
                    {/* WebMCP declarative tool: in-browser agents can fill this form for the user.
                        No toolautosubmit, so the user still reviews it and clicks Send. */}
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
                      toolname="send_project_enquiry"
                      tooldescription={`Send a project enquiry to ${SITE.name}. Needs the person's name, email and a description of the project; service and budget are optional. The team replies within 24 hours.`}>
                      {/* Honeypot: hidden from people, bots fill it in and get ignored */}
                      <div aria-hidden style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
                        <label htmlFor="cf-website">Website</label>
                        <input id="cf-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')}
                          toolparamdescription="Spam trap. Always leave this empty." />
                      </div>
                      <div className="contact-name-email">
                        <div>
                          <label htmlFor="cf-name" className="field-label">Name <span className="req" aria-hidden>*</span></label>
                          <input id="cf-name" name="name" type="text" autoComplete="name" placeholder="Your full name" required
                            value={form.name} onChange={update('name')} className="field" />
                        </div>
                        <div>
                          <label htmlFor="cf-email" className="field-label">Email <span className="req" aria-hidden>*</span></label>
                          <input id="cf-email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="you@company.com" required
                            value={form.email} onChange={update('email')} className="field" />
                        </div>
                      </div>
                      <div className="contact-name-email">
                        <div>
                          <label htmlFor="cf-service" className="field-label">Service</label>
                          <select id="cf-service" name="service" value={form.service} onChange={update('service')} className="field">
                            <option value="">Select a service or package</option>
                            <optgroup label="Packages">
                              {PACKAGES.map(p => <option key={p.slug} value={packageLabel(p)}>{packageLabel(p)}</option>)}
                            </optgroup>
                            <optgroup label="Services">
                              {SERVICES.map(s => <option key={s.slug} value={s.title}>{s.title}</option>)}
                            </optgroup>
                            <option value="Other">Something else</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="cf-budget" className="field-label">Budget range</label>
                          <select id="cf-budget" name="budget" value={form.budget} onChange={update('budget')} className="field"
                            aria-describedby={customBudget ? 'cf-budget-hint' : undefined}
                            toolparamdescription="Budget range. Pick 'Not sure yet' if there is no fixed budget or the listed prices are too high; a custom plan will be suggested.">
                            <option value="">Select a budget</option>
                            {BUDGETS.map(b => <option key={b} value={b}>{b}</option>)}
                          </select>
                          {customBudget && (
                            <p id="cf-budget-hint" role="status" style={{ color: 'var(--fg2)', fontSize: 13, lineHeight: 1.5, margin: '8px 0 0' }}>
                              {CUSTOM_BUDGET_HINT}
                            </p>
                          )}
                        </div>
                      </div>
                      <div>
                        <label htmlFor="cf-message" className="field-label">Project details <span className="req" aria-hidden>*</span></label>
                        <textarea id="cf-message" name="message" required rows={6} placeholder={customBudget
                            ? 'What do you need, when do you need it, and roughly how much can you spend?'
                            : 'What are you building, who is it for, and when do you need it?'}
                          value={form.message} onChange={update('message')} className="field" />
                      </div>
                      <button type="submit" disabled={loading} className="btn-solid" style={{ alignSelf: 'stretch' }} aria-busy={loading}>
                        {loading ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Send size={18} aria-hidden />}
                        {loading ? 'Sending…' : 'Send message'}
                      </button>
                      <p style={{ color: 'var(--fg3)', fontSize: 13, margin: 0, textAlign: 'center' }}>
                        We never share your details. See our <a href="/privacy" className="link-underline" style={{ color: 'var(--fg2)' }}>privacy policy</a>.
                      </p>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <Chatbot />
    </div>
  )
}
