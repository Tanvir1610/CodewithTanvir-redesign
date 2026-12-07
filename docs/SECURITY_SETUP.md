# Security setup (Phase A)

## 1. Environment variables (Vercel → Settings → Environment Variables → Production + Preview)

| Variable | Required | Notes |
| --- | --- | --- |
| `SUPABASE_SERVICE_ROLE_KEY` | **Yes** | Supabase → Project Settings → API → `service_role`. Server-only. Without it payments, enrollments, contact form and admin pages return errors (on purpose — no silent fallback). |
| `ADMIN_EMAILS` | **Yes** | Comma-separated admin emails, e.g. `vhoratanvir1610@gmail.com`. Must be the *verified primary* email of the Clerk account. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Yes | Use **newly regenerated** keys — the old ones are in public git history. |
| `COURSE_COUPONS` | No | e.g. `CWT2024:500,DIWALI:300` (code:rupees off). Defaults to `CWT2024:500`. |
| `ANTHROPIC_API_KEY` | No | Chatbot shows an "offline" message until set. |

Alternatively make someone admin in Clerk → Users → (user) → Metadata → **Public**: `{ "role": "admin" }`.

## 2. What changed

- **Payments**: the server decides the price (`src/lib/server/courses.ts`). `/api/razorpay/verify` reads the order and payment from Razorpay itself, checks status, amount and that the order belongs to the signed-in user, then records the payment and enrollment. Errors are reported, not swallowed.
- **Coupons & course videos** are no longer in browser JavaScript. Videos are served by `/api/course/content` to enrolled users only.
- **Admin** data goes through `/api/admin/*`, which checks the admin role on the server for every request.
- **Contact form** goes through `/api/contact` (validation, honeypot, rate limit).
- **Chatbot** `/api/chat`: rate limit, message count/length caps.

> The YouTube video IDs were public before. Set both videos to **Unlisted** in YouTube Studio (or re-upload them) so old links can't be shared around.

## 3. Still to do — Supabase Row Level Security (needs your database schema)

The rest of the dashboard (projects, messages, meetings, payments, profile) still reads Supabase from the browser with the public anon key, because Supabase is not yet told who the Clerk user is. Until RLS is tightened, anyone holding the anon key may be able to read/write those tables directly.

Planned fix:
1. Enable **Clerk ↔ Supabase third-party auth** (Clerk dashboard → Integrations → Supabase; Supabase → Authentication → Sign In / Providers → Third-party → Clerk).
2. Pass the Clerk session token to the browser Supabase client.
3. Apply RLS policies so users only see their own rows and only admins see everything.

To write correct policies, run this in **Supabase → SQL Editor** and send the result:

```sql
-- Tables, columns and whether RLS is enabled
select c.table_name, string_agg(c.column_name || ' ' || c.data_type, ', ' order by c.ordinal_position) as columns,
       (select relrowsecurity from pg_class where relname = c.table_name and relnamespace = 'public'::regnamespace) as rls_enabled
from information_schema.columns c
where c.table_schema = 'public'
group by c.table_name order by c.table_name;

-- Existing policies
select tablename, policyname, cmd, roles, qual, with_check
from pg_policies where schemaname = 'public' order by tablename, policyname;
```

(No passwords or keys are included in that output.)
