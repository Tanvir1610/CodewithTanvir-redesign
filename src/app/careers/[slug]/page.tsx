import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowDown, Check, Plus, Mail, Wallet } from 'lucide-react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { JobFacts, JobStatusBadge } from '@/components/careers/JobMeta'
import { ApplicationForm } from '@/components/careers/ApplicationForm'
import { JsonLd, breadcrumbLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo'
import { SITE, absoluteUrl } from '@/lib/site'
import { JOBS, RECRUITMENT_STEPS, deadlineEnd, formatDate, getApplicationForm, getJob, isOpen } from '@/lib/jobs'

export const revalidate = 3600
export const dynamicParams = false

export function generateStaticParams() {
  return JOBS.filter(j => j.published).map(j => ({ slug: j.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const job = getJob(slug)
  if (!job) return {}
  const facts = [job.workMode, job.employmentType, job.duration].filter(Boolean).join(' · ')
  return pageMetadata({
    title: `${job.title} (${job.workMode}) — ${job.deadline ? `Apply by ${formatDate(job.deadline)}` : 'Apply now'}`,
    description: `${facts}. ${job.summary} ${job.experience}.`.slice(0, 300),
    path: `/careers/${job.slug}`,
  })
}

function List({ items, icon: Icon }: { items: string[]; icon: typeof Check }) {
  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10 }}>
      {items.map(i => (
        <li key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', color: 'var(--fg)', fontSize: 16, lineHeight: 1.6 }}>
          <span aria-hidden style={{ width: 22, height: 22, marginTop: 2, borderRadius: 6, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'color-mix(in srgb, var(--accent) 16%, transparent)', color: 'var(--accent)', flexShrink: 0 }}>
            <Icon size={13} />
          </span>
          {i}
        </li>
      ))}
    </ul>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 40 }}>
      <h2 style={{ fontSize: 22, color: 'var(--fg)', marginBottom: 16 }}>{title}</h2>
      {children}
    </section>
  )
}

