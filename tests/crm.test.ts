import { test } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { readFileSync, readdirSync } from 'node:fs'
import type { SupabaseClient } from '@supabase/supabase-js'

// The app's bundler finds './core' without an ending; plain Node needs to be told.
register('data:text/javascript,' + encodeURIComponent(
  `export const resolve = (s, c, n) => n(s === './core' && c.parentURL?.includes('/lib/crm/') ? './core.ts' : s, c)`), import.meta.url)
const core = await import('../src/lib/crm/core.ts')
const crm = await import('../src/lib/crm/service.ts')
type Viewer = import('../src/lib/crm/service.ts').Viewer
type Row = Record<string, unknown>

/* ---------- a small stand-in for the database, with the live tables' columns and rules ---------- */

const ID = 'text!'
const TABLES: Record<string, Record<string, string>> = {
  profiles: { id: ID, clerk_id: ID, email: ID, full_name: '', avatar_url: '', role: '=client', phone: '', bio: '', company: '', created_at: '=now', updated_at: '=now' },
  projects: { id: ID, title: ID, description: '', status: '=pending', priority: '=medium', client_id: '', assigned_to: '', progress: '=0', start_date: '', end_date: '', budget: '', paid_amount: '=0', tech_stack: '', repository_url: '', live_url: '', thumbnail_url: '', created_at: '=now', updated_at: '=now' },
  tasks: { id: ID, project_id: ID, title: ID, description: '', status: '=todo', priority: '=medium', assigned_to: '', due_date: '', completed_at: '', created_at: '=now', updated_at: '=now' },
  messages: { id: ID, project_id: ID, sender_id: '', content: ID, message_type: '=text', file_url: '', is_read: '=false', created_at: '=now' },
  meetings: { id: ID, title: ID, description: '', organizer_id: '', status: '=scheduled', start_time: ID, end_time: ID, meeting_url: '', project_id: '', created_at: '=now', updated_at: '=now' },
  payments: { id: ID, project_id: '', client_id: '', amount: ID, status: '=pending', due_date: '', paid_date: '', invoice_number: '', description: '', payment_method: '', created_at: '=now', updated_at: '=now' },
  notifications: { id: ID, user_id: ID, title: ID, message: ID, type: '=info', is_read: '=false', action_url: '', created_at: '=now' },
  contacts: { id: ID, name: ID, email: ID, budget: '', message: ID, status: '=new', replied_at: '', created_at: '=now' },
  razorpay_payments: { id: ID, razorpay_order_id: ID, razorpay_payment_id: ID, amount_inr: ID, type: '=general', clerk_id: '', email: '', name: '', description: '', course_code: '', invoice_id: '', status: '=paid', paid_at: '=now', created_at: '=now' },
}
const ENUMS: Record<string, readonly string[]> = {
  'projects.status': core.PROJECT_STATUSES, 'projects.priority': core.PRIORITIES, 'tasks.status': core.TASK_STATUSES, 'meetings.status': core.MEETING_STATUSES,
  'payments.status': core.INVOICE_STATUSES, 'profiles.role': ['admin', 'client', 'intern'],
  'notifications.type': ['info', 'success', 'warning', 'error', 'project', 'payment', 'meeting', 'chat', 'task'],
}
let clock = 0

