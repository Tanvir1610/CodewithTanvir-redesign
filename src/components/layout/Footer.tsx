'use client'

import Link from 'next/link'
import { Mail } from 'lucide-react'
import type { SVGProps } from 'react'

const GithubIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13" {...p}>
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/>
  </svg>
)
const LinkedinIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13" {...p}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
)
const InstagramIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13" {...p}>
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
  </svg>
)
const XIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13" {...p}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.259 5.63 5.905-5.63zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
)

const footerLinks = {
  Company: [
    { label: 'About',    href: '/about'   },
    { label: 'Services', href: '/services'},
    { label: 'Career',   href: '/career'  },
    { label: 'Contact',  href: '/contact' },
  ],
  Services: [
    { label: 'Full-Stack Dev',  href: '/services' },
    { label: 'App Development', href: '/services' },
    { label: 'UI/UX Design',    href: '/services' },
    { label: 'AI Integration',  href: '/services' },
  ],
  Legal: [
    { label: 'Privacy Policy',   href: '/privacy' },
    { label: 'Terms of Service', href: '/terms'   },
  ],
}

const socials = [
  { icon: InstagramIcon, href: 'https://www.instagram.com/CodewithTanvir',              label: 'Instagram' },
  { icon: LinkedinIcon,  href: 'https://www.linkedin.com/in/tanvir-vhora-400086414/',   label: 'LinkedIn'  },
  { icon: GithubIcon,    href: 'https://github.com/CodewithTanvir',                     label: 'GitHub'    },
  { icon: Mail,          href: 'mailto:tanvir@codewithtanvir.in',                       label: 'Email'     },
]

export function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--border)', background: 'var(--bg2)', position: 'relative' }}>
      {/* Ambient glow */}
      <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: 500, height: 240, background: 'rgba(79,124,255,0.04)', filter: 'blur(80px)', borderRadius: '50%', pointerEvents: 'none' }} />

      <div className="section-inner" style={{ paddingTop: 48, paddingBottom: 28, position: 'relative' }}>
        <div className="footer-grid" style={{ marginBottom: 36 }}>

          {/* Brand */}
          <div>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 14 }}>
              <div style={{ width: 28, height: 28, border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Space Mono',monospace", fontSize: 9, color: 'var(--fg3)' }}>&lt;/&gt;</div>
              <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--fg)' }}>CodewithTanvir</span>
            </Link>
            <p style={{ color: 'var(--fg2)', fontSize: 13, lineHeight: 1.75, maxWidth: 260, marginBottom: 16 }}>
              Building future-ready digital products with modern technology and exceptional user experiences.
            </p>
            {/* Contact info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 20 }}>
              <a href="mailto:tanvir@codewithtanvir.in" style={{ color: 'var(--fg3)', fontSize: 12, textDecoration: 'none', fontFamily: "'Space Mono',monospace", letterSpacing: '0.05em', transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--fg)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--fg3)'}>
                tanvir@codewithtanvir.in
              </a>
              <a href="https://www.instagram.com/CodewithTanvir" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--fg3)', fontSize: 12, textDecoration: 'none', fontFamily: "'Space Mono',monospace", letterSpacing: '0.05em', transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--fg)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--fg3)'}>
                @CodewithTanvir
              </a>
            </div>
            {/* Newsletter */}
            <div style={{ display: 'flex', gap: 0 }}>
              <input type="email" placeholder="Your email" style={{ flex: 1, padding: '9px 12px', fontSize: 11, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRight: 'none', color: 'var(--fg)', outline: 'none', fontFamily: "'Space Mono',monospace", minWidth: 0 }} />
              <button style={{ padding: '9px 12px', background: 'var(--fg)', color: 'var(--bg)', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>→</button>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h4 style={{ fontFamily: "'Space Mono',monospace", fontSize: 9, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--fg3)', marginBottom: 16 }}>{group}</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9 }}>
                {links.map(link => (
                  <li key={link.label}>
                    <Link href={link.href} style={{ color: 'var(--fg2)', fontSize: 13, textDecoration: 'none', transition: 'color 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.color = 'var(--fg)'}
                      onMouseLeave={e => e.currentTarget.style.color = 'var(--fg2)'}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 9, letterSpacing: '0.1em', color: 'var(--fg3)' }}>
            © 2024–2025 CODEWITHTANVIR. ALL RIGHTS RESERVED.
          </p>
          <div style={{ display: 'flex', gap: 6 }}>
            {socials.map(({ icon: Icon, href, label }) => (
              <Link key={label} href={href} aria-label={label}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)', color: 'var(--fg3)', transition: 'color 0.2s, border-color 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--fg)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)' }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--fg3)'; e.currentTarget.style.borderColor = 'var(--border)' }}>
                <Icon />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
