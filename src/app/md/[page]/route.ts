import { renderMarkdown } from '@/lib/agent/knowledge'
import { MARKDOWN_PAGES, isMarkdownPage } from '@/lib/agent/pages'
import { SITE } from '@/lib/site'

/**
 * Markdown representation of key pages for AI agents. Not linked directly: the proxy rewrites
 * `Accept: text/markdown` requests and /<page>.md URLs here. Hourly revalidation keeps the
 * careers page in step with application deadlines.
 */
export const revalidate = 3600
export const dynamicParams = false

const toPage = (slug: string) => (slug === 'index' ? '/' : `/${slug}`)

export function generateStaticParams() {
  return MARKDOWN_PAGES.map(p => ({ page: p === '/' ? 'index' : p.slice(1) }))
}

export async function GET(req: Request, ctx: RouteContext<'/md/[page]'>) {
  const { page: slug } = await ctx.params
  const page = toPage(slug)
  if (!isMarkdownPage(page)) return new Response('Not found\n', { status: 404 })

  const body = renderMarkdown(page)
  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      // Markdown served on an HTML page's own URL (content negotiation) must never sit in a
      // shared cache: it carries X-Robots-Tag: noindex and would de-index the HTML page if a
      // CDN that ignores Vary served it to a search engine. /<page>.md URLs can be cached.
      'Cache-Control': req.headers.get('x-cwt-negotiated') ? 'private, no-store' : 'public, max-age=3600',
      Vary: 'Accept',
      // The HTML page stays the canonical, indexable version.
      Link: `<${SITE.url}${page}>; rel="canonical"`,
      'X-Robots-Tag': 'noindex',
      'x-markdown-tokens': String(Math.ceil(body.length / 4)),
    },
  })
}
