import type { SupabaseClient } from '@supabase/supabase-js'
import {
  INVITE_PREFIX, LEAD_STAGES, isId, isInvite, leadStage, nextInvoiceNumber, normalEmail, progressFromTasks, shownInvoiceStatus, todayIst,
  parseInvoiceStatus, parseLeadStage, parseMeetingStatus, parseMessage, parseNewClient, parseNewInvoice, parseNewMeeting,
  parseNewProject, parseNewTask, parseProfile, parseProjectEdit, parseTaskEdit,
  type Invoice, type Lead, type Meeting, type Message, type Notice, type Parsed, type Person, type Profile, type Project, type Task,
} from './core'

/**
 * Everything the dashboard reads or writes goes through this file, on the server.
 *
 * The database client here uses the service-role key, which ignores row level security, so each
 * function decides itself what the viewer may see: the admin sees everything, a client only sees
 * rows that belong to their own projects. The viewer always comes from the signed-in session
 * (src/lib/crm/server.ts), never from the request.
 */

export type Viewer = { profileId: string; clerkId: string; email: string; name: string; isAdmin: boolean }

/** An error whose message is safe to show, with its HTTP status. */
export class CrmError extends Error {
  status: number
  constructor(status: number, message: string) { super(message); this.status = status }
}

const notFound = () => new CrmError(404, 'Not found')
const LIMIT = 1000
const PERSON = 'id, full_name, email, company'

type Result<T> = { data: T | null; error: { code?: string; message: string } | null }
async function rows<T>(q: PromiseLike<unknown>): Promise<T[]> {
  const { data, error } = (await q) as Result<T[]>
  if (error) throw error
  return data ?? []
}
async function one<T>(q: PromiseLike<unknown>): Promise<T | null> {
  const { data, error } = (await q) as Result<T>
  if (error) throw error
  return data
}
async function run(q: PromiseLike<unknown>): Promise<void> {
  const { error } = (await q) as Result<unknown>
  if (error) throw error
}
function valid<T>(p: Parsed<T>): T {
  if (!p.ok) throw new CrmError(400, p.error)
  return p.data
}
function adminOnly(v: Viewer) { if (!v.isAdmin) throw new CrmError(403, 'Only the admin can do this') }
function checkId(id: string) { if (!isId(id)) throw notFound() }
const newId = () => crypto.randomUUID()

/* ---------- profiles ---------- */

export type SignedIn = { clerkId: string; email: string; emailVerified: boolean; name: string | null; avatar: string | null; isAdmin: boolean }

/**
 * Finds the signed-in person's profile, or makes it on their first visit.
 * If the admin added them as a client before they signed up, that row becomes theirs, but only when
 * the sign-in service has verified that they own the email address.
 */
export async function ensureProfile(db: SupabaseClient, u: SignedIn): Promise<Profile> {
  // An address nobody has proved is never saved, so the admin can't link a client to it by mistake.
  const email = u.emailVerified ? normalEmail(u.email) : ''
  const byClerk = () => one<Profile>(db.from('profiles').select('*').eq('clerk_id', u.clerkId).maybeSingle())

  const mine = await byClerk()
  if (mine) {
    // profiles.role only says who receives admin notifications. It never grants access.
    const role = u.isAdmin ? 'admin' : mine.role === 'admin' ? 'client' : mine.role
    if (role !== mine.role || (email && email !== mine.email)) {
      const change = { role, email: email || mine.email }
      await run(db.from('profiles').update(change).eq('id', mine.id))
      return { ...mine, ...change }
    }
    return mine
  }

  if (email) {
    const waiting = (await rows<Profile>(db.from('profiles').select('*').eq('email', email).limit(20))).find(p => isInvite(p.clerk_id))
    if (waiting) {
      const change = { clerk_id: u.clerkId, avatar_url: u.avatar, full_name: waiting.full_name || u.name, role: u.isAdmin ? 'admin' : 'client' }
      await run(db.from('profiles').update(change).eq('id', waiting.id).eq('clerk_id', waiting.clerk_id))
      const linked = await byClerk()
      if (linked) return linked
    }
  }

  const row = { id: newId(), clerk_id: u.clerkId, email, full_name: u.name, avatar_url: u.avatar, role: u.isAdmin ? 'admin' : 'client' }
  const { error } = await db.from('profiles').insert(row)
  // Two requests can arrive together on the first visit: the second one finds the row the first one made.
  if (error && error.code !== '23505') throw error
  const made = await byClerk()
  if (!made) throw new Error('Profile could not be created')
  return made
}

