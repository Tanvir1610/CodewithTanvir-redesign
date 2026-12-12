/**
 * CodewithTanvir — Sales Hiring Application (one Google Form, two branched tracks)
 * ===============================================================================
 *   Track A: Sales Executive / Sales Team Lead      → Application IDs  CWT-SE26-XXXX-XXXX
 *   Track B: Sales & Business Development Intern    → Application IDs  CWT-SI26-XXXX-XXXX
 *
 * Full guide: docs/SALES_HIRING_SETUP.md
 *
 * QUICK START
 *   1. Paste this file into a NEW Apps Script project (script.google.com → New project).
 *   2. Fill in CONFIG.ADMIN_EMAIL below with YOUR real email address.
 *   3. Choose  setup  in the function menu → Run → approve the permissions.
 *   4. Open the Execution log and copy the links it prints (form, embed, prefilled role links, sheet).
 *   5. Run  sendTestEmails  to check both email templates arrive.
 *
 * WHAT setup() CREATES (once — re-running it never creates a second form)
 *   - The Google Form with role-based branching, validation and declarations.
 *   - A response spreadsheet with: "Form Responses 1" (raw answers, written by Google),
 *     "Applications" (hiring pipeline), "Summary" (counts) and "System Log".
 *   - Triggers: onFormSubmit (every submission) and hourlyMaintenance (catch-up + email retries).
 *
 * ON EVERY SUBMISSION (onFormSubmit)
 *   - One unique Application ID per response (idempotent: a response is never processed twice).
 *   - A row in "Applications" with dropdowns for status / interview / final decision.
 *   - Confirmation email to the applicant + notification email to ADMIN_EMAIL (quota-aware, retried).
 *
 * PLATFORM LIMITS (see the guide for details)
 *   - Apps Script cannot create file-upload questions, and file uploads force applicants to sign in
 *     to Google. The form asks for a résumé LINK instead.
 *   - Apps Script cannot set the form's colour theme or header image — set those in the Forms editor.
 *   - Email quota: ~100 recipients/day on a free Gmail account, ~1,500 on Google Workspace.
 *     Each application uses 2 (applicant + admin).
 */

// ═══════════════════════════════ CONFIG ═══════════════════════════════
var CONFIG = {
  // REQUIRED. Your real email address. New-application notifications go here.
  // It is never shown to applicants or put in website code.
  ADMIN_EMAIL: '',

  // Optional. Where applicant replies go. Leave '' to use ADMIN_EMAIL.
  REPLY_TO: '',

  COMPANY_NAME: 'CodewithTanvir',
  COMPANY_WEBSITE: 'https://codewithtanvircompany.vercel.app/',
  SENDER_NAME: 'CodewithTanvir Careers',
  TIME_ZONE: 'Asia/Kolkata',

  FORM_TITLE: 'CodewithTanvir | Sales Hiring Application',
  SPREADSHEET_NAME: 'CodewithTanvir | Sales Hiring — Applications',

  // Safeguard for resetAndRebuild(). Leave EMPTY in normal use.
  // To rebuild, set it to exactly:  ARCHIVE OLD FORM AND REBUILD
  REBUILD_CONFIRMATION: '',
  // resetAndRebuild() refuses to run if the current form already has responses, unless this is true.
  ALLOW_REBUILD_WITH_RESPONSES: false,
};
// ═══════════════════════════════════════════════════════════════════════

var REBUILD_PHRASE = 'ARCHIVE OLD FORM AND REBUILD';

var ROLES = {
  SE: { code: 'SE', label: 'Sales Executive / Sales Team Lead' },
  SI: { code: 'SI', label: 'Sales & Business Development Intern' },
};

var SHEETS = { APPS: 'Applications', SUMMARY: 'Summary', LOG: 'System Log' };

/** Columns of the "Applications" tab. Code looks columns up by name, so the order can change here. */
var APP_COLUMNS = [
  'Application ID', 'Timestamp', 'Candidate Name', 'Email', 'Phone', 'Position', 'City',
  'Education', 'Experience', 'LinkedIn', 'Resume',
  'Application Status', 'Interview Status', 'Interview Date', 'Interview Feedback', 'Final Decision', 'Internal Notes',
  'WhatsApp', 'Applicant Email', 'Admin Email', 'Response ID',
];
var SYSTEM_COLUMNS = ['Application ID', 'Timestamp', 'Applicant Email', 'Admin Email', 'Response ID'];

var DROPDOWNS = {
  'Application Status': ['New', 'Under Review', 'Shortlisted', 'Rejected', 'On Hold'],
  'Interview Status': ['Not Scheduled', 'Scheduled', 'Completed', 'No Show', 'Rescheduled'],
  'Final Decision': ['Pending', 'Selected', 'Rejected', 'Waitlisted'],
};
var DEFAULTS = { 'Application Status': 'New', 'Interview Status': 'Not Scheduled', 'Final Decision': 'Pending' };

/** Status colours (background, text). Muted, readable, no yellow-heavy palette. */
var STATUS_COLOURS = {
  'New': ['#e8eefc', '#1d3a8a'], 'Under Review': ['#e6f4fa', '#0b5874'], 'Shortlisted': ['#e3f5e8', '#1b6b34'],
  'Rejected': ['#fbe9e9', '#9b1c1c'], 'On Hold': ['#efeff2', '#4b4b55'],
  'Scheduled': ['#e6f4fa', '#0b5874'], 'Completed': ['#e3f5e8', '#1b6b34'], 'No Show': ['#fbe9e9', '#9b1c1c'],
  'Rescheduled': ['#f1eafb', '#5b2a91'], 'Selected': ['#d4efdc', '#14532d'], 'Waitlisted': ['#f1eafb', '#5b2a91'],
};

var EMAIL_MAX_ATTEMPTS = 5;
var ID_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // 31 symbols; no 0/O, 1/I/L confusion

// ═══════════════════════════ FORM CONTENT ═════════════════════════════

var FORM_DESCRIPTION =
  'Thank you for your interest in joining CodewithTanvir.\n\n' +
  'We are hiring motivated individuals for our Sales Executive / Sales Team Lead and Sales & Business Development Intern positions.\n\n' +
  'Please complete the application carefully. Shortlisted candidates may be contacted for an online interview.\n\n' +
  'Company Website: https://codewithtanvircompany.vercel.app/\n\n' +
  'There are no application or registration fees.';

var SE_COMPENSATION =
  'COMPENSATION — COMMISSION-BASED\n' +
  'This position follows a commission-based compensation model. There is no fixed monthly salary. ' +
  'The final commission percentage, eligible revenue, payment conditions, attribution rules and payment schedule ' +
  'will be agreed in writing before onboarding.';

var SI_COMPENSATION =
  'COMPENSATION — PERFORMANCE-BASED STIPEND\n' +
  'This is a performance-based internship opportunity. A stipend will be provided based on measurable performance, ' +
  'contribution, and verified business outcomes. Stipend eligibility and calculation will be communicated transparently ' +
  'before onboarding. There is no guaranteed fixed monthly stipend unless separately agreed in writing.';

var SE_OVERVIEW =
  'ROLE OVERVIEW\n' +
  'We are looking for an experienced Sales Executive who can lead and coordinate our sales team, develop business ' +
  'opportunities, manage client relationships, and drive revenue for CodewithTanvir. This is not just an individual sales ' +
  'role — you will manage Sales Interns, coordinate prospecting, monitor performance and help the company acquire new clients.\n\n' +
  'YOU WILL: lead and coordinate the sales team (including Sales Interns) · identify B2B clients, startups and businesses · ' +
  'build sales strategies and acquisition plans · generate opportunities for web, mobile, UI/UX and AI solutions · ' +
  'run sales discussions, proposals, negotiations and follow-ups · maintain pipelines and client databases · track leads, ' +
  'meetings, conversions and revenue · coordinate client requirements with the development team · prepare sales reports.\n\n' +
  'ELIGIBILITY: minimum 1 year of relevant sales or business development experience · graduate preferred · team ' +
  'coordination/management experience preferred · IT services, software, SaaS, agency or tech-sales experience is an ' +
  'advantage · comfortable managing a remote sales team.\n\n' + SE_COMPENSATION;

