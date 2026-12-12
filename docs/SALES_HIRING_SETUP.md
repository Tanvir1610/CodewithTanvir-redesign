# Sales hiring system — setup & operations guide

One Google Form with two branched tracks, an automated applications spreadsheet, confirmation and admin emails, and the two roles on the website's careers pages.

| Track | Job page | Application ID format |
| --- | --- | --- |
| Sales Executive / Sales Team Lead | `/careers/sales-executive` | `CWT-SE26-XXXX-XXXX` |
| Sales & Business Development Intern | `/careers/sales-bizdev-intern` | `CWT-SI26-XXXX-XXXX` |

Files:

- `apps-script/SalesHiringForm.gs`: the whole Apps Script (form builder, automation, emails).
- `src/lib/jobs.ts`: the two job listings (text, compensation disclosure, form env vars).
- `src/app/careers/page.tsx`, `src/app/careers/[slug]/page.tsx`, `src/components/careers/*`: the responsive careers pages and form embed.
- `docs/embed/careers-sales-embed.html`: a standalone HTML/CSS version of the section, for use outside this Next.js app.

> **Status:** the script has been run against a simulated Google environment (setup, branching, IDs, emails, retries, rebuild safeguards), and the website builds and renders correctly at phone, tablet and desktop widths. It has **not** been run in your Google account yet. The steps below do that.

---

## 1. System architecture

```
                     codewithtanvircompany.vercel.app
   /careers ──▶ role card ──▶ /careers/sales-executive      (iframe: form with position pre-selected)
                         └──▶ /careers/sales-bizdev-intern  (iframe: form with position pre-selected)
                                        │
                                        ▼
   ┌──────────────────────────── Google Form (one form) ────────────────────────────┐
   │ Page 1: Position + Personal information                                         │
   │   ├─ "Sales Executive / Sales Team Lead"  ─▶ SE application ─▶ SE assessment ─▶ SE declarations ─▶ Submit
   │   └─ "Sales & Business Development Intern" ─▶ SI application ─▶ SI assessment ─▶ SI declarations ─▶ Submit
   └─────────────────────────────────────────────────────────────────────────────────┘
                     │ Google writes every answer               │ installable trigger: onFormSubmit
                     ▼                                          ▼
     Spreadsheet ─ "Form Responses 1" (raw)      Apps Script ─ Application ID (unique, idempotent)
                 ─ "Applications" (pipeline) ◀──             ─ row in "Applications" with dropdowns
                 ─ "Summary" (counts)                        ─ email to applicant (ID, position, next steps)
                 ─ "System Log"                              ─ email to ADMIN_EMAIL (details + sheet link)
                                                hourlyMaintenance: recover missed responses + retry emails
```

- The spreadsheet is private to the Google account that runs `setup()`. Nothing is public except the form.
- The website only holds the **public form link**. No emails, keys or tokens are in frontend code.
- This pipeline is independent of the Supabase-based Android-tester pipeline (`apps-script/CareersForm.gs`).

## 2. Apps Script source

The complete source is `apps-script/SalesHiringForm.gs`. Main entry points:

| Function | Run it… | What it does |
| --- | --- | --- |
| `setup` | once, by hand | Creates the form, spreadsheet and triggers, then prints all links. Re-running never creates a second form; it only re-checks triggers and reprints links. |
| `sendTestEmails` | after setup | Sends a sample applicant email and a sample admin email to `ADMIN_EMAIL`. |
| `onFormSubmit` | automatic | Processes each submission. |
| `hourlyMaintenance` | automatic, hourly | Runs `processMissingApplications` and `retryPendingEmails`. |
| `processMissingApplications` | by hand if needed | Adds rows for any responses that have none. |
| `retryPendingEmails` | by hand if needed | Re-sends Pending or Failed emails (max 5 attempts each). |
| `resetAndRebuild` | rarely, guarded | Archives the old form and sheet (nothing is deleted) and builds new ones. |
| `removeTriggers` | to pause automation | Deletes this project's triggers. |

