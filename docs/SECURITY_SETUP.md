# Security setup (Phase A)

## 1. Environment variables (Vercel → Settings → Environment Variables → Production + Preview)

| Variable | Required | Notes |
| --- | --- | --- |
| `SUPABASE_SERVICE_ROLE_KEY` | **Yes** | Supabase → Project Settings → API → `service_role`. Server-only. Without it payments, enrollments, contact form and admin pages return errors (on purpose — no silent fallback). |
| `ADMIN_EMAILS` | No | Extra admin emails, comma-separated. The company address in `src/lib/site.ts` is always an admin. Each must be the *verified primary* email of its Clerk account. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Yes | Use **newly regenerated** keys — the old ones are in public git history. |
| `COURSE_COUPONS` | No | e.g. `CWT2024:500,DIWALI:300` (code:rupees off). Defaults to `CWT2024:500`. |

Alternatively make someone admin in Clerk → Users → (user) → Metadata → **Public**: `{ "role": "admin" }`.

## 2. What changed

- **Payments**: the server decides the price (`src/lib/server/courses.ts`). `/api/razorpay/verify` reads the order and payment from Razorpay itself, checks status, amount and that the order belongs to the signed-in user, then records the payment and enrollment. Errors are reported, not swallowed.
- **Coupons & course videos** are no longer in browser JavaScript. Videos are served by `/api/course/content` to enrolled users only.
- **Admin** data goes through `/api/admin/*`, which checks the admin role on the server for every request.
- **Contact form** goes through `/api/contact` (validation, honeypot, rate limit).
- **Chatbot** `/api/chat`: rate limit, message count/length caps.

> The YouTube video IDs were public before. Set both videos to **Unlisted** in YouTube Studio (or re-upload them) so old links can't be shared around.

## 3. Dashboard data

The browser never talks to Supabase. Every dashboard screen calls `/api/crm/*`, which checks the
signed-in person on the server and returns only what they may see (`docs/CRM.md`). The tables keep
row level security on with no public policies, so the public key can read and write nothing.
