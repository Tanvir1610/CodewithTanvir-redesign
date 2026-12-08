import { test } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import crypto from 'node:crypto'
import { sendLeadAlert, signLeadAlert } from '../src/lib/leads/alert.ts'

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
