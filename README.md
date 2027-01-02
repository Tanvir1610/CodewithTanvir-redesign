# CodewithTanvir — Website

Next.js 16 (App Router) marketing site + client dashboard for **CodewithTanvir**, a web, app & AI development studio.

## Getting started

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

Required environment variables (`.env.local`): `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`,
`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`,
`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`. Optional: `ADMIN_EMAILS` (see `docs/CRM.md`).

## Where things live

| What | File |
| --- | --- |
| Brand, contact info, services, FAQs, stats (single source of truth) | `src/lib/site.ts` |
| Per-page title / description / canonical / OG helper | `src/lib/seo.ts` |
| JSON-LD helpers (Breadcrumbs, FAQPage, WebPage) | `src/components/seo/JsonLd.tsx` |
| Design tokens & components (dark + light theme) | `src/app/globals.css` |
| Sitemap / robots / manifest / icons / OG image | `src/app/sitemap.ts`, `robots.ts`, `manifest.ts`, `icon.tsx`, `apple-icon.tsx`, `opengraph-image.tsx` |
| AI-crawler summary | `public/llms.txt` |
| Dashboard and CRM: screens, rules, database access | `src/components/crm/`, `src/lib/crm/` (see `docs/CRM.md`) |
| Auth-protected routes | `src/proxy.ts` (only `/dashboard` and private APIs) |

## SEO & AEO checklist

- Every page has a unique title, meta description, canonical URL, Open Graph + Twitter card image.
- Structured data: Organization/ProfessionalService, Person, WebSite (site-wide); WebPage, BreadcrumbList,
  Service ItemList and FAQPage per page — always matching visible content.
- `sitemap.xml`, `robots.txt` (AI answer-engine crawlers explicitly allowed), `llms.txt`.
- Hero and key content are server-rendered and visible without JavaScript (fast LCP, readable by AI crawlers).
- FAQs use native `<details>` so answers are in the HTML.

When you add a page: add it to `ROUTES` in `src/app/sitemap.ts`, use `pageMetadata()` for its metadata,
and add it to `public/llms.txt`.

After deploying, submit `https://codewithtanvir.in/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
