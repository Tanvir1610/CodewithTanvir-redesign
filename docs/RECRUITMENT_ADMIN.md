# Recruitment dashboard — /admin/recruitment

Who can open it: signed-in users whose verified email is in `ADMIN_EMAILS` (Vercel env), or whose
Clerk **public metadata** has `{ "role": "admin" }`. Everyone else is redirected; every API call
re-checks admin rights on the server. Also reachable from the dashboard sidebar → **Recruitment**.

## Features
- **Overview**: total applicants and a count per stage (click a card to filter).
- **Search** by name, email or reference ID; **filter** by position and status; **sort** newest/oldest.
- **Application details**: contact info, résumé/LinkedIn/GitHub/portfolio links (open in a new tab),
  every form answer grouped by section, full history.
- **Status** (internal): Submitted → Under Review → Shortlisted → Interview → Selected / Rejected.
  Changing it does **not** notify or show anything to the candidate.
- **Publish to candidate**: the explicit approval step. Only then does the candidate's
  `/application-status` page show the new status (with the candidate-friendly wording, e.g.
  "Rejected" is shown as "Not Selected").
- **Private notes**: visible to admins only, with author and time.
- **Custom stages**: ⚙ button → add a stage (e.g. "Assignment" → candidate sees "Assignment Sent")
  and choose where it goes in the pipeline.
- **Export CSV**: downloads the current filtered list with all answers (opens correctly in Excel /
  Google Sheets; spreadsheet-formula injection is neutralised).

## Security notes
- Data is read and written only by server routes using the service-role key; tables have RLS on with
  no public policies.
- Changes require a JSON request from this site's own origin (CSRF protection).
- Status-link tokens are never sent to the dashboard.
- Résumé and profile links are only clickable if they are `http(s)` links.
