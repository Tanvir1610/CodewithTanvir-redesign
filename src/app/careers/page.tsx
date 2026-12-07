import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Laptop, Users, Rocket, BadgeCheck, Mail } from 'lucide-react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { FaqSection }    from '@/components/shared/FaqSection'
import { JobFacts, JobStatusBadge } from '@/components/careers/JobMeta'
import { JsonLd, breadcrumbLd, webPageLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo'
import { SITE } from '@/lib/site'
import { CAREERS_FAQS, RECRUITMENT_STEPS, isOpen, publishedJobs } from '@/lib/jobs'

// Re-render hourly so "Accepting applications / closed" follows each deadline automatically.
export const revalidate = 3600

const TITLE = 'Careers — Remote Internships & Jobs'
const DESCRIPTION =
  'Join CodewithTanvir. Explore remote internships and jobs in software testing, development and design — open to students and freshers. See current openings and apply online.'

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/careers' })

const WHY = [
  { icon: Rocket, title: 'Real products, real impact', desc: 'Work on live applications that real users rely on — not dummy projects.' },
  { icon: Users, title: 'Learn from the team', desc: 'Work directly with the developers who build the products and get feedback on your work.' },
  { icon: Laptop, title: 'Remote-first', desc: 'Work from anywhere with a laptop or phone and a reliable internet connection.' },
  { icon: BadgeCheck, title: 'Build your profile', desc: 'Gain practical experience you can show in interviews and on your résumé.' },
]

export default function CareersPage() {
  const jobs = publishedJobs()
  const openCount = jobs.filter(j => isOpen(j)).length

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={webPageLd({ path: '/careers', name: TITLE, description: DESCRIPTION, type: 'CollectionPage' })} />
      <JsonLd data={breadcrumbLd([{ name: 'Careers', path: '/careers' }])} />
      <ClientEffects />
      <Navbar />

      <main id="main">
        {/* Hero */}
        <header className="page-hero dot-grid">
          <div className="glow-orb" aria-hidden style={{ width: 460, height: 460, background: 'var(--accent)', top: '-20%', right: '-10%' }} />
          <div className="section-inner" style={{ position: 'relative' }}>
            <div className="section-label rise">Careers at {SITE.name}</div>
            <h1 className="page-title rise rise-1">
              Build your career<br /><span className="gradient-text">with us</span>
            </h1>
            <p className="lead rise rise-2">
              {SITE.name}{' '}is a software studio building web apps, Android and mobile apps, and AI-powered products.
              We&apos;re looking for curious, detail-oriented people who want hands-on experience on real products.
            </p>
            <div className="cta-row rise rise-3" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 32 }}>
              <a href="#openings" className="btn-solid">
                View {openCount > 0 ? `${openCount} open ${openCount === 1 ? 'role' : 'roles'}` : 'openings'} <ArrowRight size={18} className="btn-arrow" aria-hidden />
              </a>
              <a href="#process" className="btn-ghost">How hiring works</a>
            </div>
          </div>
        </header>

        {/* Why */}
        <section className="section" aria-labelledby="why-title">
          <div className="section-inner rpy">
            <div className="section-label fade-up">Why join us</div>
            <h2 id="why-title" className="section-heading fade-up delay-1">Why work with<br />{SITE.name}</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: '40px 0 0', display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))' }}>
              {WHY.map(({ icon: Icon, title, desc }, i) => (
                <li key={title} className={`card fade-up delay-${(i % 4) + 1}`} style={{ padding: 24 }}>
                  <span className="svc-icon" aria-hidden><Icon size={20} /></span>
                  <h3 style={{ fontSize: 18, color: 'var(--fg)', marginBottom: 8 }}>{title}</h3>
                  <p style={{ fontSize: 15, color: 'var(--fg2)', lineHeight: 1.65, margin: 0 }}>{desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Openings */}
        <section id="openings" className="section" aria-labelledby="openings-title">
          <div className="section-inner rpy">
            <div className="section-label fade-up">Open positions</div>
            <h2 id="openings-title" className="section-heading fade-up delay-1">Current openings</h2>

            {jobs.length === 0 ? (
              <div className="card" style={{ padding: 32, marginTop: 32, textAlign: 'center' }}>
                <p style={{ color: 'var(--fg2)', fontSize: 16, margin: 0 }}>There are no open positions right now. Check back soon.</p>
              </div>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: '40px 0 0', display: 'grid', gap: 16 }}>
                {jobs.map(job => (
                  <li key={job.slug} className="fade-up">
                    <article className="card card-hover" style={{ padding: 'clamp(20px, 3vw, 32px)', position: 'relative' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start', marginBottom: 12 }}>
                        <div>
                          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--fg3)', margin: '0 0 8px' }}>{job.team}</p>
                          <h3 style={{ fontSize: 'clamp(22px, 2.6vw, 28px)', color: 'var(--fg)', margin: 0 }}>
                            <Link href={`/careers/${job.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                              {job.title}
                              {/* Makes the whole card clickable while keeping one accessible link */}
                              <span aria-hidden style={{ position: 'absolute', inset: 0 }} />
                            </Link>
                          </h3>
                        </div>
                        <JobStatusBadge job={job} />
                      </div>
                      <p style={{ fontSize: 16, color: 'var(--fg2)', lineHeight: 1.7, margin: '0 0 20px', maxWidth: 760 }}>{job.summary}</p>
                      <JobFacts job={job} compact />
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 20 }}>
                        {job.optionalSkills.slice(0, 5).map(s => <span key={s} className="chip">{s}</span>)}
                      </div>
                      <span className="btn-ghost btn-sm" style={{ marginTop: 24, pointerEvents: 'none' }} aria-hidden>
                        View details & apply <ArrowRight size={16} />
                      </span>
                    </article>
                  </li>
                ))}
              </ul>
            )}

            <div className="card" style={{ padding: '20px 22px', marginTop: 24, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <p style={{ margin: 0, color: 'var(--fg2)', fontSize: 15 }}>
                Don&apos;t see a role that fits? Send your résumé and the kind of work you&apos;re interested in.
              </p>
              <a href={`mailto:${SITE.email}?subject=${encodeURIComponent('General application — CodewithTanvir')}`} className="btn-ghost btn-sm">
                <Mail size={16} aria-hidden /> {SITE.email}
              </a>
            </div>
          </div>
        </section>

        {/* Process */}
        <section id="process" className="section" aria-labelledby="process-title">
          <div className="section-inner rpy">
            <div className="section-label fade-up">Recruitment process</div>
            <h2 id="process-title" className="section-heading fade-up delay-1">How hiring works</h2>
            <ol style={{ listStyle: 'none', padding: 0, margin: '40px 0 0', display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))' }}>
              {RECRUITMENT_STEPS.map((s, i) => (
                <li key={s.title} className={`process-step-item fade-up delay-${(i % 4) + 1}`}>
                  <div className="process-num" aria-hidden>{String(i + 1).padStart(2, '0')}</div>
                  <h3 style={{ fontSize: 18, color: 'var(--fg)', marginBottom: 8 }}><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                  <p style={{ fontSize: 15, color: 'var(--fg2)', lineHeight: 1.65, margin: 0 }}>{s.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <FaqSection faqs={CAREERS_FAQS} title="Careers FAQ" label="Questions" />
      </main>

      <Footer />
    </div>
  )
}