var SI_OVERVIEW =
  'ROLE OVERVIEW\n' +
  'We are looking for motivated Sales & Business Development Interns who can identify potential clients, generate qualified ' +
  'leads, introduce CodewithTanvir\'s services and help the company acquire new business. The primary responsibility is lead ' +
  'generation and client acquisition support.\n\n' +
  'YOU WILL: research businesses, startups and entrepreneurs · generate qualified leads via LinkedIn, directories and online ' +
  'research · introduce our services and make outbound calls · understand basic client needs, budget and expectations · ' +
  'schedule meetings with the Sales Executive or Founder · follow up with prospects · keep call records, lead databases and ' +
  'CRM / Google Sheets up to date · submit daily or weekly activity reports.\n\n' +
  'INTERNSHIP TERMS: 2–3 months · fully remote · flexible hours · Sales & Business Development department · no application ' +
  'fee · no registration fee.\n\n' +
  'ELIGIBILITY: freshers and students welcome (BBA, B.Com, BBM, MBA or any other degree) · graduates of any discipline · ' +
  'prior sales, telecalling or customer-interaction experience preferred but not mandatory · internet access and comfortable ' +
  'communicating online.\n\n' + SI_COMPENSATION;

var YES_NO = ['Yes', 'No'];

/**
 * The whole form as data. Each page becomes a Google Forms section.
 *   { header: '...' }            → a section header inside the page (visual grouping only)
 *   { key, title, type, ... }    → a question. key = internal name used by the script.
 * Types: text, paragraph, choice (radio), list (dropdown), checkbox, scale, date.
 * validate: email | url | phone | linkedin   minLength: n (paragraph)   exactly: n (checkbox, all must be ticked)
 */