class Query implements PromiseLike<{ data: unknown; error: unknown }> {
  filters: ((r: Row) => boolean)[] = []
  op: 'select' | 'insert' | 'update' | 'delete' = 'select'
  payload: Row[] = []
  sort: [string, boolean] | null = null
  max = Infinity
  single = false
  private db: Record<string, Row[]>
  private table: string
  constructor(db: Record<string, Row[]>, table: string) { assert.ok(TABLES[table], `no table ${table}`); this.db = db; this.table = table }
  private cols(names: string[]) { for (const n of names) assert.ok(n in TABLES[this.table], `${this.table} has no column ${n}`) }
  select(c: string) { if (c !== '*') this.cols(c.split(',').map(s => s.trim())); return this }
  insert(r: Row | Row[]) { this.op = 'insert'; this.payload = [r].flat(); this.payload.forEach(x => this.cols(Object.keys(x))); return this }
  update(r: Row) { this.op = 'update'; this.payload = [r]; this.cols(Object.keys(r)); return this }
  delete() { this.op = 'delete'; return this }
  eq(c: string, v: unknown) { this.cols([c]); this.filters.push(r => r[c] === v); return this }
  in(c: string, v: unknown[]) { this.cols([c]); this.filters.push(r => v.includes(r[c])); return this }
  like(c: string, v: string) { this.cols([c]); this.filters.push(r => String(r[c] ?? '').startsWith(v.replace('%', ''))); return this }
  order(c: string, o: { ascending: boolean }) { this.cols([c]); this.sort = [c, o.ascending]; return this }
  limit(n: number) { this.max = n; return this }
  maybeSingle() { this.single = true; return this }
  private check(r: Row) {
    for (const [k, rule] of Object.entries(TABLES[this.table])) {
      if (rule === ID) assert.ok(r[k] !== null && r[k] !== undefined, `${this.table}.${k} can't be empty`)
      const allowed = ENUMS[`${this.table}.${k}`]
      if (allowed) assert.ok(allowed.includes(r[k] as string), `${this.table}.${k} = ${String(r[k])}`)
    }
  }
  private run() {
    const t = (this.db[this.table] ??= [])
    const hit = t.filter(r => this.filters.every(f => f(r)))
    if (this.op === 'insert') {
      for (const p of this.payload) {
        const stamp = new Date(Date.UTC(2027, 0, 2) + clock++ * 1000).toISOString()
        const d = Object.fromEntries(Object.entries(TABLES[this.table]).map(([k, rule]) => [k, rule === '=now' ? stamp : rule === '=false' ? false : rule === '=0' ? 0 : rule.startsWith('=') ? rule.slice(1) : null]))
        const row = { ...d, ...p }
        this.check(row)
        if (this.table === 'profiles' && t.some(r => r.clerk_id === row.clerk_id)) return { data: null, error: { code: '23505', message: 'duplicate' } }
        t.push(row)
      }
      return { data: null, error: null }
    }
    if (this.op === 'update') { for (const r of hit) { Object.assign(r, this.payload[0]); this.check(r) } return { data: null, error: null } }
    if (this.op === 'delete') {
      const ids = hit.map(r => r.id)
      this.db[this.table] = t.filter(r => !ids.includes(r.id))
      if (this.table === 'projects') for (const c of ['tasks', 'messages']) this.db[c] = (this.db[c] ?? []).filter(r => !ids.includes(r.project_id))
      return { data: null, error: null }
    }
    const s = this.sort
    const out = [...hit].sort((a, b) => s ? String(a[s[0]]).localeCompare(String(b[s[0]])) * (s[1] ? 1 : -1) : 0).slice(0, this.max).map(r => ({ ...r }))
    return { data: this.single ? out[0] ?? null : out, error: null }
  }
  then<A, B>(ok?: ((v: { data: unknown; error: unknown }) => A | PromiseLike<A>) | null, bad?: ((e: unknown) => B | PromiseLike<B>) | null) {
    return Promise.resolve().then(() => this.run()).then(ok, bad)
  }
}

const person = (clerkId: string, email: string, more: Partial<Parameters<typeof crm.ensureProfile>[1]> = {}) =>
  ({ clerkId, email, emailVerified: true, name: clerkId, avatar: null, isAdmin: false, ...more })

async function setup() {
  const data: Record<string, Row[]> = {}
  const db = { from: (t: string) => new Query(data, t) } as unknown as SupabaseClient
  const enter = async (u: ReturnType<typeof person>): Promise<Viewer> => {
    const p = await crm.ensureProfile(db, u)
    return { profileId: p.id, clerkId: u.clerkId, email: p.email, name: p.full_name ?? '', isAdmin: u.isAdmin }
  }
  const admin = await enter(person('boss', 'boss@example.com', { isAdmin: true }))
  const asha = await enter(person('asha', 'asha@example.com'))
  const ravi = await enter(person('ravi', 'ravi@example.com'))
  const project = (await crm.createProject(db, admin, { title: 'Asha site', client_id: asha.profileId })).id
  return { data, db, enter, admin, asha, ravi, project }
}
const refused = (status: number) => (e: unknown) => e instanceof crm.CrmError && e.status === status

/* ---------- who sees what ---------- */