export const getProfile = async (db: SupabaseClient, v: Viewer) => {
  const p = await one<Profile>(db.from('profiles').select('*').eq('id', v.profileId).maybeSingle())
  if (!p) throw notFound()
  return { full_name: p.full_name, email: p.email, phone: p.phone, company: p.company, bio: p.bio }
}

export async function saveProfile(db: SupabaseClient, v: Viewer, body: unknown) {
  const data = valid(parseProfile(body))
  await run(db.from('profiles').update(data).eq('id', v.profileId))
  return data
}

/* ---------- helpers ---------- */

/** Projects this viewer may open. Every other list for a client is built from these ids. */
async function myProjects(db: SupabaseClient, v: Viewer): Promise<Project[]> {
  const q = db.from('projects').select('*').order('updated_at', { ascending: false }).limit(LIMIT)
  return (await rows<Project>(v.isAdmin ? q : q.eq('client_id', v.profileId))).map(p => ({ ...p, progress: Number(p.progress) }))
}

async function openProject(db: SupabaseClient, v: Viewer, id: string): Promise<Project> {
  checkId(id)
  const p = await one<Project>(db.from('projects').select('*').eq('id', id).maybeSingle())
  // The same answer for "does not exist" and "not yours", so ids cannot be probed.
  if (!p || (!v.isAdmin && p.client_id !== v.profileId)) throw notFound()
  return { ...p, progress: Number(p.progress) }
}

async function people(db: SupabaseClient, ids: (string | null | undefined)[]): Promise<Map<string, Person>> {
  const list = [...new Set(ids.filter((x): x is string => !!x))]
  if (!list.length) return new Map()
  const found = await rows<Person>(db.from('profiles').select(PERSON).in('id', list))
  return new Map(found.map(p => [p.id, p]))
}

const nameOf = (p?: Person | null) => p ? p.full_name || p.email : null

async function requireClient(db: SupabaseClient, id: string): Promise<Profile> {
  const c = await one<Profile>(db.from('profiles').select('*').eq('id', id).maybeSingle())
  if (!c || c.role === 'admin') throw new CrmError(400, 'Pick a client from the list')
  return c
}

/** Never fails the action it reports on: a missed notice must not undo a sent message. */
async function notify(db: SupabaseClient, to: (string | null)[], n: { title: string; message: string; type: string; action_url: string }) {
  const ids = [...new Set(to.filter((x): x is string => !!x))]
  if (!ids.length) return
  try {
    await run(db.from('notifications').insert(ids.map(user_id => ({ id: newId(), user_id, ...n, message: n.message.slice(0, 300) }))))
  } catch (err) { console.error('Notification not saved:', err) }
}

const adminIds = async (db: SupabaseClient) => (await rows<{ id: string }>(db.from('profiles').select('id').eq('role', 'admin').limit(20))).map(p => p.id)

/* ---------- projects and steps ---------- */

export async function listProjects(db: SupabaseClient, v: Viewer) {
  const projects = await myProjects(db, v)
  const who = v.isAdmin ? await people(db, projects.map(p => p.client_id)) : new Map<string, Person>()
  return projects.map(p => ({ ...p, client_name: nameOf(who.get(p.client_id ?? '')) }))
}

export async function getProject(db: SupabaseClient, v: Viewer, id: string) {
  const project = await openProject(db, v, id)
  const tasks = await rows<Task>(db.from('tasks').select('*').eq('project_id', id).order('created_at', { ascending: true }).limit(LIMIT))
  const who = v.isAdmin ? await people(db, [project.client_id]) : new Map<string, Person>()
  return { project: { ...project, client_name: nameOf(who.get(project.client_id ?? '')) }, tasks }
}

export async function createProject(db: SupabaseClient, v: Viewer, body: unknown) {
  adminOnly(v)
  const data = valid(parseNewProject(body))
  if (data.client_id) await requireClient(db, data.client_id)
  const id = newId()
  await run(db.from('projects').insert({ id, ...data }))
  await notify(db, [data.client_id], { title: 'Your project is set up', message: data.title, type: 'project', action_url: `/dashboard/projects/${id}` })
  return { id }
}

