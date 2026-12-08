# New-lead email alerts

When someone submits the contact form, the lead is saved in Supabase (`contacts`) and the site sends a
signed request to a small Google Apps Script, which emails **you only** (tanvir@codewithtanvir.in).
Nothing is sent to the person who filled in the form. Fixes audit item B-05.

## Setup (about 10 minutes)

1. Make a secret: `openssl rand -hex 32` (or any 64 random characters).
2. Go to script.google.com → New project → paste `apps-script/LeadAlert.gs`.
   Set `CONFIG.SECRET` to the secret. Use the Google account whose Gmail should send the alerts.
3. Run `testAlert()` once and approve the permissions. Check that the sample email arrives.
4. Deploy → New deployment → type **Web app** → Execute as **Me** → Who has access **Anyone** → Deploy.
   Copy the web app URL (ends in `/exec`).
5. In Vercel → Settings → Environment Variables (Production):
   - `LEAD_ALERT_URL` = the web app URL
   - `LEAD_ALERT_SECRET` = the same secret
6. Redeploy. Submit the contact form on the live site and check the alert arrives.

## How it is protected

- HMAC-SHA256 signature over `timestamp.body`; wrong signature → rejected.
- Requests older than 5 minutes are rejected; the same signature is accepted once (10-minute cache).
- If the env vars are missing or the script is down, the form still succeeds (the lead is in Supabase)
  and the error is logged in Vercel.
- The script's URL is not secret on its own, but without the secret nobody can make it send mail.

## After changing the script

Deploy → Manage deployments → edit → **New version**. The URL stays the same.
