'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useUser, UserButton } from '@clerk/nextjs'
import * as Dialog from '@radix-ui/react-dialog'
import {
  LayoutDashboard, FolderOpen, MessageSquare, Calendar, CreditCard, Settings,
  ShieldCheck, GraduationCap, Users, UserSearch, Menu, X, PanelLeftClose, PanelLeftOpen,
  type LucideIcon,
} from 'lucide-react'
import { useUIStore } from '@/store'
import { ThemeToggle } from '@/components/shared/ThemeToggle'
import { NoticeBell } from '@/components/crm/NoticeBell'
import { AdminProvider } from '@/components/crm/ui'
import { SITE } from '@/lib/site'

/**
 * DashboardShell — layout for every /dashboard/* page.
 *
 * Sidebar behaviour (single owner: useUIStore):
 *  • ≥1024px  Sidebar is a sticky grid column (never overlaps content). The header toggle collapses it
 *             to an icon rail (`sidebarCollapsed`) and back.
 *  • <1024px  Sidebar is an off-canvas modal drawer (`sidebarOpen`), built on Radix Dialog, which supplies:
 *             Escape-to-close, backdrop click, focus trap, focus restore to the menu button, scroll lock and ARIA.
 *
 * All visibility switching is done with media queries in globals.css (.dash-*), NOT inline styles —
 * inline `display`/`padding` silently override utility classes, which is what broke the previous layout.
 */

type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean }

const clientNav: NavItem[] = [
  { href: '/dashboard',          icon: LayoutDashboard, label: 'Overview', exact: true },
  { href: '/dashboard/course',   icon: GraduationCap,   label: 'My Course' },
  { href: '/dashboard/projects', icon: FolderOpen,      label: 'Projects' },
  { href: '/dashboard/messages', icon: MessageSquare,   label: 'Messages' },
  { href: '/dashboard/meetings', icon: Calendar,        label: 'Meetings' },
  { href: '/dashboard/payments', icon: CreditCard,      label: 'Payments' },
  { href: '/dashboard/settings', icon: Settings,        label: 'Settings' },
]

const adminNav: NavItem[] = [
  clientNav[0],
  { href: '/dashboard/clients',  icon: Users,         label: 'Clients' },
  { href: '/dashboard/projects', icon: FolderOpen,    label: 'Projects' },
  { href: '/dashboard/messages', icon: MessageSquare, label: 'Messages' },
  { href: '/dashboard/meetings', icon: Calendar,      label: 'Meetings' },
  { href: '/dashboard/payments', icon: CreditCard,    label: 'Payments' },
  { href: '/dashboard/course',   icon: GraduationCap, label: 'My Course' },
  { href: '/admin/recruitment',  icon: UserSearch,    label: 'Recruitment' },
  { href: '/dashboard/admin',    icon: ShieldCheck,   label: 'Admin' },
  { href: '/dashboard/settings', icon: Settings,      label: 'Settings' },
]

function isActive(pathname: string, item: NavItem) {
  return item.exact ? pathname === item.href : pathname.startsWith(item.href)
}

/* ── Presentational pieces (declared at module scope so they keep their state across renders) ── */

function Brand() {
  return (
    <Link href="/" className="nav-brand" aria-label={`${SITE.name} — home`}>
      <span className="nav-brand-box" aria-hidden>&lt;/&gt;</span>
      <span className="nav-brand-name dash-label">{SITE.name}</span>
    </Link>
  )
}

