/**
 * CRM rules with no framework or database imports, so tests can run them directly.
 * Everything a browser sends passes through a parser here before it reaches the database.
 */

export const PROJECT_STATUSES = ['pending', 'in_progress', 'review', 'completed', 'paused'] as const
export const PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const
export const TASK_STATUSES = ['todo', 'in_progress', 'review', 'done'] as const
export const MEETING_STATUSES = ['scheduled', 'ongoing', 'completed', 'cancelled'] as const
export const INVOICE_STATUSES = ['pending', 'paid', 'overdue', 'cancelled', 'refunded'] as const
export const PAYMENT_METHODS = ['upi', 'bank_transfer', 'razorpay', 'cash', 'other'] as const
/** Stages of an enquiry from the contact form, in pipeline order. Saved in contacts.status. */
export const LEAD_STAGES = ['new', 'contacted', 'proposal', 'won', 'lost'] as const

export type ProjectStatus = (typeof PROJECT_STATUSES)[number]
export type Priority = (typeof PRIORITIES)[number]
export type TaskStatus = (typeof TASK_STATUSES)[number]
export type MeetingStatus = (typeof MEETING_STATUSES)[number]
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number]
export type LeadStage = (typeof LEAD_STAGES)[number]

export type Person = { id: string; full_name: string | null; email: string; company: string | null }
export type Project = {
  id: string; title: string; description: string | null; status: ProjectStatus; priority: Priority
  client_id: string | null; progress: number; start_date: string | null; end_date: string | null
  budget: number | null; tech_stack: string[] | null; repository_url: string | null; live_url: string | null
  created_at: string; updated_at: string
}
export type Task = {
  id: string; project_id: string; title: string; description: string | null; status: TaskStatus; priority: Priority
  due_date: string | null; completed_at: string | null; created_at: string
}
export type Message = { id: string; project_id: string; sender_id: string | null; content: string; is_read: boolean; created_at: string }
export type Meeting = {
  id: string; title: string; description: string | null; status: MeetingStatus; start_time: string; end_time: string
  meeting_url: string | null; project_id: string | null
}
export type Invoice = {
  id: string; project_id: string | null; client_id: string | null; amount: number; status: InvoiceStatus
  due_date: string | null; paid_date: string | null; invoice_number: string | null; description: string | null
  payment_method: string | null; created_at: string
}
export type Notice = { id: string; title: string; message: string; type: string; is_read: boolean; action_url: string | null; created_at: string }
export type Lead = { id: string; name: string; email: string; budget: string | null; message: string; status: string; replied_at: string | null; created_at: string }
export type Profile = Person & { phone: string | null; bio: string | null; clerk_id: string; role: string; avatar_url: string | null; created_at: string }

export type Parsed<T> = { ok: true; data: T } | { ok: false; error: string }

/* ---------- small field readers ---------- */

class FieldError extends Error {}
type Body = Record<string, unknown>

function text(b: Body, key: string, label: string, max: number, required = false): string | null {
  const v = b[key]
  if (v === undefined || v === null || v === '') {
    if (required) throw new FieldError(`${label} is required`)
    return null
  }
  if (typeof v !== 'string') throw new FieldError(`${label} is not valid`)
  const s = v.trim()
  if (!s) { if (required) throw new FieldError(`${label} is required`); return null }
  if (s.length > max) throw new FieldError(`${label} can be at most ${max} characters`)
  return s
}

function oneOf<T extends string>(b: Body, key: string, label: string, list: readonly T[], fallback?: T): T {
  const v = b[key]
  if ((v === undefined || v === null || v === '') && fallback) return fallback
  if (typeof v === 'string' && (list as readonly string[]).includes(v)) return v as T
  throw new FieldError(`${label} is not valid`)
}

function day(b: Body, key: string, label: string): string | null {
  const s = text(b, key, label, 10)
  if (s === null) return null
  const d = new Date(`${s}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) throw new FieldError(`${label} is not a valid date`)
  return s
}

function instant(b: Body, key: string, label: string): string {
  const s = text(b, key, label, 40, true)!
  // A time with no zone would be read as UTC and shift every meeting, so it is refused.
  if (!/(Z|[+-]\d{2}:\d{2})$/.test(s) || Number.isNaN(Date.parse(s))) throw new FieldError(`${label} is not a valid time`)
  return new Date(s).toISOString()
}

/** Only http(s) addresses are stored, so a saved link can never run code when it is clicked. */
function link(b: Body, key: string, label: string): string | null {
  const s = text(b, key, label, 500)
  if (s === null) return null
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`)
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString()
  } catch { /* falls through */ }
  throw new FieldError(`${label} is not a valid web address`)
}