function formPages_() {
  return [
    {
      id: 'START',
      items: [
        { key: 'position', title: 'Which position are you applying for?', type: 'choice', required: true,
          choices: [ROLES.SE.label, ROLES.SI.label], branch: true,
          help: 'You will only see the questions for the position you choose. To apply for both, submit the form twice.' },

        { header: 'Personal Information', help: 'How we can reach you. We never ask for ID numbers, bank details or passwords.' },
        { key: 'full_name', title: 'Full Name', type: 'text', required: true },
        { key: 'email', title: 'Professional Email Address', type: 'text', required: true, validate: 'email',
          help: 'Your confirmation and Application ID will be sent here.' },
        { key: 'mobile', title: 'Mobile Number', type: 'text', required: true, validate: 'phone',
          help: 'Include your country code, e.g. +91 98765 43210' },
        { key: 'whatsapp', title: 'WhatsApp Number', type: 'text', required: true, validate: 'phone',
          help: 'Include your country code. Enter the same number again if it is your mobile number.' },
        { key: 'city', title: 'Current City', type: 'text', required: true },
        { key: 'state', title: 'State', type: 'text', required: true },
        { key: 'country', title: 'Country', type: 'text', required: true },
        { key: 'linkedin', title: 'LinkedIn Profile URL', type: 'text', required: true, validate: 'linkedin',
          help: 'e.g. https://www.linkedin.com/in/your-name' },
        { key: 'portfolio', title: 'Portfolio URL (optional)', type: 'text', required: false, validate: 'url' },
        { key: 'resume_url', title: 'Resume URL', type: 'text', required: true, validate: 'url',
          help: 'Upload your résumé to Google Drive, click Share → General access → "Anyone with the link" (Viewer), and paste the link. A Dropbox or other public PDF link also works.' },
      ],
    },

    // ───────────────────────── TRACK A — SALES EXECUTIVE ─────────────────────────
    {
      id: 'SE_APP', role: 'SE',
      title: 'Sales Executive / Sales Team Lead — Application',
      help: SE_OVERVIEW,
      items: [
        { header: 'Education' },
        { key: 'se_qualification', title: 'Highest Educational Qualification', type: 'list', required: true,
          choices: ['12th / Higher Secondary', 'Diploma', 'Bachelor\'s degree', 'Master\'s degree / MBA', 'Doctorate', 'Other'] },
        { key: 'se_university', title: 'University / College Name', type: 'text', required: true },
        { key: 'se_grad_year', title: 'Graduation Year', type: 'list', required: true, choices: gradYears_(2026, 1990, false) },

        { header: 'Sales Experience' },
        { key: 'se_years', title: 'Total Years of Sales Experience', type: 'list', required: true,
          choices: ['Less than 1 year', '1–2 years', '2–3 years', '3–5 years', '5–8 years', 'More than 8 years'] },
        { key: 'se_prev_company', title: 'Previous Company / Organization', type: 'text', required: true },
        { key: 'se_prev_title', title: 'Previous Job Title', type: 'text', required: true },
        { key: 'se_b2b', title: 'Describe your B2B sales experience.', type: 'paragraph', required: true, minLength: 40 },
        { key: 'se_it_sales', title: 'Have you previously sold IT services, software, SaaS, web development, or digital solutions?',
          type: 'choice', required: true, choices: ['Yes', 'No', 'Some exposure'] },
        { key: 'se_managed_team', title: 'Have you managed or supervised a sales team?', type: 'choice', required: true, choices: YES_NO },
        { key: 'se_team_size', title: 'How many people have you managed?', type: 'list', required: true,
          choices: ['None', '1–2', '3–5', '6–10', '11–20', 'More than 20'] },
        { key: 'se_team_exp', title: 'Describe your team management experience.', type: 'paragraph', required: true,
          help: 'If you have not managed a team yet, describe how you have coordinated or mentored others.', minLength: 20 },
        { key: 'se_targets', title: 'Have you worked with sales targets?', type: 'choice', required: true, choices: YES_NO },
        { key: 'se_achievements', title: 'What were your previous sales achievements or measurable results?', type: 'paragraph',
          required: true, minLength: 20, help: 'e.g. revenue closed, target attainment %, deals won, team growth.' },
        { key: 'se_crm', title: 'Which CRM platforms have you used?', type: 'checkbox', required: true, other: true,
          choices: ['Zoho CRM', 'HubSpot', 'Salesforce', 'Pipedrive', 'Freshsales', 'Google Sheets / Excel as CRM', 'None yet'] },
        { key: 'se_excel', title: 'Rate your MS Excel / Google Sheets skills.', type: 'scale', required: true, low: 'Beginner', high: 'Expert' },

        { header: 'Sales & Leadership Approach' },
        { key: 'se_gen_clients', title: 'How would you generate clients for a web and software development company?',
          type: 'paragraph', required: true, minLength: 40 },
        { key: 'se_motivate', title: 'How would you manage and motivate a team of Sales Interns?', type: 'paragraph', required: true, minLength: 40 },
        { key: 'se_underperformer', title: 'How would you handle a team member who consistently fails to achieve targets?',
          type: 'paragraph', required: true, minLength: 40 },

        { header: 'Compensation & Availability', help: SE_COMPENSATION },
        { key: 'se_commission', title: 'What is your expected commission percentage or commission structure?', type: 'paragraph',
          required: true, help: 'Describe what you would consider fair (e.g. a % of collected revenue, tiers, team override). Final terms are agreed in writing before onboarding.' },
        { key: 'se_commission_freq', title: 'How frequently would you prefer commission payments?', type: 'choice', required: true, other: true,
          choices: ['Per closed deal, after the client payment is received', 'Monthly', 'Quarterly', 'Open to discussion'] },
        { key: 'se_commission_ok', title: 'Are you comfortable with commission-based compensation without a guaranteed fixed monthly salary?',
          type: 'choice', required: true, choices: ['Yes', 'No', 'I would like to discuss this'] },
        { key: 'se_availability', title: 'What is your availability?', type: 'choice', required: true,
          choices: ['Immediately', 'Within 15 days', 'Within 30 days', 'Within 60 days', 'More than 60 days'] },
        { key: 'se_join_date', title: 'Expected joining date', type: 'date', required: true },
      ],
    },
    {
      id: 'SE_ASSESS', role: 'SE',
      title: 'Situational Sales Assessment — Sales Executive',
      help: 'Five short practical questions. There are no perfect answers — we want to see how you think and communicate. ' +
            'A focused paragraph for each is enough; please write your own answers.',
      items: [
        { key: 'se_a1', title: 'You are asked to generate business for a web development company. Describe your 30-day sales strategy.', type: 'paragraph', required: true, minLength: 60 },
        { key: 'se_a2', title: 'How would you identify and qualify a business that needs a website or mobile application?', type: 'paragraph', required: true, minLength: 40 },
        { key: 'se_a3', title: 'How would you manage five Sales Interns with different performance levels?', type: 'paragraph', required: true, minLength: 40 },
        { key: 'se_a4', title: 'A prospect is interested but says the service is too expensive. How would you handle the objection?', type: 'paragraph', required: true, minLength: 40 },
        { key: 'se_a5', title: 'Which metrics would you use to measure sales team performance?', type: 'paragraph', required: true, minLength: 30 },
      ],
    },
    {
      id: 'SE_DECL', role: 'SE',
      title: 'Terms & Declarations — Sales Executive',
      help: 'Privacy: your information is used only for recruitment at CodewithTanvir. It is not sold or shared with third parties.',
      items: [
        { key: 'se_declarations', title: 'Declarations — Sales Executive / Sales Team Lead', type: 'checkbox', required: true, exactlyAll: true,
          help: 'Please tick every statement to submit your application.',
          choices: [
            'I confirm that the information provided is accurate.',
            'I understand that shortlisted candidates may be contacted for an online interview.',
            'I understand that this is a remote opportunity.',
            'I understand that CodewithTanvir does not charge application or registration fees.',
            'I understand that this position follows a commission-based compensation model.',
            'I understand that commission terms must be agreed upon in writing before onboarding.',
          ] },
      ],
    },

    // ───────────────────────── TRACK B — SALES INTERN ─────────────────────────
    {
      id: 'SI_APP', role: 'SI',
      title: 'Sales & Business Development Intern — Application',
      help: SI_OVERVIEW,
      items: [
        { header: 'Education' },
        { key: 'si_qualification', title: 'Current Educational Qualification', type: 'list', required: true,
          choices: ['12th / Higher Secondary', 'Diploma', 'BBA', 'B.Com', 'BBM', 'BA', 'B.Sc', 'B.Tech / B.E.', 'BCA', 'MBA', 'Other Bachelor\'s degree', 'Other Master\'s degree', 'Other'] },
        { key: 'si_college', title: 'College / University Name', type: 'text', required: true },
        { key: 'si_year', title: 'Current Year of Study or Graduation Year', type: 'list', required: true,
          choices: ['1st year', '2nd year', '3rd year', '4th year', '5th year'].concat(gradYears_(2026, 2015, true)) },

        { header: 'Experience & Skills' },
        { key: 'si_prior_exp', title: 'Have you previously worked in sales, telecalling, lead generation, or customer support?',
          type: 'choice', required: true, choices: YES_NO },
        { key: 'si_prior_desc', title: 'If yes, describe your experience.', type: 'paragraph', required: false,
          help: 'Role, organisation, duration and what you did. Leave blank if not applicable.' },
        { key: 'si_languages', title: 'Which languages can you speak?', type: 'checkbox', required: true, other: true,
          choices: ['English', 'Hindi', 'Gujarati', 'Telugu', 'Tamil', 'Kannada'] },
        { key: 'si_english', title: 'Rate your English communication skills.', type: 'scale', required: true, low: 'Basic', high: 'Fluent' },
        { key: 'si_calls_ok', title: 'Are you comfortable making outbound calls?', type: 'choice', required: true, choices: ['Yes', 'No', 'Willing to learn'] },
        { key: 'si_intro_ok', title: 'Are you comfortable introducing company services to business owners?', type: 'choice', required: true, choices: ['Yes', 'No', 'Willing to learn'] },
        { key: 'si_linkedin_prospecting', title: 'Have you used LinkedIn for prospecting?', type: 'choice', required: true, choices: YES_NO },
        { key: 'si_crm', title: 'Have you used Zoho CRM or another CRM?', type: 'choice', required: true,
          choices: ['Yes, Zoho CRM', 'Yes, another CRM', 'No'] },
        { key: 'si_excel', title: 'Rate your MS Excel / Google Sheets skills.', type: 'scale', required: true, low: 'Beginner', high: 'Expert' },

        { header: 'Approach' },
        { key: 'si_find_five', title: 'How would you find five potential clients for a web development company?', type: 'paragraph', required: true, minLength: 40 },
        { key: 'si_no_reply', title: 'How would you respond if a potential client does not reply?', type: 'paragraph', required: true, minLength: 30 },

        { header: 'Availability' },
        { key: 'si_hours', title: 'How many hours can you contribute daily?', type: 'choice', required: true,
          choices: ['1–2 hours', '2–4 hours', '4–6 hours', 'More than 6 hours'] },
        { key: 'si_days', title: 'How many days per week are you available?', type: 'list', required: true,
          choices: ['1–2 days', '3–4 days', '5 days', '6–7 days'] },
        { key: 'si_equipment', title: 'Do you have a laptop or desktop and reliable internet access?', type: 'choice', required: true,
          choices: ['Yes, both', 'Laptop/desktop, but unreliable internet', 'Reliable internet, but no laptop/desktop', 'Neither'] },
        { key: 'si_start', title: 'When can you start?', type: 'date', required: true },
        { key: 'si_why', title: 'Why do you want to join CodewithTanvir?', type: 'paragraph', required: true, minLength: 30 },
      ],
    },
    {
      id: 'SI_ASSESS', role: 'SI',
      title: 'Situational Sales Assessment — Sales Intern',
      help: 'Five short practical questions. There are no perfect answers — we want to see how you think and communicate. ' +
            'A few sentences each is enough; please write your own answers.',
      items: [
        { key: 'si_a1', title: 'Find five potential businesses that might need a website, mobile application, or digital solution. Explain how you would identify them.', type: 'paragraph', required: true, minLength: 60 },
        { key: 'si_a2', title: 'Write a short introduction message to a business owner explaining CodewithTanvir\'s services.', type: 'paragraph', required: true, minLength: 60,
          help: 'CodewithTanvir offers full-stack development, web & app development, UI/UX design and AI-powered solutions.' },
        { key: 'si_a3', title: 'A prospect says they are not interested. How would you respond professionally?', type: 'paragraph', required: true, minLength: 30 },
        { key: 'si_a4', title: 'What information should be recorded after every sales call?', type: 'paragraph', required: true, minLength: 30 },
        { key: 'si_a5', title: 'How would you qualify a lead before scheduling a meeting?', type: 'paragraph', required: true, minLength: 30 },
      ],
    },
    {
      id: 'SI_DECL', role: 'SI',
      title: 'Terms & Declarations — Sales Intern',
      help: SI_COMPENSATION + '\n\nPrivacy: your information is used only for recruitment at CodewithTanvir. It is not sold or shared with third parties.',
      items: [
        { key: 'si_declarations', title: 'Declarations — Sales & Business Development Intern', type: 'checkbox', required: true, exactlyAll: true,
          help: 'Please tick every statement to submit your application.',
          choices: [
            'I confirm that the information provided is accurate.',
            'I understand that shortlisted candidates may be contacted for an online interview.',
            'I understand that this is a remote opportunity.',
            'I understand that CodewithTanvir does not charge application or registration fees.',
            'I understand that this is a 2–3 month remote internship.',
            'I understand that the stipend is performance-based and is not guaranteed as a fixed monthly amount.',
            'I understand that stipend eligibility and calculation will be communicated before onboarding.',
          ] },
      ],
    },
  ];
}

