// Builds src/data/chatbot/knowledge-base.json from the website's own data (src/lib/site.ts)
// plus the hand-edited src/data/chatbot/curated.json.
//
//   npm run chatbot:kb      regenerate the file
//   npm run chatbot:check   exit 1 if the committed file is stale (also enforced by `npm test`)
//
// Run it whenever you change prices, services, FAQs, contact details or the process in site.ts.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import {
  SITE, SERVICES, PACKAGES, CUSTOM_QUOTES, PROCESS, HOME_FAQS, PRICING_FAQS, SHOWCASE, NAV_LINKS, STATS,
  FOUNDING_SPOTS_LEFT, formatInr, listText,
} from '../src/lib/site.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'src/data/chatbot/knowledge-base.json')
const curated = JSON.parse(readFileSync(join(ROOT, 'src/data/chatbot/curated.json'), 'utf8'))

const clean = s => s.replace(/\s+/g, ' ').trim()
const founding = FOUNDING_SPOTS_LEFT > 0
const priceText = p => {
  const unit = p.unit ?? ''
  const now = founding ? p.foundingInr : p.standardInr
  const base = `${p.from ? 'from ' : ''}${formatInr(now)}${unit}`
  const tail = founding ? ` (founding-client price; standard price ${formatInr(p.standardInr)}${unit})` : ''
  return base + tail + (p.from ? ', final price after a free discovery call' : '')
}

const entries = []
const add = e => entries.push({ links: [], examples: [], keywords: [], ...e, answer: clean(e.answer) })
const bySlug = (arr, slug) => {
  const x = arr.find(i => i.slug === slug)
  if (!x) throw new Error(`site.ts has no entry with slug "${slug}" (check curated.json)`)
  return x
}

// ── Company & contact ────────────────────────────────────────────────────
add({
  id: 'company-overview', category: 'company', title: 'About CodewithTanvir',
  keywords: ['codewithtanvir', 'company', 'about', 'who are you', 'what do you do', 'founder', 'tanvir', 'who is tanvir', 'studio', 'where are you based', 'location', 'located', 'office', 'headquarters', 'about the team'],
  examples: ['What does CodewithTanvir do?', 'Tell me about your company', 'Who is the founder?', 'Where are you based?', 'Who is Tanvir?', 'Where is your office?'],
  answer: `${SITE.description} The founder is ${SITE.founder}, and clients work directly with the founder. We are based in ${SITE.region} and work with clients remotely.`,
  links: [{ label: 'About us', href: '/about' }, { label: 'Services', href: '/services' }],
  source: 'site.ts SITE, STATS, HOME_FAQS',
})
add({
  id: 'contact', category: 'contact', title: 'Contact details',
  keywords: ['contact', 'email', 'phone', 'call', 'number', 'reach', 'whatsapp', 'address', 'get in touch', 'talk to someone', 'mail', 'company email', 'official email', 'business email', 'email address', 'phone number', 'contact details', 'contact information'],
  examples: ['How can I contact the company?', 'What is your email?', 'What is your phone number?', 'How do I reach you?'],
  answer: `You can email ${SITE.email} or call ${SITE.phone}. You can also use the contact form on the website. We reply to every enquiry within 24 hours (Mon–Sat).`,
  links: [{ label: 'Contact page', href: '/contact' }, { label: `Email ${SITE.email}`, href: `mailto:${SITE.email}` }],
  source: 'site.ts SITE, STATS; "Mon–Sat" from src/app/contact/page.tsx (Response time)',
})
add({
  id: 'process', category: 'process', title: 'How we work',
  keywords: ['process', 'how do you work', 'steps', 'workflow', 'discovery', 'design', 'build', 'launch', 'weekly demos', 'requirements', 'scope'],
  examples: ['What is your process?', 'How do you work?', 'What are the steps of a project?'],
  answer: 'Our process has four steps. ' + PROCESS.map(s => `${Number(s.step)}. ${s.title}: ${s.desc}`).join(' '),
  links: [{ label: 'About us', href: '/about' }, { label: 'Contact us', href: '/contact' }],
  source: 'site.ts PROCESS',
})