**Optional manifest.** In the Apps Script editor, open ⚙ Project settings → tick *Show "appsscript.json"*, then replace that file with the following. It pins the time zone and limits the permissions to exactly what the script uses:

```json
{
  "timeZone": "Asia/Kolkata",
  "runtimeVersion": "V8",
  "exceptionLogging": "STACKDRIVER",
  "oauthScopes": [
    "https://www.googleapis.com/auth/forms",
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/script.send_mail",
    "https://www.googleapis.com/auth/script.scriptapp"
  ]
}
```

## 3. Setup and configuration (about 10 minutes)

1. Sign in to the Google account that should **own the form and send the emails**. Applicants see this account as the sender.
2. Open <https://script.google.com> → **New project** → rename it `CodewithTanvir Sales Hiring`.
3. Delete the sample code, paste the whole of `apps-script/SalesHiringForm.gs`, and click 💾 **Save**.
4. At the top, in `CONFIG`:
   - **`ADMIN_EMAIL`: enter your real email address.** It is required. `setup` refuses to run until it is a valid address. It is used only for admin notifications and is never shown to applicants.
   - `REPLY_TO` (optional): where applicant replies go. If left empty, replies go to `ADMIN_EMAIL`.
   - Leave `REBUILD_CONFIRMATION` empty.
5. (Optional) Add the `appsscript.json` manifest from section 2.

## 4. Run and authorize

1. In the toolbar function menu choose **`setup`** → **Run**.
2. Google shows **Authorization required** → *Review permissions* → choose the account → **Advanced** → *Go to CodewithTanvir Sales Hiring (unsafe)* → **Allow**. Google shows this warning for every personal script that hasn't been through Google's verification; it is your own code running in your own account. The permissions are: Google Forms, Google Sheets, sending email as you, and managing this script's triggers.
3. Open **Execution log** and copy:
   - **Public form link**
   - **Embed link** (iframe `src`)
   - **Prefilled link – Sales Executive** → for `CAREERS_FORM_URL_SALES_EXECUTIVE`
   - **Prefilled link – Sales Intern** → for `CAREERS_FORM_URL_SALES_INTERN`
   - **Applications spreadsheet** (keep it private)
4. Run **`sendTestEmails`** and check both emails arrive (look in spam too).
5. Optional polish in the Forms editor, which Apps Script cannot set: 🎨 *Customize theme*, then a header image, the CodewithTanvir accent colour (`#5b84ff`) and a font.

If you need the links again, run `setup` again. It prints them and changes nothing.

**Getting the links manually:** open the form → **Send** → 🔗 *link* tab gives the public link (untick *Shorten URL*, because `forms.gle` short links cannot be embedded). The `<>` *embed* tab gives an iframe whose `src` ends in `?embedded=true`. For a prefilled link: ⋮ menu → **Get pre-filled link** → choose the position → **Get link** → *Copy link*.

## 5. How the branching works

| Page | Shown to | Contents |
| --- | --- | --- |
| 1 | everyone | Welcome text · **"Which position are you applying for?"** (first question, required) · Personal information (name, email, mobile, WhatsApp, city, state, country, LinkedIn, portfolio, résumé link) |
| 2 | Sales Executive | Role overview + **commission disclosure** · 22 application questions (education, experience, team management, CRM, Excel rating, approach, commission expectations, availability, joining date) |
| 3 | Sales Executive | Situational assessment (5 questions) |
| 4 | Sales Executive | Declarations: 4 shared + 2 commission statements, **all must be ticked** → **Submit** |
| 5 | Sales Intern | Role overview, internship terms + **exact stipend disclosure** · 19 application questions |
| 6 | Sales Intern | Situational assessment (5 questions) |
| 7 | Sales Intern | Stipend disclosure · Declarations: 4 shared + 3 internship statements, **all must be ticked** → **Submit** |

