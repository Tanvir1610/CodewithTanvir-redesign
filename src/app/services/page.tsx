import { Navbar }        from '@/components/layout/Navbar'
import { Footer }        from '@/components/layout/Footer'
import { Chatbot }       from '@/components/shared/Chatbot'
import { ClientEffects } from '@/components/shared/ClientEffects'
import Link              from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Services — CodewithTanvir',
  description: 'Full-Stack Development, Mobile Apps, UI/UX Design, AI Integration and more.',
}

const services = [
  {
    num: '01', title: 'Full-Stack Web Development',
    desc: 'End-to-end web applications built with modern frameworks. From architecture planning to deployment, we handle the complete product lifecycle with scalability and performance in mind.',
    features: ['Next.js / React','REST & GraphQL APIs','PostgreSQL / MongoDB','Authentication & Auth','Real-time features','CI/CD Pipelines'],
    tech: ['Next.js','TypeScript','Node.js','PostgreSQL','Redis','Vercel'],
  },
  {
    num: '02', title: 'Mobile App Development',
    desc: 'Cross-platform mobile applications that deliver native performance on both iOS and Android. Beautiful interfaces paired with solid business logic and offline-first architecture.',
    features: ['iOS & Android','React Native / Expo','Push Notifications','Offline Support','App Store Deployment','In-App Purchases'],
    tech: ['React Native','Expo','TypeScript','Supabase','Clerk','Stripe'],
  },
  {
    num: '03', title: 'UI/UX Design',
    desc: 'Stunning, intuitive interfaces designed with deep user empathy. We create design systems, prototypes, and production-ready Figma files built for developer handoff.',
    features: ['User Research','Wireframing','High-fidelity Mockups','Design Systems','Interactive Prototypes','Developer Handoff'],
    tech: ['Figma','Framer','Adobe XD','Lottie','Storybook'],
  },
  {
    num: '04', title: 'Backend & API Development',
    desc: 'Scalable, secure server-side systems engineered for performance. Microservices, REST APIs, GraphQL, real-time websockets — built to handle millions of requests.',
    features: ['RESTful APIs','GraphQL','WebSockets','Microservices','Rate Limiting','API Documentation'],
    tech: ['Node.js','Python','FastAPI','Docker','AWS','Supabase'],
  },
  {
    num: '05', title: 'AI Integration',
    desc: 'Embed the power of AI into your existing or new products. LLM pipelines, intelligent chatbots, content generation, computer vision — we make AI practical and production-ready.',
    features: ['LLM Integration','Custom AI Chatbots','RAG Pipelines','Prompt Engineering','AI Automation','Model Fine-tuning'],
    tech: ['OpenAI','Claude API','LangChain','Pinecone','Python','FastAPI'],
  },
  {
    num: '06', title: 'SaaS Product Development',
    desc: 'Complete SaaS products from idea to paying customers. We handle auth, billing, dashboards, onboarding flows, multi-tenancy, and all the infrastructure that makes SaaS tick.',
    features: ['Multi-tenancy','Subscription Billing','Analytics Dashboard','User Onboarding','Role-Based Access','Email Automation'],
    tech: ['Clerk','Stripe','Supabase','Resend','Vercel','PostHog'],
  },
]

const process = [
  { step: '01', title: 'Discovery',  desc: 'Deep-dive into your goals, users, and constraints. We map the full scope before writing a single line of code.' },
  { step: '02', title: 'Design',     desc: 'High-fidelity Figma designs, component libraries, and interactive prototypes reviewed and approved by you.' },
  { step: '03', title: 'Build',      desc: 'Production-grade development with TypeScript, testing, and weekly demo calls so you\'re never in the dark.' },
  { step: '04', title: 'Launch',     desc: 'Deploy to production, monitor metrics, and iterate. Ongoing support packages available post-launch.' },
]

