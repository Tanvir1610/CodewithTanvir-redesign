import { create } from 'zustand'
import type { ProjectStatus, ProjectPriority, PaymentStatus, MeetingStatus } from '@/types'

// ============================================================
// DASHBOARD STORE — per-page filter & selection state
// ============================================================

interface DashboardState {
  // ── Active project (shared between messages, projects views) ──
  selectedProjectId:    string | null
  setSelectedProjectId: (id: string | null) => void

  // ── Projects page ─────────────────────────────────────────
  projectFilter: {
    status:   ProjectStatus | 'all'
    priority: ProjectPriority | 'all'
    search:   string
  }
  setProjectFilter: (updates: Partial<DashboardState['projectFilter']>) => void
  resetProjectFilter: () => void

  // ── Payments page ─────────────────────────────────────────
  paymentFilter: {
    status: PaymentStatus | 'all'
    search: string
  }
  setPaymentFilter: (updates: Partial<DashboardState['paymentFilter']>) => void

  // ── Meetings page ─────────────────────────────────────────
  meetingFilter: {
    status: MeetingStatus | 'all'
    view:   'list' | 'calendar'
  }
  setMeetingFilter: (updates: Partial<DashboardState['meetingFilter']>) => void

  // ── Admin page ────────────────────────────────────────────
  adminTab: 'overview' | 'users' | 'projects' | 'payments'
  setAdminTab: (tab: DashboardState['adminTab']) => void

  // ── Settings page ─────────────────────────────────────────
  settingsTab: 'profile' | 'notifications' | 'appearance' | 'security'
  setSettingsTab: (tab: DashboardState['settingsTab']) => void

  // ── Notification preferences (cached locally) ─────────────
  notifPrefs: {
    email:    boolean
    push:     boolean
    projects: boolean
    payments: boolean
    meetings: boolean
  }
  setNotifPref: (key: keyof DashboardState['notifPrefs'], value: boolean) => void
}

export const useDashboardStore = create<DashboardState>()(set => ({
  // Selected project
  selectedProjectId:    null,
  setSelectedProjectId: id => set({ selectedProjectId: id }),

  // Project filters
  projectFilter: { status: 'all', priority: 'all', search: '' },
  setProjectFilter: updates =>
    set(s => ({ projectFilter: { ...s.projectFilter, ...updates } })),
  resetProjectFilter: () =>
    set({ projectFilter: { status: 'all', priority: 'all', search: '' } }),

  // Payment filters
  paymentFilter: { status: 'all', search: '' },
  setPaymentFilter: updates =>
    set(s => ({ paymentFilter: { ...s.paymentFilter, ...updates } })),

  // Meeting filters
  meetingFilter: { status: 'all', view: 'list' },
  setMeetingFilter: updates =>
    set(s => ({ meetingFilter: { ...s.meetingFilter, ...updates } })),

  // Admin tab
  adminTab:    'overview',
  setAdminTab: tab => set({ adminTab: tab }),

  // Settings tab
  settingsTab:    'profile',
  setSettingsTab: tab => set({ settingsTab: tab }),

  // Notification preferences
  notifPrefs: { email: true, push: true, projects: true, payments: true, meetings: true },
  setNotifPref: (key, value) =>
    set(s => ({ notifPrefs: { ...s.notifPrefs, [key]: value } })),
}))
