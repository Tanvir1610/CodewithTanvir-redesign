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
