/**
 * CodewithTanvir — Android Tester Internship application form
 * ------------------------------------------------------------
 * Google Apps Script. Run it ONCE from the Google account that should own the form
 * and send confirmation emails. Replies go to tanvir@codewithtanvir.in. Full instructions: docs/GOOGLE_FORM_SETUP.md
 *
 *   1. Fill in CONFIG below (SITE_URL + WEBHOOK_SECRET — the same secret you put in Vercel).
 *   2. Run  setup()            → creates the form, the response sheet and the triggers,
 *                                and logs the form links to paste into Vercel.
 *   3. Run  testConnection()   → checks the website accepts the signed requests.
 *
 * What happens on every submission (onFormSubmit):
 *   - the answers are sent to  {SITE_URL}/api/careers/webhook  (HMAC-signed)
 *   - the website stores the application in Supabase and returns a reference ID + private status link
 *   - the applicant gets a confirmation email from this Gmail account with both
 *   - every attempt is logged in the "Website sync" tab of the response sheet;
 *     failures are retried by  retryFailedSyncs()  (runs automatically every 30 minutes)
 *
 * File uploads: Apps Script cannot create file-upload questions, and they would force applicants
 * to sign in to Google. The form asks for a résumé LINK instead (Google Drive "Anyone with the link").
 */

// ─────────────────────────────── CONFIG ───────────────────────────────
var CONFIG = {
  // Your live website, no trailing slash. e.g. 'https://codewithtanvircompany.vercel.app'
  SITE_URL: 'https://YOUR-SITE.vercel.app',
  // Long random secret. MUST equal CAREERS_WEBHOOK_SECRET in Vercel. (See docs for how to generate.)
  WEBHOOK_SECRET: 'PASTE-THE-SAME-SECRET-AS-IN-VERCEL',
  JOB_SLUG: 'android-tester-intern',
  // Form stops accepting responses at this moment (India time).
  CLOSES_AT: '2026-12-22T23:59:00+05:30',
  REPLY_TO: 'tanvir@codewithtanvir.in',
  SENDER_NAME: 'CodewithTanvir Careers',
  FORM_TITLE: 'CodewithTanvir | Android Tester Internship Application – 2026',
};
// ───────────────────────────────────────────────────────────────────────

var FORM_DESCRIPTION =
  'Thank you for your interest in joining CodewithTanvir as an Android Application Tester Intern. ' +
  'Complete this application accurately. Our recruitment team will review submissions and contact ' +
  'shortlisted candidates through their provided contact details.\n\n' +
  'Role: Android Application Tester Intern · Remote · 3 months · Unpaid · Certificate on successful completion\n' +
  'Deadline: 22 December 2026, 11:59 pm IST · Takes about 15–20 minutes.\n\n' +
  'Privacy: we only use your answers to assess this application. We never ask for ID numbers, bank ' +
  'details or any fee. Applications are stored securely and deleted on request — ' +
  'email tanvir@codewithtanvir.in.';

