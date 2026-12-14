# New-lead email alerts

When someone submits the contact form, the lead is saved in Supabase (`contacts`) and the site sends a
signed request to a small Google Apps Script, which emails **you only** (tanvir@codewithtanvir.in).
Nothing is sent to the person who filled in the form. Fixes audit item B-05.

## Setup (about 10 minutes)

1. Make a secret: `openssl rand -hex 32` (or any 64 random characters).
2. Go to script.google.com → New project → paste `apps-script/LeadAlert.gs`.
   Set `CONFIG.SECRET` to the secret. Use the Google account whose Gmail should send the alerts.
3. Run `testAlert()` once and approve the permissions. Check that the sample email arrives.
4. Deploy → New deployment → type **Web app** → Execute as **Me** → Who has access **Anyone**
   (not "Anyone with Google account") → Deploy. Copy the web app URL (ends in `/exec`).
   Open it in a private browser window: you should see `{"ok":true,...,"secretSet":true}`.
   A Google sign-in page means the access setting is wrong.
5. The live site runs on **Hostinger** (not Vercel). In hPanel → Websites → codewithtanvir.in →
   the Node.js app → Environment variables, add:
   - `LEAD_ALERT_URL` = the web app URL
   - `LEAD_ALERT_SECRET` = the same secret
6. Redeploy / restart the app so it picks up the variables.
7. Test delivery from your machine: put the same two lines in `.env.local` (git-ignored) and run
   `npm run lead-alert:test`. It prints exactly what the script answered.
8. Submit the contact form on the live site and check the alert arrives (look in Spam the first time).

## When an alert does not arrive

The server log (Hostinger → the app's logs) now has one line per submission:

| Log line | Meaning | Fix |
|---|---|---|
| `Lead alert accepted by Apps Script` | Gmail accepted it | Check the inbox of `OWNER_EMAIL`, Spam, and Gmail → Sent of the script's account |
| `NOT sent (not_configured)` | Env vars missing on the host | Step 5–6 |
| `NOT sent (rejected): … signature` | Secrets differ | Make `CONFIG.SECRET` and `LEAD_ALERT_SECRET` identical, deploy a new version |
| `NOT sent (rejected): … secret not set` | Placeholder still in the script | Step 2, then deploy a new version |
| `NOT sent (rejected): … send failed` | Gmail refused (authorisation or daily quota) | Run `testAlert()` in the editor and approve |
| `NOT sent (not_json)` | Not public, or wrong URL | Step 4 |
| `NOT sent (timeout)` | Script took over 15 s | Usually transient; the email may still arrive |

## How it is protected

- HMAC-SHA256 signature over `timestamp.body`; wrong signature → rejected.
- Requests older than 5 minutes are rejected; the same signature is accepted once (10-minute cache).
- If the env vars are missing or the script is down, the form still succeeds (the lead is in Supabase)
  and the reason is logged on the host.
- The script's URL is not secret on its own, but without the secret nobody can make it send mail.

## After changing the script

Deploy → Manage deployments → edit → **New version**. The URL stays the same.
