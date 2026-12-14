/** Applies the recruitment migration to an in-memory Postgres (PGlite) and checks the constraints. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'

test('003_recruitment.sql applies cleanly and enforces its rules', async () => {
  const db = new PGlite()
  // Supabase has these roles; PGlite doesn't.
  await db.exec(`create role anon; create role authenticated;`)
  const sql = readFileSync(new URL('../supabase/migrations/003_recruitment.sql', import.meta.url), 'utf8')
  await db.exec(sql)
  await db.exec(sql) // idempotent: running twice must not fail

  const stages = await db.query<{ key: string }>(`select key from recruitment_stages order by sort_order`)
  assert.deepEqual(stages.rows.map(r => r.key), ['submitted', 'under_review', 'shortlisted', 'interview', 'selected', 'rejected'])

  const ins = await db.query<{ id: string; status: string; candidate_status: string }>(
    `insert into job_applications (reference_id, job_slug, form_response_id, full_name, email, status_token_hash)
     values ('CWT-AT26-AAAA-BBBB', 'android-tester-intern', 'resp-1', 'Asha Patel', 'a@b.co', repeat('a', 64)) returning id, status, candidate_status`)
  assert.equal(ins.rows[0].status, 'submitted')
  assert.equal(ins.rows[0].candidate_status, 'submitted')

  await assert.rejects(db.query(`insert into job_applications (reference_id, job_slug, full_name, email, status_token_hash)
    values ('CWT-AT26-AAAA-BBBB', 'x', 'B', 'b@b.co', 'h')`), /duplicate key/)
  await assert.rejects(db.query(`update job_applications set status = 'not_a_stage'`), /foreign key/)

  // custom stage can be added and used
  await db.exec(`insert into recruitment_stages (key, label, candidate_label, sort_order) values ('assignment', 'Assignment', 'Assignment Sent', 35)`)
  await db.exec(`update job_applications set status = 'assignment'`)

  const id = ins.rows[0].id
  await db.query(`insert into application_notes (application_id, author_email, note) values ($1, 'admin@x.co', 'Strong answers')`, [id])
  await assert.rejects(db.query(`insert into application_notes (application_id, author_email, note) values ($1, 'admin@x.co', '')`, [id]), /check/)

  const upd = await db.query<{ updated_at: string; created_at: string }>(`update job_applications set phone = '+91 1' returning updated_at, created_at`)
  assert.ok(new Date(upd.rows[0].updated_at) >= new Date(upd.rows[0].created_at))

  await db.exec(`delete from job_applications`)
  const notes = await db.query(`select count(*)::int as n from application_notes`)
  assert.equal((notes.rows[0] as { n: number }).n, 0) // cascade
  await db.close()
})

/** Supabase's auth helpers and roles, which PGlite doesn't have. */
async function supabaseStubs(db: PGlite) {
  await db.exec(`
    do $$ begin
      if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
      if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
    end $$;
    create schema if not exists auth;
    create or replace function auth.jwt() returns jsonb language sql as $$ select '{}'::jsonb $$;
    create or replace function auth.role() returns text language sql as $$ select 'service_role'::text $$;
  `)
}

const sql004 = readFileSync(new URL('../supabase/migrations/004_ensure_course_tables.sql', import.meta.url), 'utf8')
const sql002 = readFileSync(new URL('../supabase/migrations/002_razorpay_payments_and_enrollments.sql', import.meta.url), 'utf8')

/** The same writes /api/razorpay/verify makes after a successful course payment. */
async function recordCoursePurchase(db: PGlite) {
  for (let i = 0; i < 2; i++) { // verify can be retried: both upserts must be idempotent
    await db.exec(`
      insert into razorpay_payments (razorpay_order_id, razorpay_payment_id, amount_inr, type, clerk_id, status)
      values ('order_1', 'pay_1', 999, 'course', 'user_1', 'paid')
      on conflict (razorpay_payment_id) do update set status = excluded.status;
      insert into course_enrollments (clerk_id, course_slug, amount_paid, payment_id, status)
      values ('user_1', 'sales-bizdev-junior', 999, 'pay_1', 'active')
      on conflict (clerk_id, course_slug) do update set status = excluded.status;
    `)
  }
  const n = await db.query<{ p: number; e: number }>(
    `select (select count(*)::int from razorpay_payments) as p, (select count(*)::int from course_enrollments) as e`)
  assert.deepEqual(n.rows[0], { p: 1, e: 1 })
}

const hasInvoiceFk = async (db: PGlite) =>
  (await db.query(`select 1 from pg_constraint where conname = 'razorpay_payments_invoice_id_fkey'`)).rows.length === 1

test('004 creates the course tables on a project without a payments table', async () => {
  const db = new PGlite()
  await supabaseStubs(db)
  await db.exec(sql004)
  await db.exec(sql004) // idempotent
  assert.equal(await hasInvoiceFk(db), false)
  await recordCoursePurchase(db)
  await db.close()
})

test('004 links razorpay_payments to payments when that table exists', async () => {
  const db = new PGlite()
  await supabaseStubs(db)
  await db.exec(`create table payments (id uuid primary key default gen_random_uuid())`)
  await db.exec(sql004)
  await db.exec(sql004)
  assert.equal(await hasInvoiceFk(db), true)
  await recordCoursePurchase(db)
  await db.close()
})

test('004 is safe to run after 002 was applied', async () => {
  const db = new PGlite()
  await supabaseStubs(db)
  await db.exec(`create table payments (id uuid primary key default gen_random_uuid())`)
  await db.exec(sql002)
  await db.exec(sql004)
  await db.exec(sql004)
  assert.equal(await hasInvoiceFk(db), true)
  await recordCoursePurchase(db)
  await db.close()
})

test('004 matches invoice_id to a text payments.id (production schema) and links it', async () => {
  const db = new PGlite()
  await supabaseStubs(db)
  await db.exec(`create table payments (id text primary key default gen_random_uuid()::text)`)
  // Supabase's SQL editor runs the whole script as one transaction.
  await db.exec(`begin; ${sql004} commit;`)
  await db.exec(`begin; ${sql004} commit;`)
  assert.equal(await hasInvoiceFk(db), true)
  const t = await db.query<{ t: string }>(`select format_type(atttypid, atttypmod) as t from pg_attribute where attrelid = 'razorpay_payments'::regclass and attname = 'invoice_id'`)
  assert.equal(t.rows[0].t, 'text')
  await db.exec(`insert into payments (id) values ('INV-1')`)
  await db.exec(`insert into razorpay_payments (razorpay_order_id, razorpay_payment_id, amount_inr, invoice_id) values ('o', 'p', 1, 'INV-1')`)
  await assert.rejects(db.query(`insert into razorpay_payments (razorpay_order_id, razorpay_payment_id, amount_inr, invoice_id) values ('o', 'p2', 1, 'missing')`), /foreign key/)
  await db.exec(`delete from razorpay_payments`)
  await recordCoursePurchase(db)
  await db.close()
})

test('004 skips the invoice link, without failing, when payments.id is not unique', async () => {
  const db = new PGlite()
  await supabaseStubs(db)
  await db.exec(`create table payments (id text)`)
  await db.exec(`begin; ${sql004} commit;`)
  assert.equal(await hasInvoiceFk(db), false)
  await recordCoursePurchase(db)
  await db.close()
})
