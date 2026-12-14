import { NextResponse } from 'next/server'
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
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
  '/api/razorpay/verify(.*)',
  '/api/course/content(.*)',
  '/api/course/enrollment-status(.*)',
])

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

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect()
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return

  const { pathname } = req.nextUrl

  // Explicit Markdown alternates: /index.md, /pricing.md, ...
  const mdPage = pageFromMarkdownUrl(pathname)
  if (mdPage) return NextResponse.rewrite(new URL(markdownRoute(mdPage), req.url))

  const page = pathname.replace(/\/$/, '') || '/'
  if (!isMarkdownPage(page)) return

  // Content negotiation: same URL, Markdown for agents that ask for it.
  if (prefersMarkdown(req.headers.get('accept'))) {
    const res = NextResponse.rewrite(new URL(markdownRoute(page), req.url))
    res.headers.set('Vary', 'Accept')
    return res
  }

  const res = NextResponse.next()
  res.headers.set('Link', agentLinks(page))
  res.headers.set('Vary', 'Accept')
  return res
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