// ── Published promises (STATS) ───────────────────────────────────────────
const stat = lbl => { const s = STATS.find(x => x.lbl === lbl); if (!s) throw new Error(`site.ts STATS has no "${lbl}"`); return s }
add({
  id: 'code-ownership', category: 'policy', title: 'Code and IP ownership',
  keywords: ['code ownership', 'ip ownership', 'who owns the code', 'own the code', 'source code', 'intellectual property', 'ownership', 'copyright', 'repository access'],
  examples: ['Who owns the code?', 'Do I own the source code?', 'Do I get the intellectual property?'],
  answer: `Our website states: "${stat('Code & IP ownership for you').val} ${stat('Code & IP ownership for you').lbl}". For the written terms that apply to your project, please check our Terms of Service or ask us at ${SITE.email} before you start.`,
  links: [{ label: 'Terms of Service', href: '/terms' }, { label: 'Contact us', href: '/contact' }],
  source: 'site.ts STATS ("100% Code & IP ownership for you"); contract wording deliberately not paraphrased',
})

// ── Services (official list; answers built only from facts already on the site) ──
const officialNames = curated.officialServices.map(s => s.name)
add({
  id: 'services-overview', category: 'service', title: 'Our services',
  keywords: ['services', 'what do you offer', 'offer', 'what can you build', 'capabilities', 'what services'],
  examples: ['What services do you offer?', 'What services are available?', 'What can you build for me?'],
  answer: `CodewithTanvir offers these services: ${officialNames.join('; ')}. Ask me about any of them for details. Errorless is not a service: it is a separate product we own.`,
  links: [{ label: 'Services', href: '/services' }, { label: 'Pricing', href: '/pricing' }],
  source: 'official services list (curated.json)',
})
for (const s of curated.officialServices) {
  let answer, links, source
  if (s.from.type === 'curated') {
    ({ answer, links, source } = s.from)
  } else if (s.from.type === 'service') {
    const v = bySlug(SERVICES, s.from.slug)
    const quote = CUSTOM_QUOTES.find(q => q.slug === v.slug)
    answer = `${v.title}: ${v.desc} What this includes: ${v.features.join(', ')}. ${v.techLabel ?? 'Technologies'}: ${v.tech.join(', ')}.` +
      (quote ? ` The quote depends on ${listText(quote.dependsOn)}.` : '')
    links = [quote ? { label: v.title, href: `/services/${v.slug}` } : { label: 'Services', href: '/services' }, { label: 'Contact us', href: '/contact' }]
    source = `site.ts SERVICES[${v.slug}]`
  } else if (s.from.type === 'package') {
    const p = bySlug(PACKAGES, s.from.slug)
    answer = `${s.name} is offered as our "${p.name}" package, for ${p.for.toLowerCase()}. Includes: ${p.includes.join('; ')}. Not included: ${p.excludes.join('; ')}. Typical timeline: ${p.timeline}; revisions: ${p.revisions}. Price: ${priceText(p)}.`
    links = [{ label: 'Pricing', href: '/pricing' }, { label: 'Contact us', href: '/contact' }]
    source = `site.ts PACKAGES[${p.slug}]`
  } else throw new Error(`unknown "from.type" for ${s.id}`)
  add({ id: s.id, category: 'service', title: s.name, keywords: s.keywords, examples: s.examples, answer, links, source })
}

