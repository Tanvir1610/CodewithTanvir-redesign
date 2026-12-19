import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { Navbar }          from '@/components/layout/Navbar'
import { Footer }          from '@/components/layout/Footer'
import { HeroSection }     from '@/components/home/HeroSection'
import { ServicesSection } from '@/components/home/ServicesSection'
import { ProcessSection }  from '@/components/home/ProcessSection'
import { WhyChooseUs }     from '@/components/home/WhyChooseUs'
import { Showcase }        from '@/components/home/Showcase'
import { FounderSection }  from '@/components/home/FounderSection'
import { CTASection }      from '@/components/home/CTASection'
import { WebsiteCheckSection } from '@/components/home/WebsiteCheckSection'
import { FaqSection }      from '@/components/shared/FaqSection'
import { Chatbot }         from '@/components/shared/ChatbotLazy'
import { ClientEffects }   from '@/components/shared/ClientEffects'
import { JsonLd, webPageLd } from '@/components/seo/JsonLd'
import { HOME_FAQS, SITE } from '@/lib/site'

const TITLE = `Web, Mobile App & AI Development in India | ${SITE.name}`
const DESCRIPTION =
  'Founder-led studio in India building websites, web apps, Android & iOS apps, SaaS and AI integrations for startups and businesses. Free quote in 24 hours.'

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/', absoluteTitle: true })

const MARQUEE_ITEMS = ['Next.js', 'React Native', 'TypeScript', 'Figma', 'Supabase', 'Node.js', 'Python', 'AI Integration', 'PostgreSQL', 'Tailwind CSS']

export default function HomePage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <JsonLd data={webPageLd({ path: '/', name: TITLE, description: DESCRIPTION })} />
      <ClientEffects />
      <Navbar />

      <main id="main">
        <HeroSection />

        <div className="marquee-wrap" role="region" aria-label="Technologies we use">
          <ul className="marquee-track" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <li key={i} className="marquee-item" aria-hidden={i >= MARQUEE_ITEMS.length || undefined}>{item}</li>
            ))}
          </ul>
        </div>

        <ServicesSection />
        <ProcessSection />
        <WhyChooseUs />
        <Showcase />
        <WebsiteCheckSection />
        <FounderSection />
        <FaqSection
          faqs={HOME_FAQS}
          title="Questions, answered"
          intro="Quick answers about working with CodewithTanvir. Can't find yours? Ask the chat assistant or send us a message."
        />
        <CTASection />
      </main>

      <Footer />
      <Chatbot />
    </div>
  )
}
