# Free website check sign-ups → Hostinger Reach

`/website-check` lets a business ask for a free website check. The home page has a section that
links to it (`/website-check?from=home`), and the footer links to it too.

## What the form collects

Name, business name, email, WhatsApp number (optional), website (optional) and type of business.

Below the fields is **one unticked box**:

> I agree to receive emails from CodewithTanvir with website tips and offers. I can unsubscribe at any time.

The box is optional: people get their website check whether or not they tick it. Only people who
ticked it are exported for Reach. This is what keeps the Reach list opt-in, so please keep it that way.

Each submission is saved as its own row in `website_check_signups`, with the exact wording they
agreed to (`consent_text`), when (`consented_at`) and which form (`source`). You also get the usual
new-lead email alert (see `LEAD_ALERTS.md`), marked "Free website check", saying whether they agreed
to emails.

## Setup (once)

1. Supabase → SQL Editor → New query → paste `supabase/migrations/007_website_check_signups.sql` → Run.
2. Deploy the site as usual. Nothing new is needed in the environment variables.
3. Open `/website-check`, send a test request with your own email and tick the box.
4. Check in Supabase → Table editor → `website_check_signups` that the row is there.

## Adding people to Reach

1. Sign in on the site with your admin account and open **Dashboard → Admin**.
2. Under **Email list for Hostinger Reach**, click **Download CSV**. To add only new people, first pick
   the day after your last import in **Joined since**.
3. In Hostinger Reach → Contacts → Import → upload the CSV.
4. In **Map columns**, Email, First name, Last name and Date subscribed should match on their own.
   Map Business name, Business type and Website to custom fields if you want them (or skip them).
   You can skip the consent columns in Reach: the record of consent stays in Supabase.
5. In **Organize**, turn on **Create segment** (for example "Website check") so you can send campaigns to it.

The CSV holds, for each email, only the newest sign-up, and only if that sign-up agreed to emails.
WhatsApp numbers are never in it, because the consent covers email only.

## Unsubscribes

Reach adds an unsubscribe link to every campaign and keeps track of who unsubscribed there.
The site's database doesn't hear about those, so:

- Use **Joined since** for each import, so you never re-import people who are already in Reach
  (and may have unsubscribed there).
- If someone asks you directly (by email or phone) to stop, unsubscribe them in Reach and also run:

  ```sql
  update website_check_signups set unsubscribed_at = now() where lower(email) = lower('person@example.com');
  ```

  They are then left out of every later export, unless they sign up again and tick the box.

## Later: sending sign-ups straight to Reach

Reach has a public API (`POST /api/reach/v1/contacts`, with an API token from hPanel), and Reach's
double opt-in setting applies to contacts added through it. That would remove the CSV step, but it
needs a Reach API token on the server and one more outside request per sign-up, so this version
keeps the CSV export.