/** Years from `from` down to `to`. Students may pick a future graduation year, so interns get +4 years. */
function gradYears_(from, to, includeFuture) {
  var years = [];
  var top = includeFuture ? from + 4 : from;
  for (var y = top; y >= to; y--) years.push(String(y));
  years.push('Before ' + to);
  return years;
}

// ═══════════════════════════════ SETUP ════════════════════════════════

/**
 * Creates the form, spreadsheet and triggers. Safe to re-run: if a form already exists it only
 * re-checks the triggers and prints the links again — it never creates a duplicate form.
 */
function setup() {
  validateConfig_();
  var props = PropertiesService.getScriptProperties();
  var existingFormId = props.getProperty('FORM_ID');

  if (existingFormId) {
    var existing;
    try {
      existing = FormApp.openById(existingFormId);
    } catch (err) {
      throw new Error('A form was created earlier (' + existingFormId + ') but cannot be opened now (deleted or no access). ' +
        'To start over, follow "Reset and rebuild" in docs/SALES_HIRING_SETUP.md.');
    }
    var existingSs = SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
    installTriggers_(existing);
    Logger.log('ℹ️ Already set up — nothing new was created. Triggers re-checked.');
    printLinks_(existing, existingSs);
    return;
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) throw new Error('Setup is already running in another window. Wait for it to finish.');
  try {
    var built = buildForm_();
    var ss = buildSpreadsheet_(built.form);

    props.setProperties({
      FORM_ID: built.form.getId(),
      SHEET_ID: ss.getId(),
      KEY_BY_ITEM_ID: JSON.stringify(built.keyByItemId),
      POSITION_ITEM_ID: String(built.positionItemId),
    });

    installTriggers_(built.form);
    logEvent_('INFO', 'setup', 'Form and spreadsheet created', built.form.getId());
    Logger.log('✅ Setup complete.');
    printLinks_(built.form, ss);
  } finally {
    lock.releaseLock();
  }
}

function buildForm_() {
  var form = FormApp.create(CONFIG.FORM_TITLE);
  form.setTitle(CONFIG.FORM_TITLE)
      .setDescription(FORM_DESCRIPTION)
      .setCollectEmail(false)             // email is a validated question instead, so no Google sign-in is needed
      .setLimitOneResponsePerUser(false)  // true would force applicants to sign in to Google
      .setAllowResponseEdits(false)
      .setPublishingSummary(false)        // applicants can NEVER see other applicants' answers or charts
      .setShowLinkToRespondAgain(false)
      .setProgressBar(true)
      .setConfirmationMessage(
        'Thank you — your application has been received!\n\n' +
        'A confirmation email with your Application ID is on its way to the email address you entered ' +
        '(please check your spam folder too). Only shortlisted applicants will be contacted.\n\n' +
        'CodewithTanvir never charges application or registration fees.');

  var keyByItemId = {};
  var pageBreaks = {};
  var positionItem = null;

  formPages_().forEach(function (page) {
    if (page.id !== 'START') {
      var pb = form.addPageBreakItem().setTitle(page.title).setHelpText(page.help || '');
      pageBreaks[page.id] = pb;
    }
    page.items.forEach(function (q) {
      if (q.header) {
        var h = form.addSectionHeaderItem().setTitle(q.header);
        if (q.help) h.setHelpText(q.help);
        return;
      }
      var item = addQuestion_(form, q);
      keyByItemId[String(item.getId())] = q.key;
      if (q.branch) positionItem = item;
    });
  });

  // Branching: the position answer decides which track opens after page 1.
  positionItem.setChoices([
    positionItem.createChoice(ROLES.SE.label, pageBreaks.SE_APP),
    positionItem.createChoice(ROLES.SI.label, pageBreaks.SI_APP),
  ]);
  // After the last Sales Executive page, submit instead of continuing into the intern pages.
  // (setGoToPage on a page break = where to go when the PREVIOUS page is finished.)
  pageBreaks.SI_APP.setGoToPage(FormApp.PageNavigationType.SUBMIT);

  return { form: form, keyByItemId: keyByItemId, positionItemId: positionItem.getId() };
}

function addQuestion_(form, q) {
  var item;
  switch (q.type) {
    case 'text':
      item = form.addTextItem();
      var v = textValidation_(q.validate);
      if (v) item.setValidation(v);
      break;
    case 'paragraph':
      item = form.addParagraphTextItem();
      if (q.minLength) {
        item.setValidation(FormApp.createParagraphTextValidation()
          .setHelpText('Please write at least ' + q.minLength + ' characters.')
          .requireTextLengthGreaterThanOrEqualTo(q.minLength).build());
      }
      break;
    case 'choice':
      item = form.addMultipleChoiceItem().setChoiceValues(q.choices);
      if (q.other) item.showOtherOption(true);
      break;
    case 'list':
      item = form.addListItem().setChoiceValues(q.choices);
      break;
    case 'checkbox':
      item = form.addCheckboxItem().setChoiceValues(q.choices);
      if (q.other) item.showOtherOption(true);
      if (q.exactlyAll) {
        item.setValidation(FormApp.createCheckboxValidation()
          .setHelpText('Please tick all ' + q.choices.length + ' statements.')
          .requireSelectExactly(q.choices.length).build());
      }
      break;
    case 'scale':
      item = form.addScaleItem().setBounds(1, 5).setLabels(q.low || '', q.high || '');
      break;
    case 'date':
      item = form.addDateItem().setIncludesYear(true);
      break;
    default:
      throw new Error('Unknown question type "' + q.type + '" for ' + q.key);
  }
  item.setTitle(q.title).setRequired(!!q.required);
  if (q.help) item.setHelpText(q.help);
  return item;
}

function textValidation_(kind) {
  var b = FormApp.createTextValidation();
  switch (kind) {
    case 'email':
      return b.setHelpText('Enter a valid email address, e.g. name@example.com').requireTextIsEmail().build();
    case 'url':
      return b.setHelpText('Enter a full link starting with https://').requireTextIsUrl().build();
    case 'linkedin':
      return b.setHelpText('Enter your LinkedIn profile link, e.g. https://www.linkedin.com/in/your-name')
        .requireTextMatchesPattern('^https?://([A-Za-z]{2,3}\\.)?[Ll]inked[Ii]n\\.com/.+').build();
    case 'phone':
      // Digits with optional +country code, spaces, brackets or dashes. 8–15 digits overall.
      return b.setHelpText('Enter a valid phone number with country code, e.g. +91 98765 43210')
        .requireTextMatchesPattern('^\\+?[0-9][0-9 ()-]{6,18}[0-9]$').build();
    default:
      return null;
  }
}