/** Each question: key (sent to the website), title, type, required, extras. */
function questions_() {
  var yesNo = ['Yes', 'No'];
  return [
    { section: 'Section A – Personal Information', help: 'How we can reach you.' },
    { key: 'full_name', title: 'Full Name', type: 'text', required: true },
    { key: 'email', title: 'Email Address', type: 'text', required: true, validate: 'email',
      help: 'We will send your reference ID and all updates here.' },
    { key: 'phone', title: 'Mobile Number (with country code)', type: 'text', required: true, validate: 'phone',
      help: 'e.g. +91 98765 43210' },
    { key: 'city_state', title: 'Current City and State', type: 'text', required: true },
    { key: 'linkedin', title: 'LinkedIn Profile', type: 'text', required: false, validate: 'url' },

    { section: 'Section B – Educational Background' },
    { key: 'college', title: 'College / University', type: 'text', required: true },
    { key: 'qualification', title: 'Current Qualification', type: 'list', required: true,
      choices: ['Diploma', 'B.Tech / B.E.', 'BCA', 'B.Sc', 'MCA', 'M.Tech / M.E.', 'M.Sc', 'Other'] },
    { key: 'branch', title: 'Branch / Specialization', type: 'text', required: true },
    { key: 'year_of_study', title: 'Current Year of Study', type: 'list', required: true,
      choices: ['1st year', '2nd year', '3rd year', '4th year', '5th year', 'Graduated'] },
    { key: 'graduation_year', title: 'Graduation Year', type: 'list', required: true,
      choices: ['2024 or earlier', '2025', '2026', '2027', '2028', '2029', '2030'] },

    { section: 'Section C – Technical Skills' },
    { key: 'owns_android', title: 'Do you own an Android smartphone?', type: 'choice', required: true, choices: yesNo },
    { key: 'device_model', title: 'Android device model', type: 'text', required: true, help: 'e.g. Samsung Galaxy M34, Redmi Note 13' },
    { key: 'android_version', title: 'Android version', type: 'list', required: true,
      choices: ['Android 15 or newer', 'Android 14', 'Android 13', 'Android 12', 'Android 11', 'Android 10 or older', "I don't know"] },
    { key: 'tested_before', title: 'Have you tested an Android application before?', type: 'choice', required: true, choices: yesNo },
    { key: 'experience_level', title: 'Experience level in software testing', type: 'choice', required: true,
      choices: ['Beginner', 'Intermediate', 'Advanced'] },
    { key: 'manual_testing', title: 'Knowledge of manual testing', type: 'choice', required: true,
      choices: ['None', 'Basic', 'Good', 'Strong'] },
    { key: 'bug_reporting', title: 'Knowledge of bug reporting', type: 'choice', required: true,
      choices: ['None', 'Basic', 'Good', 'Strong'] },
    { key: 'tools_used', title: 'Tools you have used', type: 'checkbox', required: false, other: true,
      choices: ['Jira', 'Postman', 'Android Studio', 'Firebase', 'Trello', 'Excel / Google Sheets for test cases', 'None yet'] },

    { section: 'Section D – Practical Testing Knowledge', help: 'There are no perfect answers — we want to see how you think. A few sentences each is enough.' },
    { key: 'q_login_screen', title: 'Explain how you would test an Android login screen.', type: 'paragraph', required: true },
    { key: 'q_test_scenarios', title: 'List at least five possible test scenarios (for the login screen or any app you use).', type: 'paragraph', required: true },
    { key: 'q_bug_report', title: 'What information should a good bug report contain?', type: 'paragraph', required: true },
    { key: 'q_app_crash', title: 'What would you do if an application crashes repeatedly?', type: 'paragraph', required: true },
    { key: 'used_bug_tracker', title: 'Have you used Jira or any bug-tracking tool?', type: 'choice', required: true,
      choices: ['Yes, Jira', 'Yes, another tool', 'No'] },

    { section: 'Section E – Availability' },
    { key: 'joining_date', title: 'Expected joining date', type: 'date', required: true },
    { key: 'hours_per_week', title: 'Hours available per week', type: 'choice', required: true,
      choices: ['Less than 10', '10–15', '15–20', '20–30', 'More than 30'] },
    { key: 'duration_pref', title: 'Internship duration preference', type: 'choice', required: true,
      choices: ['3 months (as offered)', 'Longer than 3 months if possible', 'Less than 3 months'] },
    { key: 'remote_ok', title: 'Are you comfortable working remotely?', type: 'choice', required: true, choices: yesNo },
    { key: 'meetings_ok', title: 'Can you attend online meetings?', type: 'choice', required: true, choices: yesNo },

    { section: 'Section F – Portfolio',
      help: 'Upload your résumé to Google Drive, click Share → "Anyone with the link" → Viewer, and paste the link below.' },
    { key: 'resume_url', title: 'Résumé link (Google Drive or PDF link)', type: 'text', required: true, validate: 'url' },
    { key: 'github', title: 'GitHub profile', type: 'text', required: false, validate: 'url' },
    { key: 'portfolio', title: 'Portfolio link', type: 'text', required: false, validate: 'url' },
    { key: 'project_links', title: 'Relevant project links', type: 'paragraph', required: false, help: 'One link per line.' },

    { section: 'Section G – Declaration',
      help: 'Privacy notice: CodewithTanvir uses the information in this application only for recruitment. ' +
            'It is not sold or shared with third parties. You can ask us to delete it at any time by emailing tanvir@codewithtanvir.in.' },
    { key: 'decl_accurate', title: 'Accuracy', type: 'checkbox', required: true,
      choices: ['I confirm that the information submitted is accurate.'] },
    { key: 'decl_consent', title: 'Consent', type: 'checkbox', required: true,
      choices: ['I consent to CodewithTanvir processing my application information for recruitment purposes.'] },
    { key: 'decl_no_guarantee', title: 'Selection', type: 'checkbox', required: true,
      choices: ['I understand that submitting an application does not guarantee selection.'] },
  ];
}

