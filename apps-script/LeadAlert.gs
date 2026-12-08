/**
 * CodewithTanvir — new-lead email alert
 * -------------------------------------
 * Google Apps Script web app. When someone submits the website's contact form, the site
 * sends a signed request here, and this script emails ONE internal alert to OWNER_EMAIL.
 * It never emails the person who filled in the form. Setup: docs/LEAD_ALERTS.md
 *
 *   1. Fill in CONFIG (SECRET must equal LEAD_ALERT_SECRET in Vercel).
 *   2. Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 *   3. Put the web app URL in Vercel as LEAD_ALERT_URL, then redeploy.
 *   4. Run testAlert() once to authorise Gmail and see a sample alert.
 */

// ─────────────────────────────── CONFIG ───────────────────────────────
var CONFIG = {
  SECRET: 'PASTE-THE-SAME-SECRET-AS-LEAD_ALERT_SECRET-IN-VERCEL',
  OWNER_EMAIL: 'tanvir@codewithtanvir.in',
  MAX_AGE_SECONDS: 300, // reject requests older than 5 minutes (replay protection)
};
// ───────────────────────────────────────────────────────────────────────

function doPost(e) {
  try {
    var outer = JSON.parse(e.postData.contents);
    var ts = String(outer.ts || ''), sig = String(outer.sig || ''), body = String(outer.body || '');
    var age = Math.abs(Math.floor(Date.now() / 1000) - Number(ts));
    if (!ts || !(age <= CONFIG.MAX_AGE_SECONDS)) return json_({ ok: false, error: 'stale' });
    if (!safeEqual_(hmacHex_(ts + '.' + body), sig)) return json_({ ok: false, error: 'signature' });
    var lead = JSON.parse(body);
    if (alreadySeen_(sig)) return json_({ ok: true, duplicate: true });
    sendAlert_(lead);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'bad request' });
  }
}

function sendAlert_(lead) {
  var lines = [
    'New lead from ' + (lead.source || 'the website'),
    '',
    'Name:    ' + clip_(lead.name, 120),
    'Email:   ' + clip_(lead.email, 200),
    'Service: ' + (clip_(lead.service, 120) || '—'),
    'Budget:  ' + (clip_(lead.budget, 60) || '—'),
    'When:    ' + Utilities.formatDate(new Date(lead.receivedAt || Date.now()), 'Asia/Kolkata', 'EEE d MMM yyyy, HH:mm') + ' IST',
    '',
    'Message:',
    clip_(lead.message, 5000),
    '',
    '—',
    'Reply within 24 hours (Sales Playbook). Log this lead in the Outreach Tracker.',
  ];
  MailApp.sendEmail({
    to: CONFIG.OWNER_EMAIL,
    subject: 'New lead: ' + clip_(lead.name, 80) + (lead.service ? ' · ' + clip_(lead.service, 60) : ''),
    body: lines.join('\n'),
    replyTo: isEmail_(lead.email) ? lead.email : CONFIG.OWNER_EMAIL,
    name: 'CodewithTanvir website',
  });
}

/** Run once from the editor: authorises Gmail and sends a sample alert to OWNER_EMAIL. */
function testAlert() {
  sendAlert_({ name: 'Test lead', email: CONFIG.OWNER_EMAIL, service: 'Website', budget: '', message: 'This is a test alert from LeadAlert.gs.', source: 'testAlert()', receivedAt: new Date().toISOString() });
}

function hmacHex_(value) {
  var bytes = Utilities.computeHmacSha256Signature(value, CONFIG.SECRET, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { var h = (b & 0xff).toString(16); return h.length === 1 ? '0' + h : h; }).join('');
}
function safeEqual_(a, b) {
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function alreadySeen_(sig) {
  var cache = CacheService.getScriptCache();
  if (cache.get(sig)) return true;
  cache.put(sig, '1', 600);
  return false;
}
function clip_(v, n) { return String(v == null ? '' : v).slice(0, n); }
function isEmail_(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '')); }
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