function buildSpreadsheet_(form) {
  var ss = SpreadsheetApp.create(CONFIG.SPREADSHEET_NAME);
  ss.setSpreadsheetTimeZone(CONFIG.TIME_ZONE);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  SpreadsheetApp.flush();

  // Remove the empty default "Sheet1" (the linked "Form Responses 1" tab is created by Google).
  ss.getSheets().forEach(function (sh) {
    if (!sh.getFormUrl() && sh.getName() === 'Sheet1' && ss.getSheets().length > 1) ss.deleteSheet(sh);
  });

  var apps = ss.insertSheet(SHEETS.APPS, 0);
  formatApplicationsSheet_(apps);
  buildSummarySheet_(ss.insertSheet(SHEETS.SUMMARY, 1));
  var log = ss.insertSheet(SHEETS.LOG);
  log.appendRow(['Time', 'Level', 'Function', 'Message', 'Details']);
  log.getRange(1, 1, 1, 5).setFontWeight('bold').setBackground('#111318').setFontColor('#ffffff');
  log.setFrozenRows(1);
  log.setColumnWidths(1, 5, 180);
  log.setColumnWidth(4, 360).setColumnWidth(5, 420);
  ss.setActiveSheet(apps);
  return ss;
}

function formatApplicationsSheet_(sh) {
  var n = APP_COLUMNS.length;
  if (sh.getMaxRows() < 1000) sh.insertRowsAfter(sh.getMaxRows(), 1000 - sh.getMaxRows());
  if (sh.getMaxColumns() > n) sh.deleteColumns(n + 1, sh.getMaxColumns() - n);

  var header = sh.getRange(1, 1, 1, n);
  header.setValues([APP_COLUMNS]).setFontWeight('bold').setFontColor('#ffffff').setBackground('#111318')
        .setVerticalAlignment('middle').setWrap(true);
  sh.setRowHeight(1, 36);
  sh.setFrozenRows(1);
  sh.setFrozenColumns(1);

  var widths = {
    'Application ID': 170, 'Timestamp': 150, 'Candidate Name': 170, 'Email': 210, 'Phone': 140, 'Position': 230,
    'City': 160, 'Education': 220, 'Experience': 220, 'LinkedIn': 200, 'Resume': 200, 'Application Status': 140,
    'Interview Status': 140, 'Interview Date': 120, 'Interview Feedback': 260, 'Final Decision': 120,
    'Internal Notes': 280, 'WhatsApp': 140, 'Applicant Email': 150, 'Admin Email': 150, 'Response ID': 160,
  };
  APP_COLUMNS.forEach(function (name, i) { sh.setColumnWidth(i + 1, widths[name] || 140); });

  var body = sh.getRange(2, 1, sh.getMaxRows() - 1, n);
  body.setVerticalAlignment('top').setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sh.getRange(2, col_('Timestamp'), sh.getMaxRows() - 1, 1).setNumberFormat('dd mmm yyyy, hh:mm AM/PM');
  sh.getRange(2, col_('Interview Date'), sh.getMaxRows() - 1, 1).setNumberFormat('dd mmm yyyy');
  sh.getRange(2, col_('Application ID'), sh.getMaxRows() - 1, 1).setFontFamily('Roboto Mono').setFontWeight('bold');
  ['Interview Feedback', 'Internal Notes'].forEach(function (c) {
    sh.getRange(2, col_(c), sh.getMaxRows() - 1, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
  });

  applyValidation_(sh, 2, sh.getMaxRows() - 1);

  // Conditional formatting for the three status columns.
  var rules = [];
  Object.keys(DROPDOWNS).forEach(function (c) {
    var range = sh.getRange(2, col_(c), sh.getMaxRows() - 1, 1);
    DROPDOWNS[c].forEach(function (value) {
      var colours = STATUS_COLOURS[value];
      if (!colours) return;
      rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(value)
        .setBackground(colours[0]).setFontColor(colours[1]).setBold(true).setRanges([range]).build());
    });
  });
  sh.setConditionalFormatRules(rules);

  sh.getRange(2, 1, sh.getMaxRows() - 1, n).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false);
  sh.getRange(1, 1, sh.getMaxRows(), n).createFilter();

  // System-managed columns: warn (not block) before anyone edits them by hand.
  SYSTEM_COLUMNS.forEach(function (c) {
    sh.getRange(2, col_(c), sh.getMaxRows() - 1, 1).protect()
      .setDescription('Filled automatically by the hiring script — edit with care').setWarningOnly(true);
  });
}

function applyValidation_(sh, startRow, numRows) {
  Object.keys(DROPDOWNS).forEach(function (c) {
    sh.getRange(startRow, col_(c), numRows, 1).setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(DROPDOWNS[c], true).setAllowInvalid(false).build());
  });
  sh.getRange(startRow, col_('Interview Date'), numRows, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false)
      .setHelpText('Enter a date, e.g. 15/01/2027').build());
}

function buildSummarySheet_(sh) {
  var a = "'" + SHEETS.APPS + "'!";
  var pos = a + 'F:F', app = a + 'L:L', fin = a + 'P:P';
  // Column letters above must match APP_COLUMNS (Position=F, Application Status=L, Final Decision=P).
  if (col_('Position') !== 6 || col_('Application Status') !== 12 || col_('Final Decision') !== 16) {
    throw new Error('Summary formulas need updating: APP_COLUMNS order changed.');
  }
  var rows = [['Status', ROLES.SE.label, ROLES.SI.label, 'Total']];
  rows.push(['All applications',
    '=COUNTIF(' + pos + ',"' + ROLES.SE.label + '")', '=COUNTIF(' + pos + ',"' + ROLES.SI.label + '")', '=SUM(B2:C2)']);
  DROPDOWNS['Application Status'].forEach(function (s) {
    var r = rows.length + 1;
    rows.push(['Application: ' + s,
      '=COUNTIFS(' + pos + ',"' + ROLES.SE.label + '",' + app + ',"' + s + '")',
      '=COUNTIFS(' + pos + ',"' + ROLES.SI.label + '",' + app + ',"' + s + '")', '=SUM(B' + r + ':C' + r + ')']);
  });
  DROPDOWNS['Final Decision'].forEach(function (s) {
    var r = rows.length + 1;
    rows.push(['Final: ' + s,
      '=COUNTIFS(' + pos + ',"' + ROLES.SE.label + '",' + fin + ',"' + s + '")',
      '=COUNTIFS(' + pos + ',"' + ROLES.SI.label + '",' + fin + ',"' + s + '")', '=SUM(B' + r + ':C' + r + ')']);
  });
  sh.getRange(1, 1, rows.length, 4).setValues(rows);
  sh.getRange(1, 1, 1, 4).setFontWeight('bold').setFontColor('#ffffff').setBackground('#111318');
  sh.getRange(2, 1, 1, 4).setFontWeight('bold');
  sh.setColumnWidth(1, 220).setColumnWidths(2, 3, 230);
  sh.setFrozenRows(1);
}

/** Removes and re-creates this project's triggers so there is never more than one of each. */
function installTriggers_(form) {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    var h = t.getHandlerFunction();
    if (h === 'onFormSubmit' || h === 'hourlyMaintenance') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('onFormSubmit').forForm(form).onFormSubmit().create();
  ScriptApp.newTrigger('hourlyMaintenance').timeBased().everyHours(1).create();
}