// ─────────────────────────────── SETUP ────────────────────────────────

function setup() {
  checkConfig_();
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('FORM_ID')) {
    throw new Error('A form was already created (' + props.getProperty('FORM_ID') + '). Run resetSetup() first if you really want a new one.');
  }

  var form = FormApp.create(CONFIG.FORM_TITLE);
  form.setDescription(FORM_DESCRIPTION)
      .setCollectEmail(false)            // we ask for email as a validated question instead (no Google sign-in needed)
      .setAllowResponseEdits(false)
      .setLimitOneResponsePerUser(false) // true would force applicants to sign in to Google
      .setProgressBar(true)
      .setShowLinkToRespondAgain(false)
      .setConfirmationMessage(
        'Thank you — your application has been received! Within a few minutes you will get a confirmation email ' +
        'with your reference ID and a private link to check your application status. ' +
        'Please check your spam folder if you don\'t see it.');

  var keyByItemId = {};
  var first = true;
  questions_().forEach(function (q) {
    if (q.section) {
      if (first) {                           // first section lives on page 1, as a header
        form.addSectionHeaderItem().setTitle(q.section).setHelpText(q.help || '');
        first = false;
      } else {
        form.addPageBreakItem().setTitle(q.section).setHelpText(q.help || '');
      }
      return;
    }
    var item = addItem_(form, q);
    keyByItemId[String(item.getId())] = q.key;
  });

  // Responses spreadsheet
  var ss = SpreadsheetApp.create(CONFIG.FORM_TITLE + ' (Responses)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  var log = ss.insertSheet('Website sync');
  log.appendRow(['Logged at', 'Response ID', 'Applicant email', 'Result', 'Reference ID', 'Details']);
  log.setFrozenRows(1);

  props.setProperties({
    FORM_ID: form.getId(),
    SHEET_ID: ss.getId(),
    KEY_BY_ITEM_ID: JSON.stringify(keyByItemId),
    PENDING: '[]',
  });

  // Triggers: submission → website; retry every 30 min; close at deadline.
  ScriptApp.newTrigger('onFormSubmit').forForm(form).onFormSubmit().create();
  ScriptApp.newTrigger('retryFailedSyncs').timeBased().everyMinutes(30).create();
  var closes = new Date(CONFIG.CLOSES_AT);
  if (closes > new Date()) ScriptApp.newTrigger('closeForm').timeBased().at(closes).create();

  var url = form.getPublishedUrl();
  Logger.log('✅ Form created.');
  Logger.log('Public form link (put this in Vercel as CAREERS_FORM_URL_ANDROID_TESTER_INTERN): ' + url);
  Logger.log('Embed link (used automatically by the website): ' + url + '?embedded=true');
  Logger.log('Edit the form: ' + form.getEditUrl());
  Logger.log('Responses sheet: ' + ss.getUrl());
  Logger.log('Next: run testConnection()');
}