function SidebarNav({
  nav, pathname, isAdmin, onNavigate,
}: { nav: NavItem[]; pathname: string; isAdmin: boolean; onNavigate?: () => void }) {
  return (
    <nav className="dash-nav" aria-label="Dashboard">
      {isAdmin && <p className="dash-nav-group dash-label">Admin access</p>}
      {nav.map(item => {
        const Icon = item.icon
        const active = isActive(pathname, item)
        return (
          <Link
            key={item.href}
            href={item.href}
            className="dash-link"
            aria-current={active ? 'page' : undefined}
            title={item.label}
            onClick={onNavigate}
          >
            <Icon size={18} className="dash-link-icon" aria-hidden />
            <span className="dash-label">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

function UserBadge({ name, isAdmin }: { name: string; isAdmin: boolean }) {
  return (
    <div className="dash-user-meta dash-label">
      <div className="dash-user-name">{name}</div>
      <div className="dash-user-role" data-admin={isAdmin || undefined}>{isAdmin ? 'Admin' : 'Client'}</div>
    </div>
  )
}

/* ── Shell ── */

/** `isAdmin` comes from the server-side check in dashboard/layout.tsx. It only decides what is shown. */
export function DashboardShell({ isAdmin, children }: { isAdmin: boolean; children: React.ReactNode }) {
  const { user } = useUser()
  const pathname = usePathname() ?? ''

  const collapsed = useUIStore(s => s.sidebarCollapsed)
  const toggleCollapsed = useUIStore(s => s.toggleSidebarCollapsed)
  const drawerOpen = useUIStore(s => s.sidebarOpen)
  const setDrawerOpen = useUIStore(s => s.setSidebarOpen)

  const nav = isAdmin ? adminNav : clientNav
  const currentLabel = nav.find(n => isActive(pathname, n))?.label ?? 'Dashboard'
  const firstName = user?.firstName || 'User'

  // If the viewport grows to desktop while the drawer is open, close it so the scroll lock is released.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = (e: MediaQueryListEvent) => { if (e.matches) setDrawerOpen(false) }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [setDrawerOpen])

  return (
    <AdminProvider value={isAdmin}>
    <div className="dash-shell" data-collapsed={collapsed}>
      {/* ── Desktop sidebar (grid column, hidden below 1024px by CSS) ── */}
      <aside id="dash-sidebar" className="dash-aside" aria-label="Sidebar">
        <div className="dash-aside-head"><Brand /></div>
        <SidebarNav nav={nav} pathname={pathname} isAdmin={isAdmin} />
        <div className="dash-aside-foot">
          <UserButton appearance={{ elements: { avatarBox: 'w-8 h-8' } }} />
          <UserBadge name={firstName} isAdmin={isAdmin} />
        </div>
      </aside>

      <div className="dash-body">
        <header className="dash-header">
          {/* Desktop: collapse / expand the rail */}
          <button
            type="button"
            className="icon-btn dash-toggle-desktop"
            onClick={toggleCollapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            aria-controls="dash-sidebar"
          >
            {collapsed ? <PanelLeftOpen size={18} aria-hidden /> : <PanelLeftClose size={18} aria-hidden />}
          </button>

          {/* Mobile/tablet: open the drawer. Dialog.Trigger wires aria-expanded / aria-controls and focus restore. */}
          <Dialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
            <Dialog.Trigger asChild>
              <button type="button" className="icon-btn dash-toggle-mobile" aria-label="Open navigation menu">
                <Menu size={18} aria-hidden />
              </button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay className="dash-drawer-overlay" />
              <Dialog.Content className="dash-drawer" aria-describedby={undefined}>
                <Dialog.Title className="sr-only">Dashboard navigation</Dialog.Title>
                <div className="dash-aside-head">
                  <Brand />
                  <Dialog.Close asChild>
                    <button type="button" className="icon-btn" aria-label="Close navigation menu">
                      <X size={18} aria-hidden />
                    </button>
                  </Dialog.Close>
                </div>
                <SidebarNav nav={nav} pathname={pathname} isAdmin={isAdmin} onNavigate={() => setDrawerOpen(false)} />
                {/* No <UserButton> here: Clerk's account popover renders outside this modal dialog and would be unclickable.
                    The header (visible on every viewport) already carries it. */}
                <div className="dash-aside-foot">
                  <UserBadge name={firstName} isAdmin={isAdmin} />
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>

          <p className="dash-header-title">{currentLabel}</p>

          <div className="dash-header-actions">
            <NoticeBell />
            <ThemeToggle />
            {/* Below 1024px the sidebar (and its avatar) is hidden, so keep account access in the header */}
            <span className="dash-header-user">
              <UserButton appearance={{ elements: { avatarBox: 'w-8 h-8' } }} />
            </span>
          </div>
        </header>

        <main id="main" className="dash-main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
    </AdminProvider>
  )
}