function printLinks_(form, ss) {
  var url = form.getPublishedUrl();
  var props = PropertiesService.getScriptProperties();
  var positionItem = form.getItemById(Number(props.getProperty('POSITION_ITEM_ID'))).asMultipleChoiceItem();
  var prefill = function (label) {
    return form.createResponse().withItemResponse(positionItem.createResponse(label)).toPrefilledUrl();
  };
  Logger.log('──────── LINKS ────────');
  Logger.log('Public form link:  ' + url);
  Logger.log('Embed link (iframe src):  ' + url + (url.indexOf('?') === -1 ? '?' : '&') + 'embedded=true');
  Logger.log('Prefilled link — Sales Executive (Vercel: CAREERS_FORM_URL_SALES_EXECUTIVE):  ' + prefill(ROLES.SE.label));
  Logger.log('Prefilled link — Sales Intern   (Vercel: CAREERS_FORM_URL_SALES_INTERN):     ' + prefill(ROLES.SI.label));
  Logger.log('Edit the form:  ' + form.getEditUrl());
  Logger.log('Applications spreadsheet (private — do not share publicly):  ' + ss.getUrl());
}

// ═══════════════════════════ SUBMISSIONS ══════════════════════════════

/** Installable trigger: runs on every form submission. */
function onFormSubmit(e) {
  if (!e || !e.response) {
    Logger.log('onFormSubmit runs automatically on each submission. To test, submit the live form.');
    return;
  }
  try {
    processResponse_(e.response, 'onFormSubmit');
  } catch (err) {
    logEvent_('ERROR', 'onFormSubmit', String(err && err.message || err), e.response.getId());
    notifyAdminOfError_('Processing a new application failed', err, e.response.getId());
    // The answers are still safe in "Form Responses 1"; hourlyMaintenance retries automatically.
  }
}

/**
 * Turns one form response into one "Applications" row with one Application ID, then sends emails.
 * Idempotent: a response ID that already has a row is skipped.
 */
function processResponse_(response, source) {
  var responseId = response.getId();
  var sh = appsSheet_();
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  var appId, rowValues;
  try {
    var data = readColumns_(sh, ['Application ID', 'Email', 'Position', 'Response ID']);
    if (data['Response ID'].indexOf(responseId) !== -1) {
      logEvent_('INFO', source, 'Response already processed — skipped', responseId);
      return null;
    }

    var a = mapAnswers_(response);
    var role = roleFromPosition_(a.position);
    var when = response.getTimestamp();
    appId = generateApplicationId_(role.code, when, data['Application ID']);

    // Flag (don't block) repeat applications for the same position from the same email.
    var notes = '';
    var email = String(a.email || '').toLowerCase();
    for (var i = 0; i < data['Email'].length; i++) {
      if (String(data['Email'][i]).toLowerCase() === email && data['Position'][i] === role.label) {
        notes = '⚠ Possible duplicate of ' + data['Application ID'][i];
        break;
      }
    }

    var values = {
      'Application ID': appId,
      'Timestamp': when,
      'Candidate Name': a.full_name,
      'Email': a.email,
      'Phone': a.mobile,
      'Position': role.label,
      'City': [a.city, a.state, a.country].filter(Boolean).join(', '),
      'Education': role.code === 'SE'
        ? join_([a.se_qualification, a.se_university, a.se_grad_year && 'Grad ' + a.se_grad_year])
        : join_([a.si_qualification, a.si_college, a.si_year]),
      'Experience': role.code === 'SE'
        ? join_([a.se_years, a.se_prev_title && a.se_prev_company ? a.se_prev_title + ' @ ' + a.se_prev_company : a.se_prev_title,
                 a.se_managed_team === 'Yes' ? 'Managed ' + a.se_team_size : 'No team management'])
        : join_(['Prior sales/support: ' + (a.si_prior_exp || '—'), 'Calls: ' + (a.si_calls_ok || '—')]),
      'LinkedIn': a.linkedin,
      'Resume': a.resume_url,
      'Application Status': DEFAULTS['Application Status'],
      'Interview Status': DEFAULTS['Interview Status'],
      'Interview Date': '',
      'Interview Feedback': '',
      'Final Decision': DEFAULTS['Final Decision'],
      'Internal Notes': notes,
      'WhatsApp': a.whatsapp,
      'Applicant Email': 'Pending',
      'Admin Email': 'Pending',
      'Response ID': responseId,
    };
    rowValues = values;
    sh.appendRow(APP_COLUMNS.map(function (c) { return safeCell_(values[c]); }));
    var row = sh.getLastRow();
    if (row > sh.getMaxRows() - 50) {             // keep dropdowns/formatting ahead of new rows
      sh.insertRowsAfter(sh.getMaxRows(), 500);
      applyValidation_(sh, row + 1, sh.getMaxRows() - row);
    }
    SpreadsheetApp.flush();
    logEvent_('INFO', source, 'Application recorded ' + appId, responseId);
  } finally {
    lock.releaseLock();
  }

  sendEmailsForRow_(appId, rowValues);
  return appId;
}

/** Maps a FormResponse to { key: answer } using the item IDs stored at setup. */
function mapAnswers_(response) {
  var keyByItemId = JSON.parse(PropertiesService.getScriptProperties().getProperty('KEY_BY_ITEM_ID') || '{}');
  var out = {};
  response.getItemResponses().forEach(function (ir) {
    var key = keyByItemId[String(ir.getItem().getId())];
    if (!key) return;                               // a question added later by hand: kept in the raw sheet only
    var v = ir.getResponse();
    out[key] = Array.isArray(v) ? v.join(', ') : String(v == null ? '' : v).trim();
  });
  return out;
}

function roleFromPosition_(position) {
  if (position === ROLES.SE.label) return ROLES.SE;
  if (position === ROLES.SI.label) return ROLES.SI;
  throw new Error('Unknown position "' + position + '". Was the first question\'s wording changed in the Forms editor?');
}

/**
 * Readable, collision-resistant ID: CWT-<ROLE><YY>-XXXX-XXXX.
 * 8 symbols from a 31-letter alphabet ≈ 852 billion combinations, drawn from a SHA-256 of a fresh UUID
 * (unbiased rejection sampling), and checked against every existing ID while holding the script lock.
 */
function generateApplicationId_(roleCode, when, existingIds) {
  var yy = Utilities.formatDate(when || new Date(), CONFIG.TIME_ZONE, 'yy');
  var taken = {};
  (existingIds || []).forEach(function (id) { taken[id] = true; });
  for (var attempt = 0; attempt < 20; attempt++) {
    var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
      Utilities.getUuid() + '|' + Date.now() + '|' + attempt, Utilities.Charset.UTF_8);
    var s = '';
    for (var i = 0; i < bytes.length && s.length < 8; i++) {
      var b = bytes[i] & 0xff;
      if (b < 248) s += ID_ALPHABET.charAt(b % 31);   // 248 = 31 × 8 → no modulo bias
    }
    if (s.length < 8) continue;
    var id = 'CWT-' + roleCode + yy + '-' + s.slice(0, 4) + '-' + s.slice(4);
    if (!taken[id]) return id;
  }
  throw new Error('Could not generate a unique Application ID after 20 attempts.');
}

// ═══════════════════════════════ EMAIL ════════════════════════════════

/** Sends whichever of the two emails is still pending for this application, and records the result. */
function sendEmailsForRow_(appId, v) {
  var jobs = [
    { col: 'Applicant Email', send: function () { sendApplicantEmail_(v); } },
    { col: 'Admin Email', send: function () { sendAdminEmail_(v); } },
  ];
  jobs.forEach(function (job) {
    var status = String(v[job.col] || 'Pending');
    if (status.indexOf('Sent') === 0) return;
    var attempts = (status.match(/attempt (\d+)/) || [0, 0])[1] * 1;
    if (attempts >= EMAIL_MAX_ATTEMPTS) return;
    var result;
    if (MailApp.getRemainingDailyQuota() < 1) {
      result = 'Pending (daily email quota reached — retries hourly)';
    } else {
      try {
        job.send();
        result = 'Sent ' + Utilities.formatDate(new Date(), CONFIG.TIME_ZONE, 'dd MMM, HH:mm');
      } catch (err) {
        result = 'Failed (attempt ' + (attempts + 1) + '): ' + String(err && err.message || err).slice(0, 180);
        logEvent_('WARN', 'sendEmailsForRow_', job.col + ' failed for ' + appId, String(err));
      }
    }
    setCellById_(appId, job.col, result);
  });
}