export default async function JobPage({ params }: Props) {
  const { slug } = await params
  const job = getJob(slug)
  if (!job) notFound()

  const open = isOpen(job)
  const form = getApplicationForm(job)
  const url = absoluteUrl(`/careers/${job.slug}`)

  // Google for Jobs structured data. No baseSalary: none of the current roles has a fixed, confirmed amount.
  const jobLd = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: [
      `<p>${job.about}</p>`,
      `<p><strong>Responsibilities</strong></p><ul>${job.responsibilities.map(r => `<li>${r}</li>`).join('')}</ul>`,
      `<p><strong>Required skills</strong></p><ul>${job.requiredSkills.map(r => `<li>${r}</li>`).join('')}</ul>`,
      job.optionalSkills.length ? `<p><strong>Nice to have</strong></p><ul>${job.optionalSkills.map(r => `<li>${r}</li>`).join('')}</ul>` : '',
      job.duration || job.compensation ? `<p>${[job.duration && `Duration: ${job.duration}.`, job.compensation && `Compensation: ${job.compensation}.`].filter(Boolean).join(' ')}</p>` : '',
      job.compensationDetails ? `<p>${job.compensationDetails}</p>` : '',
      job.perks.length ? `<p><strong>What you get</strong></p><ul>${job.perks.map(r => `<li>${r}</li>`).join('')}</ul>` : '',
    ].join(''),
    datePosted: job.datePosted,
    validThrough: deadlineEnd(job)?.toISOString(),
    employmentType: job.schemaEmploymentType,
    jobLocationType: job.workMode === 'Remote' ? 'TELECOMMUTE' : undefined,
    applicantLocationRequirements: job.applicantCountries.map(c => ({ '@type': 'Country', name: c })),
    hiringOrganization: { '@type': 'Organization', '@id': `${SITE.url}/#org`, name: SITE.name, sameAs: SITE.url, logo: `${SITE.url}/icon-512.png` },
    experienceRequirements: { '@type': 'OccupationalExperienceRequirements', monthsOfExperience: job.minExperienceMonths ?? 0 },
    skills: job.requiredSkills.join(', '),
    directApply: !!form,
    url,
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={jobLd} />
      <JsonLd data={breadcrumbLd([{ name: 'Careers', path: '/careers' }, { name: job.title, path: `/careers/${job.slug}` }])} />
      <ClientEffects />
      <Navbar />

      <main id="main">
        <header className="page-hero" style={{ paddingBottom: 40 }}>
          <div className="section-inner">
            <nav aria-label="Breadcrumb" style={{ marginBottom: 24 }}>
              <Link href="/careers" className="link-underline" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--fg2)', fontSize: 14 }}>
                <ArrowLeft size={16} aria-hidden /> All openings
              </Link>
            </nav>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
              <JobStatusBadge job={job} />
              <span className="chip">{job.team}</span>
            </div>
            <h1 style={{ fontSize: 'clamp(34px, 5.5vw, 60px)', lineHeight: 1.05, color: 'var(--fg)', marginBottom: 16, letterSpacing: '-0.01em' }}>{job.title}</h1>
            <p className="lead" style={{ marginBottom: 28 }}>{job.summary}</p>
            <JobFacts job={job} />
            {open && (
              <a href="#apply" className="btn-solid" style={{ marginTop: 28 }}>
                Apply now <ArrowDown size={18} aria-hidden />
              </a>
            )}
          </div>
        </header>

        <div className="section">
          <div className="section-inner" style={{ paddingTop: 56, paddingBottom: 24, maxWidth: 900, marginLeft: 'auto', marginRight: 'auto' }}>
            <Block title="About the role">
              <p style={{ fontSize: 17, color: 'var(--fg2)', lineHeight: 1.8, margin: 0 }}>{job.about}</p>
            </Block>
            <Block title="What you'll do"><List items={job.responsibilities} icon={Check} /></Block>
            <Block title="Required skills"><List items={job.requiredSkills} icon={Check} /></Block>
            {job.optionalSkills.length > 0 && (
              <Block title="Nice to have">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {job.optionalSkills.map(s => <span key={s} className="chip" style={{ fontSize: 12, padding: '7px 12px' }}><Plus size={12} aria-hidden /> {s}</span>)}
                </div>
              </Block>
            )}
            <Block title="Who can apply"><List items={job.eligibility} icon={Check} /></Block>
            {job.compensationDetails && (
              <Block title="Compensation">
                <div className="card" style={{ padding: 'clamp(18px, 3vw, 24px)', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <span aria-hidden className="svc-icon" style={{ flexShrink: 0, marginBottom: 0 }}><Wallet size={18} /></span>
                  <div>
                    {job.compensation && <p style={{ margin: '0 0 6px', fontSize: 17, fontWeight: 600, color: 'var(--fg)' }}>{job.compensation}</p>}
                    <p style={{ margin: 0, fontSize: 16, color: 'var(--fg2)', lineHeight: 1.75 }}>{job.compensationDetails}</p>
                  </div>
                </div>
              </Block>
            )}
            {job.perks.length > 0 && <Block title="What you get"><List items={job.perks} icon={Check} /></Block>}

            <Block title="Hiring process">
              <ol style={{ margin: 0, paddingLeft: 22, listStyle: 'decimal', color: 'var(--fg2)', fontSize: 16, lineHeight: 1.8 }}>
                {RECRUITMENT_STEPS.map(s => <li key={s.title}><strong style={{ color: 'var(--fg)' }}>{s.title}</strong> — {s.desc}</li>)}
              </ol>
            </Block>
          </div>
        </div>

        <section id="apply" className="section" aria-labelledby="apply-title" style={{ background: 'var(--bg2)' }}>
          <div className="section-inner rpy" style={{ maxWidth: 900, marginLeft: 'auto', marginRight: 'auto' }}>
            <div className="section-label">Apply</div>
            <h2 id="apply-title" className="section-heading">Apply for this role</h2>

            {!open ? (
              <div className="card" style={{ padding: 28 }}>
                <p style={{ fontSize: 17, color: 'var(--fg)', margin: '0 0 8px', fontWeight: 600 }}>{job.deadline ? `Applications closed on ${formatDate(job.deadline)}.` : 'Applications for this role are closed.'}</p>
                <p style={{ fontSize: 15, color: 'var(--fg2)', margin: '0 0 20px' }}>Thank you for your interest. See our other openings or check back later.</p>
                <Link href="/careers" className="btn-ghost btn-sm">See all openings</Link>
              </div>
            ) : form ? (
              <>
                <ol style={{ margin: '0 0 24px', paddingLeft: 22, listStyle: 'decimal', color: 'var(--fg2)', fontSize: 15, lineHeight: 1.9 }}>
                  {job.deadline && <li>Applications close on <strong style={{ color: 'var(--fg)' }}>{formatDate(job.deadline)}</strong> (11:59 pm IST).</li>}
                  <li>Keep a résumé link ready (Google Drive set to &ldquo;Anyone with the link&rdquo;, or a PDF link).</li>
                  <li>Use an email address you check often — that&apos;s where we&apos;ll contact you.</li>
                  {job.applyNotes?.map(n => <li key={n}>{n}</li>)}
                </ol>
                <ApplicationForm jobTitle={job.title} formUrl={form.url} embedUrl={form.embedUrl} contactEmail={SITE.email} />
              </>
            ) : (
              <div className="card" style={{ padding: 28 }}>
                <p style={{ fontSize: 17, color: 'var(--fg)', margin: '0 0 8px', fontWeight: 600 }}>The online application form is being set up.</p>
                <p style={{ fontSize: 15, color: 'var(--fg2)', margin: '0 0 20px', lineHeight: 1.7 }}>
                  In the meantime, email your résumé and a short note about why you&apos;re interested. Please mention the role in the subject line.
                </p>
                <a href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Application: ${job.title}`)}`} className="btn-solid btn-sm">
                  <Mail size={16} aria-hidden /> Email your application
                </a>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
