import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Laptop, Users, Rocket, BadgeCheck, Mail, Check } from 'lucide-react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { FaqSection }    from '@/components/shared/FaqSection'
import { JobStatusBadge } from '@/components/careers/JobMeta'
import { JsonLd, breadcrumbLd, webPageLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo'
import { SITE } from '@/lib/site'
import { CAREERS_FAQS, RECRUITMENT_STEPS, formatDate, isOpen, publishedJobs, type Job } from '@/lib/jobs'

// Re-render hourly so "Accepting applications / closed" follows each deadline automatically.
export const revalidate = 3600

const TITLE = 'Careers — Remote Internships & Jobs'
const DESCRIPTION =
  'Join CodewithTanvir. Explore remote roles in sales, business development and software testing — including internships open to students and freshers. See current openings and apply online.'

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
              We&apos;re looking for driven people in sales, business development and testing who want hands-on experience on real products and real clients.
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
              <ul className="job-grid">
                {jobs.map(job => <JobCard key={job.slug} job={job} />)}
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

/** Short facts as wrapping chips: role type, mode, duration, pay model and deadline. */
function jobChips(job: Job): string[] {
  return [
    job.workMode,
    job.employmentType,
    job.duration,
    job.compensation,
    job.deadline ? `Apply by ${formatDate(job.deadline)}` : 'Rolling applications',
  ].filter(Boolean) as string[]
}

function JobCard({ job }: { job: Job }) {
  return (
    <li className="fade-up">
      <article className="card card-hover job-card">
        <div className="job-card-top">
          <p className="job-card-team">{job.team}</p>
          <JobStatusBadge job={job} />
        </div>
        <h3 className="job-card-title">
          <Link href={`/careers/${job.slug}`}>
            {job.title}
            {/* Makes the whole card clickable while keeping one accessible link */}
            <span aria-hidden className="job-card-overlay" />
          </Link>
        </h3>
        <p className="job-card-summary">{job.summary}</p>
        {job.highlights?.length ? (
          <ul className="job-card-highlights">
            {job.highlights.map(h => (
              <li key={h}><span aria-hidden><Check size={12} /></span>{h}</li>
            ))}
          </ul>
        ) : (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
            {job.optionalSkills.slice(0, 5).map(s => <span key={s} className="chip">{s}</span>)}
          </div>
        )}
        <ul className="job-card-chips" aria-label="Key facts">
          {jobChips(job).map(c => <li key={c} className="chip">{c}</li>)}
        </ul>
        <span className="btn-ghost btn-sm job-card-cta" aria-hidden>
          View details &amp; apply <ArrowRight size={16} />
        </span>
      </article>
    </li>
  )
}