- The answer to the first question sets "go to section based on answer": Sales Executive → page 2, Sales Intern → page 5.
- Page 5's section break is set to "after the previous section, submit form". Executives therefore submit after page 4 and never see intern pages; interns jump straight to page 5.
- Personal information sits on page 1, together with the position question. This lets both tracks share one set of personal-info columns. A branching question can only route from its own page, so the personal fields can't sit on a separate shared page before the branch.
- Validation: email format; phone numbers (optional `+`, digits/spaces/brackets/dashes, 8–20 characters); full `https://` links for portfolio and résumé; `linkedin.com` links for LinkedIn; minimum lengths on written answers (20–60 characters) to discourage one-word replies; every declaration must be ticked.
- To apply for both roles, a candidate submits the form twice. The second application is flagged in *Internal Notes* only if it's for the same position.

**If you edit the form by hand later:** you can safely reword help text and descriptions. Do **not** change the wording of the two position choices; the script uses that wording to decide the role and the ID prefix. New questions you add by hand are saved in "Form Responses 1" but are not copied to "Applications".

## 6. Spreadsheet structure

| Tab | Purpose |
| --- | --- |
| **Applications** | Your hiring pipeline: one row per application |
| **Summary** | Live counts per position × application status / final decision |
| **Form Responses 1** | Every raw answer, written by Google. Use it for the full answers (filter by email or timestamp). |
| **System Log** | What the script did (latest ~2,000 entries) |

**Applications columns:** Application ID · Timestamp · Candidate Name · Email · Phone · Position · City (city, state, country) · Education · Experience · LinkedIn · Resume · **Application Status** · **Interview Status** · Interview Date · Interview Feedback · **Final Decision** · Internal Notes · WhatsApp · Applicant Email · Admin Email · Response ID

- Dropdowns: Application Status (New, Under Review, Shortlisted, Rejected, On Hold) · Interview Status (Not Scheduled, Scheduled, Completed, No Show, Rescheduled) · Final Decision (Pending, Selected, Rejected, Waitlisted). Interview Date only accepts dates.
- New rows start as **New / Not Scheduled / Pending**.
- Muted colour coding per status, a frozen header and ID column, a filter on every column, and alternating row shading.
- The system columns (ID, Timestamp, email statuses, Response ID) show a warning if someone edits them by hand.
- Answers that start with `=`, `+`, `-` or `@` are stored as plain text, so applicants can't inject spreadsheet formulas.
- **Privacy:** interview feedback and internal notes exist only in this private spreadsheet. Nothing from it is ever emailed to applicants. Share the spreadsheet only with named team members, never with "Anyone with the link".

## 7. Email automation

| Email | To | Contains |
| --- | --- | --- |
| Confirmation | applicant | Name, **Application ID**, position, confirmation of receipt, company name and website, a note that only shortlisted applicants will be contacted, and that no fees are charged |
| Notification | `ADMIN_EMAIL` | Candidate name, Application ID, position, email, phone, submission time (IST), a possible-duplicate note, and a button linking to the spreadsheet |

- Sent from the account that ran `setup`, with the display name *CodewithTanvir Careers*.
- **Quota:** about **100 recipients/day** on a free Gmail account (about 50 applications, since each uses 2) or **1,500/day** on Google Workspace. The script checks the remaining quota before each email. If none is left, it marks the row `Pending (daily email quota reached…)`, and `hourlyMaintenance` sends it after the quota resets. Failures are retried up to 5 times, with the reason in the row.
- Error alerts: if processing a submission fails, `ADMIN_EMAIL` gets an alert. The answers are always safe in "Form Responses 1", and the hourly job recovers the row.

## 8. Website embed: standalone HTML/CSS

`docs/embed/careers-sales-embed.html` is a self-contained *Join our sales team* section with the two role cards from the brief and an embedded form. It is responsive: one column below 760 px, two above, with no horizontal scrolling down to 320 px. Use it on pages outside this Next.js app.

1. Paste the two prefilled links into the `data-form-url` attributes.
2. Copy the section, its style block and its script block into your page. All classes are prefixed `cwt-`.
3. Clicking *Apply* loads the right prefilled form below the cards. On phones, an **Open the form full screen** button appears, because a long form is easier to fill full-screen than inside a scrolling page.

