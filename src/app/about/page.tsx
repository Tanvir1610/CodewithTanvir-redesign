import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/Chatbot'
import { ClientEffects } from '@/components/shared/ClientEffects'
import { JsonLd, breadcrumbLd, webPageLd } from '@/components/seo/JsonLd'
import { SITE, STATS } from '@/lib/site'

const TITLE = 'About Us — Our Story, Mission & Tech Stack'
const DESCRIPTION =
  `${SITE.name} is a digital product studio founded by ${SITE.founder} in ${SITE.foundingYear}. Meet the team building scalable web apps, mobile apps and design systems for startups worldwide.`

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/about', ogType: 'profile' })

const timeline = [
  { year: '2021', title: 'Started freelancing',  desc: 'Began building web applications for local businesses and early-stage startups.' },
  { year: '2022', title: 'First major client',   desc: 'Landed our first enterprise client and shipped a full-stack SaaS platform.' },
  { year: '2023', title: 'Team expansion',       desc: 'Grew the team with dedicated designers and backend specialists.' },
  { year: '2024', title: 'Studio launch',        desc: `Officially launched ${SITE.name} as a professional digital product studio.` },
  { year: 'Today', title: 'AI-first products',   desc: 'Helping teams ship AI-powered web and mobile products with modern, scalable stacks.' },
]
const techStack = ['Next.js', 'React', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL', 'Supabase', 'Redis', 'Docker', 'AWS', 'Vercel', 'Figma', 'React Native', 'Tailwind CSS', 'GraphQL', 'Prisma', 'OpenAI', 'Claude API']

export default function AboutPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={webPageLd({ path: '/about', name: TITLE, description: DESCRIPTION, type: 'AboutPage' })} />
      <JsonLd data={breadcrumbLd([{ name: 'About', path: '/about' }])} />
      <ClientEffects />
      <Navbar />

      <main id="main">
        <header className="page-hero dot-grid">
          <div className="glow-orb" aria-hidden style={{ width: 480, height: 480, background: 'var(--accent)', top: '-20%', left: '-10%' }} />
          <div className="section-inner" style={{ position: 'relative' }}>
            <div className="section-label rise">Our story</div>
            <h1 className="page-title rise rise-1">
              We build<br /><span className="gradient-text">digital excellence</span>
            </h1>
            <p className="lead rise rise-2">
              {SITE.name} is a remote-first product studio founded by {SITE.founder} in {SITE.foundingYear}. We&apos;re a
              small team of engineers and designers who turn ideas into fast, reliable and beautiful software.
            </p>
          </div>
        </header>

        <section className="section" aria-label="Studio in numbers">
          <div className="section-inner" style={{ paddingTop: 48, paddingBottom: 48 }}>
            <dl className="hero-stats-row" style={{ margin: '0 auto' }}>
              {STATS.map(s => (
                <div key={s.lbl} className="hero-stat-cell" style={{ display: 'flex', flexDirection: 'column-reverse' }}>
                  <dt className="hero-stat-lbl">{s.lbl}</dt>
                  <dd className="hero-stat-val" style={{ margin: 0 }}>{s.val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="section" aria-labelledby="mission-title">
          <div className="section-inner rpy">
            <h2 id="mission-title" className="sr-only">Mission and vision</h2>
            <div className="mission-grid">
              {[
                { title: 'Our mission', text: 'To empower businesses and entrepreneurs with world-class digital products built on modern technology — turning ideas into reality with precision, speed and craft.' },
                { title: 'Our vision',  text: 'To be the most trusted product studio for startups and growing companies worldwide — known for technical excellence, thoughtful design and transformative user experiences.' },
              ].map((item, i) => (
                <div key={item.title} className={`card fade-up delay-${i + 1}`} style={{ padding: '36px 32px' }}>
                  <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: 13, letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: 14 }} className="gradient-text">{item.title}</h3>
                  <p style={{ color: 'var(--fg)', lineHeight: 1.7, fontSize: 19, margin: 0 }}>{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="journey-title">
          <div className="section-inner rpy">
            <div className="about-two-col">
              <div>
                <div className="section-label fade-up">Journey</div>
                <h2 id="journey-title" className="section-heading fade-up delay-1">How we<br />got here</h2>
              </div>
              <ol style={{ listStyle: 'none', padding: 0, margin: 0, borderLeft: '1px solid var(--border)' }}>
                {timeline.map(item => (
                  <li key={item.year} className="fade-up" style={{ position: 'relative', padding: '0 0 36px 28px' }}>
                    <span aria-hidden style={{ position: 'absolute', left: -6, top: 6, width: 11, height: 11, borderRadius: '50%', background: 'var(--grad)', boxShadow: '0 0 0 4px var(--bg)' }} />
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--accent)', marginBottom: 6 }}>{item.year}</div>
                    <h3 style={{ fontSize: 19, color: 'var(--fg)', marginBottom: 6 }}>{item.title}</h3>
                    <p style={{ color: 'var(--fg2)', fontSize: 16, lineHeight: 1.7, margin: 0 }}>{item.desc}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="stack-title">
          <div className="section-inner rpy">
            <div className="section-label fade-up">Technologies</div>
            <h2 id="stack-title" className="section-heading fade-up delay-1">Stack we master</h2>
            <ul className="stack-grid" style={{ listStyle: 'none', padding: 0 }}>
              {techStack.map(tech => <li key={tech} className="stack-cell">{tech}</li>)}
            </ul>
            <div style={{ marginTop: 48, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link href="/contact" className="btn-solid">Work with us <ArrowRight size={18} className="btn-arrow" aria-hidden /></Link>
              <Link href="/services" className="btn-ghost">See our services</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <Chatbot />
    </div>
  )
}
