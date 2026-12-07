'use client'

import { useState }     from 'react'
import Link             from 'next/link'
import { usePathname }  from 'next/navigation'
import { useUser, UserButton } from '@clerk/nextjs'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, FolderOpen, MessageSquare, Calendar,
  CreditCard, Settings, Menu, X, ChevronRight,
  ShieldCheck, Code2, GraduationCap, Users
} from 'lucide-react'

const clientNav = [
  { href: '/dashboard',           icon: LayoutDashboard, label: 'Overview', exact: true },
  { href: '/dashboard/course',    icon: GraduationCap,   label: 'My Course'             },
  { href: '/dashboard/projects',  icon: FolderOpen,      label: 'Projects'              },
  { href: '/dashboard/messages',  icon: MessageSquare,   label: 'Messages'              },
  { href: '/dashboard/meetings',  icon: Calendar,        label: 'Meetings'              },
  { href: '/dashboard/payments',  icon: CreditCard,      label: 'Payments'              },
  { href: '/dashboard/settings',  icon: Settings,        label: 'Settings'              },
]
const adminNav = [
  { href: '/dashboard',           icon: LayoutDashboard, label: 'Overview', exact: true },
  { href: '/dashboard/admin',     icon: ShieldCheck,     label: 'Admin'                 },
  { href: '/admin/recruitment',   icon: Users,           label: 'Recruitment'           },
  { href: '/dashboard/course',    icon: GraduationCap,   label: 'My Course'             },
  { href: '/dashboard/projects',  icon: FolderOpen,      label: 'Projects'              },
  { href: '/dashboard/messages',  icon: MessageSquare,   label: 'Messages'              },
  { href: '/dashboard/meetings',  icon: Calendar,        label: 'Meetings'              },
  { href: '/dashboard/payments',  icon: CreditCard,      label: 'Payments'              },
  { href: '/dashboard/settings',  icon: Settings,        label: 'Settings'              },
]

