import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server'
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { SITE } from '@/lib/site'
import { prefillRedirect } from '@/lib/prefill'
import { isMarkdownPage, markdownRoute, markdownUrl, prefersMarkdown, type MarkdownPage } from '@/lib/agent/pages'

/**
 * Only private areas require sign-in. Everything else (marketing pages, SEO files such as
 * robots.txt / sitemap.xml / llms.txt / OG images, and unknown URLs) stays public, so
 * crawlers are never redirected to sign-in and missing pages return a real 404.
 */
const isProtectedRoute = createRouteMatcher([
  '/dashboard(.*)',
  '/admin(.*)',
  '/api/admin(.*)',
  '/api/crm(.*)',
  '/api/razorpay/verify(.*)',
  '/api/course/content(.*)',
  '/api/course/enrollment-status(.*)',
  '/api/templates/verify(.*)',
  '/api/templates/download(.*)',
])

/**
 * Where Clerk's middleware runs: everywhere server code reads auth (auth(), currentUser()) —
 * API routes, the dashboard and admin. Public pages only use Clerk's client-side hooks, which
 * don't need it. Keeping it off public pages matters: on each first visit, Clerk's middleware
 * sends browsers through a cross-site handshake redirect (dev instances always do), which
 * makes crawlers and agent checkers see the homepage as failing to render.
 */
const needsClerk = createRouteMatcher([
  '/dashboard(.*)',
  '/admin(.*)',
  '/api(.*)',
  '/trpc(.*)',
  '/sign-in(.*)',
  '/sign-up(.*)',
])

const clerk = clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect()
  }
})

/** RFC 8288 Link header advertising the agent-friendly versions of a page. */
const agentLinks = (page: MarkdownPage) =>
  [
    `<${markdownUrl(page)}>; rel="alternate"; type="text/markdown"`,
    '</llms.txt>; rel="describedby"; type="text/plain"',
    '</mcp/server-card>; rel="service-desc"; type="application/mcp-server-card+json"',
  ].join(', ')

/** /index.md → '/', /pricing.md → '/pricing'; null for anything else. */
function pageFromMarkdownUrl(pathname: string): MarkdownPage | null {
  if (!pathname.endsWith('.md')) return null
  const base = pathname === '/index.md' ? '/' : pathname.slice(0, -3)
  return isMarkdownPage(base) ? base : null
}

/** Markdown for agents (content negotiation and /<page>.md) plus Link headers on HTML pages. */
function agentResponse(req: NextRequest): NextResponse {
  if (req.method !== 'GET' && req.method !== 'HEAD') return NextResponse.next()

  const { pathname } = req.nextUrl

  // Old links such as /contact?package=mvp: one address per page, so search engines index /contact.
  const single = prefillRedirect(pathname, req.nextUrl.search)
  if (single) return NextResponse.redirect(new URL(single, req.url), 308)

  // Explicit Markdown alternates: /index.md, /pricing.md, ...
  const mdPage = pageFromMarkdownUrl(pathname)
  if (mdPage) return NextResponse.rewrite(new URL(markdownRoute(mdPage), req.url))

  const page = pathname.replace(/\/$/, '') || '/'
  if (!isMarkdownPage(page)) return NextResponse.next()

  // Content negotiation: same URL, Markdown for agents that ask for it.
  if (prefersMarkdown(req.headers.get('accept'))) {
    // Tell the route this Markdown is answering an HTML URL, so it is not cached publicly:
    // a cache that ignores Vary could otherwise hand this noindex response to Googlebot.
    const headers = new Headers(req.headers)
    headers.set('x-cwt-negotiated', '1')
    const res = NextResponse.rewrite(new URL(markdownRoute(page), req.url), { request: { headers } })
    res.headers.set('Vary', 'Accept')
    return res
  }

  const res = NextResponse.next()
  res.headers.set('Link', agentLinks(page))
  res.headers.set('Vary', 'Accept')
  return res
}

const PRIMARY_HOST = new URL(SITE.url).host

/**
 * The production deployment is also reachable on its *.vercel.app address, and Google has
 * been showing that duplicate instead of codewithtanvir.in. On production only, send any
 * vercel.app request to the same path on the primary domain (308, permanent). Preview
 * deployments keep working on their own URLs.
 */
function duplicateHostRedirect(req: NextRequest): NextResponse | null {
  if (process.env.VERCEL_ENV !== 'production') return null
  const host = (req.headers.get('host') || '').toLowerCase()
  if (!host.endsWith('.vercel.app') || host === PRIMARY_HOST) return null
  const to = new URL(req.nextUrl.pathname + req.nextUrl.search, SITE.url)
  return NextResponse.redirect(to, 308)
}

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  const moved = duplicateHostRedirect(req)
  if (moved) return moved
  if (needsClerk(req)) return clerk(req, event)
  return agentResponse(req)
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
