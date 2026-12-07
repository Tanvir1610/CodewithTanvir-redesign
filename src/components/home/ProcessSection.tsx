import { PROCESS } from '@/lib/site'

export function ProcessSection() {
  return (
    <section className="section" aria-labelledby="process-title">
      <div className="section-inner rpy">
        <div className="section-label fade-up">How we work</div>
        <h2 id="process-title" className="section-heading fade-up delay-1">From idea to launch<br />in four steps</h2>
        <p className="lead fade-up delay-2">A simple, transparent process — you always know what&apos;s happening, what&apos;s next and what it costs.</p>
        <ol className="process-grid" style={{ listStyle: 'none', padding: 0 }}>
          {PROCESS.map((step, i) => (
            <li key={step.step} className={`process-step-item fade-up delay-${i + 1}`}>
              <div className="process-num" aria-hidden>{step.step}</div>
              <h3 style={{ fontSize: 19, color: 'var(--fg)', marginBottom: 10 }}>
                <span className="sr-only">Step {i + 1}: </span>{step.title}
              </h3>
              <p style={{ fontSize: 15, color: 'var(--fg2)', lineHeight: 1.7, margin: 0 }}>{step.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