const SIDEBAR_W = 220

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user }     = useUser()
  const pathname     = usePathname()
  const [open, setOpen] = useState(false)

  const isAdmin = user?.emailAddresses?.[0]?.emailAddress === process.env.NEXT_PUBLIC_ADMIN_EMAIL
  const nav     = isAdmin ? adminNav : clientNav

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href) && href !== '/dashboard'

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div style={{
        height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px', borderBottom: '1px solid var(--border)', flexShrink: 0
      }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <div style={{
            width: 26, height: 26, border: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Code2 size={11} style={{ color: 'var(--fg3)' }} />
          </div>
          <span style={{
            fontFamily: "'Space Mono',monospace", fontSize: 12,
            letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--fg)'
          }}>CWT</span>
        </Link>
        <button
          onClick={() => setOpen(false)}
          className="lg:hidden"
          style={{ background: 'none', border: 'none', color: 'var(--fg3)', cursor: 'pointer', padding: 4 }}
        >
          <X size={15} />
        </button>
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, padding: '10px 8px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {isAdmin && (
          <div style={{ padding: '5px 10px 8px' }}>
            <span style={{
              fontFamily: "'Space Mono',monospace", fontSize: 7,
              letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--accent)'
            }}>Admin Access</span>
          </div>
        )}
        {nav.map(item => {
          const Icon   = item.icon
          const active = isActive(item.href, item.exact)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px',
                textDecoration: 'none', transition: 'background 0.2s',
                borderLeft: active ? '2px solid var(--accent)' : '2px solid transparent',
                background: active ? 'rgba(79,124,255,0.07)' : 'transparent',
              }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = active ? 'rgba(79,124,255,0.07)' : 'transparent' }}
            >
              <Icon size={14} style={{ color: active ? 'var(--accent)' : 'var(--fg3)', flexShrink: 0 }} />
              <span style={{
                fontFamily: "'Space Mono',monospace", fontSize: 12,
                letterSpacing: '0.1em', textTransform: 'uppercase',
                color: active ? 'var(--fg)' : 'var(--fg2)'
              }}>
                {item.label}
              </span>
              {active && <ChevronRight size={9} style={{ marginLeft: 'auto', color: 'var(--accent)' }} />}
            </Link>
          )
        })}
      </nav>

      {/* User footer */}
      <div style={{
        padding: '12px 14px', borderTop: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0
      }}>
        <UserButton appearance={{ elements: { avatarBox: 'w-7 h-7' } }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 12, color: 'var(--fg)', fontWeight: 600,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
          }}>
            {user?.firstName || 'User'}
          </div>
          <div style={{
            fontFamily: "'Space Mono',monospace", fontSize: 11, marginTop: 2,
            letterSpacing: '0.1em', color: isAdmin ? 'var(--accent)' : 'var(--fg3)'
          }}>
            {isAdmin ? 'ADMIN' : 'CLIENT'}
          </div>
        </div>
      </div>
    </>
  )

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg)', position: 'relative' }}>

      {/* ── Desktop sidebar ── */}
      <aside
        className="hidden lg:flex"
        style={{
          position: 'fixed', top: 0, left: 0, bottom: 0,
          width: SIDEBAR_W, zIndex: 40,
          background: 'rgba(8,8,8,0.98)',
          borderRight: '1px solid var(--border)',
          flexDirection: 'column',
        }}
      >
        <SidebarContent />
      </aside>

      {/* ── Mobile sidebar overlay ── */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              style={{ position: 'fixed', inset: 0, zIndex: 38, background: 'rgba(0,0,0,0.65)' }}
              className="lg:hidden"
            />
            <motion.aside
              key="sidebar"
              initial={{ x: -SIDEBAR_W }} animate={{ x: 0 }} exit={{ x: -SIDEBAR_W }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              style={{
                position: 'fixed', top: 0, left: 0, bottom: 0,
                width: SIDEBAR_W, zIndex: 39,
                background: 'rgba(8,8,8,0.99)',
                borderRight: '1px solid var(--border)',
                display: 'flex', flexDirection: 'column',
              }}
              className="lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Main content ── */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh',
        paddingLeft: 0,
      }}
        className="lg:pl-[220px]"
      >
        {/* Top bar */}
        <header style={{
          position: 'sticky', top: 0, zIndex: 30, height: 60,
          background: 'rgba(8,8,8,0.95)', borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 16px',
          backdropFilter: 'blur(20px)',
        }}>
          {/* Mobile hamburger */}
          <button
            onClick={() => setOpen(true)}
            className="lg:hidden"
            style={{
              width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'none', border: '1px solid var(--border)', color: 'var(--fg2)', cursor: 'pointer'
            }}
          >
            <Menu size={15} />
          </button>

          {/* Page title */}
          <div className="hidden lg:block">
            <span style={{
              fontFamily: "'Space Mono',monospace", fontSize: 11,
              letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--fg3)'
            }}>
              {nav.find(n => isActive(n.href, n.exact))?.label || 'Dashboard'}
            </span>
          </div>

          {/* Mobile: show current page label */}
          <div className="lg:hidden" style={{ flex: 1, textAlign: 'center' }}>
            <span style={{
              fontFamily: "'Space Mono',monospace", fontSize: 11,
              letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--fg2)'
            }}>
              {nav.find(n => isActive(n.href, n.exact))?.label || 'Dashboard'}
            </span>
          </div>

          {/* Right: status + user */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '5px 10px', border: '1px solid var(--border)'
            }}
              className="hidden sm:flex"
            >
              <div style={{
                width: 6, height: 6, borderRadius: '50%', background: '#00c87a',
                boxShadow: '0 0 6px rgba(0,200,122,0.6)'
              }} />
              <span style={{
                fontFamily: "'Space Mono',monospace", fontSize: 11,
                letterSpacing: '0.15em', color: 'var(--fg3)'
              }}>LIVE</span>
            </div>
            <UserButton appearance={{ elements: { avatarBox: 'w-8 h-8' } }} />
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: '24px 16px' }} className="sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