function rupees(b: Body, key: string, label: string, required = false): number | null {
  const v = b[key]
  if (v === undefined || v === null || v === '') {
    if (required) throw new FieldError(`${label} is required`)
    return null
  }
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v.replace(/,/g, '')) : NaN
  if (!Number.isFinite(n) || n <= 0 || n > 100_000_000) throw new FieldError(`${label} must be more than 0`)
  return Math.round(n * 100) / 100
}

function id(b: Body, key: string, label: string, required = false): string | null {
  const s = text(b, key, label, 64, required)
  if (s !== null && !isId(s)) throw new FieldError(`${label} is not valid`)
  return s
}

/** Row ids are UUIDs or short text keys. Anything else never reaches a query. */
export const isId = (s: unknown): s is string => typeof s === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(s)

function parse<T>(body: unknown, read: (b: Body) => T): Parsed<T> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'Invalid request' }
  try {
    return { ok: true, data: read(body as Body) }
  } catch (err) {
    if (err instanceof FieldError) return { ok: false, error: err.message }
    throw err
  }
}

/** Reads only the fields that were sent, for edits. */
function partial<T extends Body>(b: Body, readers: { [K in keyof T]: () => T[K] }): Partial<T> {
  const out: Partial<T> = {}
  for (const key of Object.keys(readers) as (keyof T)[]) if (b[key as string] !== undefined) out[key] = readers[key]()
  if (!Object.keys(out).length) throw new FieldError('Nothing to change')
  return out
}

/* ---------- parsers ---------- */

type ProjectFields = Pick<Project, 'title' | 'description' | 'status' | 'priority' | 'client_id' | 'progress' | 'start_date' | 'end_date' | 'budget' | 'tech_stack' | 'repository_url' | 'live_url'>

const projectReaders = (b: Body): { [K in keyof ProjectFields]: () => ProjectFields[K] } => ({
  title: () => text(b, 'title', 'Project name', 160, true)!,
  description: () => text(b, 'description', 'Description', 4000),
  status: () => oneOf(b, 'status', 'Status', PROJECT_STATUSES, 'pending'),
  priority: () => oneOf(b, 'priority', 'Priority', PRIORITIES, 'medium'),
  client_id: () => id(b, 'client_id', 'Client'),
  progress: () => {
    const n = Number(b.progress ?? 0)
    if (!Number.isInteger(n) || n < 0 || n > 100) throw new FieldError('Progress must be a whole number from 0 to 100')
    return n
  },
  start_date: () => day(b, 'start_date', 'Start date'),
  end_date: () => day(b, 'end_date', 'Deadline'),
  budget: () => rupees(b, 'budget', 'Budget'),
  tech_stack: () => {
    const v = b.tech_stack
    const list = Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : []
    return list.filter((t): t is string => typeof t === 'string').map(t => t.trim().slice(0, 40)).filter(Boolean).slice(0, 20)
  },
  repository_url: () => link(b, 'repository_url', 'Code link'),
  live_url: () => link(b, 'live_url', 'Live link'),
})

function checkDates(p: Partial<ProjectFields>) {
  if (p.start_date && p.end_date && p.end_date < p.start_date) throw new FieldError('The deadline is before the start date')
}

export const parseNewProject = (body: unknown) => parse(body, b => {
  const r = projectReaders(b)
  const data = Object.fromEntries(Object.entries(r).map(([k, read]) => [k, read()])) as ProjectFields
  checkDates(data)
  return data
})

export const parseProjectEdit = (body: unknown) => parse(body, b => {
  const data = partial<ProjectFields>(b, projectReaders(b))
  checkDates(data)
  return data
})

export const parseNewTask = (body: unknown) => parse(body, b => ({
  title: text(b, 'title', 'Step', 200, true)!,
  due_date: day(b, 'due_date', 'Due date'),
}))

export const parseTaskEdit = (body: unknown) => parse(body, b => partial<Pick<Task, 'title' | 'status' | 'due_date'>>(b, {
  title: () => text(b, 'title', 'Step', 200, true)!,
  status: () => oneOf(b, 'status', 'Status', TASK_STATUSES),
  due_date: () => day(b, 'due_date', 'Due date'),
}))

export const parseMessage = (body: unknown) => parse(body, b => ({
  project_id: id(b, 'project_id', 'Project', true)!,
  content: text(b, 'content', 'Message', 4000, true)!,
}))

