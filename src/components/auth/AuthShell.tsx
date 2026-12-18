import type { ReactNode } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

/** Page frame for the Clerk sign-in and sign-up pages, so they match the rest of the site. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar />
      <main id="main" className="page-hero dot-grid" style={{ minHeight: '80vh' }}>
        <div className="section-inner" style={{ display: 'flex', justifyContent: 'center' }}>
          {children}
        </div>
      </main>
      <Footer />
    </div>
  )
}
