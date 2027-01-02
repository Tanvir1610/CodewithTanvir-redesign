'use client'

import { useCallback, useSyncExternalStore } from 'react'

export type Theme = 'dark' | 'light'
const CHANGED = 'cw-theme'

const read = (): Theme => document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'
const subscribe = (done: () => void) => {
  window.addEventListener(CHANGED, done)
  return () => window.removeEventListener(CHANGED, done)
}

/**
 * The site theme: `data-theme` on <html>, saved as `cw-ds-theme`. Every control that uses this hook
 * (the header button, dashboard settings) stays in step. An inline script in layout.tsx applies the
 * saved theme before paint; the server always renders the dark icon, so hydration matches.
 */
export function useTheme(): [Theme, (t: Theme) => void] {
  const theme = useSyncExternalStore(subscribe, read, () => 'dark' as Theme)
  const set = useCallback((next: Theme) => {
    document.documentElement.setAttribute('data-theme', next)
    try { localStorage.setItem('cw-ds-theme', next) } catch {}
    window.dispatchEvent(new Event(CHANGED))
  }, [])
  return [theme, set]
}

/** Dark/light switch. Dark-first by brand identity. */
export function ThemeToggle() {
  const [theme, setTheme] = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-pressed={!isDark}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className="icon-btn"
    >
      {!isDark ? (
        // moon → currently light, click for dark
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      ) : (
        // sun → currently dark, click for light
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      )}
    </button>
  )
}
