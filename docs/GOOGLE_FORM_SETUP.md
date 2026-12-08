# Google Form + Supabase setup (Phases C & D)

Time needed: ~15 minutes. You need: the Vercel project, the Supabase project, and a Google account that will own the form and
send the confirmation emails (replies go to `tanvir@codewithtanvir.in`).

## 1. Create the database tables (Supabase)

Supabase → **SQL Editor** → New query → paste the contents of
`supabase/migrations/003_recruitment.sql` → **Run**.
It only creates new tables (`job_applications`, `recruitment_stages`, `application_notes`,
`application_status_history`) — existing data is not touched. Running it twice is safe.

## 2. Create the shared secret (Vercel)

Generate a random secret — in WSL:

```bash
openssl rand -hex 32
```

Vercel → Settings → Environment Variables (Production + Preview):

| Name | Value |
| --- | --- |
| `CAREERS_WEBHOOK_SECRET` | the 64-character value you just generated |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → `service_role` (from Phase A) |

Redeploy.

## 3. Create the form (Google Apps Script)

1. Signed in to the Google account that should own the form and send confirmations (for example your Gmail, with replies going to tanvir@codewithtanvir.in), open <https://script.google.com> → **New project**.
   Rename it "CodewithTanvir Careers Form".
2. Delete the sample code, paste the whole of `apps-script/CareersForm.gs`, press **Save** (💾).
3. At the top, fill in `CONFIG`:
   - `SITE_URL`: your live site, e.g. `https://codewithtanvircompany.vercel.app` (no trailing `/`)
   - `WEBHOOK_SECRET`: the same value as `CAREERS_WEBHOOK_SECRET`
4. In the toolbar function menu choose **setup** → **Run**.
   Google asks for permission ("Review permissions" → choose the account →
   *Advanced* → *Go to CodewithTanvir Careers Form (unsafe)* → **Allow**). This warning appears for
   every personal script; it is your own code running in your own account.
   The script needs: Forms and Sheets (create the form / sheet), external requests (send to your
   website), send email as you (confirmation emails), and triggers.
5. Open **Execution log**. Copy the **Public form link**.
6. Choose **testConnection** → **Run**. You should see `✅ Connected`.
   - `❌ Signature rejected` → the two secrets differ (fix, redeploy Vercel, run again).
   - `❌ … SUPABASE_SERVICE_ROLE_KEY is not configured` → add it in Vercel and redeploy.

## 4. Show the form on the website

Vercel → Environment Variables → add
`CAREERS_FORM_URL_ANDROID_TESTER_INTERN` = the public form link from step 3.5 → **Redeploy**.
The job page `/careers/android-tester-intern` now embeds the form (and keeps an "open in new tab" link).

## 5. Do a real test

Submit the form yourself (from the job page). Within a minute:
- the response appears in the Google Sheet,
- the **Website sync** tab shows `OK` and a reference ID,
- you receive the confirmation email with the reference ID and a private status link,
- the row exists in Supabase → Table Editor → `job_applications`.

Delete the test row afterwards (Supabase → `job_applications` → row → Delete) and the response
in Google Forms (Responses → ⋮ → delete).

## How it works

```
Applicant ─▶ Google Form ─▶ Google Sheet (backup copy of every answer)
                 │ onFormSubmit (Apps Script)
                 ▼  HMAC-signed POST
        /api/careers/webhook ─▶ Supabase job_applications  (reference ID + hashed status token)
                 │ returns reference ID + private link
                 ▼
        Confirmation email (reply-to tanvir@codewithtanvir.in)
                 ▼
        /application-status?ref=…&token=…   (or reference ID + email lookup)
```

- **Security**: requests are signed (HMAC-SHA256) and expire after 5 minutes; tables have RLS on
  with no public access; status tokens are stored only as SHA-256 hashes; reference IDs are random
  (not sequential); the status page is `noindex` and shows no personal details beyond first name.
- **Reliability**: if the website is down, the response stays in the Sheet, is marked `FAILED`,
  you get an email, and it is retried automatically every 30 minutes (or run `retryFailedSyncs`).
  A response delivered twice never creates two applications.
- **Candidate status**: candidates only see a status after an admin *publishes* it (Phase E).
  Recruiter-only stages and notes are never shown.
- **Deadline**: the form stops accepting responses on 22 Dec 2026, 11:59 pm IST automatically.
- **Résumés**: Apps Script can't create file-upload questions (and they would force applicants to
  sign in to Google), so the form asks for a Google Drive link instead.
- **Gmail limits**: a free Gmail account can send about 100 emails/day from Apps Script.

## Changing the form later

You can edit wording in Google Forms freely. If you **add** a question by hand it is kept in the
Sheet but not sent to the website. Don't delete the existing questions — the website relies on
name, email and résumé link.
