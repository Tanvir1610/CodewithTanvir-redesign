import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

// ============================================================
// UI STORE — global layout & interaction state
// ============================================================

interface UIState {
  // ── Sidebar ──────────────────────────────────────────────
  // Two distinct modes, one owner each (see components/dashboard/DashboardShell.tsx):
  //   sidebarOpen      → mobile/tablet (<1024px) off-canvas drawer. Closed by default.
  //   sidebarCollapsed → desktop (≥1024px) icon rail. Expanded by default.
  // Neither is persisted, so server and first client render always agree (no hydration mismatch).
  sidebarOpen:      boolean
  setSidebarOpen:   (open: boolean) => void
  toggleSidebar:    () => void
  sidebarCollapsed:          boolean
  setSidebarCollapsed:       (collapsed: boolean) => void
  toggleSidebarCollapsed:    () => void

  // ── Theme ────────────────────────────────────────────────
  theme:            'dark' | 'light' | 'system'
  setTheme:         (theme: 'dark' | 'light' | 'system') => void

  // ── Chatbot ──────────────────────────────────────────────
  chatOpen:         boolean
  setChatOpen:      (open: boolean) => void
  toggleChat:       () => void

  // ── Global modal ─────────────────────────────────────────
  modal: {
    open:    boolean
    title:   string
    content: string | null
  }
  openModal:  (title: string, content?: string) => void
  closeModal: () => void

  // ── Toast / alert queue ───────────────────────────────────
  alerts: Array<{ id: string; type: 'success' | 'error' | 'info' | 'warning'; message: string }>
  addAlert:    (type: 'success' | 'error' | 'info' | 'warning', message: string) => void
  removeAlert: (id: string) => void

  // ── Loading overlay ───────────────────────────────────────
  globalLoading: boolean
  setGlobalLoading: (v: boolean) => void

  // ── Search ────────────────────────────────────────────────
  searchQuery:    string
  setSearchQuery: (q: string) => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      // Sidebar
      sidebarOpen:    false,
      setSidebarOpen: open    => set({ sidebarOpen: open }),
      toggleSidebar:  ()      => set(s => ({ sidebarOpen: !s.sidebarOpen })),
      sidebarCollapsed:       false,
      setSidebarCollapsed:    collapsed => set({ sidebarCollapsed: collapsed }),
      toggleSidebarCollapsed: ()        => set(s => ({ sidebarCollapsed: !s.sidebarCollapsed })),

      // Theme
      theme:          'dark',
      setTheme:       theme   => set({ theme }),

      // Chatbot
      chatOpen:       false,
      setChatOpen:    open    => set({ chatOpen: open }),
      toggleChat:     ()      => set(s => ({ chatOpen: !s.chatOpen })),

      // Modal
      modal: { open: false, title: '', content: null },
      openModal: (title, content) => set({ modal: { open: true, title, content: content ?? null } }),
      closeModal: () => set({ modal: { open: false, title: '', content: null } }),

      // Alerts
      alerts:      [],
      addAlert:    (type, message) => {
        const id = `${Date.now()}-${Math.random()}`
        set(s => ({ alerts: [...s.alerts, { id, type, message }] }))
        // Auto-dismiss after 4s
        setTimeout(() => get().removeAlert(id), 4000)
      },
      removeAlert: id => set(s => ({ alerts: s.alerts.filter(a => a.id !== id) })),

      // Global loading
      globalLoading:    false,
      setGlobalLoading: v => set({ globalLoading: v }),

      // Search
      searchQuery:    '',
      setSearchQuery: q => set({ searchQuery: q }),
    }),
    {
      name:    'cwt-ui-store',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? localStorage : {
          getItem:    () => null,
          setItem:    () => {},
          removeItem: () => {},
        }
      ),
      // Only persist theme — reset everything else on page load
      partialize: state => ({ theme: state.theme }),
    }
  )
)
