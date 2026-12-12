# Careers portal

- Listing page: `/careers` · Job pages: `/careers/<slug>`
- All job data lives in `src/lib/jobs.ts`. Only add details that are confirmed — optional fields left out are not shown.
- Pages re-render hourly, so a role switches to "Applications closed" automatically after its `deadline` (end of day, IST).
- Each job page outputs Google for Jobs `JobPosting` structured data.

## Connect the Google Form

1. Create the form (Phase C provides a script that builds it for you).
2. In Google Forms click **Send → link icon**, copy the long link (`https://docs.google.com/forms/d/e/…/viewform`). Short `forms.gle` links work but can't be embedded.
3. In Vercel → Settings → Environment Variables add
   `CAREERS_FORM_URL_ANDROID_TESTER_INTERN = <that link>` (Production + Preview), then redeploy.

Until the variable is set, the job page shows an "email your application" fallback instead of a form — no placeholder form is ever shown.

## Add a new role

Copy the Android tester entry in `JOBS`, change the `slug`, details, `deadline` and `formEnvVar`, add the new path to `src/app/sitemap.ts`, and set the new form variable in Vercel.

## Sales roles (one branched form)

`/careers/sales-executive` and `/careers/sales-bizdev-intern` share one Google Form built by
`apps-script/SalesHiringForm.gs` (Google Sheets pipeline + emails, independent of Supabase).
Env vars: `CAREERS_FORM_URL_SALES_EXECUTIVE`, `CAREERS_FORM_URL_SALES_INTERN`. Full guide: `docs/SALES_HIRING_SETUP.md`.
Roles without a `deadline` accept applications on a rolling basis while `published` is true.

## Moved course

The paid Sales & BizDev course moved from `/career` to `/academy/sales-bizdev` (`/career` redirects permanently).