test('a client sees only their own projects, messages, meetings and invoices', async () => {
  const { db, admin, asha, ravi, project } = await setup()
  await crm.createMeeting(db, admin, { title: 'Kickoff', start_time: '2027-02-01T10:00:00+05:30', end_time: '2027-02-01T10:30:00+05:30', project_id: project })
  await crm.createMeeting(db, admin, { title: 'Private', start_time: '2027-02-01T10:00:00Z', end_time: '2027-02-01T11:00:00Z' })
  await crm.sendMessage(db, admin, { project_id: project, content: 'Hello' })
  const invoice = (await crm.createInvoice(db, admin, { client_id: asha.profileId, project_id: project, amount: '15,000', description: 'Website' })).id

  assert.deepEqual((await crm.listProjects(db, asha)).map(p => p.id), [project])
  assert.deepEqual((await crm.listMeetings(db, asha)).map(m => m.title), ['Kickoff'])
  assert.equal((await crm.listThreads(db, asha))[0].unread, 1)
  assert.equal((await crm.getInvoice(db, asha, invoice)).amount, 15000)

  assert.deepEqual(await crm.listProjects(db, ravi), [])
  assert.deepEqual(await crm.listMeetings(db, ravi), [])
  assert.deepEqual(await crm.listThreads(db, ravi), [])
  assert.deepEqual(await crm.listInvoices(db, ravi), [])
  await assert.rejects(crm.getProject(db, ravi, project), refused(404))
  await assert.rejects(crm.readThread(db, ravi, project), refused(404))
  await assert.rejects(crm.sendMessage(db, ravi, { project_id: project, content: 'Hi' }), refused(404))
  await assert.rejects(crm.getInvoice(db, ravi, invoice), refused(404))
  assert.equal((await crm.listMeetings(db, admin)).length, 2)
})

test('every admin action is refused for a client, even on their own rows', async () => {
  const { db, admin, asha, project } = await setup()
  const task = (await crm.addTask(db, admin, project, { title: 'Design' })).id
  const invoice = (await crm.createInvoice(db, admin, { client_id: asha.profileId, amount: 100, description: 'x' })).id
  const tries: (() => Promise<unknown>)[] = [
    () => crm.createProject(db, asha, { title: 'x' }), () => crm.editProject(db, asha, project, { progress: 100 }), () => crm.deleteProject(db, asha, project),
    () => crm.addTask(db, asha, project, { title: 'x' }), () => crm.editTask(db, asha, task, { status: 'done' }), () => crm.deleteTask(db, asha, task),
    () => crm.createMeeting(db, asha, {}), () => crm.setMeetingStatus(db, asha, 'x', { status: 'cancelled' }),
    () => crm.createInvoice(db, asha, {}), () => crm.setInvoiceStatus(db, asha, invoice, { status: 'paid' }),
    () => crm.listClients(db, asha), () => crm.getClient(db, asha, asha.profileId), () => crm.addClient(db, asha, {}), () => crm.listLeads(db, asha), () => crm.setLeadStage(db, asha, 'x', {}),
  ]
  for (const t of tries) await assert.rejects(t(), refused(403), t.toString())
})

test('a client can change their own details but not their role, email or account link', async () => {
  const { db, data, asha } = await setup()
  await crm.saveProfile(db, asha, { full_name: 'Asha P', company: 'Patel Sweets', role: 'admin', email: 'boss@example.com', clerk_id: 'boss', id: 'x' })
  const row = data.profiles.find(p => p.id === asha.profileId)!
  assert.equal(row.full_name, 'Asha P')
  assert.deepEqual([row.role, row.email, row.clerk_id], ['client', 'asha@example.com', 'asha'])
})

test('online purchases are matched by the signed-in account', async () => {
  const { db, data, admin, asha, ravi } = await setup()
  data.razorpay_payments = [{ id: '1', clerk_id: 'asha', amount_inr: 500, type: 'course', description: 'Course', razorpay_payment_id: 'pay_1', paid_at: '2027-01-01', name: 'Asha', email: null }]
  assert.equal((await crm.listOnlinePayments(db, asha)).length, 1)
  assert.equal((await crm.listOnlinePayments(db, ravi)).length, 0)
  assert.equal((await crm.listOnlinePayments(db, admin))[0].buyer, 'Asha')
})

/* ---------- accounts ---------- */

test('a client added first gets their projects when they sign up with the same verified email', async () => {
  const { db, data, enter, admin } = await setup()
  const { id } = await crm.addClient(db, admin, { full_name: 'Meera', email: ' Meera@Example.com ' })
  await crm.createProject(db, admin, { title: 'Meera site', client_id: id })
  assert.equal((await crm.listClients(db, admin)).find(c => c.id === id)!.signed_in, false)

  const meera = await enter(person('meera', 'meera@example.com'))
  assert.equal(meera.profileId, id)
  assert.equal((await crm.listProjects(db, meera)).length, 1)
  assert.equal((await crm.listClients(db, admin)).find(c => c.id === id)!.signed_in, true)
  assert.equal(data.profiles.filter(p => p.email === 'meera@example.com').length, 1)
})