// ── Pricing ──────────────────────────────────────────────────────────────
add({
  id: 'pricing-overview', category: 'pricing', title: 'Pricing',
  keywords: ['price', 'prices', 'pricing', 'cost', 'costs', 'how much', 'quote', 'quotation', 'rates', 'charges', 'budget', 'fees', 'estimate'],
  examples: ['What are your prices?', 'How much does a project cost?', 'How much will a website cost?', 'Can I get a quotation?'],
  answer: `Published ${founding ? 'founding-client ' : ''}package prices: ` +
    PACKAGES.map(p => `${p.name} ${p.from ? 'from ' : ''}${formatInr(founding ? p.foundingInr : p.standardInr)}${p.unit ?? ''}`).join('; ') +
    `. ${CUSTOM_QUOTES.map(q => q.name).join(' and ')} has no fixed price and is quoted for each client. No GST is charged. Anything outside a package is quoted in writing before work starts, and app MVPs are scoped after a free discovery call. For a project-specific quotation, contact ${SITE.email}.`,
  links: [{ label: 'Pricing', href: '/pricing' }, { label: 'Contact us', href: '/contact' }],
  source: 'site.ts PACKAGES, FOUNDING_SPOTS_LEFT, PRICING_FAQS',
})
const PACKAGE_KEYWORDS = {
  'ai-website-assistant': ['chatbot', 'chat bot', 'ai chatbot', 'website chatbot', 'website assistant', 'ai assistant', 'chat assistant'],
  'website-care': ['maintenance', 'website maintenance', 'care plan', 'monthly care', 'hosting', 'updates'],
  'seo-setup': ['seo setup', 'search console', 'google business profile'],
  'ui-ux-design': ['per screen', 'screen design', 'figma design'],
  'web-app-mvp': ['mvp', 'web app mvp', 'minimum viable product', 'web application'],
  'android-app-mvp': ['android mvp', 'android app mvp'],
}
const PACKAGE_EXAMPLES = {
  'ai-website-assistant': ['Can you build a chatbot for my website?', 'Can you make a chatbot for my website?', 'Do you make AI chatbots?'],
}
for (const p of PACKAGES) {
  add({
    id: `package-${p.slug}`, category: 'package', title: `${p.name} package`,
    keywords: [p.name.toLowerCase(), p.slug.replace(/-/g, ' '), ...(PACKAGE_KEYWORDS[p.slug] ?? [])],
    examples: [`What is included in the ${p.name} package?`, `How much is the ${p.name}?`, ...(PACKAGE_EXAMPLES[p.slug] ?? [])],
    answer: `${p.name}, for ${p.for.toLowerCase()}. Includes: ${p.includes.join('; ')}. Not included: ${p.excludes.join('; ')}. Typical timeline: ${p.timeline}; revisions: ${p.revisions}. Price: ${priceText(p)}.`,
    links: [{ label: 'Pricing', href: '/pricing' }, { label: 'Contact us', href: '/contact' }],
    source: `site.ts PACKAGES[${p.slug}]`,
  })
}
// What our packages explicitly do NOT include - so "do you do X?" is answered honestly when X is listed as excluded.
const excludedItems = [...new Set(PACKAGES.flatMap(p => p.excludes.map(x => clean(x))))]
add({
  id: 'packages-not-included', category: 'package', title: 'What is not included in our packages',
  keywords: ['not included', 'excluded', 'extra cost', 'additional cost', 'logo design', 'logo', 'copywriting', 'content writing', 'photography', 'domain fee', 'domain', 'ecommerce', 'online store', 'store fees', ...excludedItems.map(x => x.toLowerCase())],
  examples: ['Do you do logo design?', 'Is e-commerce included?', 'What is not included in the packages?', 'Do you write the website content?'],
  answer: `Items our packages list as NOT included: ${excludedItems.join('; ')}. Anything outside a package is quoted in writing before work starts, so contact ${SITE.email} to discuss it.`,
  links: [{ label: 'Pricing', href: '/pricing' }, { label: 'Contact us', href: '/contact' }],
  source: 'site.ts PACKAGES[*].excludes',
})

const PRICING_FAQ_KEYWORDS = [
  ['founding price', 'founding client', 'founding-client', 'discount', 'offer', 'reduced price'],
  ['payment', 'payments', 'pay', 'how to pay', 'advance', 'upi', 'bank transfer', 'razorpay', 'installment', 'installments', 'how do i pay', 'pay in installments'],
  ['gst', 'tax', 'taxes', 'hidden costs', 'vat'],
  ['international', 'outside india', 'usd', 'dollars', 'abroad', 'overseas', 'foreign clients'],
  ['not in a package', 'custom quote', 'something else', 'outside a package', 'custom requirement'],
  ['video editing price', 'video editing cost', 'price of video editing', 'cost of video editing', 'reel price', 'editing charges'],
]
PRICING_FAQS.forEach((f, i) => add({
  id: `pricing-faq-${i + 1}`, category: 'faq', title: f.q, keywords: PRICING_FAQ_KEYWORDS[i] ?? [], examples: [f.q], answer: f.a,
  links: [{ label: 'Pricing', href: '/pricing' }], source: `site.ts PRICING_FAQS[${i}]`,
}))

// ── General FAQs (as published on the homepage) ──────────────────────────
const HOME_FAQ_KEYWORDS = [
  [], // "What does CodewithTanvir do?" is covered by company-overview
  ['technology', 'technologies', 'tech stack', 'stack', 'next.js', 'react', 'supabase', 'framework', 'tools'],
  ['how long', 'timeline', 'turnaround', 'delivery time', 'duration', 'how many weeks', 'deadline', 'time to build'],
  [], // cost is covered by pricing-overview
  ['remote', 'international', 'international clients', 'worldwide', 'global', 'time zone', 'overseas', 'outside india', 'abroad', 'usa', 'us clients', 'uk', 'europe', 'canada', 'australia', 'dubai', 'clients from'],
  ['after launch', 'maintenance', 'support', 'post launch', 'updates', 'monitoring', 'care plan'],
]
HOME_FAQS.forEach((f, i) => {
  if (i === 0 || i === 3) return // duplicates of company-overview / pricing-overview (kept on the site, not repeated here)
  add({
    id: `faq-${i + 1}`, category: 'faq', title: f.q, keywords: HOME_FAQ_KEYWORDS[i] ?? [], examples: [f.q], answer: f.a,
    links: [{ label: 'Contact us', href: '/contact' }], source: `site.ts HOME_FAQS[${i}]`,
  })
})