export async function editProject(db: SupabaseClient, v: Viewer, id: string, body: unknown) {
  adminOnly(v)
  const before = await openProject(db, v, id)
  const data = valid(parseProjectEdit(body))
  if (data.client_id) await requireClient(db, data.client_id)
  const start = data.start_date === undefined ? before.start_date : data.start_date
  const end = data.end_date === undefined ? before.end_date : data.end_date
  if (start && end && end < start) throw new CrmError(400, 'The deadline is before the start date')
  if (data.progress !== undefined) {
    const fromSteps = progressFromTasks(await rows<Task>(db.from('tasks').select('status').eq('project_id', id).limit(LIMIT)))
    if (fromSteps !== null) data.progress = fromSteps
  }
  await run(db.from('projects').update(data).eq('id', id))
  if (data.status && data.status !== before.status) {
    await notify(db, [data.client_id === undefined ? before.client_id : data.client_id], {
      title: `${before.title}: ${data.status.replace('_', ' ')}`, message: 'Your project has a new status.', type: 'project', action_url: `/dashboard/projects/${id}`,
    })
  }
  return { ok: true }
}

export async function deleteProject(db: SupabaseClient, v: Viewer, id: string) {
  adminOnly(v)
  await openProject(db, v, id)
  const invoices = await rows<{ id: string }>(db.from('payments').select('id').eq('project_id', id).limit(1))
  if (invoices.length) throw new CrmError(409, 'This project has invoices, so it is kept for your records. Set it to paused or completed instead.')
  await run(db.from('projects').delete().eq('id', id))
  return { ok: true }
}

async function syncProgress(db: SupabaseClient, projectId: string) {
  const progress = progressFromTasks(await rows<Task>(db.from('tasks').select('status').eq('project_id', projectId).limit(LIMIT)))
  if (progress !== null) await run(db.from('projects').update({ progress }).eq('id', projectId))
}

export async function addTask(db: SupabaseClient, v: Viewer, projectId: string, body: unknown) {
  adminOnly(v)
  await openProject(db, v, projectId)
  const data = valid(parseNewTask(body))
  const id = newId()
  await run(db.from('tasks').insert({ id, project_id: projectId, ...data }))
  await syncProgress(db, projectId)
  return { id }
}

async function openTask(db: SupabaseClient, v: Viewer, id: string): Promise<Task> {
  adminOnly(v)
  checkId(id)
  const t = await one<Task>(db.from('tasks').select('*').eq('id', id).maybeSingle())
  if (!t) throw notFound()
  return t
}

export async function editTask(db: SupabaseClient, v: Viewer, id: string, body: unknown) {
  const task = await openTask(db, v, id)
  const data = valid(parseTaskEdit(body))
  const done = data.status === undefined ? {} : { completed_at: data.status === 'done' ? task.completed_at ?? new Date().toISOString() : null }
  await run(db.from('tasks').update({ ...data, ...done }).eq('id', id))
  await syncProgress(db, task.project_id)
  return { ok: true }
}

export async function deleteTask(db: SupabaseClient, v: Viewer, id: string) {
  const task = await openTask(db, v, id)
  await run(db.from('tasks').delete().eq('id', id))
  await syncProgress(db, task.project_id)
  return { ok: true }
}

/* ---------- messages ---------- */

export async function listThreads(db: SupabaseClient, v: Viewer) {
  const projects = await listProjects(db, v)
  if (!projects.length) return []
  const recent = await rows<Message>(db.from('messages').select('*').in('project_id', projects.map(p => p.id)).order('created_at', { ascending: false }).limit(LIMIT))
  return projects.map(p => {
    const mine = recent.filter(m => m.project_id === p.id)
    return {
      project_id: p.id, title: p.title, client_name: p.client_name, has_client: !!p.client_id,
      last: mine[0] ? { content: mine[0].content.slice(0, 120), created_at: mine[0].created_at, mine: mine[0].sender_id === v.profileId } : null,
      unread: mine.filter(m => !m.is_read && m.sender_id !== v.profileId).length,
    }
  }).sort((a, b) => (b.last?.created_at ?? '').localeCompare(a.last?.created_at ?? ''))
}

export async function readThread(db: SupabaseClient, v: Viewer, projectId: string) {
  await openProject(db, v, projectId)
  // Newest first so a long conversation keeps its latest messages, then turned round for reading.
  const list = (await rows<Message>(db.from('messages').select('*').eq('project_id', projectId).order('created_at', { ascending: false }).limit(500))).reverse()
  const unread = list.filter(m => !m.is_read && m.sender_id !== v.profileId).map(m => m.id)
  if (unread.length) await run(db.from('messages').update({ is_read: true }).in('id', unread))
  const who = await people(db, list.map(m => m.sender_id))
  return list.map(m => ({
    id: m.id, content: m.content, created_at: m.created_at, is_read: m.is_read,
    mine: m.sender_id === v.profileId, sender: nameOf(who.get(m.sender_id ?? '')) ?? 'Former user',
  }))
}