test('an unverified email, or a second account, never takes over a client', async () => {
  const { db, enter, admin } = await setup()
  const early = await enter(person('early', 'meera@example.com', { emailVerified: false }))
  const { id, existed } = await crm.addClient(db, admin, { full_name: 'Meera', email: 'meera@example.com' })
  assert.deepEqual([existed, id === early.profileId], [false, false])
  assert.notEqual((await enter(person('fake', 'meera@example.com', { emailVerified: false }))).profileId, id)
  assert.equal((await enter(person('meera', 'meera@example.com'))).profileId, id)
  assert.notEqual((await enter(person('other', 'meera@example.com'))).profileId, id)
})

test('two first visits at once make one profile, and losing admin is noticed', async () => {
  const { data, enter } = await setup()
  const [a, b] = await Promise.all([enter(person('new', 'new@example.com')), enter(person('new', 'new@example.com'))])
  assert.equal(a.profileId, b.profileId)
  assert.equal(data.profiles.filter(p => p.clerk_id === 'new').length, 1)
  await enter(person('boss', 'boss@example.com', { isAdmin: false }))
  assert.equal(data.profiles.find(p => p.clerk_id === 'boss')!.role, 'client')
})

/* ---------- daily work ---------- */

test('progress follows the steps once there are any', async () => {
  const { db, admin, asha, project } = await setup()
  await crm.editProject(db, admin, project, { progress: 40 })
  assert.equal((await crm.getProject(db, asha, project)).project.progress, 40)
  const ids = []
  for (const title of ['Design', 'Build', 'Launch']) ids.push((await crm.addTask(db, admin, project, { title })).id)
  await crm.editTask(db, admin, ids[0], { status: 'done' })
  assert.equal((await crm.getProject(db, asha, project)).project.progress, 33)
  await crm.editProject(db, admin, project, { progress: 90 })
  assert.equal((await crm.getProject(db, asha, project)).project.progress, 33)
  await crm.deleteTask(db, admin, ids[2])
  assert.equal((await crm.getProject(db, asha, project)).project.progress, 50)
})

test('messages reach the other side, and count as read only when they open them', async () => {
  const { db, admin, asha, project } = await setup()
  await crm.sendMessage(db, asha, { project_id: project, content: 'Any news?' })
  await crm.readThread(db, asha, project)
  assert.equal((await crm.listThreads(db, admin))[0].unread, 1)
  assert.match((await crm.listNotices(db, admin))[0].title, /new message/)
  const seen = await crm.readThread(db, admin, project)
  assert.deepEqual([seen[0].mine, seen[0].sender], [false, 'asha'])
  assert.equal((await crm.listThreads(db, admin))[0].unread, 0)
  await crm.markNoticesRead(db, admin)
  assert.ok((await crm.listNotices(db, admin)).every(n => n.is_read))
  assert.ok((await crm.listNotices(db, asha)).some(n => !n.is_read), 'marking mine leaves others alone')
})

test('invoices are numbered in order, go overdue on their own and can be paid', async () => {
  const { db, admin, asha, ravi, project } = await setup()
  const a = await crm.createInvoice(db, admin, { client_id: asha.profileId, amount: 1000, description: 'One', due_date: '2020-01-01' })
  const b = await crm.createInvoice(db, admin, { client_id: asha.profileId, amount: 500.5, description: 'Two' })
  assert.match(a.invoice_number, /^INV-\d{4}-0001$/)
  assert.match(b.invoice_number, /^INV-\d{4}-0002$/)
  assert.equal((await crm.getInvoice(db, asha, a.id)).status, 'overdue')
  let o = await crm.overview(db, admin)
  assert.deepEqual([o.stats.unpaid, o.stats.overdue], [1500.5, 1])
  await crm.setInvoiceStatus(db, admin, a.id, { status: 'paid', payment_method: 'upi' })
  o = await crm.overview(db, admin)
  assert.deepEqual([o.stats.unpaid, o.stats.overdue, o.stats.paidThisMonth], [500.5, 0, 1000])
  await assert.rejects(crm.createInvoice(db, admin, { client_id: ravi.profileId, project_id: project, amount: 5, description: 'x' }), refused(400))
  await crm.createInvoice(db, admin, { client_id: asha.profileId, project_id: project, amount: 5, description: 'x' })
  await assert.rejects(crm.deleteProject(db, admin, project), refused(409))
})

