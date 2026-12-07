import { Navbar }         from '@/components/layout/Navbar'
import { Footer }         from '@/components/layout/Footer'
import { HeroSection }    from '@/components/home/HeroSection'
import { ServicesSection }from '@/components/home/ServicesSection'
import { WhyChooseUs }    from '@/components/home/WhyChooseUs'
import { Testimonials }   from '@/components/home/Testimonials'
import { CTASection }     from '@/components/home/CTASection'
import { Chatbot }        from '@/components/shared/Chatbot'
import { ClientEffects }  from '@/components/shared/ClientEffects'
import type { Metadata }  from 'next'

export const metadata: Metadata = {
  title: 'CodewithTanvir — We Code. We Design. We Build Solutions.',
  description: 'Premium Full-Stack, Mobile App, and UI/UX design studio. We build future-ready digital products.',
}

/* ── Marquee data ── */
const MARQUEE_ITEMS = [
  'Next.js','React Native','TypeScript','Figma',
  'Supabase','Node.js','Python','AI Integration',
]

export default function HomePage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <ClientEffects />
      <Navbar />

      <main>
        <HeroSection />

        {/* Marquee */}
        <div className="marquee-wrap">
          <div className="marquee-track">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <div key={i} className="marquee-item">{item}</div>
            ))}
          </div>
        </div>

        <ServicesSection />
        <WhyChooseUs />
        <Testimonials />
        <CTASection />
      </main>

      <Footer />
      <Chatbot />
    </div>
  )
}
