'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useUser, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ThemeToggle } from '@/components/shared/ThemeToggle'

const navLinks = [
  { href: '/',          label: 'Home'     },
  { href: '/about',    label: 'About'    },
  { href: '/services', label: 'Services' },
  { href: '/career',   label: 'Career'   },
  { href: '/contact',  label: 'Contact'  },
]

export function Navbar() {
  const [isOpen, setIsOpen]   = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const { isSignedIn } = useUser()

  useEffect(() => {
    const handle = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', handle)
    return () => window.removeEventListener('scroll', handle)
  }, [])

  return (
    <nav className={cn('cw-nav', scrolled && 'scrolled')}>
      {/* Brand */}
      <Link href="/" className="nav-brand">
        <div className="nav-brand-box">
          <svg width="16" height="13" viewBox="0 0 16 13" fill="none">
            <path d="M4 1L1 6.5L4 12" stroke="#555" strokeWidth="1.4" strokeLinecap="round"/>
            <path d="M12 1L15 6.5L12 12" stroke="#555" strokeWidth="1.4" strokeLinecap="round"/>
            <line x1="10" y1="1" x2="6" y2="12" stroke="#3a3a3a" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
        </div>
        <span className="nav-brand-name">CodewithTanvir</span>
      </Link>

      {/* Desktop links */}
      <ul className="nav-links-desktop">
        {navLinks.map(link => (
          <li key={link.href}>
            <Link
              href={link.href}
              style={{ color: pathname === link.href ? 'var(--fg)' : undefined }}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>

      {/* Right cluster — theme toggle is always visible top-right */}
      <div className="nav-right" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ThemeToggle />

        {/* Auth (desktop) */}
        <div className="hidden lg:flex items-center gap-3">
          {isSignedIn ? (
            <>
              <Link href="/dashboard" className="btn-solid" style={{ padding: '9px 18px' }}>
                Dashboard
              </Link>
              <UserButton appearance={{ elements: { avatarBox: 'w-8 h-8' } }} />
            </>
          ) : (
            <>
              <SignInButton mode="modal">
                <button className="btn-ghost" style={{ padding: '9px 18px' }}>Sign In</button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="btn-solid" style={{ padding: '9px 18px' }}>Get Started</button>
              </SignUpButton>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          className="lg:hidden glass"
          style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <AnimatePresence mode="wait">
            {isOpen
              ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}><X size={16} /></motion.div>
              : <motion.div key="m" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}><Menu size={16} /></motion.div>
            }
          </AnimatePresence>
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden overflow-hidden glass"
            style={{
              position: 'absolute', top: '100%', left: 0, right: 0,
              borderTop: '1px solid var(--border)'
            }}
          >
            <div style={{ padding: '16px 28px', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 10, letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                    color: pathname === link.href ? 'var(--fg)' : 'var(--fg2)',
                    padding: '10px 0', textDecoration: 'none',
                    borderBottom: '1px solid var(--border)'
                  }}
                >
                  {link.label}
                </Link>
              ))}
              <div style={{ paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {isSignedIn ? (
                  <Link href="/dashboard" onClick={() => setIsOpen(false)} className="btn-solid" style={{ textAlign: 'center', padding: '11px 20px' }}>
                    Dashboard
                  </Link>
                ) : (
                  <>
                    <SignInButton mode="modal">
                      <button className="btn-ghost" style={{ width: '100%', padding: '11px 20px' }}>Sign In</button>
                    </SignInButton>
                    <SignUpButton mode="modal">
                      <button className="btn-solid" style={{ width: '100%', padding: '11px 20px' }}>Get Started</button>
                    </SignUpButton>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