Minimal embed without the cards:

```html
<div style="max-width:880px;margin:0 auto;border:1px solid #24262e;border-radius:14px;overflow:hidden;background:#fff">
  <iframe src="PASTE-EMBED-LINK" title="CodewithTanvir sales hiring application"
          style="display:block;width:100%;height:min(2400px,220vh);min-height:1100px;border:0" loading="lazy">Loading…</iframe>
</div>
<p style="text-align:center"><a href="PASTE-PUBLIC-LINK" target="_blank" rel="noopener">Open the form in a new tab</a></p>
```

## 9. Website integration (this Next.js repo)

The careers system already in this repo now includes both roles, with no new component needed:

- `src/lib/jobs.ts` holds the two `JOBS` entries: summary, responsibilities, skills, eligibility, compensation text and the exact disclosure, card highlights, and the form environment variables. They use **rolling applications** (no `deadline`), so they stay open while `published: true`. Set `published: false` to close a role.
- `/careers` shows responsive role cards: 1 column on phones, 2 on tablets (an odd last card spans the row), and 3 on wide screens, with equal heights.
- `/careers/<slug>` shows the role details, a **Compensation** block with the disclosure, "before you apply" tips, and the embedded form (`ApplicationForm`). The form has loading and timeout fallbacks, an "open in new tab" link, and a full-screen button on phones. The pages also output Google for Jobs `JobPosting` data and appear in the sitemap automatically.

**Connect the form (Vercel → Settings → Environment Variables, Production + Preview), then redeploy:**

| Name | Value |
| --- | --- |
| `CAREERS_FORM_URL_SALES_EXECUTIVE` | Prefilled link – Sales Executive (from the setup log) |
| `CAREERS_FORM_URL_SALES_INTERN` | Prefilled link – Sales Intern |

The plain public link also works, but then the candidate picks the position themselves. Until a variable is set, that job page shows an "email your application" fallback instead of a form.

**Before publishing, check these on the listing in `src/lib/jobs.ts`:**

- `employmentType` for the Sales Executive is set to **Contract** (Google Jobs `CONTRACTOR`), because the brief describes a commission-only role and doesn't say "full-time". Change it to `'Full-time'` / `'FULL_TIME'` if that's accurate.
- `applicantCountries: ['IN']` limits Google Jobs to applicants in India. Add more country codes if you'll hire elsewhere.

## 10. Testing checklist

- [ ] `setup` runs and prints all links. Running it again prints "Already set up" and creates no second form.
- [ ] `sendTestEmails`: both emails arrive and render correctly, including on mobile.
- [ ] Open the **Sales Executive prefilled link**: the position is pre-selected → Next → you see only SE pages → submit.
- [ ] Open the **Sales Intern prefilled link** → you see only SI pages → submit.
- [ ] Try invalid input: an email without `@`, `abc` as a phone number, `www.example.com` (no https) as the résumé, a non-LinkedIn URL, one-word answers, and an unticked declaration. Each should be blocked with a clear message.
- [ ] "Applications" gets 2 rows with IDs `CWT-SE26-…` and `CWT-SI26-…`, defaults New / Not Scheduled / Pending, and both email columns `Sent …`.
- [ ] Submit the SE form again with the same email → the new row's Internal Notes says "Possible duplicate of …".
- [ ] "Summary" counts update. Change a status dropdown → the colour changes.
- [ ] Open the public form link in a private/incognito window → no Google sign-in is required, and there is no "see previous responses" link.
- [ ] Website after setting the env vars: `/careers`, `/careers/sales-executive` and `/careers/sales-bizdev-intern` on a phone (≈375 px), a tablet (≈820 px) and a desktop. The form loads, and on phones the full-screen button appears.
- [ ] Delete test data afterwards: the rows in "Applications" and the responses (Forms → Responses → ⋮ → Delete all responses).

## 11. Deployment and maintenance

