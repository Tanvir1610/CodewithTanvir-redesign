/**
 * Unit tests for the recruitment pipeline. Run:  npm test
 * Uses Node's built-in test runner (no extra framework).
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import crypto from 'node:crypto'
import {
  signPayload, verifySignature, generateReferenceId, REFERENCE_ID_RE, normalizeReferenceId,
  generateStatusToken, hashToken, tokenMatches, WebhookPayload, extractCore,
} from '../src/lib/recruitment/core.ts'

const SECRET = 'x'.repeat(16) + crypto.randomBytes(16).toString('hex')

test('valid signature is accepted', () => {
  const ts = String(Math.floor(Date.now() / 1000))
  const body = '{"a":1}'
  assert.deepEqual(verifySignature({ secret: SECRET, timestamp: ts, signature: signPayload(SECRET, ts, body), rawBody: body }), { ok: true })
})

test('tampered body, wrong secret, old timestamp and missing headers are rejected', () => {
  const ts = String(Math.floor(Date.now() / 1000))
  const sig = signPayload(SECRET, ts, '{"a":1}')
  assert.equal(verifySignature({ secret: SECRET, timestamp: ts, signature: sig, rawBody: '{"a":2}' }).ok, false)
  assert.equal(verifySignature({ secret: SECRET + 'y', timestamp: ts, signature: sig, rawBody: '{"a":1}' }).ok, false)
  const old = String(Math.floor(Date.now() / 1000) - 3600)
  assert.equal(verifySignature({ secret: SECRET, timestamp: old, signature: signPayload(SECRET, old, '{}'), rawBody: '{}' }).ok, false)
  assert.equal(verifySignature({ secret: SECRET, timestamp: null, signature: null, rawBody: '{}' }).ok, false)
  assert.equal(verifySignature({ secret: 'short', timestamp: ts, signature: sig, rawBody: '{}' }).ok, false)
})

test('Apps Script HMAC matches the server (signed-byte conversion)', () => {
  // Load the real .gs file with a fake Utilities that behaves like Apps Script (returns signed bytes).
  const src = readFileSync(new URL('../apps-script/CareersForm.gs', import.meta.url), 'utf8')
  const Utilities = {
    Charset: { UTF_8: 'utf8' },
    computeHmacSha256Signature: (msg: string, key: string) =>
      Array.from(crypto.createHmac('sha256', key).update(msg, 'utf8').digest()).map(b => (b > 127 ? b - 256 : b)),
  }
  const ctx = vm.createContext({ Utilities })
  vm.runInContext(src, ctx)
  const ts = '1765000000'
  const body = JSON.stringify({ answers: { full_name: 'Ünïcødé Name ✓' } })
  assert.equal(ctx.hmacHex_(`${ts}.${body}`, SECRET), signPayload(SECRET, ts, body))
})

test('reference IDs are well-formed, random and normalizable', () => {
  const ids = new Set(Array.from({ length: 2000 }, () => generateReferenceId('AT', 2026)))
  assert.equal(ids.size, 2000)
  for (const id of ids) assert.match(id, REFERENCE_ID_RE)
  assert.equal(normalizeReferenceId(' cwt-at26-7kq2-m9xd '), 'CWT-AT26-7KQ2-M9XD')
  assert.equal(normalizeReferenceId('CWT-AT26-OOIL-1111'), 'CWT-AT26-0011-1111')
})

test('status tokens: only the right token matches its hash', () => {
  const t = generateStatusToken()
  const h = hashToken(t)
  assert.ok(t.length >= 40)
  assert.ok(tokenMatches(t, h))
  assert.ok(!tokenMatches(generateStatusToken(), h))
  assert.ok(!tokenMatches(t, 'not-a-hash'))
})

test('payload validation and applicant extraction', () => {
  const good = {
    formResponseId: '2_ABaOnudABCDEF',
    jobSlug: 'android-tester-intern',
    submittedAt: new Date().toISOString(),
    answers: {
      full_name: 'Asha Patel', email: 'Asha@Example.com', phone: '+91 98765 43210',
      resume_url: 'drive.google.com/file/d/abc/view', tools_used: ['Jira', 'Postman'],
    },
  }
  const p = WebhookPayload.parse(good)
  const core = extractCore(p.answers)
  assert.ok(core.success)
  assert.equal(core.data.email, 'asha@example.com')
  assert.equal(core.data.resume_url, 'https://drive.google.com/file/d/abc/view')

  assert.equal(WebhookPayload.safeParse({ ...good, jobSlug: 'Bad Slug!' }).success, false)
  assert.equal(WebhookPayload.safeParse({ ...good, answers: { 'bad key': 'x' } }).success, false)
  assert.equal(extractCore({ full_name: 'A', email: 'nope' }).success, false)
  assert.equal(extractCore({ full_name: 'Asha', email: 'a@b.co', resume_url: 'javascript:alert(1)' }).success, false)
})

import { sanitizeSearch, csvCell, toCsv, stageKeyFromLabel } from '../src/lib/recruitment/core.ts'

test('search input is sanitised for PostgREST filters', () => {
  assert.equal(sanitizeSearch('asha,status.eq.selected)'), 'ashastatus.eq.selected')
  assert.equal(sanitizeSearch('  Ásha Pátel@x.co '), 'Ásha Pátel@x.co')
  assert.equal(sanitizeSearch('a%_*(b)'), 'a_b')
  assert.equal(sanitizeSearch(null), '')
})

test('CSV export escapes quotes/newlines and neutralises formulas', () => {
  assert.equal(csvCell('=HYPERLINK("http://evil")'), `"'=HYPERLINK(""http://evil"")"`)
  assert.equal(csvCell('+91 98765'), "'+91 98765")
  assert.equal(csvCell('-1'), "'-1")
  assert.equal(csvCell('@SUM(A1)'), "'@SUM(A1)")
  assert.equal(csvCell('line1\nline2'), '"line1\nline2"')
  assert.equal(csvCell(['Jira', 'Postman']), 'Jira; Postman')
  assert.equal(csvCell(null), '')
  assert.equal(toCsv(['a', 'b'], [[1, 'x,y']]), 'a,b\r\n1,"x,y"\r\n')
})

test('stage keys are derived safely from labels', () => {
  assert.equal(stageKeyFromLabel('Technical Assignment'), 'technical_assignment')
  assert.equal(stageKeyFromLabel('  2nd Interview!! '), 's_2nd_interview')
  assert.match(stageKeyFromLabel('HR Round'), /^[a-z][a-z0-9_]{1,39}$/)
})