export async function sendMessage(db: SupabaseClient, v: Viewer, body: unknown) {
  const data = valid(parseMessage(body))
  const project = await openProject(db, v, data.project_id)
  const id = newId()
  await run(db.from('messages').insert({ id, project_id: project.id, sender_id: v.profileId, content: data.content }))
  const to = v.isAdmin ? [project.client_id] : await adminIds(db)
  await notify(db, to.filter(x => x !== v.profileId), {
    title: `${v.name}: new message`, message: data.content, type: 'chat', action_url: `/dashboard/messages?project=${project.id}`,
  })
  return { id }
}

/* ---------- meetings ---------- */

export async function listMeetings(db: SupabaseClient, v: Viewer) {
  const projects = await myProjects(db, v)
  const titles = new Map(projects.map(p => [p.id, p.title]))
  if (!v.isAdmin && !projects.length) return []
  const q = db.from('meetings').select('*').order('start_time', { ascending: true }).limit(LIMIT)
  const list = await rows<Meeting>(v.isAdmin ? q : q.in('project_id', [...titles.keys()]))
  return list.map(m => ({ ...m, project_title: titles.get(m.project_id ?? '') ?? null }))
}

export async function createMeeting(db: SupabaseClient, v: Viewer, body: unknown) {
  adminOnly(v)
  const data = valid(parseNewMeeting(body))
  const project = data.project_id ? await openProject(db, v, data.project_id) : null
  const id = newId()
  await run(db.from('meetings').insert({ id, organizer_id: v.profileId, ...data }))
  await notify(db, [project?.client_id ?? null], { title: 'New meeting', message: data.title, type: 'meeting', action_url: '/dashboard/meetings' })
  return { id }
}

export async function setMeetingStatus(db: SupabaseClient, v: Viewer, id: string, body: unknown) {
  adminOnly(v)
  checkId(id)
  const data = valid(parseMeetingStatus(body))
  const m = await one<Meeting>(db.from('meetings').select('*').eq('id', id).maybeSingle())
  if (!m) throw notFound()
  await run(db.from('meetings').update(data).eq('id', id))
  if (data.status === 'cancelled' && m.status !== 'cancelled' && m.project_id) {
    const p = await one<Project>(db.from('projects').select('*').eq('id', m.project_id).maybeSingle())
    await notify(db, [p?.client_id ?? null], { title: 'Meeting cancelled', message: m.title, type: 'meeting', action_url: '/dashboard/meetings' })
  }
  return { ok: true }
}

/* ---------- invoices and payments ---------- */

const clean = (i: Invoice): Invoice => ({ ...i, amount: Number(i.amount), status: shownInvoiceStatus(i) })

export async function listInvoices(db: SupabaseClient, v: Viewer) {
  const q = db.from('payments').select('*').order('created_at', { ascending: false }).limit(LIMIT)
  const list = (await rows<Invoice>(v.isAdmin ? q : q.eq('client_id', v.profileId))).map(clean)
  const who = v.isAdmin ? await people(db, list.map(i => i.client_id)) : new Map<string, Person>()
  const titles = new Map((await myProjects(db, v)).map(p => [p.id, p.title]))
  return list.map(i => ({ ...i, client_name: nameOf(who.get(i.client_id ?? '')), project_title: titles.get(i.project_id ?? '') ?? null }))
}

export type OnlinePayment = { id: string; description: string | null; type: string; amount_inr: number; name: string | null; email: string | null; razorpay_payment_id: string; paid_at: string; clerk_id: string | null }

/** Course and template payments made on the site through Razorpay. */
export async function listOnlinePayments(db: SupabaseClient, v: Viewer) {
  const q = db.from('razorpay_payments').select('id, description, type, amount_inr, name, email, razorpay_payment_id, paid_at, clerk_id').order('paid_at', { ascending: false }).limit(200)
  const list = await rows<OnlinePayment>(v.isAdmin ? q : q.eq('clerk_id', v.clerkId))
  return list.map(p => ({
    id: p.id, description: p.description, type: p.type, amount_inr: Number(p.amount_inr), payment_id: p.razorpay_payment_id, paid_at: p.paid_at,
    buyer: v.isAdmin ? p.name || p.email : null,
  }))
}