- **Deploy the website:** merge the changes, set the two env vars, redeploy on Vercel.
- **Close a role:** set `published: false` in `src/lib/jobs.ts` (the card and job page disappear) and redeploy. To stop all applications, open the form → Responses → turn off *Accepting responses*.
- **Change wording:** edit help text in the Forms editor at any time. Change role text on the website in `src/lib/jobs.ts`.
- **Change or add a question:** prefer editing `formPages_()` in the script and rebuilding (below), because questions added by hand aren't copied to "Applications".
- **Rebuild (rare):** set `REBUILD_CONFIRMATION` to `ARCHIVE OLD FORM AND REBUILD`, and set `ALLOW_REBUILD_WITH_RESPONSES` to `true` only if the current form has responses you've already handled. Run `resetAndRebuild`, then set `REBUILD_CONFIRMATION` back to `''` and **update both env vars on Vercel** (the links change). The old form is closed and kept, with its responses, in your Drive.
- **Weekly:** check the *System Log* tab for `ERROR` lines and the *Applicant Email* column for anything not `Sent`.
- **Data retention:** delete rows for candidates who ask, and periodically delete old responses you no longer need.

## 12. Common errors and troubleshooting

| Symptom | Cause → fix |
| --- | --- |
| `Set CONFIG.ADMIN_EMAIL…` | Enter your real email in `CONFIG`, save, and run again. |
| "This app isn't verified" | Expected for personal scripts: Advanced → Go to … (unsafe) → Allow. |
| `Already set up` but you wanted a new form | `setup` never duplicates. Use `resetAndRebuild` (section 11). |
| `A form was created earlier … cannot be opened` | The form was deleted or ownership changed. Use `resetAndRebuild`. |
| Submissions appear in "Form Responses 1" but not in "Applications" | A trigger was missing or failed. Run `processMissingApplications`, check the triggers (⏰ in the left bar) and re-run `setup` to reinstall them. |
| Email column shows `Pending (daily email quota…)` | Quota reached. These are sent automatically after it resets (`hourlyMaintenance`). |
| `Failed (attempt n): …` | Usually an invalid applicant email. Retried up to 5 times; fix the address in the row and run `retryPendingEmails`. |
| `Unknown position "…"` | The position choices were reworded in the Forms editor. Change them back to the exact text in `ROLES`. |
| Duplicate Execution log lines or emails | Two `onFormSubmit` triggers exist. Re-run `setup`, which removes and re-creates them. |
| Job page shows "The online application form is being set up" | The env var is missing or not a `docs.google.com/forms` link. Set it and redeploy. |
| Embedded form is blank / "refused to connect" | You used a `forms.gle` short link, or the form is restricted to your organisation (Forms → Settings → Responses → turn off *Restrict to users in…*). The page falls back to an "open in new tab" link after 20 s. |
| Applicants are asked to sign in | Something in the form requires sign-in: a file-upload question, *Limit to 1 response*, or an organisation restriction. Remove it. |
| `The "Applications" tab is missing` | The tab was renamed or deleted. Rename it back to `Applications`. Don't insert, delete or reorder its columns either: the script and the Summary formulas rely on them (add your own columns to the right only). |

## Platform limitations

- **No file uploads:** Apps Script cannot create file-upload questions, and Google requires respondents to **sign in to a Google account** to upload files (the files land in the form owner's Drive). That would block applicants without Google accounts and break the embed. So the form asks for a **résumé link**.
- **Forms can't be styled from code:** the theme, colours, header image and fonts are set by hand in the Forms editor.
- **No live branching preview from a URL:** a prefilled link selects the position, but the applicant still clicks *Next* to enter the role pages.
- **Embedded height is fixed:** Google Forms can't report its height to the page, so the iframe has a fixed tall height and scrolls internally. On phones the full-screen button avoids this.
- **Quotas (free Gmail):** about 100 email recipients/day, 90 minutes of trigger runtime/day, and 20 triggers per script. This system uses 2 triggers and well under a second per submission.