export const parseNewMeeting = (body: unknown) => parse(body, b => {
  const data = {
    title: text(b, 'title', 'Title', 160, true)!,
    description: text(b, 'description', 'Agenda', 2000),
    start_time: instant(b, 'start_time', 'Start'),
    end_time: instant(b, 'end_time', 'End'),
    meeting_url: link(b, 'meeting_url', 'Meeting link'),
    project_id: id(b, 'project_id', 'Project'),
  }
  if (data.end_time <= data.start_time) throw new FieldError('The meeting has to end after it starts')
  return data
})

export const parseMeetingStatus = (body: unknown) => parse(body, b => ({ status: oneOf(b, 'status', 'Status', MEETING_STATUSES) }))

export const parseNewInvoice = (body: unknown) => parse(body, b => ({
  client_id: id(b, 'client_id', 'Client', true)!,
  project_id: id(b, 'project_id', 'Project'),
  amount: rupees(b, 'amount', 'Amount', true)!,
  description: text(b, 'description', 'What it is for', 1000, true)!,
  due_date: day(b, 'due_date', 'Due date'),
}))

export const parseInvoiceStatus = (body: unknown) => parse(body, b => {
  const status = oneOf(b, 'status', 'Status', ['pending', 'paid', 'cancelled', 'refunded'] as const)
  return { status, payment_method: status === 'paid' ? oneOf(b, 'payment_method', 'Payment method', PAYMENT_METHODS, 'other') : null }
})

export const parseProfile = (body: unknown) => parse(body, b => ({
  full_name: text(b, 'full_name', 'Name', 120),
  phone: text(b, 'phone', 'Phone', 30),
  company: text(b, 'company', 'Company', 160),
  bio: text(b, 'bio', 'About', 1000),
}))

export const normalEmail = (s: string) => s.trim().toLowerCase()

export const parseNewClient = (body: unknown) => parse(body, b => {
  const email = normalEmail(text(b, 'email', 'Email', 200, true)!)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new FieldError('Email is not valid')
  return {
    full_name: text(b, 'full_name', 'Name', 120, true)!,
    email,
    phone: text(b, 'phone', 'Phone', 30),
    company: text(b, 'company', 'Company', 160),
    lead_id: id(b, 'lead_id', 'Enquiry'),
  }
})

export const parseLeadStage = (body: unknown) => parse(body, b => ({ status: oneOf(b, 'status', 'Stage', LEAD_STAGES) }))

/* ---------- rules ---------- */

/** Share of steps done, as a whole percent. Null when there are no steps, so the typed value stays. */
export function progressFromTasks(tasks: { status: string }[]): number | null {
  if (!tasks.length) return null
  return Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100)
}

/** Today's date in India, as YYYY-MM-DD. */
export const todayIst = (now = new Date()) => new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10)

/** An unpaid invoice past its due date reads as overdue, without a job that has to rewrite rows. */
export function shownInvoiceStatus(i: { status: string; due_date: string | null }, today = todayIst()): InvoiceStatus {
  if (i.status === 'pending' && i.due_date && i.due_date < today) return 'overdue'
  return i.status as InvoiceStatus
}

/** INV-2027-0001, INV-2027-0002, ... counted from the highest number already used that year. */
export function nextInvoiceNumber(existing: (string | null)[], year: number): string {
  const prefix = `INV-${year}-`
  const top = existing.reduce((max, n) => {
    const m = n?.startsWith(prefix) ? Number(n.slice(prefix.length)) : 0
    return Number.isInteger(m) && m > max ? m : max
  }, 0)
  return prefix + String(top + 1).padStart(4, '0')
}

/** Older rows may hold read, replied or archived from an earlier version. */
export function leadStage(status: string): LeadStage {
  if ((LEAD_STAGES as readonly string[]).includes(status)) return status as LeadStage
  if (status === 'replied') return 'contacted'
  if (status === 'archived') return 'lost'
  return 'new'
}

const inr = (digits: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: digits, maximumFractionDigits: 2 })
const whole = inr(0), paise = inr(2)
/** ₹1,50,000 for whole rupees, ₹22,500.50 when there are paise. */
export const formatInr = (n: number | null | undefined) => (Number.isInteger(Number(n ?? 0)) ? whole : paise).format(Number(n ?? 0))

/** Placeholder kept in profiles.clerk_id for a client who has been added but has not signed in yet. */
export const INVITE_PREFIX = 'invite:'
export const isInvite = (clerkId: string) => clerkId.startsWith(INVITE_PREFIX)