function addItem_(form, q) {
  var item;
  switch (q.type) {
    case 'text':
      item = form.addTextItem();
      var v = null;
      if (q.validate === 'email') v = FormApp.createTextValidation().setHelpText('Enter a valid email address.').requireTextIsEmail().build();
      if (q.validate === 'url') v = FormApp.createTextValidation().setHelpText('Enter a full link starting with https://').requireTextIsUrl().build();
      if (q.validate === 'phone') v = FormApp.createTextValidation().setHelpText('Include your country code, e.g. +91 98765 43210')
        .requireTextMatchesPattern('^\\+[0-9][0-9 ()-]{7,18}$').build();
      if (v) item.setValidation(v);
      break;
    case 'paragraph':
      item = form.addParagraphTextItem();
      break;
    case 'choice':
      item = form.addMultipleChoiceItem().setChoiceValues(q.choices);
      break;
    case 'list':
      item = form.addListItem().setChoiceValues(q.choices);
      break;
    case 'checkbox':
      item = form.addCheckboxItem().setChoiceValues(q.choices);
      if (q.other) item.showOtherOption(true);
      break;
    case 'date':
      item = form.addDateItem();
      break;
    default:
      throw new Error('Unknown question type ' + q.type);
  }
  item.setTitle(q.title).setRequired(!!q.required);
  if (q.help) item.setHelpText(q.help);
  return item;
}

function closeForm() {
  var id = PropertiesService.getScriptProperties().getProperty('FORM_ID');
  if (!id) return;
  FormApp.openById(id).setAcceptingResponses(false)
    .setCustomClosedFormMessage('Applications for the Android Application Tester Intern role closed on 22 December 2026. ' +
      'Thank you for your interest — see current openings at ' + CONFIG.SITE_URL + '/careers');
  Logger.log('Form closed.');
}

/** Deletes this script's triggers and stored IDs (does NOT delete the form or sheet). */
function resetSetup() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  PropertiesService.getScriptProperties().deleteAllProperties();
  Logger.log('Reset done. The old form and sheet still exist in your Drive.');
}

// ───────────────────────────── SUBMISSIONS ─────────────────────────────

function onFormSubmit(e) {
  var response = e && e.response;
  if (!response) return;
  var payload = buildPayload_(response);
  var result = syncToWebsite_(payload);
  if (result.ok) {
    sendConfirmation_(payload.answers.email, payload.answers.full_name, result.body.referenceId, result.body.statusUrl);
  } else {
    queuePending_(response.getId());
    notifyAdminOfFailure_(payload, result);
  }
}

function buildPayload_(response) {
  var keyByItemId = JSON.parse(PropertiesService.getScriptProperties().getProperty('KEY_BY_ITEM_ID') || '{}');
  var answers = {};
  response.getItemResponses().forEach(function (ir) {
    var key = keyByItemId[String(ir.getItem().getId())];
    if (!key) return;                              // question added later by hand → ignored by the website
    var val = ir.getResponse();
    if (Array.isArray(val)) answers[key] = val.map(function (x) { return String(x).slice(0, 500); });
    else answers[key] = String(val == null ? '' : val).trim().slice(0, 10000);
  });
  return {
    formResponseId: response.getId(),
    jobSlug: CONFIG.JOB_SLUG,
    submittedAt: response.getTimestamp().toISOString(),
    answers: answers,
  };
}

