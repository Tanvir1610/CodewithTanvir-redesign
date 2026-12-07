'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

// ── 1. useDebounce ────────────────────────────────────────────
// Delays updating a value until the user stops typing.
// Usage: const debouncedSearch = useDebounce(search, 400)
export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState<T>(value)

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])

  return debounced
}

// ── 2. useLocalStorage ────────────────────────────────────────
// Persists state to localStorage with SSR safety.
// Usage: const [theme, setTheme] = useLocalStorage('theme', 'dark')
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  const [stored, setStored] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue
    try {
      const item = window.localStorage.getItem(key)
      return item ? (JSON.parse(item) as T) : initialValue
    } catch {
      return initialValue
    }
  })

  const setValue = useCallback((value: T) => {
    try {
      setStored(value)
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(value))
      }
    } catch (err) {
      console.warn(`useLocalStorage: could not write key "${key}"`, err)
    }
  }, [key])

  return [stored, setValue]
}

// ── 3. useMediaQuery ──────────────────────────────────────────
// Reactively tracks a CSS media query.
// Usage: const isMobile = useMediaQuery('(max-width: 768px)')
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia(query)
    setMatches(mq.matches)
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [query])

  return matches
}

// ── 4. useClickOutside ────────────────────────────────────────
// Calls handler when user clicks outside the ref'd element.
// Usage: const ref = useClickOutside(() => setOpen(false))
export function useClickOutside<T extends HTMLElement>(handler: () => void) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const listener = (e: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(e.target as Node)) return
      handler()
    }
    document.addEventListener('mousedown', listener)
    document.addEventListener('touchstart', listener)
    return () => {
      document.removeEventListener('mousedown', listener)
      document.removeEventListener('touchstart', listener)
    }
  }, [handler])

  return ref
}

// ── 5. useToggle ──────────────────────────────────────────────
// Simple boolean toggle.
// Usage: const [isOpen, toggleOpen, setOpen] = useToggle()
export function useToggle(initial = false): [boolean, () => void, (v: boolean) => void] {
  const [value, setValue] = useState(initial)
  const toggle = useCallback(() => setValue(v => !v), [])
  return [value, toggle, setValue]
}

// ── 6. usePrevious ────────────────────────────────────────────
// Returns the previous value of a variable.
// Usage: const prevCount = usePrevious(count)
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T | undefined>(undefined)
  useEffect(() => { ref.current = value })
  return ref.current
}

// ── 7. useCountUp ─────────────────────────────────────────────
// Animates a number counting up from 0 to target.
// Usage: const count = useCountUp(stats.total, 1200)
export function useCountUp(target: number, duration = 1000): number {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (target === 0) return
    let start = 0
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= target) {
        setCurrent(target)
        clearInterval(timer)
      } else {
        setCurrent(Math.floor(start))
      }
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration])

  return current
}

// ── 8. useScrollProgress ─────────────────────────────────────
// Returns scroll progress (0–1) for the page.
// Usage: const progress = useScrollProgress()
export function useScrollProgress(): number {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const handler = () => {
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement
      const total = scrollHeight - clientHeight
      setProgress(total > 0 ? scrollTop / total : 0)
    }
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return progress
}

// ── 9. useIntersection ────────────────────────────────────────
// Returns true when the ref'd element enters the viewport.
// Usage: const [ref, visible] = useIntersection({ threshold: 0.2 })
export function useIntersection<T extends HTMLElement>(
  options?: IntersectionObserverInit
): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisible(true)
    }, options)
    obs.observe(el)
    return () => obs.disconnect()
  }, [options])

  return [ref, visible]
}

// ── 10. useCopyToClipboard ────────────────────────────────────
// Copies text to clipboard and resets after a delay.
// Usage: const [copied, copy] = useCopyToClipboard()
export function useCopyToClipboard(resetDelay = 2000): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false)

  const copy = useCallback((text: string) => {
    if (!navigator.clipboard) return
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), resetDelay)
    })
  }, [resetDelay])

  return [copied, copy]
}