export async function getInvoice(db: SupabaseClient, v: Viewer, id: string) {
  checkId(id)
  const i = await one<Invoice>(db.from('payments').select('*').eq('id', id).maybeSingle())
  if (!i || (!v.isAdmin && i.client_id !== v.profileId)) throw notFound()
  const client = (await people(db, [i.client_id])).get(i.client_id ?? '') ?? null
  const project = i.project_id ? await one<Project>(db.from('projects').select('*').eq('id', i.project_id).maybeSingle()) : null
  return { ...clean(i), client, project_title: project?.title ?? null }
}

export async function createInvoice(db: SupabaseClient, v: Viewer, body: unknown) {
  adminOnly(v)
  const data = valid(parseNewInvoice(body))
  await requireClient(db, data.client_id)
  if (data.project_id) {
    const p = await openProject(db, v, data.project_id)
    if (p.client_id !== data.client_id) throw new CrmError(400, 'That project belongs to another client')
  }
  const year = Number(todayIst().slice(0, 4))
  const used = await rows<{ invoice_number: string | null }>(db.from('payments').select('invoice_number').like('invoice_number', `INV-${year}-%`).order('invoice_number', { ascending: false }).limit(LIMIT))
  const invoice_number = nextInvoiceNumber(used.map(r => r.invoice_number), year)
  const id = newId()
  await run(db.from('payments').insert({ id, ...data, status: 'pending', invoice_number }))
  await notify(db, [data.client_id], { title: `New invoice ${invoice_number}`, message: data.description, type: 'payment', action_url: `/dashboard/payments/${id}` })
  return { id, invoice_number }
}

export async function setInvoiceStatus(db: SupabaseClient, v: Viewer, id: string, body: unknown) {
  adminOnly(v)
  const data = valid(parseInvoiceStatus(body))
  const before = await getInvoice(db, v, id)
  await run(db.from('payments').update({ status: data.status, payment_method: data.payment_method ?? before.payment_method, paid_date: data.status === 'paid' ? todayIst() : data.status === 'refunded' ? before.paid_date : null }).eq('id', id))
  if (data.status === 'paid' && before.status !== 'paid') {
    await notify(db, [before.client_id], { title: `Payment received for ${before.invoice_number}`, message: 'Thank you. Your invoice is marked as paid.', type: 'payment', action_url: `/dashboard/payments/${id}` })
  }
  return { ok: true }
}

/* ---------- clients and enquiries (admin) ---------- */

export async function listClients(db: SupabaseClient, v: Viewer) {
  adminOnly(v)
  const [profiles, projects, invoices] = await Promise.all([
    rows<Profile>(db.from('profiles').select('*').order('created_at', { ascending: false }).limit(LIMIT)),
    rows<Project>(db.from('projects').select('*').limit(LIMIT)),
    rows<Invoice>(db.from('payments').select('*').limit(LIMIT)),
  ])
  return profiles.filter(p => p.role !== 'admin').map(p => {
    const own = projects.filter(x => x.client_id === p.id)
    const open = own.filter(x => x.status !== 'completed')
    const due = invoices.filter(i => i.client_id === p.id).map(clean).filter(i => i.status === 'pending' || i.status === 'overdue')
    return {
      id: p.id, full_name: p.full_name, email: p.email, phone: p.phone, company: p.company, created_at: p.created_at,
      signed_in: !isInvite(p.clerk_id), projects: own.length, active_projects: open.length,
      progress: open.length ? Math.round(open.reduce((s, x) => s + Number(x.progress), 0) / open.length) : null,
      unpaid: due.reduce((s, i) => s + i.amount, 0), overdue: due.some(i => i.status === 'overdue'),
    }
  })
}

export async function getClient(db: SupabaseClient, v: Viewer, id: string) {
  adminOnly(v)
  checkId(id)
  const p = await one<Profile>(db.from('profiles').select('*').eq('id', id).maybeSingle())
  if (!p || p.role === 'admin') throw notFound()
  const projects = (await rows<Project>(db.from('projects').select('*').eq('client_id', id).order('updated_at', { ascending: false }).limit(LIMIT))).map(x => ({ ...x, progress: Number(x.progress) }))
  const ids = projects.map(x => x.id)
  const [invoices, meetings] = await Promise.all([
    rows<Invoice>(db.from('payments').select('*').eq('client_id', id).order('created_at', { ascending: false }).limit(LIMIT)),
    ids.length ? rows<Meeting>(db.from('meetings').select('*').in('project_id', ids).order('start_time', { ascending: false }).limit(50)) : Promise.resolve([] as Meeting[]),
  ])
  return {
    client: { id: p.id, full_name: p.full_name, email: p.email, phone: p.phone, company: p.company, bio: p.bio, created_at: p.created_at, signed_in: !isInvite(p.clerk_id) },
    projects, invoices: invoices.map(clean), meetings,
  }
}