// ── Products & portfolio (Errorless stays a separate owned product) ──────
const errorless = SHOWCASE.find(s => s.name === 'Errorless')
if (!errorless) throw new Error('site.ts SHOWCASE has no "Errorless" entry')
add({
  id: 'product-errorless', category: 'product', title: 'Errorless (our product)',
  keywords: ['errorless', 'error less', 'debug', 'debugging', 'debugger', 'bug fixer', 'fix my code', 'product', 'your product', 'own product'],
  examples: ['What is Errorless?', 'Tell me about Errorless', 'Do you have your own product?', 'What products do you have?'],
  answer: `Errorless is a separate product owned and developed under CodewithTanvir (${errorless.kind}, ${errorless.status}). ${errorless.desc} Errorless has its own website and is not one of our agency services.`,
  links: [{ label: 'Errorless website', href: 'https://errorless.vercel.app/' }, { label: errorless.cta || 'Try Errorless', href: errorless.url }],
  source: 'site.ts SHOWCASE[Errorless]; official product URL from the owner',
})
const platform = SHOWCASE.find(s => s.kind === 'This website')
const clientWork = SHOWCASE.filter(s => s.kind === 'Client project')
if (platform) add({
  id: 'portfolio-platform', category: 'product', title: 'Our work (portfolio)',
  keywords: ['portfolio', 'projects', 'previous work', 'past work', 'examples', 'case study', 'case studies', 'clients', 'client projects', 'work you have done', ...clientWork.map(c => c.name.toLowerCase())],
  examples: ['Do you have a portfolio?', 'Can I see your previous work?', 'What projects have you built?'],
  answer: `${clientWork.length ? `Client work: ${clientWork.map(c => `${c.name}. ${c.desc}`).join(' ')} We also built` : 'We built'} Errorless (our own product) and this website, which includes ${platform.desc.replace(/^The site you are on: /, '')} The Work page has the details of each. Contact ${SITE.email} to discuss what you need.`,
  links: [{ label: 'See our work', href: '/work' }, { label: 'Contact us', href: '/contact' }],
  source: 'site.ts SHOWCASE',
})

// ── Site map ─────────────────────────────────────────────────────────────
add({
  id: 'site-pages', category: 'page', title: 'Where to find things on the website',
  keywords: ['careers', 'jobs', 'hiring', 'internship', 'academy', 'course', 'which pages', 'site map', 'sitemap', 'website sections', 'where can i find', 'application status', 'privacy policy', 'terms', 'refund policy'],
  examples: ['Do you have a careers page?', 'Where can I find your academy?', 'Where are your policies?'],
  answer: `Main pages: ${NAV_LINKS.map(l => l.label).join(', ')}. Careers lists open roles, and the Academy page describes our Sales & Business Development course. Privacy Policy, Terms and Refund Policy pages are linked in the site footer.`,
  links: NAV_LINKS.filter(l => l.href !== '/').map(l => ({ label: l.label, href: l.href })),
  source: 'site.ts NAV_LINKS; routes verified in the route audit',
})

// ── Curated extras ───────────────────────────────────────────────────────
for (const e of curated.entries) add(e)

entries.sort((a, b) => a.id.localeCompare(b.id))
const kb = {
  _readme: 'GENERATED by scripts/build-chatbot-kb.mjs from src/lib/site.ts + curated.json. Do not edit by hand: run `npm run chatbot:kb`.',
  meta: { siteName: SITE.name, siteUrl: SITE.url, email: SITE.email, phone: SITE.phone, foundingPricesActive: founding, entryCount: entries.length },
  entries,
}
const text = JSON.stringify(kb, null, 2).replace(/\{\{email\}\}/g, SITE.email) + '\n'

if (process.argv.includes('--check')) {
  let current = ''
  try { current = readFileSync(OUT, 'utf8') } catch { /* missing */ }
  if (current !== text) { console.error('chatbot knowledge base is STALE. Run: npm run chatbot:kb'); process.exit(1) }
  console.log(`chatbot knowledge base is up to date (${entries.length} entries)`)
} else {
  writeFileSync(OUT, text)
  console.log(`wrote ${OUT.replace(ROOT + '/', '')} (${entries.length} entries)`)
}
