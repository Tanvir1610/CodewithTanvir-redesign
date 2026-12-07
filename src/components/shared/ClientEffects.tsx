'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Lightweight page effects:
 *  - top scroll-progress bar
 *  - one shared IntersectionObserver that reveals every `.fade-up` element
 *  - decorative corner marks (large screens only)
 *
 * The old full-screen fake loader, custom cursor and HUD were removed: they delayed
 * the first paint (hurting LCP / Core Web Vitals), hid the native cursor and added
 * visual noise without helping visitors.
 */
export function ClientEffects() {
  const barRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = document.documentElement
        const max = el.scrollHeight - el.clientHeight
        const pct = max > 0 ? el.scrollTop / max : 0
        if (barRef.current) barRef.current.style.transform = `scaleX(${pct})`
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])

  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('.fade-up:not(.visible)')
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('visible')); return }
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [pathname])

  return (
    <>
      <div ref={barRef} className="scroll-progress" aria-hidden />
      <div className="page-corner pc-tl" aria-hidden />
      <div className="page-corner pc-tr" aria-hidden />
      <div className="page-corner pc-bl" aria-hidden />
      <div className="page-corner pc-br" aria-hidden />
    </>
  )
}