function sendApplicantEmail_(v) {
  var first = String(v['Candidate Name'] || '').trim().split(/\s+/)[0] || 'there';
  var site = CONFIG.COMPANY_WEBSITE;
  var subject = 'Application received — ' + v['Position'] + ' (' + v['Application ID'] + ')';
  var text =
    'Hi ' + first + ',\n\n' +
    'Thank you for applying to ' + CONFIG.COMPANY_NAME + '. We have received your application.\n\n' +
    'Application ID: ' + v['Application ID'] + '\n' +
    'Position: ' + v['Position'] + '\n\n' +
    'Please keep your Application ID for future reference. Our team reviews every application; only shortlisted ' +
    'applicants will be contacted for the next step (an online interview).\n\n' +
    CONFIG.COMPANY_NAME + ' never charges application or registration fees.\n\n' +
    '— ' + CONFIG.SENDER_NAME + '\n' + site;
  var html = emailShell_(
    '<p style="margin:0 0 14px">Hi ' + esc_(first) + ',</p>' +
    '<p style="margin:0 0 18px">Thank you for applying to <strong>' + esc_(CONFIG.COMPANY_NAME) + '</strong>. We have received your application.</p>' +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#f4f6ff;border:1px solid #dfe5ff;border-radius:10px;margin:0 0 20px">' +
      '<tr><td style="padding:16px 18px">' +
        '<div style="font-size:12px;color:#555;text-transform:uppercase;letter-spacing:1px">Application ID</div>' +
        '<div style="font-family:Consolas,Menlo,monospace;font-size:19px;font-weight:700;letter-spacing:1px;margin:4px 0 12px">' + esc_(v['Application ID']) + '</div>' +
        '<div style="font-size:12px;color:#555;text-transform:uppercase;letter-spacing:1px">Position</div>' +
        '<div style="font-size:15px;font-weight:600;margin-top:4px">' + esc_(v['Position']) + '</div>' +
      '</td></tr></table>' +
    '<p style="margin:0 0 14px">Please keep your Application ID for future reference. Our team reviews every application; ' +
      '<strong>only shortlisted applicants will be contacted</strong> for the next step (an online interview).</p>' +
    '<p style="margin:0 0 20px;font-size:13px;color:#555">' + esc_(CONFIG.COMPANY_NAME) + ' never charges application or registration fees.</p>' +
    '<p style="margin:0">— ' + esc_(CONFIG.SENDER_NAME) + '<br><a href="' + esc_(site) + '" style="color:#3559d6">' + esc_(site.replace(/^https?:\/\//, '').replace(/\/$/, '')) + '</a></p>');
  MailApp.sendEmail({
    to: v['Email'], subject: subject, body: text, htmlBody: html,
    name: CONFIG.SENDER_NAME, replyTo: CONFIG.REPLY_TO || CONFIG.ADMIN_EMAIL,
  });
}

function sendAdminEmail_(v) {
  var props = PropertiesService.getScriptProperties();
  var sheetUrl = SpreadsheetApp.openById(props.getProperty('SHEET_ID')).getUrl();
  var when = v['Timestamp'] instanceof Date
    ? Utilities.formatDate(v['Timestamp'], CONFIG.TIME_ZONE, 'dd MMM yyyy, hh:mm a') + ' IST'
    : String(v['Timestamp']);
  var fields = [
    ['Candidate', v['Candidate Name']], ['Application ID', v['Application ID']], ['Position', v['Position']],
    ['Email', v['Email']], ['Phone', v['Phone']], ['Submitted', when],
  ];
  var subject = '[New application] ' + (v['Position'] === ROLES.SE.label ? 'Sales Executive' : 'Sales Intern') +
    ' — ' + v['Candidate Name'] + ' (' + v['Application ID'] + ')';
  var text = fields.map(function (f) { return f[0] + ': ' + f[1]; }).join('\n') +
    (v['Internal Notes'] ? '\nNote: ' + v['Internal Notes'] : '') + '\n\nOpen the spreadsheet: ' + sheetUrl;
  var html = emailShell_(
    '<p style="margin:0 0 16px;font-size:16px;font-weight:600">New application received</p>' +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:0 0 18px">' +
    fields.map(function (f) {
      return '<tr><td style="padding:8px 0;border-bottom:1px solid #eee;color:#555;width:130px;font-size:13px">' + esc_(f[0]) +
             '</td><td style="padding:8px 0;border-bottom:1px solid #eee;font-size:14px;font-weight:600">' + esc_(f[1]) + '</td></tr>';
    }).join('') + '</table>' +
    (v['Internal Notes'] ? '<p style="margin:0 0 16px;color:#9b1c1c;font-size:13px">' + esc_(v['Internal Notes']) + '</p>' : '') +
    '<p style="margin:0"><a href="' + esc_(sheetUrl) + '" style="display:inline-block;background:#111318;color:#fff;text-decoration:none;padding:11px 18px;border-radius:8px;font-weight:600">Open the applications sheet</a></p>');
  MailApp.sendEmail({ to: CONFIG.ADMIN_EMAIL, subject: subject, body: text, htmlBody: html, name: CONFIG.SENDER_NAME });
}

function emailShell_(inner) {
  return '<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#111;line-height:1.6">' +
    '<div style="background:#08080a;padding:18px 22px;border-radius:12px 12px 0 0">' +
      '<span style="display:inline-block;background:#5b84ff;color:#08080a;font-weight:700;border-radius:6px;padding:3px 8px;font-family:monospace">&lt;/&gt;</span>' +
      '<span style="color:#f2f2f4;font-weight:700;letter-spacing:2px;margin-left:10px;font-size:14px">CODEWITHTANVIR</span>' +
    '</div>' +
    '<div style="border:1px solid #e5e5e5;border-top:0;padding:24px 22px;border-radius:0 0 12px 12px">' + inner + '</div>' +
    '<p style="text-align:center;font-size:12px;color:#888;margin:14px 0 0">Code. Design. Strategy. Growth.</p>' +
  '</div>';
}

function notifyAdminOfError_(what, err, ref) {
  try {
    if (MailApp.getRemainingDailyQuota() < 1) return;
    MailApp.sendEmail({
      to: CONFIG.ADMIN_EMAIL, name: CONFIG.SENDER_NAME,
      subject: '[Hiring form] ' + what,
      body: what + '.\n\nReference: ' + (ref || '—') + '\nError: ' + String(err && err.stack || err) +
            '\n\nThe applicant\'s answers are safe in the "Form Responses 1" tab. The hourly maintenance job retries ' +
            'automatically; you can also run processMissingApplications from the Apps Script editor.',
    });
  } catch (e) { Logger.log('Could not send error email: ' + e); }
}

// ═══════════════════════════ MAINTENANCE ══════════════════════════════

/** Hourly trigger: records any responses that were missed, then retries pending/failed emails. */
function hourlyMaintenance() {
  try { processMissingApplications(); } catch (err) { logEvent_('ERROR', 'hourlyMaintenance', 'Catch-up failed', String(err)); }
  try { retryPendingEmails(); } catch (err) { logEvent_('ERROR', 'hourlyMaintenance', 'Email retry failed', String(err)); }
}

/** Finds form responses with no row in "Applications" (e.g. a trigger failed) and processes them. */
function processMissingApplications() {
  var props = PropertiesService.getScriptProperties();
  var form = FormApp.openById(props.getProperty('FORM_ID'));
  var done = {};
  readColumns_(appsSheet_(), ['Response ID'])['Response ID'].forEach(function (id) { done[id] = true; });
  var fixed = 0;
  form.getResponses().forEach(function (r) {
    if (done[r.getId()]) return;
    try { if (processResponse_(r, 'processMissingApplications')) fixed++; }
    catch (err) { logEvent_('ERROR', 'processMissingApplications', String(err && err.message || err), r.getId()); }
  });
  if (fixed) Logger.log('Recovered ' + fixed + ' application(s).');
  else Logger.log('Nothing missing — every response has an application row.');
}

/** Retries emails marked Pending/Failed (up to EMAIL_MAX_ATTEMPTS each). */
function retryPendingEmails() {
  var sh = appsSheet_();
  var last = sh.getLastRow();
  if (last < 2) return;
  var rows = sh.getRange(2, 1, last - 1, APP_COLUMNS.length).getValues();
  rows.forEach(function (r) {
    var v = {};
    APP_COLUMNS.forEach(function (c, i) { v[c] = r[i]; });
    if (!v['Application ID']) return;
    // Skip very recent rows: onFormSubmit may still be sending their emails.
    if (v['Timestamp'] instanceof Date && Date.now() - v['Timestamp'].getTime() < 10 * 60 * 1000) return;
    var pending = [v['Applicant Email'], v['Admin Email']].some(function (s) { return String(s).indexOf('Sent') !== 0; });
    if (pending) sendEmailsForRow_(v['Application ID'], v);
  });
}

/** Sends a sample applicant email and admin email to ADMIN_EMAIL so you can check both templates. */
function sendTestEmails() {
  validateConfig_();
  if (!PropertiesService.getScriptProperties().getProperty('SHEET_ID')) throw new Error('Run setup() first.');
  var sample = {
    'Application ID': generateApplicationId_('SE', new Date(), []), 'Timestamp': new Date(),
    'Candidate Name': 'Test Applicant', 'Email': CONFIG.ADMIN_EMAIL, 'Phone': '+91 90000 00000',
    'Position': ROLES.SE.label, 'Internal Notes': '',
  };
  sendApplicantEmail_(sample);
  sendAdminEmail_(sample);
  Logger.log('✅ Two test emails sent to ' + CONFIG.ADMIN_EMAIL + '. Remaining quota today: ' + MailApp.getRemainingDailyQuota());
}

// ═══════════════════════ RESET / REBUILD (guarded) ═════════════════════

/**
 * Archives the current form + spreadsheet (nothing is deleted) and builds fresh ones.
 * Safeguards: CONFIG.REBUILD_CONFIRMATION must equal the exact phrase, and the current form must have
 * zero responses unless CONFIG.ALLOW_REBUILD_WITH_RESPONSES is true.
 * After a rebuild the form links change — update the website environment variables.
 */
function resetAndRebuild() {
  if (CONFIG.REBUILD_CONFIRMATION !== REBUILD_PHRASE) {
    throw new Error('Safety check: set CONFIG.REBUILD_CONFIRMATION to "' + REBUILD_PHRASE + '" to confirm, save, then run again.');
  }
  validateConfig_();
  var props = PropertiesService.getScriptProperties();
  var formId = props.getProperty('FORM_ID');
  if (formId) {
    var form = FormApp.openById(formId);
    var count = form.getResponses().length;
    if (count > 0 && !CONFIG.ALLOW_REBUILD_WITH_RESPONSES) {
      throw new Error('Safety check: the current form has ' + count + ' response(s). Set CONFIG.ALLOW_REBUILD_WITH_RESPONSES ' +
        'to true if you really want to archive it and start a new one. Nothing was changed.');
    }
    form.setAcceptingResponses(false)
        .setCustomClosedFormMessage('This application form has been replaced. Please apply via ' + CONFIG.COMPANY_WEBSITE)
        .setTitle('[ARCHIVED] ' + CONFIG.FORM_TITLE);
    try { SpreadsheetApp.openById(props.getProperty('SHEET_ID')).rename('[ARCHIVED] ' + CONFIG.SPREADSHEET_NAME); } catch (e) { /* sheet already gone */ }
    Logger.log('Archived old form ' + formId + ' (closed, kept in your Drive with its responses).');
  }
  removeTriggers();
  props.deleteAllProperties();
  setup();
  Logger.log('⚠️ Now set CONFIG.REBUILD_CONFIRMATION back to \'\' and update the form links on your website.');
}

/** Deletes this project's triggers only (form and sheet keep working as files, but no automation runs). */
function removeTriggers() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  Logger.log('All triggers removed. Run setup() to reinstall them.');
}

// ═══════════════════════════════ HELPERS ══════════════════════════════

function validateConfig_() {
  var email = String(CONFIG.ADMIN_EMAIL || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || /@example\.|your-?(real-)?email/i.test(email)) {
    throw new Error('Set CONFIG.ADMIN_EMAIL at the top of the script to YOUR real email address, then save and run again.');
  }
  if (CONFIG.REPLY_TO && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONFIG.REPLY_TO)) {
    throw new Error('CONFIG.REPLY_TO must be a valid email address or empty.');
  }
}

function appsSheet_() {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw new Error('Not set up yet — run setup() first.');
  var sh = SpreadsheetApp.openById(id).getSheetByName(SHEETS.APPS);
  if (!sh) throw new Error('The "' + SHEETS.APPS + '" tab is missing. Do not rename or delete it.');
  return sh;
}

function col_(name) {
  var i = APP_COLUMNS.indexOf(name);
  if (i === -1) throw new Error('Unknown column ' + name);
  return i + 1;
}

/** Reads whole columns (below the header) by name → { name: [values] }. */
function readColumns_(sh, names) {
  var out = {};
  var last = sh.getLastRow();
  names.forEach(function (n) {
    out[n] = last < 2 ? [] : sh.getRange(2, col_(n), last - 1, 1).getValues().map(function (r) { return String(r[0]); });
  });
  return out;
}

/** Updates one cell in the row whose Application ID matches (robust to sorting/filtering). */
function setCellById_(appId, column, value) {
  var sh = appsSheet_();
  var cell = sh.getRange(2, col_('Application ID'), Math.max(sh.getLastRow() - 1, 1), 1)
    .createTextFinder(appId).matchEntireCell(true).findNext();
  if (cell) sh.getRange(cell.getRow(), col_(column)).setValue(value);
}

/** Prevents spreadsheet formula injection: text starting with = + - @ is stored as plain text. */
function safeCell_(v) {
  if (v instanceof Date || typeof v === 'number' || typeof v === 'boolean') return v;
  var s = String(v == null ? '' : v);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function join_(parts) {
  return parts.filter(function (p) { return p && String(p).trim(); }).join(' · ');
}

function esc_(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/** Writes to the Execution log and to the "System Log" tab (kept to the latest ~2,000 rows). */
function logEvent_(level, fn, message, details) {
  Logger.log('[' + level + '] ' + fn + ': ' + message + (details ? ' — ' + details : ''));
  try {
    var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
    if (!id) return;
    var sh = SpreadsheetApp.openById(id).getSheetByName(SHEETS.LOG);
    if (!sh) return;
    sh.appendRow([new Date(), level, fn, safeCell_(message), safeCell_(details || '')]);
    if (sh.getLastRow() > 2000) sh.deleteRows(2, 500);
  } catch (err) {
    Logger.log('Could not write to System Log: ' + err);
  }
}