export default function ServicesPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <ClientEffects />
      <Navbar />
      <main style={{ paddingTop: 100 }}>

        {/* Hero */}
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 40px 60px' }}>
          <div className="section-label">What We Offer</div>
          <h1 style={{
            fontFamily: "'Bebas Neue',sans-serif",
            fontSize: 'clamp(52px,8vw,110px)',
            lineHeight: 0.92, textTransform: 'uppercase',
            color: 'var(--fg)', marginBottom: 28
          }}>
            Services Built<br />
            <span style={{ WebkitTextFillColor:'transparent', WebkitTextStroke:'1px rgba(255,255,255,0.2)' }}>
              For Scale
            </span>
          </h1>
          <p style={{ color:'var(--fg2)', fontSize:16, maxWidth:520, lineHeight:1.8 }}>
            Complete digital solutions — from a single feature to a full product launch.
            Every engagement is handled with precision and care.
          </p>
        </div>

        {/* Services list */}
        <div style={{ borderTop:'1px solid var(--border)' }}>
          {services.map((svc, i) => (
            <div key={svc.num} style={{ borderBottom:'1px solid var(--border)' }}>
              <div style={{ maxWidth:1200, margin:'0 auto', padding:'52px 40px' }}>
                <div className='service-detail-grid' style={{ alignItems:'start' }}>

                  {/* Left */}
                  <div>
                    <div style={{
                      display:'flex', alignItems:'center', gap:16, marginBottom:24
                    }}>
                      <span style={{
                        fontFamily:"'Space Mono',monospace", fontSize:10,
                        letterSpacing:'0.15em', color:'var(--fg3)'
                      }}>{svc.num}</span>
                      <div style={{ flex:1, height:1, background:'var(--border)' }} />
                    </div>
                    <h2 style={{ fontWeight:700, fontSize:28, color:'var(--fg)', marginBottom:16, lineHeight:1.2 }}>
                      {svc.title}
                    </h2>
                    <p style={{ color:'var(--fg2)', lineHeight:1.8, fontSize:15, marginBottom:28 }}>
                      {svc.desc}
                    </p>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                      {svc.tech.map(t => (
                        <span key={t} style={{
                          fontFamily:"'Space Mono',monospace", fontSize:9,
                          letterSpacing:'0.12em', textTransform:'uppercase',
                          color:'var(--fg3)', border:'1px solid var(--border)', padding:'5px 12px'
                        }}>{t}</span>
                      ))}
                    </div>
                  </div>

                  {/* Right — features */}
                  <div>
                    <div style={{ border:'1px solid var(--border)', position:'relative' }}>
                      <span style={{ position:'absolute', top:-6, left:-4, fontFamily:"'Space Mono',monospace", fontSize:10, color:'var(--fg3)' }}>+</span>
                      <span style={{ position:'absolute', bottom:-6, right:-4, fontFamily:"'Space Mono',monospace", fontSize:10, color:'var(--fg3)' }}>+</span>
                      <div style={{ padding:'8px 0' }}>
                        {svc.features.map((feat, fi) => (
                          <div key={feat} style={{
                            display:'flex', alignItems:'center', gap:14,
                            padding:'12px 20px',
                            borderBottom: fi < svc.features.length - 1 ? '1px solid var(--border)' : 'none'
                          }}>
                            <span style={{ color:'var(--accent)', fontSize:14, lineHeight:1 }}>→</span>
                            <span style={{ color:'var(--fg2)', fontSize:14 }}>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Process */}
        <div style={{ borderTop:'1px solid var(--border)' }}>
          <div style={{ maxWidth:1200, margin:'0 auto', padding:'80px 40px' }}>
            <div className="section-label">How It Works</div>
            <h2 className="section-heading" style={{ marginBottom:0 }}>Our Process</h2>
            <div className="process-grid">
              {process.map((step, i) => (
                <div key={step.step} className="process-step-item">
                  <div className="process-num">{step.step}</div>
                  <div style={{ fontWeight:700, fontSize:15, color:'var(--fg)', marginBottom:8 }}>{step.title}</div>
                  <p style={{ fontSize:13, color:'var(--fg2)', lineHeight:1.7 }}>{step.desc}</p>
                  {i < process.length - 1 && <div className="process-connector">→</div>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA strip */}
        <div style={{ borderTop:'1px solid var(--border)', background:'var(--bg2)' }}>
          <div style={{
            maxWidth:1200, margin:'0 auto', padding:'48px 40px',
            display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:24
          }}>
            <div>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:36, color:'var(--fg)', lineHeight:1 }}>
                Ready to build something great?
              </div>
              <p style={{ color:'var(--fg2)', fontSize:14, marginTop:8 }}>
                Let's discuss your project requirements.
              </p>
            </div>
            <Link href="/contact" className="btn-solid">Start a Project →</Link>
          </div>
        </div>
      </main>
      <Footer />
      <Chatbot />
    </div>
  )
}