function syncToWebsite_(payload) {
  var body = JSON.stringify(payload);
  var lastErr = '';
  for (var attempt = 1; attempt <= 3; attempt++) {
    try {
      var ts = String(Math.floor(Date.now() / 1000));
      var res = UrlFetchApp.fetch(CONFIG.SITE_URL + '/api/careers/webhook', {
        method: 'post',
        contentType: 'application/json',
        payload: body,
        headers: { 'X-CWT-Timestamp': ts, 'X-CWT-Signature': hmacHex_(ts + '.' + body, CONFIG.WEBHOOK_SECRET) },
        muteHttpExceptions: true,
        followRedirects: false,
      });
      var code = res.getResponseCode();
      var text = res.getContentText();
      if (code === 200 || code === 201) {
        var json = JSON.parse(text);
        log_(payload, 'OK' + (json.duplicate ? ' (duplicate)' : ''), json.referenceId, '');
        return { ok: true, body: json };
      }
      lastErr = 'HTTP ' + code + ': ' + text.slice(0, 300);
      if (code >= 400 && code < 500 && code !== 409 && code !== 429) break;   // won't fix itself by retrying
    } catch (err) {
      lastErr = String(err);
    }
    Utilities.sleep(1500 * attempt);
  }
  log_(payload, 'FAILED', '', lastErr);
  return { ok: false, error: lastErr };
}

/** Re-sends submissions that failed earlier. Runs every 30 minutes (trigger), or run it by hand. */
function retryFailedSyncs() {
  var props = PropertiesService.getScriptProperties();
  var pending = JSON.parse(props.getProperty('PENDING') || '[]');
  if (!pending.length) return;
  var form = FormApp.openById(props.getProperty('FORM_ID'));
  var still = [];
  pending.forEach(function (id) {
    try {
      var payload = buildPayload_(form.getResponse(id));
      var result = syncToWebsite_(payload);
      if (result.ok) sendConfirmation_(payload.answers.email, payload.answers.full_name, result.body.referenceId, result.body.statusUrl);
      else still.push(id);
    } catch (err) {
      still.push(id);
    }
  });
  props.setProperty('PENDING', JSON.stringify(still));
}

function queuePending_(id) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var props = PropertiesService.getScriptProperties();
    var pending = JSON.parse(props.getProperty('PENDING') || '[]');
    if (pending.indexOf(id) === -1) pending.push(id);
    props.setProperty('PENDING', JSON.stringify(pending));
  } finally { lock.releaseLock(); }
}

// ─────────────────────────────── EMAIL ────────────────────────────────

function sendConfirmation_(to, fullName, referenceId, statusUrl) {
  if (!to) return;
  var first = String(fullName || '').split(/\s+/)[0] || 'there';
  var subject = 'Application received — Android Application Tester Intern (' + referenceId + ')';
  var text =
    'Hi ' + first + ',\n\n' +
    'Thank you for applying for the Android Application Tester Intern role at CodewithTanvir. We have received your application.\n\n' +
    'Your reference ID: ' + referenceId + '\n' +
    'Check your status any time (private link — do not share): ' + statusUrl + '\n\n' +
    'What happens next: we review all applications after the deadline (22 December 2026) and contact shortlisted candidates by email.\n' +
    'CodewithTanvir never asks for any payment during hiring.\n\n' +
    '— CodewithTanvir Careers\n' + CONFIG.SITE_URL + '/careers';
  var html =
    '<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#111;line-height:1.6">' +
      '<div style="background:#08080a;padding:20px 24px;border-radius:10px 10px 0 0">' +
        '<span style="display:inline-block;background:#5b84ff;color:#08080a;font-weight:700;border-radius:6px;padding:4px 8px;font-family:monospace">&lt;/&gt;</span>' +
        '<span style="color:#f2f2f4;font-weight:700;letter-spacing:2px;margin-left:10px;font-size:14px">CODEWITHTANVIR</span>' +
      '</div>' +
      '<div style="border:1px solid #e5e5e5;border-top:0;padding:24px;border-radius:0 0 10px 10px">' +
        '<p>Hi ' + esc_(first) + ',</p>' +
        '<p>Thank you for applying for the <strong>Android Application Tester Intern</strong> role at CodewithTanvir. We have received your application.</p>' +
        '<p style="background:#f4f6ff;border:1px solid #dfe5ff;border-radius:8px;padding:14px 16px;margin:20px 0">' +
          'Your reference ID<br><strong style="font-family:monospace;font-size:18px;letter-spacing:1px">' + esc_(referenceId) + '</strong></p>' +
        '<p><a href="' + esc_(statusUrl) + '" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600">Check application status</a></p>' +
        '<p style="font-size:13px;color:#555">This link is private to you — please don\'t share it.</p>' +
        '<p><strong>What happens next?</strong> We review all applications after the deadline (22 December 2026) and contact shortlisted candidates by email.</p>' +
        '<p style="font-size:13px;color:#555">CodewithTanvir never asks for any payment during hiring.</p>' +
        '<p>— CodewithTanvir Careers</p>' +
      '</div>' +
    '</div>';
  MailApp.sendEmail({ to: to, subject: subject, body: text, htmlBody: html, name: CONFIG.SENDER_NAME, replyTo: CONFIG.REPLY_TO });
}

