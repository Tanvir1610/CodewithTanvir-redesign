/**
 * Retrieval-based answer engine for the CodewithTanvir Client Assistant.
 *
 * - No network calls, no AI model, no API keys. Deterministic: same question -> same answer.
 * - Answers ONLY with text stored in the knowledge base (src/data/chatbot/knowledge-base.json). It never composes
 *   new claims, so it cannot invent prices, services or promises.
 * - Intentionally a single self-contained file (no imports) so it can be unit-tested directly with Node.
 *
 * To plug in a local model later, implement `AnswerProvider` and have the API route call it instead of
 * `createRetrievalProvider`; the route, UI and tests only depend on the `Reply` shape.
 */

export type KbLink = { label: string; href: string }

export type KbEntry = {
  id: string
  category: string
  title: string
  keywords: string[]
  examples: string[]
  answer: string
  links: KbLink[]
  source: string
}

export type KnowledgeBase = { meta: { email: string; siteName: string }; entries: KbEntry[] }

export type IntentRules = {
  greetings: string[]
  thanks: string[]
  farewells: string[]
  offTopicPatterns: { id: string; pattern: string }[]
  tutorialPatterns: string[]
  businessTerms: string[]
  companyAddressTerms: string[]
  replies: { greeting: string; thanks: string; farewell: string; outOfScope: string; unknown: string; empty: string; tooLong: string }
  suggestions: string[]
}

export type ReplyKind = 'answer' | 'greeting' | 'thanks' | 'farewell' | 'out_of_scope' | 'unknown' | 'invalid'

export type Reply = {
  kind: ReplyKind
  text: string
  links: KbLink[]
  /** ids of the knowledge-base entries the answer came from (top matches first) */
  matchedIds: string[]
  /** 0..1, how strongly the question matched */
  confidence: number
}

export interface AnswerProvider {
  answer(question: string): Reply | Promise<Reply>
}

export const MAX_QUESTION_LENGTH = 500
/** Minimum retrieval score to answer. One exact keyword plus a title word passes; a lone weak hit does not. */
export const MIN_SCORE = 4.5
/**
 * If the question contains words the knowledge base has never seen (e.g. "Shopify", "Mumbai"), a weak match on some
 * other generic word ("work") must not be presented as an answer. Such questions need at least this score.
 */
export const STRONG_SCORE = 10

const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'am', 'was', 'were', 'be', 'been', 'to', 'of', 'in', 'on', 'for', 'and', 'or', 'do', 'does', 'did',
  'can', 'could', 'will', 'would', 'should', 'shall', 'may', 'might', 'i', 'me', 'my', 'we', 'us', 'our', 'it', 'its', 'this', 'that',
  'these', 'those', 'what', 'which', 'who', 'whom', 'how', 'when', 'where', 'why', 'please', 'tell', 'about', 'there', 'with', 'at', 'by',
  'from', 'as', 'so', 'if', 'any', 'some', 'have', 'has', 'had', 'get', 'want', 'need', 'like', 'you', 'your', 'yours', 'also', 'just',
  'give', 'show', 'know', 'let', 'im', 'ive', 'whats', 'hows', 'thats', 'its', 'really', 'very', 'than', 'then', 'into',
])

/** common chat shorthand -> normal words, so "can u make ur pricing pls" is understood */
const SHORTHAND: Record<string, string> = { u: 'you', ur: 'your', r: 'are', pls: 'please', plz: 'please', abt: 'about', wat: 'what', whats: 'whats', thx: 'thanks', cn: 'can' }

/** lower-case, remove apostrophes, turn every other non-alphanumeric into a space, expand chat shorthand */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/e-commerce/g, 'ecommerce')
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9\u0900-\u097f\u0a80-\u0aff]+/g, ' ') // keep Latin digits/letters + Devanagari/Gujarati so such text is not silently emptied
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map(w => SHORTHAND[w] ?? w)
    .join(' ')
}

/** "hi i want a website" -> "i want a website"; a message that is only a greeting becomes "" */
function stripLeadingGreeting(norm: string, greetings: string[]): string {
  for (const g of [...greetings].sort((a, b) => b.length - a.length)) {
    if (norm === g) return ''
    if (norm.startsWith(g + ' ')) return norm.slice(g.length + 1)
  }
  return norm
}

/** plural-only stemming, applied identically to questions and knowledge-base keywords */
function stem(w: string): string {
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (w.length > 4 && w.endsWith('sses')) return w.slice(0, -2)
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us')) return w.slice(0, -1)
  return w
}

/** all tokens in order (stemmed, stopwords kept) - used for phrase matching and "addresses the company" checks */
const allTokens = (text: string): string[] => (normalize(text) ? normalize(text).split(' ').map(stem) : [])
/** content tokens (stemmed, stopwords removed) - used for overlap scoring */
const contentTokens = (text: string): string[] => (normalize(text) ? normalize(text).split(' ').filter(t => !STOPWORDS.has(t)).map(stem) : [])

function containsPhrase(haystack: string[], phrase: string[]): boolean {
  if (phrase.length === 0 || phrase.length > haystack.length) return false
  for (let i = 0; i <= haystack.length - phrase.length; i++) {
    let ok = true
    for (let j = 0; j < phrase.length; j++) if (haystack[i + j] !== phrase[j]) { ok = false; break }
    if (ok) return true
  }
  return false
}

function dice(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0
  let inter = 0
  for (const t of a) if (b.has(t)) inter++
  return (2 * inter) / (a.size + b.size)
}

