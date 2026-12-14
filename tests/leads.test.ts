import { test } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import crypto from 'node:crypto'
import { deliverLeadAlert, sendLeadAlert, signLeadAlert } from '../src/lib/leads/alert.ts'

const lead = { name: 'A', email: 'a@example.com', service: 'Website', budget: '', message: 'Hi', source: 'test', receivedAt: '2026-12-08T00:00:00Z' }

test('signature matches HMAC of ts.body', () => {
  const sig = signLeadAlert('s', '1', 'b')
  assert.equal(sig, crypto.createHmac('sha256', 's').update('1.b').digest('hex'))
})

test('missing config: no request, returns false', async () => {
  assert.equal(await sendLeadAlert(lead, { url: '', secret: '' }), false)
})

test('sends a signed body the script can verify; unreachable server never throws', async () => {
  let got: { ts: string; sig: string; body: string } | null = null
  const server = http.createServer((req, res) => {
    let d = ''; req.on('data', c => (d += c)); req.on('end', () => { got = JSON.parse(d); res.setHeader('content-type', 'application/json'); res.end('{"ok":true}') })
  })
  await new Promise<void>(r => server.listen(0, r))
  const port = (server.address() as { port: number }).port
  const ok = await sendLeadAlert(lead, { url: `http://127.0.0.1:${port}/`, secret: 'k' })
  server.close()
  assert.equal(ok, true)
  assert.ok(got)
  const g = got as unknown as { ts: string; sig: string; body: string }
  assert.equal(g.sig, signLeadAlert('k', g.ts, g.body))
  assert.deepEqual(JSON.parse(g.body), lead)
  assert.equal(await sendLeadAlert(lead, { url: `http://127.0.0.1:${port}/`, secret: 'k', timeoutMs: 500 }), false)
})

async function withServer(reply: (res: http.ServerResponse) => void, fn: (url: string) => Promise<void>) {
  const server = http.createServer((req, res) => { req.resume(); req.on('end', () => reply(res)) })
  await new Promise<void>(r => server.listen(0, r))
  try { await fn(`http://127.0.0.1:${(server.address() as { port: number }).port}/`) } finally { server.close() }
}

test('missing config is reported by name, not silently skipped', async () => {
  const r = await deliverLeadAlert(lead, { url: 'http://x', secret: '' })
  assert.deepEqual(r, { ok: false, reason: 'not_configured', detail: 'LEAD_ALERT_SECRET not set on the server' })
})

test('script rejection passes its reason through (e.g. wrong secret)', async () => {
  await withServer(res => res.end('{"ok":false,"error":"signature"}'), async url => {
    const r = await deliverLeadAlert(lead, { url, secret: 'k' })
    assert.equal(r.ok, false)
    assert.equal(!r.ok && r.reason, 'rejected')
    assert.match(!r.ok ? r.detail : '', /signature/)
  })
})

test('an HTML page (deployment not public) is recognised', async () => {
  await withServer(res => res.end('<!DOCTYPE html><html>Sign in</html>'), async url => {
    const r = await deliverLeadAlert(lead, { url, secret: 'k' })
    assert.equal(!r.ok && r.reason, 'not_json')
    assert.match(!r.ok ? r.detail : '', /Anyone/)
  })
})

test('accepted alert returns quota; secret never appears in a failure detail', async () => {
  await withServer(res => res.end('{"ok":true,"quotaLeft":99}'), async url => {
    assert.deepEqual(await deliverLeadAlert(lead, { url, secret: 'k' }), { ok: true, duplicate: undefined, quotaLeft: 99 })
  })
  const r = await deliverLeadAlert(lead, { url: 'http://127.0.0.1:1/', secret: 'super-secret-value', timeoutMs: 500 })
  assert.equal(r.ok, false)
  assert.ok(!JSON.stringify(r).includes('super-secret-value'))
})
