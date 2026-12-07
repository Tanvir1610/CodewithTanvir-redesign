import type { ProjectStatus, ProjectPriority, PaymentStatus, MeetingStatus, ContactStatus, StatusConfig } from './index'

// ── Project status ──────────────────────────────────────────
export const PROJECT_STATUS_CONFIG: Record<ProjectStatus, StatusConfig> = {
  pending:     { label: 'Pending',     color: '#f5a623', bg: 'rgba(245,166,35,0.1)',  border: 'rgba(245,166,35,0.2)' },
  in_progress: { label: 'In Progress', color: '#4f7cff', bg: 'rgba(79,124,255,0.1)',  border: 'rgba(79,124,255,0.2)' },
  review:      { label: 'Review',      color: '#a259ff', bg: 'rgba(162,89,255,0.1)',  border: 'rgba(162,89,255,0.2)' },
  completed:   { label: 'Completed',   color: '#00c87a', bg: 'rgba(0,200,122,0.1)',   border: 'rgba(0,200,122,0.2)'  },
  paused:      { label: 'Paused',      color: '#888888', bg: 'rgba(136,136,136,0.1)', border: 'rgba(136,136,136,0.2)'},
  cancelled:   { label: 'Cancelled',   color: '#ff4d4d', bg: 'rgba(255,77,77,0.1)',   border: 'rgba(255,77,77,0.2)'  },
}

// ── Project priority ─────────────────────────────────────────
export const PROJECT_PRIORITY_CONFIG: Record<ProjectPriority, { color: string; label: string }> = {
  low:    { color: '#888888', label: 'Low'    },
  medium: { color: '#4f7cff', label: 'Medium' },
  high:   { color: '#f5a623', label: 'High'   },
  urgent: { color: '#ff4d4d', label: 'Urgent' },
}

// ── Payment status ───────────────────────────────────────────
export const PAYMENT_STATUS_CONFIG: Record<PaymentStatus, StatusConfig> = {
  pending:   { label: 'Pending',   color: '#f5a623', bg: 'rgba(245,166,35,0.1)',  border: 'rgba(245,166,35,0.2)' },
  paid:      { label: 'Paid',      color: '#00c87a', bg: 'rgba(0,200,122,0.1)',   border: 'rgba(0,200,122,0.2)'  },
  overdue:   { label: 'Overdue',   color: '#ff4d4d', bg: 'rgba(255,77,77,0.1)',   border: 'rgba(255,77,77,0.2)'  },
  cancelled: { label: 'Cancelled', color: '#888888', bg: 'rgba(136,136,136,0.1)', border: 'rgba(136,136,136,0.2)'},
  refunded:  { label: 'Refunded',  color: '#4f7cff', bg: 'rgba(79,124,255,0.1)',  border: 'rgba(79,124,255,0.2)' },
}

// ── Meeting status ───────────────────────────────────────────
export const MEETING_STATUS_CONFIG: Record<MeetingStatus, StatusConfig> = {
  scheduled: { label: 'Scheduled', color: '#4f7cff', bg: 'rgba(79,124,255,0.1)',  border: 'rgba(79,124,255,0.2)' },
  ongoing:   { label: 'Live Now',  color: '#00c87a', bg: 'rgba(0,200,122,0.1)',   border: 'rgba(0,200,122,0.2)'  },
  completed: { label: 'Completed', color: '#888888', bg: 'rgba(136,136,136,0.1)', border: 'rgba(136,136,136,0.2)'},
  cancelled: { label: 'Cancelled', color: '#ff4d4d', bg: 'rgba(255,77,77,0.1)',   border: 'rgba(255,77,77,0.2)'  },
}

// ── Contact status ───────────────────────────────────────────
export const CONTACT_STATUS_CONFIG: Record<ContactStatus, StatusConfig> = {
  new:      { label: 'New',      color: '#4f7cff', bg: 'rgba(79,124,255,0.1)',  border: 'rgba(79,124,255,0.2)' },
  read:     { label: 'Read',     color: '#888888', bg: 'rgba(136,136,136,0.1)', border: 'rgba(136,136,136,0.2)'},
  replied:  { label: 'Replied',  color: '#00c87a', bg: 'rgba(0,200,122,0.1)',   border: 'rgba(0,200,122,0.2)'  },
  archived: { label: 'Archived', color: '#3a3a3a', bg: 'rgba(58,58,58,0.1)',    border: 'rgba(58,58,58,0.2)'   },
}

// ── Budget options ───────────────────────────────────────────
export const BUDGET_OPTIONS = [
  '$500 – $1,000',
  '$1,000 – $5,000',
  '$5,000 – $15,000',
  '$15,000 – $50,000',
  '$50,000+',
]

// ── Tech stack options ───────────────────────────────────────
export const TECH_STACK_OPTIONS = [
  'Next.js', 'React', 'TypeScript', 'JavaScript',
  'Node.js', 'Python', 'FastAPI', 'PostgreSQL',
  'Supabase', 'MongoDB', 'Redis', 'Docker',
  'React Native', 'Expo', 'Tailwind CSS',
  'Figma', 'AWS', 'Vercel', 'Stripe', 'Clerk',
]
