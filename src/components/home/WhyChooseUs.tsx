import { Zap, Code2, BrainCircuit, Shield, MonitorSmartphone, Layers } from 'lucide-react'

const features = [
  { icon: Zap,               title: 'Fast, predictable delivery', desc: 'Agile sprints, weekly demos and on-time launches — without quality cuts.', col: '#f5a623' },
  { icon: Code2,             title: 'Modern tech stack',          desc: 'Next.js, TypeScript and React Native — the same tools top product teams use.', col: '#5b84ff' },
  { icon: BrainCircuit,      title: 'AI built in',                desc: 'LLMs, automation and smart features that solve real business problems.', col: '#a26bff' },
  { icon: Layers,            title: 'Scalable architecture',      desc: 'Clean, documented, cloud-ready code designed to grow with you.', col: '#22d3ee' },
  { icon: MonitorSmartphone, title: 'Conversion-focused UI/UX',   desc: 'Fast, accessible, responsive interfaces that turn visitors into customers.', col: '#ff6b9d' },
  { icon: Shield,            title: 'Secure by default',          desc: 'Row-level security, encrypted data and hardened APIs throughout.', col: '#22c55e' },
]

export function WhyChooseUs() {
  return (
    <section className="section" aria-labelledby="why-title">
      <div className="section-inner rpy">
        <div className="why-two-col">
          <div style={{ alignSelf: 'start', position: 'sticky', top: 120 }}>
            <div className="section-label fade-up">Why choose us</div>
            <h2 id="why-title" className="section-heading fade-up delay-1">Products that<br /><span className="gradient-text">actually work</span></h2>
            <p className="lead fade-up delay-2" style={{ marginBottom: 32 }}>
              We combine engineering depth with design craft. You work directly with the people building your
              product — no hand-offs, no black boxes, and clear communication from kickoff to launch.
            </p>
            <ul className="fade-up delay-3" style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
              {['Direct access to senior engineers', 'Fixed quotes or milestone pricing', 'You own 100% of the code & IP'].map(t => (
                <li key={t} style={{ display: 'flex', gap: 12, alignItems: 'center', color: 'var(--fg)', fontSize: 16 }}>
                  <span aria-hidden style={{ width: 22, height: 22, borderRadius: 6, background: 'var(--grad)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 13, flexShrink: 0 }}>✓</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <ul className="why-feature-grid" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {features.map((f, i) => {
              const Icon = f.icon
              return (
                <li key={f.title} className={`card card-hover fade-up delay-${(i % 2) + 1}`} style={{ padding: 24 }}>
                  <span aria-hidden style={{ width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${f.col}1f`, marginBottom: 16 }}>
                    <Icon size={20} style={{ color: f.col }} />
                  </span>
                  <h3 style={{ fontSize: 17, color: 'var(--fg)', marginBottom: 8, lineHeight: 1.3 }}>{f.title}</h3>
                  <p style={{ fontSize: 15, color: 'var(--fg2)', lineHeight: 1.65, margin: 0 }}>{f.desc}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
