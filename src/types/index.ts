// ============================================================
// CodewithTanvir — Central Type Definitions
// ============================================================

// ------------------------------------------------------------
// 1. USER & AUTH
// ------------------------------------------------------------

export type UserRole = 'admin' | 'client' | 'guest'

export interface Profile {
  id: string
  clerk_id: string
  email: string
  full_name: string | null
  phone: string | null
  bio: string | null
  company: string | null
  avatar_url: string | null
  role: UserRole
  created_at: string
  updated_at: string
}

export interface UserSettings {
  id: string
  user_id: string
  theme: 'dark' | 'light' | 'system'
  email_notifications: boolean
  push_notifications: boolean
  project_updates: boolean
  payment_alerts: boolean
  meeting_reminders: boolean
  created_at: string
  updated_at: string
}

// ------------------------------------------------------------
// 2. PROJECTS
// ------------------------------------------------------------

export type ProjectStatus =
  | 'pending'
  | 'in_progress'
  | 'review'
  | 'completed'
  | 'paused'
  | 'cancelled'

export type ProjectPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Project {
  id: string
  title: string
  description: string | null
  status: ProjectStatus
  priority: ProjectPriority
  progress: number          // 0–100
  budget: number | null
  tech_stack: string[]
  deadline: string | null   // ISO date string
  started_at: string | null
  completed_at: string | null
  client_id: string | null
  profiles?: Pick<Profile, 'id' | 'full_name' | 'email' | 'avatar_url'>
  created_at: string
  updated_at: string
}

export interface ProjectMilestone {
  id: string
  project_id: string
  title: string
  description: string | null
  completed: boolean
  due_date: string | null
  created_at: string
}

// ------------------------------------------------------------
// 3. MESSAGES
// ------------------------------------------------------------

export interface Message {
  id: string
  project_id: string
  sender_id: string
  content: string
  attachment_url: string | null
  attachment_name: string | null
  read: boolean
  created_at: string
  profiles?: Pick<Profile, 'id' | 'full_name' | 'avatar_url' | 'role'>
}

export interface MessageThread {
  project: Pick<Project, 'id' | 'title' | 'status'>
  lastMessage: Message | null
  unreadCount: number
}

// ------------------------------------------------------------
// 4. PAYMENTS & INVOICES
// ------------------------------------------------------------

export type PaymentStatus = 'pending' | 'paid' | 'overdue' | 'cancelled' | 'refunded'
export type PaymentMethod = 'bank_transfer' | 'stripe' | 'paypal' | 'crypto' | 'other'

export interface Payment {
  id: string
  invoice_number: string
  project_id: string | null
  client_id: string | null
  amount: number
  currency: string          // e.g. 'USD'
  status: PaymentStatus
  method: PaymentMethod | null
  description: string | null
  due_date: string | null
  paid_at: string | null
  stripe_payment_id: string | null
  created_at: string
  updated_at: string
  projects?: Pick<Project, 'id' | 'title'>
  profiles?: Pick<Profile, 'id' | 'full_name' | 'email'>
}

// ------------------------------------------------------------
// 5. MEETINGS
// ------------------------------------------------------------

export type MeetingStatus = 'scheduled' | 'ongoing' | 'completed' | 'cancelled'
export type MeetingPlatform = 'google_meet' | 'zoom' | 'teams' | 'phone' | 'in_person' | 'other'

export interface Meeting {
  id: string
  title: string
  description: string | null
  status: MeetingStatus
  platform: MeetingPlatform
  meeting_url: string | null
  start_time: string        // ISO datetime
  end_time: string          // ISO datetime
  organizer_id: string | null
  project_id: string | null
  attendees: string[]       // array of email addresses
  notes: string | null
  recording_url: string | null
  created_at: string
  updated_at: string
  projects?: Pick<Project, 'id' | 'title'>
}

// ------------------------------------------------------------
// 6. CONTACT FORM
// ------------------------------------------------------------

export type ContactStatus = 'new' | 'read' | 'replied' | 'archived'

export interface Contact {
  id: string
  name: string
  email: string
  budget: string | null
  message: string
  status: ContactStatus
  replied_at: string | null
  created_at: string
}

// ------------------------------------------------------------
// 7. NOTIFICATIONS
// ------------------------------------------------------------

export type NotificationType =
  | 'project_update'
  | 'message'
  | 'payment'
  | 'meeting'
  | 'system'
  | 'mention'

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  body: string
  read: boolean
  action_url: string | null
  created_at: string
}

// ------------------------------------------------------------
// 8. DASHBOARD STATS
// ------------------------------------------------------------

export interface DashboardStats {
  totalContacts: number
  activeProjects: number
  totalRevenue: number
  pendingPayments: number
  upcomingMeetings: number
  completedProjects: number
  satisfactionRate: number
}

export interface AdminStats extends DashboardStats {
  totalUsers: number
  totalPayments: number
  monthlyRevenue: number[]    // 12 months
  projectsByStatus: Record<ProjectStatus, number>
  recentActivity: ActivityItem[]
}

export interface ActivityItem {
  id: string
  type: NotificationType
  description: string
  timestamp: string
  user?: Pick<Profile, 'full_name' | 'avatar_url'>
}

// ------------------------------------------------------------
// 9. CHAT / AI
// ------------------------------------------------------------

export type ChatRole = 'user' | 'assistant' | 'system'

export interface ChatMessage {
  role: ChatRole
  content: string
}

export interface ChatResponse {
  reply: string
  error?: string
}

// ------------------------------------------------------------
// 10. UI / SHARED
// ------------------------------------------------------------

export type LoadingState = 'idle' | 'loading' | 'success' | 'error'

export interface ApiResponse<T = unknown> {
  data: T | null
  error: string | null
  loading: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  pageSize: number
  totalPages: number
}

export interface SelectOption {
  label: string
  value: string
}

export interface StatusConfig {
  label: string
  color: string
  bg: string
  border?: string
}

// ------------------------------------------------------------
// 11. SUPABASE TABLE NAMES (type-safe)
// ------------------------------------------------------------

export type SupabaseTable =
  | 'profiles'
  | 'projects'
  | 'messages'
  | 'payments'
  | 'meetings'
  | 'contacts'
  | 'notifications'
  | 'user_settings'
  | 'project_milestones'
