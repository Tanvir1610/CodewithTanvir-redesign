import { SITE } from '@/lib/site'

/**
 * robots.txt, written by hand (not MetadataRoute.Robots) so it can carry a Content-Signal
 * directive (https://contentsignals.org): how crawlers may use the content once they have it.
 *   search   — show the site in search results with links and snippets: yes
 *   ai-input — use pages to answer questions in AI assistants / answer engines, with attribution: yes
 *   ai-train — train or fine-tune AI models on the content: no
 */
export const dynamic = 'force-static'

// /sign-in and /sign-up are left out on purpose. Public pages link to them, so Google finds them,
// and it can only obey their noindex if it is allowed to open them. Blocked here, they show up in
// Search Console as "Blocked by robots.txt" and can still be listed as a bare link.
const PRIVATE = ['/dashboard', '/api/', '/application-status', '/admin']

// AI search / answer-engine crawlers are explicitly welcomed so the studio can be
// cited in ChatGPT, Claude, Perplexity, Gemini, Copilot and Apple Intelligence answers.
const AI_BOTS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot-Extended', 'Bingbot', 'DuckAssistBot', 'meta-externalagent',
]

const CONTENT_SIGNAL = 'search=yes, ai-input=yes, ai-train=no'

const group = (agents: string[]) => [
  ...agents.map(a => `User-Agent: ${a}`),
  `Content-Signal: ${CONTENT_SIGNAL}`,
  'Allow: /',
  ...PRIVATE.map(p => `Disallow: ${p}`),
].join('\n')

export function GET() {
  const body = `# Content signals: search=yes (index and link), ai-input=yes (quote in AI answers with
# attribution), ai-train=no (do not use for model training). See https://contentsignals.org

${group(['*'])}

${group(AI_BOTS)}

Sitemap: ${SITE.url}/sitemap.xml
`
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
