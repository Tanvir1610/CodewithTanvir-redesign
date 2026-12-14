// End-to-end lead-alert test: sends ONE signed test alert through the same code the contact form uses
// and prints what the Apps Script answered. Reads LEAD_ALERT_URL / LEAD_ALERT_SECRET from the environment
// (npm run lead-alert:test loads .env.local, which is git-ignored). Never prints the secret.
import { deliverLeadAlert } from '../src/lib/leads/alert.ts'

const url = process.env.LEAD_ALERT_URL ?? ''
console.log('LEAD_ALERT_URL   :', url ? `set (${url.replace(/\/macros\/s\/([^/]{6})[^/]*/, '/macros/s/$1…')})` : 'MISSING')
console.log('LEAD_ALERT_SECRET:', process.env.LEAD_ALERT_SECRET ? `set (${process.env.LEAD_ALERT_SECRET.trim().length} chars)` : 'MISSING')
if (url && !/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(url.trim())) console.log('warning: URL should look like https://script.google.com/macros/s/…/exec')

const stamp = new Date().toISOString()
const r = await deliverLeadAlert({
  name: 'TEST lead alert', email: 'test@example.com', service: 'Diagnostic', budget: '',
  message: `Test alert from scripts/test-lead-alert.mjs at ${stamp}. If you can read this, delivery works.`,
  source: 'lead-alert:test', receivedAt: stamp,
})
if (r.ok) {
  console.log(`\nAccepted: the Apps Script handed the email to Gmail${r.quotaLeft != null ? ` (MailApp quota left today: ${r.quotaLeft})` : ''}.`)
  console.log(`Now check the OWNER_EMAIL inbox (and Spam) for: "New lead: TEST lead alert · Diagnostic", sent ${stamp}.`)
} else {
  console.log(`\nFAILED (${r.reason}): ${r.detail}`)
  process.exitCode = 1
}
