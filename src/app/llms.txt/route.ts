import { SITE, SERVICES, HOME_FAQS, PROCESS, SHOWCASE, PACKAGES, CUSTOM_QUOTES, FOUNDING_SPOTS_LEFT, formatInr } from '@/lib/site'
import { JOBS, isOpen } from '@/lib/jobs'
import { SERVICE_PAGES } from '@/lib/service-pages'
import { WORK } from '@/lib/work'
import { INSIGHTS } from '@/lib/insights'

/**
 * /llms.txt — a plain-text summary for AI assistants and answer engines.
 * Generated from the same data as the website, so it never drifts from what visitors see.
 */
export const dynamic = 'force-static'
export const revalidate = 86400

export function GET() {
  const u = (p: string) => `${SITE.url}${p}`
  const open = JOBS.filter(j => isOpen(j))
  const body = `# ${SITE.name}

> ${SITE.name} is a founder-led software studio in India, started by ${SITE.founder} and registered as a micro enterprise in ${SITE.foundingYear}. It designs and builds websites, web applications, Android and mobile apps, backends/APIs and AI integrations for startups and small businesses, working remotely with clients in India and abroad.

Key facts:
- Services: ${SERVICES.map(s => s.title).join('; ')}.
- Core stack: Next.js, React, TypeScript, React Native (Expo), Node.js, Python, PostgreSQL, Supabase, Figma, OpenAI, Claude API.
- Process: ${PROCESS.map(p => p.title).join(' → ')}.
- Pricing (INR, no GST charged${FOUNDING_SPOTS_LEFT > 0 ? '; founding-client prices for the first 3 clients' : ''}): ${PACKAGES.map(p => `${p.name} ${p.from ? 'from ' : ''}${formatInr(FOUNDING_SPOTS_LEFT > 0 ? p.foundingInr : p.standardInr)}${p.unit ?? ''}`).join('; ')}. Quoted for each client, no fixed price: ${CUSTOM_QUOTES.map(q => q.name).join('; ')}. Full details: ${SITE.url}/pricing
- Work: ${SHOWCASE.map(s => `${s.name} (${s.kind.toLowerCase()}, ${s.status.toLowerCase()})${s.url.startsWith('http') ? ` ${s.url}: ${s.desc}` : ''}`).join('; ')}.
- Contact: ${SITE.email} or ${SITE.phone} — replies within 24 hours.
- Policies: [Terms](${u('/terms')}), [Privacy](${u('/privacy')}), [Refunds](${u('/refund-policy')}).

## Pages

- [Home](${u('/')}): Overview, services, process and FAQs
- [Services](${u('/services')}): Each service, what is included and the tech stack
${SERVICES.filter(sv => SERVICE_PAGES[sv.slug]).map(sv => `- [${sv.title}](${u(`/services/${sv.slug}`)}): ${SERVICE_PAGES[sv.slug].metaDescription}`).join('\n')}
- [Web development company in India](${u('/web-development-company-india')}): How the studio works with businesses across India: location, remote delivery, payment, registration and prices
- [Selected work](${u('/work')}): Client projects and the studio's own products, each labelled as one or the other
${WORK.map(w => `- [${w.name}](${u(`/work/${w.slug}`)}): ${w.label}, ${w.status.toLowerCase()}. ${w.metaDescription}`).join('\n')}
- [Insights](${u('/insights')}): Guides for business owners
${INSIGHTS.map(a => `- [${a.h1}](${u(`/insights/${a.slug}`)}): ${a.description}`).join('\n')}
- [Pricing](${u('/pricing')}): Fixed-price packages in INR with scope, timeline and payment terms
- [About](${u('/about')}): Who runs the studio and how it works
- [Contact](${u('/contact')}): Project enquiry form
- [Careers](${u('/careers')}): Open internships and jobs${open.length ? ` (${open.map(j => j.title).join(', ')})` : ''}
- [Academy: Sales & BizDev course](${u('/academy/sales-bizdev')}): Paid beginner course in sales and business development

## Agent access

- Markdown: send \`Accept: text/markdown\` to ${u('/')}, ${u('/services')}, ${u('/pricing')}, ${u('/contact')} or ${u('/careers')}, or open ${u('/index.md')}, ${u('/pricing.md')} etc.
- MCP server (read-only, no auth, Streamable HTTP): ${u('/mcp')}. Server card: ${u('/.well-known/mcp/server-card.json')}
- WebMCP: pages register read-only tools in the browser; the contact form is the \`send_project_enquiry\` tool.

## FAQ

${HOME_FAQS.map(f => `- ${f.q} ${f.a}`).join('\n')}

## Optional

- [Privacy Policy](${u('/privacy')})
- [Terms of Service](${u('/terms')})
`
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
}