/** Adds a client before they have an account. Their first verified sign-in with this email opens their dashboard. */
export async function addClient(db: SupabaseClient, v: Viewer, body: unknown) {
  adminOnly(v)
  const { lead_id, ...data } = valid(parseNewClient(body))
  const same = await rows<Profile>(db.from('profiles').select('*').eq('email', data.email).limit(1))
  if (same[0]?.role === 'admin') throw new CrmError(400, 'That is an admin address')
  const id = same[0]?.id ?? newId()
  if (!same.length) await run(db.from('profiles').insert({ id, clerk_id: `${INVITE_PREFIX}${newId()}`, role: 'client', ...data }))
  if (lead_id) await run(db.from('contacts').update({ status: 'won' }).eq('id', lead_id))
  return { id, existed: same.length > 0 }
}

export async function listLeads(db: SupabaseClient, v: Viewer) {
  adminOnly(v)
  const list = await rows<Lead>(db.from('contacts').select('*').order('created_at', { ascending: false }).limit(LIMIT))
  return list.map(l => ({ ...l, status: leadStage(l.status) }))
}

export async function setLeadStage(db: SupabaseClient, v: Viewer, id: string, body: unknown) {
  adminOnly(v)
  checkId(id)
  const data = valid(parseLeadStage(body))
  const lead = await one<Lead>(db.from('contacts').select('*').eq('id', id).maybeSingle())
  if (!lead) throw notFound()
  const first = data.status !== 'new' && data.status !== 'lost' && !lead.replied_at ? { replied_at: new Date().toISOString() } : {}
  await run(db.from('contacts').update({ ...data, ...first }).eq('id', id))
  return { ok: true }
}

/* ---------- notifications ---------- */

export async function listNotices(db: SupabaseClient, v: Viewer) {
  return rows<Notice>(db.from('notifications').select('*').eq('user_id', v.profileId).order('created_at', { ascending: false }).limit(50))
}

export async function markNoticesRead(db: SupabaseClient, v: Viewer) {
  await run(db.from('notifications').update({ is_read: true }).eq('user_id', v.profileId).eq('is_read', false))
  return { ok: true }
}

/* ---------- overview ---------- */

export async function overview(db: SupabaseClient, v: Viewer) {
  const [projects, invoices, meetings, threads, notices, leads] = await Promise.all([
    listProjects(db, v), listInvoices(db, v), listMeetings(db, v), listThreads(db, v), listNotices(db, v),
    v.isAdmin ? listLeads(db, v) : Promise.resolve([]),
  ])
  const now = new Date().toISOString()
  const month = todayIst().slice(0, 7)
  const unpaid = invoices.filter(i => i.status === 'pending' || i.status === 'overdue')
  return {
    isAdmin: v.isAdmin,
    stats: {
      activeProjects: projects.filter(p => p.status === 'in_progress' || p.status === 'review').length,
      unpaid: unpaid.reduce((s, i) => s + i.amount, 0),
      overdue: unpaid.filter(i => i.status === 'overdue').length,
      paidThisMonth: invoices.filter(i => i.status === 'paid' && i.paid_date?.startsWith(month)).reduce((s, i) => s + i.amount, 0),
      unreadMessages: threads.reduce((s, t) => s + t.unread, 0),
      newLeads: leads.filter(l => l.status === 'new').length,
    },
    pipeline: v.isAdmin ? LEAD_STAGES.map(stage => ({ stage, count: leads.filter(l => l.status === stage).length })) : [],
    projects: projects.filter(p => p.status !== 'completed').slice(0, 6).map(p => ({ id: p.id, title: p.title, status: p.status, progress: p.progress, end_date: p.end_date, client_name: p.client_name })),
    meetings: meetings.filter(m => m.status === 'scheduled' && m.end_time > now).slice(0, 4),
    invoices: unpaid.sort((a, b) => (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999')).slice(0, 4),
    activity: notices.slice(0, 8),
  }
}
