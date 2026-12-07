import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'

const PRIVATE = ['/dashboard', '/api/', '/sign-in', '/sign-up', '/application-status', '/admin']

// AI search / answer-engine crawlers are explicitly welcomed so the studio can be
// cited in ChatGPT, Claude, Perplexity, Gemini, Copilot and Apple Intelligence answers.
const AI_BOTS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot-Extended', 'Bingbot', 'DuckAssistBot', 'meta-externalagent',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE },
      { userAgent: AI_BOTS, allow: '/', disallow: PRIVATE },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
  }
}
