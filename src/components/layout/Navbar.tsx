'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useUser, SignInButton, UserButton } from '@clerk/nextjs'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { NAV_LINKS, SITE } from '@/lib/site'
import { ThemeToggle } from '@/components/shared/ThemeToggle'

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const { isSignedIn } = useUser()

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname?.startsWith(href))

  useEffect(() => {
    const handle = () => setScrolled(window.scrollY > 20)
    handle()
    window.addEventListener('scroll', handle, { passive: true })
    return () => window.removeEventListener('scroll', handle)
  }, [])

  // Lock page scroll + close with Escape while the mobile menu is open
  useEffect(() => {
    if (!isOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [isOpen])

  return (
    <header className={cn('cw-nav', scrolled && 'scrolled', isOpen && 'menu-open')}>
      <nav className="cw-nav-inner" aria-label="Main">
        <Link href="/" className="nav-brand" aria-label={`${SITE.name} — home`}>
          <span className="nav-brand-box" aria-hidden>&lt;/&gt;</span>
          <span className="nav-brand-name">{SITE.name}</span>
        </Link>

        <ul className="nav-links-desktop">
          {NAV_LINKS.map(link => (
            <li key={link.href}>
              <Link href={link.href} aria-current={isActive(link.href) ? 'page' : undefined}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ThemeToggle />

          <div className="hidden lg:flex items-center gap-3">
            {isSignedIn ? (
              <>
                <Link href="/dashboard" className="btn-ghost btn-sm">Dashboard</Link>
                <UserButton appearance={{ elements: { avatarBox: 'w-8 h-8' } }} />
              </>
            ) : (
              <SignInButton mode="modal">
                <button type="button" className="btn-ghost btn-sm">Sign in</button>
              </SignInButton>
            )}
            <Link href="/contact" className="btn-solid btn-sm">
              Start a project <ArrowUpRight size={16} className="btn-arrow" aria-hidden />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(o => !o)}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            className="icon-btn lg:hidden"
          >
            {isOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu lg:hidden"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {NAV_LINKS.map(link => (
              <Link key={link.href} href={link.href} onClick={() => setIsOpen(false)} className="m-link" aria-current={isActive(link.href) ? 'page' : undefined}>
                {link.label}
                <ArrowUpRight size={22} aria-hidden />
              </Link>
            ))}
            <div style={{ marginTop: 'auto', paddingTop: 32, display: 'grid', gap: 10 }}>
              <Link href="/contact" onClick={() => setIsOpen(false)} className="btn-solid">Start a project</Link>
              {isSignedIn ? (
                <Link href="/dashboard" onClick={() => setIsOpen(false)} className="btn-ghost">Dashboard</Link>
              ) : (
                <SignInButton mode="modal">
                  <button type="button" className="btn-ghost" style={{ width: '100%' }}>Sign in</button>
                </SignInButton>
              )}
              <a href={`mailto:${SITE.email}`} style={{ textAlign: 'center', color: 'var(--fg3)', fontSize: 14, marginTop: 8 }}>
                {SITE.email}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