/** relevance of one entry to a question (higher = better). Exposed for tests and tuning. */
export function scoreEntry(q: { all: string[]; content: Set<string> }, e: KbEntry): number {
  let score = 0
  // A) keyword phrases: multi-word phrases outrank single words; duplicates (e.g. "website"/"websites") count once
  const seen = new Set<string>()
  for (const k of e.keywords) {
    const kt = allTokens(k)
    const key = kt.join(' ')
    if (!key || seen.has(key)) continue
    seen.add(key)
    if (containsPhrase(q.all, kt)) score += 3 + 1.5 * (kt.length - 1)
  }
  // B) title words
  for (const t of new Set(contentTokens(e.title))) if (q.content.has(t)) score += 1.5
  // C) similarity to example questions (best one)
  let best = 0
  for (const ex of e.examples) best = Math.max(best, dice(q.content, new Set(contentTokens(ex))))
  score += 10 * best
  return score
}

/** every stemmed word the knowledge base itself contains (NOT the on-topic term list); cached per knowledge base */
const vocabCache = new WeakMap<KnowledgeBase, Set<string>>()
function vocabulary(kb: KnowledgeBase): Set<string> {
  let v = vocabCache.get(kb)
  if (!v) {
    v = new Set<string>()
    for (const e of kb.entries) for (const text of [e.title, e.answer, ...e.keywords, ...e.examples]) for (const t of allTokens(text)) v.add(t)
    vocabCache.set(kb, v)
  }
  return v
}

const fill = (tpl: string, kb: KnowledgeBase) => tpl.replace(/\{\{email\}\}/g, kb.meta.email)

function reply(kind: ReplyKind, text: string, extra: Partial<Reply> = {}): Reply {
  return { kind, text, links: [], matchedIds: [], confidence: 0, ...extra }
}

/**
 * Answer one question from the knowledge base.
 * Order: validate -> greeting/thanks/farewell -> hard off-topic rules -> retrieval -> (relevant? unknown : out of scope)
 */
export function answerQuestion(input: string, kb: KnowledgeBase, rules: IntentRules): Reply {
  const raw = typeof input === 'string' ? input.trim() : ''
  if (!raw) return reply('invalid', rules.replies.empty)
  if (raw.length > MAX_QUESTION_LENGTH) return reply('invalid', rules.replies.tooLong)

  const fullNorm = normalize(raw)
  if (!fullNorm) return reply('invalid', rules.replies.empty) // e.g. only punctuation or emoji
  const norm = stripLeadingGreeting(fullNorm, rules.greetings) // "hi, what do you offer?" is judged on the question only
  if (norm === '') return reply('greeting', fill(rules.replies.greeting, kb))

  const all = allTokens(norm)
  const contentList = contentTokens(norm)
  const content = new Set(contentList)
  const rawTokens = norm.split(' ')

  const businessSet = new Set(rules.businessTerms.map(t => stem(t.toLowerCase())))
  const hasBusinessTerm = rawTokens.some(t => businessSet.has(stem(t)))
  const addressesCompany = rawTokens.some(t => rules.companyAddressTerms.includes(t))

  // 1) thanks / farewells (only when the message is essentially just that)
  const isOnly = (list: string[]) => list.some(g => norm === g || (norm.startsWith(g + ' ') && rawTokens.length <= 3 && !hasBusinessTerm))
  if (isOnly(rules.thanks)) return reply('thanks', fill(rules.replies.thanks, kb))
  if (isOnly(rules.farewells)) return reply('farewell', fill(rules.replies.farewell, kb))

  // 2) unambiguous off-topic subjects are refused even if a business word also appears
  for (const r of rules.offTopicPatterns) {
    if (new RegExp(r.pattern, 'i').test(raw)) return reply('out_of_scope', fill(rules.replies.outOfScope, kb))
  }

  // 3) retrieval
  const q = { all, content }
  const ranked = kb.entries
    .map(e => ({ e, s: scoreEntry(q, e) }))
    .filter(x => x.s > 0)
    .sort((a, b) => b.s - a.s || a.e.id.localeCompare(b.e.id))
  const top = ranked[0]
  const vocab = vocabulary(kb)
  const unknownTerms = contentList.filter(t => !vocab.has(t) && !/^\d+$/.test(t))
  if (top && top.s >= MIN_SCORE && (unknownTerms.length === 0 || top.s >= STRONG_SCORE)) {
    return reply('answer', top.e.answer, {
      links: top.e.links,
      matchedIds: ranked.slice(0, 3).map(x => x.e.id),
      confidence: Math.min(1, top.s / 14),
    })
  }

  // 4) no good match: general tutorials / unrelated -> scope message; otherwise an honest "I don't know"
  const isTutorial = rules.tutorialPatterns.some(p => new RegExp(p, 'i').test(raw))
  const relevant = !isTutorial && (hasBusinessTerm || addressesCompany)
  if (relevant) {
    return reply('unknown', fill(rules.replies.unknown, kb), {
      links: [{ label: 'Contact us', href: '/contact' }, { label: `Email ${kb.meta.email}`, href: `mailto:${kb.meta.email}` }],
      confidence: top ? Math.min(1, top.s / 14) : 0,
    })
  }
  return reply('out_of_scope', fill(rules.replies.outOfScope, kb))
}

export function createRetrievalProvider(kb: KnowledgeBase, rules: IntentRules): AnswerProvider {
  return { answer: question => answerQuestion(question, kb, rules) }
}