function notifyAdminOfFailure_(payload, result) {
  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(),
    subject: '[Careers] Could not sync application from ' + (payload.answers.email || 'unknown'),
    body: 'The application was saved in the Google Sheet but could not be sent to the website yet.\n' +
          'It will be retried automatically every 30 minutes.\n\nError: ' + result.error,
  });
}

// ─────────────────────────────── HELPERS ──────────────────────────────

function hmacHex_(message, secret) {
  var bytes = Utilities.computeHmacSha256Signature(message, secret, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { var v = (b < 0 ? b + 256 : b).toString(16); return v.length === 1 ? '0' + v : v; }).join('');
}

function esc_(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

function log_(payload, result, referenceId, details) {
  try {
    var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
    SpreadsheetApp.openById(id).getSheetByName('Website sync')
      .appendRow([new Date(), payload.formResponseId, payload.answers.email || '', result, referenceId || '', details || '']);
  } catch (err) { Logger.log('Log failed: ' + err); }
}

function checkConfig_() {
  if (!/^https:\/\/[^\s/]+$/.test(CONFIG.SITE_URL) || CONFIG.SITE_URL.indexOf('YOUR-SITE') !== -1)
    throw new Error('Set CONFIG.SITE_URL to your live site, e.g. https://codewithtanvircompany.vercel.app (no trailing slash).');
  if (!CONFIG.WEBHOOK_SECRET || CONFIG.WEBHOOK_SECRET.length < 32 || CONFIG.WEBHOOK_SECRET.indexOf('PASTE') !== -1)
    throw new Error('Set CONFIG.WEBHOOK_SECRET (at least 32 characters, same value as CAREERS_WEBHOOK_SECRET in Vercel).');
}

/** Sends a signed request with an invalid payload: expect HTTP 422 (= signature accepted). 401 means the secrets differ. */
function testConnection() {
  checkConfig_();
  var body = JSON.stringify({ ping: true });
  var ts = String(Math.floor(Date.now() / 1000));
  var res = UrlFetchApp.fetch(CONFIG.SITE_URL + '/api/careers/webhook', {
    method: 'post', contentType: 'application/json', payload: body, muteHttpExceptions: true, followRedirects: false,
    headers: { 'X-CWT-Timestamp': ts, 'X-CWT-Signature': hmacHex_(ts + '.' + body, CONFIG.WEBHOOK_SECRET) },
  });
  var code = res.getResponseCode();
  if (code === 422) Logger.log('✅ Connected: the website accepted the signature.');
  else if (code === 401) Logger.log('❌ Signature rejected — CONFIG.WEBHOOK_SECRET must equal CAREERS_WEBHOOK_SECRET in Vercel (then redeploy).');
  else if (code === 503) Logger.log('❌ Website reachable but SUPABASE_SERVICE_ROLE_KEY is not configured.');
  else Logger.log('❌ Unexpected response ' + code + ': ' + res.getContentText().slice(0, 300));
}
