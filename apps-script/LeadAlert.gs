/**
 * CodewithTanvir — new-lead email alert
 * -------------------------------------
 * Google Apps Script web app. When someone submits the website's contact form, the site
 * sends a signed request here, and this script emails ONE internal alert to OWNER_EMAIL.
 * It never emails the person who filled in the form. Setup: docs/LEAD_ALERTS.md
 *
 *   1. Fill in CONFIG (SECRET must equal LEAD_ALERT_SECRET on the website host, Hostinger).
 *   2. Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 *   3. Put the web app URL on the website host as LEAD_ALERT_URL, then redeploy the site.
 *   4. Run testAlert() once to authorise Gmail and see a sample alert.
 */

// ─────────────────────────────── CONFIG ───────────────────────────────
var CONFIG = {
  SECRET: 'PASTE-THE-SAME-SECRET-AS-LEAD_ALERT_SECRET-IN-VERCEL', // must equal LEAD_ALERT_SECRET on the host (Hostinger)
  OWNER_EMAIL: 'tanvir@codewithtanvir.in',
  MAX_AGE_SECONDS: 300, // reject requests older than 5 minutes (replay protection)
};
// ───────────────────────────────────────────────────────────────────────

var PLACEHOLDER_SECRET = 'PASTE-THE-SAME-SECRET-AS-LEAD_ALERT_SECRET-IN-VERCEL';

function doPost(e) {
  if (!CONFIG.SECRET || CONFIG.SECRET === PLACEHOLDER_SECRET) return json_({ ok: false, error: 'secret not set in script CONFIG' });
  var outer, lead;
  try {
    outer = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad request' });
  }
  var ts = String(outer.ts || ''), sig = String(outer.sig || ''), body = String(outer.body || '');
  var age = Math.abs(Math.floor(Date.now() / 1000) - Number(ts));
  if (!ts || !(age <= CONFIG.MAX_AGE_SECONDS)) return json_({ ok: false, error: 'stale (server clock off by ' + age + 's?)' });
  if (!safeEqual_(hmacHex_(ts + '.' + body), sig)) return json_({ ok: false, error: 'signature (LEAD_ALERT_SECRET on the server differs from CONFIG.SECRET)' });
  try {
    lead = JSON.parse(body);
  } catch (err) {
    return json_({ ok: false, error: 'bad request' });
  }
  if (alreadySeen_(sig)) return json_({ ok: true, duplicate: true });
  try {
    sendAlert_(lead);
  } catch (err) {
    // Typical causes: Gmail permission not authorised for this version, or daily quota used up.
    console.error(err);
    return json_({ ok: false, error: 'send failed: ' + String(err && err.message || err).slice(0, 200) });
  }
  return json_({ ok: true, quotaLeft: MailApp.getRemainingDailyQuota() });
}

/** Open the /exec URL in a private browser window: JSON here means access is "Anyone"; a Google sign-in page means it is not. */
function doGet() {
  return json_({ ok: true, service: 'lead-alert', secretSet: Boolean(CONFIG.SECRET) && CONFIG.SECRET !== PLACEHOLDER_SECRET });
}

function sendAlert_(lead) {
  // "Not sure yet" on the budget: the lead wants a custom plan that fits what they can spend.
  var custom = lead.customQuote === true || /^not sure/i.test(String(lead.budget || ''));
  var lines = [
    'New lead from ' + (lead.source || 'the website'),
    '',
  ].concat(custom ? ['CUSTOM BUDGET: suggest a plan that fits what they can spend.', ''] : []).concat([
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
  ]);
  MailApp.sendEmail({
    to: CONFIG.OWNER_EMAIL,
    subject: (custom ? '[Custom budget] ' : '') + 'New lead: ' + clip_(lead.name, 80) + (lead.service ? ' · ' + clip_(lead.service, 60) : ''),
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
