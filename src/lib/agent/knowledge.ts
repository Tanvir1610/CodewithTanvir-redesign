/**
 * Agent-facing view of the site: the read-only tools served by the MCP endpoint (/mcp) and the
 * Markdown pages served when an agent sends `Accept: text/markdown`.
 *
 * Everything here is derived from the same data the HTML pages render (lib/site, lib/jobs), so
 * what agents read never drifts from what visitors see. Server-only: browser WebMCP tools call
 * /mcp rather than importing this module.
 */
import {
  SITE, SERVICES, PROCESS, HOME_FAQS, PACKAGES, CUSTOM_QUOTES, PRICING_FAQS, SHOWCASE,
  FOUNDING_SPOTS_LEFT, formatInr, listText,
} from '@/lib/site'
import { CAREERS_FAQS, JOBS, isOpen, formatDate } from '@/lib/jobs'
import { MARKDOWN_PAGES, type MarkdownPage } from '@/lib/agent/pages'

const u = (p: string) => `${SITE.url}${p}`
const founding = FOUNDING_SPOTS_LEFT > 0
const priceOf = (p: (typeof PACKAGES)[number]) =>
  `${p.from ? 'from ' : ''}${formatInr(founding ? p.foundingInr : p.standardInr)}${p.unit ?? ''}`

// ── Structured data used by tools ───────────────────────────────────────

export function businessInfo() {
  return {
    name: SITE.name,
    description: SITE.description,
    url: SITE.url,
    founder: SITE.founder,
    email: SITE.email,
    telephone: SITE.phone,
    address: { locality: SITE.address.locality, region: SITE.address.region, country: SITE.address.countryName },
    foundingYear: SITE.foundingYear,
    udyamRegistration: SITE.udyam,
    responseTime: 'Replies to every enquiry within 24 hours',
    areaServed: 'Worldwide (remote), based in India',
    languages: ['English', 'Hindi'],
    contactPage: u('/contact'),
    socials: SITE.socials,
  }
}

export function services() {
  return SERVICES.map(s => ({
    slug: s.slug, title: s.title, summary: s.short, description: s.desc,
    features: s.features, tech: s.tech, url: u(`/services#${s.slug}`),
  }))
}

export function pricing() {
  return {
    currency: 'INR',
    gst: 'Not charged (not GST-registered)',
    foundingOfferActive: founding,
    foundingOffer: founding ? 'Founding-client prices for the first 3 clients, in exchange for a testimonial and case study.' : null,
    packages: PACKAGES.map(p => ({
      slug: p.slug, name: p.name, for: p.for, price: priceOf(p),
      foundingPriceInr: p.foundingInr, standardPriceInr: p.standardInr,
      unit: p.unit ?? null, startingPrice: !!p.from,
      includes: p.includes, excludes: p.excludes, timeline: p.timeline, revisions: p.revisions,
    })),
    customQuotes: CUSTOM_QUOTES.map(q => ({
      service: q.slug, name: q.name, for: q.for, price: 'Custom quote, no fixed price',
      includes: q.includes, dependsOn: q.dependsOn, quoteForm: u(`/contact#service=${q.slug}`),
    })),
    paymentTerms: PRICING_FAQS.find(f => f.q.startsWith('How do payments'))?.a ?? null,
    url: u('/pricing'),
  }
}

const FAQ_TOPICS = { general: HOME_FAQS, pricing: PRICING_FAQS, careers: CAREERS_FAQS } as const
export type FaqTopic = keyof typeof FAQ_TOPICS

export function faqs(topic?: FaqTopic) {
  const topics = topic ? [topic] : (Object.keys(FAQ_TOPICS) as FaqTopic[])
  return topics.flatMap(t => FAQ_TOPICS[t].map(f => ({ topic: t, question: f.q, answer: f.a })))
}

export function openJobs(now = new Date()) {
  return JOBS.filter(j => isOpen(j, now)).map(j => ({
    slug: j.slug, title: j.title, team: j.team, type: j.employmentType, workMode: j.workMode,
    compensation: j.compensation ?? null, summary: j.summary,
    deadline: j.deadline ? formatDate(j.deadline) : 'Rolling', url: u(`/careers/${j.slug}`),
  }))
}

// ── MCP tools ───────────────────────────────────────────────────────────

export type AgentTool = {
  name: string
  title: string
  description: string
  inputSchema: Record<string, unknown>
  run: (args: Record<string, unknown>) => unknown
}

const NO_ARGS = { type: 'object', properties: {}, additionalProperties: false }

export const AGENT_TOOLS: AgentTool[] = [
  {
    name: 'get_business_info',
    title: 'Business information',
    description: `Who ${SITE.name} is: description, founder, email, phone, location, registration and how to get in touch.`,
    inputSchema: NO_ARGS,
    run: () => businessInfo(),
  },
  {
    name: 'list_services',
    title: 'Services',
    description: `The services ${SITE.name} offers (web, mobile, UI/UX, backend, AI, SaaS, video editing) with features and tech stack.`,
    inputSchema: NO_ARGS,
    run: () => services(),
  },
  {
    name: 'get_pricing',
    title: 'Pricing packages',
    description: 'Fixed-price packages in INR with what is included, timeline, revisions and payment terms, plus services quoted for each client.',
    inputSchema: NO_ARGS,
    run: () => pricing(),
  },
  {
    name: 'get_faqs',
    title: 'Frequently asked questions',
    description: 'Answers to common questions. Optionally filter by topic: general, pricing or careers.',
    inputSchema: {
      type: 'object',
      properties: { topic: { type: 'string', enum: Object.keys(FAQ_TOPICS), description: 'Limit answers to one topic.' } },
      additionalProperties: false,
    },
    run: args => {
      const t = args.topic
      if (t !== undefined && !(typeof t === 'string' && t in FAQ_TOPICS)) {
        throw new InvalidParams(`topic must be one of: ${Object.keys(FAQ_TOPICS).join(', ')}`)
      }
      return faqs(t as FaqTopic | undefined)
    },
  },
  {
    name: 'list_open_jobs',
    title: 'Open jobs and internships',
    description: 'Jobs and internships currently accepting applications, with deadline and link to apply.',
    inputSchema: NO_ARGS,
    run: () => openJobs(),
  },
]

