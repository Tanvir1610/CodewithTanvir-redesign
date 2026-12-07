'use client'

import { useEffect, useRef, useState } from 'react'

export function ClientEffects() {
  const dotRef  = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const hudCx   = useRef<HTMLSpanElement>(null)
  const hudCy   = useRef<HTMLSpanElement>(null)
  const hudSc   = useRef<HTMLSpanElement>(null)
  const hudTm   = useRef<HTMLSpanElement>(null)
  const [loaderPct, setLoaderPct] = useState(0)
  const [loaderDone, setLoaderDone] = useState(false)

  // Loader
  useEffect(() => {
    let pct = 0
    const iv = setInterval(() => {
      const step = Math.random() * 14 + 4
      pct = Math.min(pct + step, 100)
      setLoaderPct(Math.floor(pct))
      if (pct >= 100) {
        clearInterval(iv)
        setTimeout(() => setLoaderDone(true), 320)
      }
    }, 70)
    return () => clearInterval(iv)
  }, [])

  // Cursor
  useEffect(() => {
    let mx = 0, my = 0, rx = 0, ry = 0
    const onMove = (e: MouseEvent) => {
      mx = e.clientX; my = e.clientY
      if (dotRef.current) {
        dotRef.current.style.left = mx + 'px'
        dotRef.current.style.top  = my + 'px'
      }
      if (hudCx.current) hudCx.current.textContent = String(e.clientX)
      if (hudCy.current) hudCy.current.textContent = String(e.clientY)
    }
    const onEnter = () => document.body.classList.add('cursor-hover')
    const onLeave = () => document.body.classList.remove('cursor-hover')
    document.addEventListener('mousemove', onMove)
    document.querySelectorAll('a,button').forEach(el => {
      el.addEventListener('mouseenter', onEnter)
      el.addEventListener('mouseleave', onLeave)
    })
    let raf: number
    const loop = () => {
      rx += (mx - rx) * 0.13
      ry += (my - ry) * 0.13
      if (ringRef.current) {
        ringRef.current.style.left = rx + 'px'
        ringRef.current.style.top  = ry + 'px'
      }
      raf = requestAnimationFrame(loop)
    }
    loop()
    return () => {
      document.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Scroll HUD + Rail
  useEffect(() => {
    const startTime = Date.now()
    let raf: number
    const update = () => {
      const scrollPct =
        document.documentElement.scrollTop /
        (document.documentElement.scrollHeight - document.documentElement.clientHeight)
      const pct = isNaN(scrollPct) ? 0 : scrollPct
      if (hudSc.current) hudSc.current.textContent = pct.toFixed(3)
      if (hudTm.current) hudTm.current.textContent = ((Date.now() - startTime) / 1000).toFixed(1) + 'S'
      if (railRef.current) railRef.current.style.height = (pct * 100) + '%'
      raf = requestAnimationFrame(update)
    }
    update()
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <>
      {/* Cursor */}
      <div id="cw-cursor-dot"  ref={dotRef}  />
      <div id="cw-cursor-ring" ref={ringRef} />

      {/* Corner page markers */}
      <div className="page-corner pc-tl" />
      <div className="page-corner pc-tr" />
      <div className="page-corner pc-bl" />
      <div className="page-corner pc-br" />

      {/* HUD */}
      <div id="cw-hud">
        <span>CURSOR X:</span><span ref={hudCx} className="v">0</span>
        <span>SCROLL:</span>  <span ref={hudSc} className="v">0.000</span>
        <span>CURSOR Y:</span><span ref={hudCy} className="v">0</span>
        <span>TIME:</span>    <span ref={hudTm} className="v">0.0S</span>
      </div>

      {/* Scroll Rail */}
      <div id="cw-rail">
        <div className="rail-label">scroll</div>
        <div className="rail-line"><div className="rail-fill" ref={railRef} /></div>
      </div>

      {/* Loader */}
      <div id="cw-loader" className={loaderDone ? 'hidden' : ''}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 28, height: 28,
            border: '1px solid rgba(255,255,255,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'Space Mono', monospace", fontSize: 10, color: '#3a3a3a'
          }}>
            &lt;/&gt;
          </div>
          <div className="loader-name">CodewithTanvir</div>
        </div>
        <div className="loader-bar-wrap">
          <div className="loader-bar-fill" style={{ width: loaderPct + '%' }} />
        </div>
        <div className="loader-pct">{loaderPct}%</div>
      </div>
    </>
  )
}