test('an enquiry moves through the stages and becomes a client', async () => {
  const { db, data, admin } = await setup()
  data.contacts = [{ id: 'lead-1', name: 'Kiran', email: 'kiran@example.com', budget: null, message: 'Need a site', status: 'new', replied_at: null, created_at: '2027-01-01' }]
  assert.equal((await crm.overview(db, admin)).stats.newLeads, 1)
  await crm.setLeadStage(db, admin, 'lead-1', { status: 'contacted' })
  assert.ok(data.contacts[0].replied_at)
  const first = await crm.addClient(db, admin, { full_name: 'Kiran', email: 'kiran@example.com', lead_id: 'lead-1' })
  assert.equal(data.contacts[0].status, 'won')
  assert.deepEqual(await crm.addClient(db, admin, { full_name: 'Kiran', email: 'KIRAN@example.com' }), { id: first.id, existed: true })
})

/* ---------- what the browser may send ---------- */

test('bad input is refused with a reason', () => {
  const bad: [{ ok: boolean }, string][] = [
    [core.parseNewProject({ title: ' ' }), 'empty name'], [core.parseNewProject({ title: 'x', live_url: 'javascript:alert(1)' }), 'script link'],
    [core.parseNewProject({ title: 'x', start_date: '2027-02-02', end_date: '2027-02-01' }), 'dates'], [core.parseNewProject({ title: 'x', end_date: '2027-02-31' }), 'no such day'],
    [core.parseProjectEdit({}), 'nothing'], [core.parseProjectEdit({ progress: 101 }), 'progress'], [core.parseNewInvoice({ client_id: 'a', amount: -5, description: 'x' }), 'amount'],
    [core.parseNewInvoice({ client_id: 'a,b.eq.1', amount: 5, description: 'x' }), 'id'], [core.parseMessage({ project_id: 'p', content: 'x'.repeat(4001) }), 'long'],
    [core.parseNewMeeting({ title: 'x', start_time: '2027-02-01T10:00', end_time: '2027-02-01T11:00' }), 'no zone'], [core.parseNewClient({ full_name: 'x', email: 'nope' }), 'email'],
    [core.parseInvoiceStatus({ status: 'overdue' }), 'overdue is worked out, not set'], [core.parseMessage(null), 'no body'], [core.parseMessage([]), 'list'],
  ]
  for (const [r, why] of bad) assert.equal(r.ok, false, why)
})

test('dates and money read the Indian way', () => {
  assert.equal(core.todayIst(new Date('2027-01-01T19:00:00Z')), '2027-01-02')
  assert.equal(core.formatInr(150000).replace(/\s/g, ''), '₹1,50,000')
  assert.equal(core.formatInr(22500.5).replace(/\s/g, ''), '₹22,500.50')
  assert.equal(core.shownInvoiceStatus({ status: 'pending', due_date: '2027-01-02' }, '2027-01-02'), 'pending')
  assert.equal(core.nextInvoiceNumber(['INV-2027-0009', null, 'INV-2026-0050', 'INV-123456'], 2027), 'INV-2027-0010')
  assert.deepEqual(['new', 'read', 'replied', 'archived'].map(core.leadStage), ['new', 'new', 'contacted', 'lost'])
})

/* ---------- the doors ---------- */

const read = (p: string) => readFileSync(p, 'utf8')

test('every CRM route goes through the shared checks, and the browser has no database client', () => {
  const routes = readdirSync('src/app/api/crm', { recursive: true, encoding: 'utf8' }).filter(f => f.endsWith('route.ts'))
  assert.ok(routes.length >= 17)
  for (const f of routes) for (const line of read(`src/app/api/crm/${f}`).split('\n')) if (/^export const/.test(line)) assert.match(line, /= crmRoute\(/, f)
  assert.match(read('src/proxy.ts'), /'\/api\/crm\(\.\*\)'/)
  const server = read('src/lib/crm/server.ts')
  for (const check of ['assertSameOrigin(req)', 'rateLimit(', 'adminFrom(user)']) assert.ok(server.includes(check), check)
  for (const f of readdirSync('src', { recursive: true, encoding: 'utf8' }).filter(x => /\.tsx?$/.test(x))) assert.doesNotMatch(read(`src/${f}`), /SUPABASE_ANON_KEY|NEXT_PUBLIC_ADMIN_EMAIL/, f)
})

test('the admin is decided by a verified primary email on the server', () => {
  const auth = read('src/lib/server/auth.ts')
  assert.match(auth, /^import 'server-only'/)
  assert.match(auth, /\[SITE\.email, /)
  assert.match(auth, /verified && adminEmails\(\)\.includes\(email\)/)
  for (const page of ['admin', 'clients', 'clients/[id]']) assert.match(read(`src/app/dashboard/${page}/page.tsx`), /if \(!\(await getAdmin\(\)\)\) redirect|if \(!admin\) redirect/, page)
})