export class InvalidParams extends Error {}

// ── Markdown pages ──────────────────────────────────────────────────────

const header = (title: string, path: string) =>
  `# ${title}\n\n> Markdown version of ${u(path)} for AI agents. Source of truth: the HTML page.\n`

const contactBlock = () => `## Contact

- Email: ${SITE.email}
- Phone / WhatsApp: ${SITE.phone}
- Location: ${SITE.address.locality}, ${SITE.address.region}, ${SITE.address.countryName} (works remotely with clients worldwide)
- Enquiry form: ${u('/contact')}
- Replies within 24 hours.`

const servicesBlock = () => SERVICES.map(s => `### ${s.title}

${s.desc}

- Includes: ${s.features.join(', ')}
- ${s.techLabel ?? 'Tech'}: ${s.tech.join(', ')}`).join('\n\n')

const pricingBlock = () => PACKAGES.map(p => `### ${p.name} — ${priceOf(p)}${founding ? ` (standard ${formatInr(p.standardInr)}${p.unit ?? ''})` : ''}

For: ${p.for}. Timeline: ${p.timeline}. Revisions: ${p.revisions}.

- Includes: ${p.includes.join('; ')}
- Not included: ${p.excludes.join('; ')}`).concat(CUSTOM_QUOTES.map(q => `### ${q.name} — custom quote, no fixed price

For: ${q.for}. The quote depends on ${listText(q.dependsOn)}.

- Includes: ${q.includes.join('; ')}
- Ask for a quote: ${u(`/contact#service=${q.slug}`)}`)).join('\n\n')

const faqBlock = (list: readonly { q: string; a: string }[]) =>
  list.map(f => `**${f.q}**\n${f.a}`).join('\n\n')

const RENDERERS: Record<MarkdownPage, () => string> = {
  '/': () => `${header(`${SITE.name} — Web, App & AI Development Studio`, '/')}
${SITE.description}

${SITE.name} is founder-led (${SITE.founder}), registered as a micro enterprise (Udyam ${SITE.udyam}) in ${SITE.foundingYear}, and based in ${SITE.address.locality}, ${SITE.address.region}, ${SITE.address.countryName}.

## Services

${SERVICES.map(s => `- [${s.title}](${u(`/services#${s.slug}`)}): ${s.short}`).join('\n')}

## How we work

${PROCESS.map(p => `${Number(p.step)}. **${p.title}** — ${p.desc}`).join('\n')}

## Pricing

${PACKAGES.map(p => `- ${p.name}: ${priceOf(p)}`).concat(CUSTOM_QUOTES.map(q => `- ${q.name}: custom quote`)).join('\n')}

No GST is charged.${founding ? ' Founding-client prices apply to the first 3 clients.' : ''} Details: ${u('/pricing')}

## Our work

${SHOWCASE.map(s => `- **${s.name}** (${s.kind}, ${s.status.toLowerCase()}): ${s.desc}${s.url.startsWith('http') ? ` ${s.url}` : ''}`).join('\n')}

## FAQ

${faqBlock(HOME_FAQS)}

${contactBlock()}

## More

- [Services](${u('/services.md')}) · [Pricing](${u('/pricing.md')}) · [Contact](${u('/contact.md')}) · [Careers](${u('/careers.md')})
- [llms.txt](${u('/llms.txt')}) · MCP server: ${u('/mcp')}
`,
  '/services': () => `${header(`Services — ${SITE.name}`, '/services')}
${servicesBlock()}

${contactBlock()}
`,
  '/pricing': () => `${header(`Pricing — ${SITE.name}`, '/pricing')}
All prices in INR. No GST is charged.${founding ? ' Founding-client prices (shown first) apply to the first 3 clients in exchange for a testimonial and case study.' : ''}

${pricingBlock()}

## Pricing FAQ

${faqBlock(PRICING_FAQS)}

${contactBlock()}
`,
  '/contact': () => `${header(`Contact — ${SITE.name}`, '/contact')}
${contactBlock()}

The enquiry form at ${u('/contact')} asks for name, email, the service you need, a budget range and a short description of the project. If you have no fixed budget or the listed prices are too high, choose "Not sure yet" as the budget and we'll suggest a custom plan that fits what you can spend.
`,
  '/careers': () => {
    const open = openJobs()
    return `${header(`Careers — ${SITE.name}`, '/careers')}
${open.length ? open.map(j => `## ${j.title}

${j.summary}

- Team: ${j.team} · ${j.type} · ${j.workMode}${j.compensation ? ` · ${j.compensation}` : ''}
- Apply by: ${j.deadline}
- Details and application: ${j.url}`).join('\n\n') : 'No roles are open right now.'}

## Careers FAQ

${faqBlock(CAREERS_FAQS)}
`
  },
}

export function renderMarkdown(page: MarkdownPage): string {
  return RENDERERS[page]()
}

export { MARKDOWN_PAGES }
