/**
 * Pages that have a Markdown representation for AI agents. Kept dependency-free so the proxy
 * can import it without pulling site data into the proxy bundle.
 *
 * Each page is reachable two ways:
 *  - content negotiation: GET /pricing with `Accept: text/markdown`
 *  - an explicit alternate URL: GET /pricing.md (and /index.md for the homepage)
 */
export const MARKDOWN_PAGES = ['/', '/services', '/pricing', '/contact', '/careers'] as const
export type MarkdownPage = (typeof MARKDOWN_PAGES)[number]

export const isMarkdownPage = (p: string): p is MarkdownPage =>
  (MARKDOWN_PAGES as readonly string[]).includes(p)

/** /pricing → /pricing.md, / → /index.md */
export const markdownUrl = (page: MarkdownPage) => (page === '/' ? '/index.md' : `${page}.md`)

/** Internal route that renders a page as Markdown: / → /md/index, /pricing → /md/pricing */
export const markdownRoute = (page: MarkdownPage) => `/md/${page === '/' ? 'index' : page.slice(1)}`

/**
 * True when the client prefers Markdown over HTML. Honors q-values, so a browser's
 * `text/html,...,*\/*;q=0.8` never gets Markdown, while `Accept: text/markdown` does.
 */
export function prefersMarkdown(accept: string | null): boolean {
  if (!accept) return false
  let md = 0
  let html = 0
  for (const part of accept.split(',')) {
    const [type, ...params] = part.trim().toLowerCase().split(';').map(s => s.trim())
    const qParam = params.find(p => p.startsWith('q='))
    const q = qParam ? Number(qParam.slice(2)) : 1
    if (Number.isNaN(q)) continue
    if (type === 'text/markdown' || type === 'text/x-markdown') md = Math.max(md, q)
    else if (type === 'text/html' || type === 'application/xhtml+xml') html = Math.max(html, q)
  }
  return md > 0 && md >= html
}
