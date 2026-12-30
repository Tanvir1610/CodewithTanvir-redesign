/**
 * Single source of truth for brand, contact and content data.
 * Used by pages, metadata, JSON-LD structured data, sitemap and llms.txt,
 * so what search engines / AI answer engines read always matches what users see.
 */

export const SITE = {
  // Public address of the site, used by canonical links, sitemap.xml, robots.txt and structured data.
  // NEXT_PUBLIC_SITE_URL can override it (e.g. for a staging deployment).
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://codewithtanvir.in').replace(/\/$/, ''),
  name: 'CodewithTanvir',
  legalName: 'CodewithTanvir',
  tagline: 'Code. Design. Strategy. Growth.',
  description:
    'CodewithTanvir is a full-stack product studio that designs and builds web apps, mobile apps, SaaS products and AI integrations for startups and businesses — with Next.js, React Native, Supabase and modern AI tooling.',
  shortDescription:
    'Full-stack web & mobile app development, UI/UX design and AI integration studio.',
  email: 'tanvir@codewithtanvir.in',
  founder: 'Tanvirahmad Vhora',
  phone: '+91 6354686821',
  phoneHref: 'tel:+916354686821',
  udyam: 'UDYAM-GJ-03-0080097',
  region: 'Gujarat, India',
  // Public business location for structured data. City-level only, on purpose (no street address).
  address: { locality: 'Anand', region: 'Gujarat', country: 'IN', countryName: 'India' },
  foundingYear: '2026', // Udyam registration, 2 June 2026
  locale: 'en_IN',
  twitter: '@CodewithTanvir',
  socials: {
    instagram: 'https://www.instagram.com/CodewithTanvir',
    linkedin: 'https://www.linkedin.com/in/tanvir-vhora-400086414/',
    github: 'https://github.com/CodewithTanvir',
  },
} as const

export const absoluteUrl = (path = '/') => new URL(path, SITE.url).toString()

export type Service = {
  slug: string
  num: string
  title: string
  short: string
  desc: string
  features: string[]
  tech: string[]
  /** Heading for `tech` when the list is not technology, e.g. "Formats". */
  techLabel?: string
}

export const SERVICES: Service[] = [
  {
    slug: 'full-stack-development',
    num: '01',
    title: 'Full-Stack Web Development',
    short: 'End-to-end web apps — from database architecture to a pixel-perfect, fast frontend.',
    desc: 'End-to-end web applications built with modern frameworks. From architecture planning to deployment, we handle the complete product lifecycle with scalability, SEO and performance in mind.',
    features: ['Next.js / React apps', 'REST & GraphQL APIs', 'PostgreSQL / MongoDB', 'Authentication & roles', 'Real-time features', 'CI/CD pipelines'],
    tech: ['Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Redis', 'Vercel'],
  },
  {
    slug: 'mobile-app-development',
    num: '02',
    title: 'Mobile App Development',
    short: 'Cross-platform iOS & Android apps with native performance from one codebase.',
    desc: 'Cross-platform mobile applications that deliver native performance on both iOS and Android. Beautiful interfaces paired with solid business logic and offline-first architecture.',
    features: ['iOS & Android', 'React Native / Expo', 'Push notifications', 'Offline support', 'App Store & Play Store release', 'In-app purchases'],
    tech: ['React Native', 'Expo', 'TypeScript', 'Supabase', 'Clerk', 'Stripe'],
  },
  {
    slug: 'ui-ux-design',
    num: '03',
    title: 'UI/UX Design',
    short: 'Interfaces and design systems users love — and that convert.',
    desc: 'Intuitive interfaces designed with deep user empathy. We create design systems, prototypes and production-ready Figma files built for clean developer handoff.',
    features: ['User research', 'Wireframing', 'High-fidelity mockups', 'Design systems', 'Interactive prototypes', 'Developer handoff'],
    tech: ['Figma', 'Framer', 'Lottie', 'Storybook'],
  },
  {
    slug: 'backend-api-development',
    num: '04',
    title: 'Backend & API Development',
    short: 'Secure, scalable APIs and services engineered for performance.',
    desc: 'Scalable, secure server-side systems engineered for performance — REST and GraphQL APIs, real-time websockets and microservices built to grow with your traffic.',
    features: ['RESTful APIs', 'GraphQL', 'WebSockets', 'Microservices', 'Rate limiting', 'API documentation'],
    tech: ['Node.js', 'Python', 'FastAPI', 'Docker', 'AWS', 'Supabase'],
  },
  {
    slug: 'ai-integration',
    num: '05',
    title: 'AI Integration',
    short: 'LLM features, chatbots, RAG and automation — practical and production-ready.',
    desc: 'Embed AI into new or existing products: LLM pipelines, intelligent chatbots, retrieval-augmented generation (RAG), content generation and workflow automation — made practical and production-ready.',
    features: ['LLM integration', 'Custom AI chatbots', 'RAG pipelines', 'Prompt engineering', 'AI automation', 'Evaluation & guardrails'],
    tech: ['OpenAI', 'Claude API', 'LangChain', 'Pinecone', 'Python', 'FastAPI'],
  },
  {
    slug: 'saas-development',
    num: '06',
    title: 'SaaS Product Development',
    short: 'From idea to paying customers — auth, billing, dashboards and onboarding.',
    desc: 'Complete SaaS products from idea to paying customers. We handle auth, billing, dashboards, onboarding flows, multi-tenancy and the infrastructure that makes SaaS work.',
    features: ['Multi-tenancy', 'Subscription billing', 'Analytics dashboards', 'User onboarding', 'Role-based access', 'Email automation'],
    tech: ['Clerk', 'Stripe', 'Razorpay', 'Supabase', 'Resend', 'Vercel'],
  },
  {
    slug: 'video-editing',
    num: '07',
    title: 'Video Editing',
    short: 'Reels, Shorts, YouTube and promo videos edited from your footage, at a custom price.',
    desc: 'You send the footage and we edit it into Reels, Shorts, YouTube videos or promo videos that are ready to post. There is no fixed price: the quote is made for you, based on what you need.',
    features: ['Editing from your raw footage', 'Captions', 'Motion graphics', 'Thumbnails', 'Single videos or a monthly batch', 'Written quote before work starts'],
    tech: ['Instagram Reels', 'YouTube Shorts', 'YouTube videos', 'Promo videos'],
    techLabel: 'Formats',
  },
]

export const PROCESS = [
  { step: '01', title: 'Discovery', desc: 'We map your goals, users and constraints, then agree on scope, timeline and budget before any code is written.' },
  { step: '02', title: 'Design', desc: 'Wireframes, high-fidelity Figma designs and clickable prototypes — reviewed and approved by you.' },
  { step: '03', title: 'Build', desc: 'Production-grade TypeScript development with weekly demos, so you always see real progress.' },
  { step: '04', title: 'Launch & grow', desc: 'We deploy, monitor and iterate. Ongoing support and maintenance plans are available after launch.' },
]

/**
 * Visible on the homepage AND emitted as FAQPage JSON-LD.
 * Answers are written "answer-first" so AI answer engines can quote them directly.
 */
export const HOME_FAQS = [
  {
    q: 'What does CodewithTanvir do?',
    a: 'CodewithTanvir is a product studio that designs and builds full-stack web applications, cross-platform mobile apps, SaaS products, backend APIs and AI integrations — from first idea to launch and ongoing support. We also edit videos for businesses and creators.',
  },
  {
    q: 'Which technologies do you use?',
    a: 'Our core stack is Next.js, React, TypeScript, React Native (Expo), Node.js, Python, PostgreSQL and Supabase, with Figma for design and OpenAI, the Claude API and LangChain for AI features.',
  },
  {
    q: 'How long does it take to build a website or app?',
    a: 'A marketing website typically takes 2–4 weeks, an MVP web or mobile app 6–12 weeks, and a full SaaS product 3–6 months. You get an exact timeline after a free discovery call.',
  },
  {
    q: 'How much does a project cost?',
    a: 'Fixed-price packages start at ₹14,999 for a Starter Website and ₹34,999 for a Business Website (founding-client prices), with a Website Care plan from ₹2,999 a month. Web and Android app MVPs start from ₹85,000–₹99,000 and are scoped after a free discovery call. Video editing has no fixed price: you get a custom quote for what you need. No GST is charged. See the pricing page for every package.',
  },
  {
    q: 'Do you work with international clients remotely?',
    a: 'Yes. We work remotely with startups and businesses worldwide, with regular video calls, weekly demos and async updates across time zones.',
  },
  {
    q: 'Do you provide support after launch?',
    a: 'Yes. Every project includes a post-launch support window, and we offer monthly maintenance plans for updates, monitoring, performance and new features.',
  },
]

/**
 * Honest commitments only — no project or client counts until they are real and verifiable.
 * (Unverifiable numbers on a business website can count as misleading advertising.)
 */
export const STATS = [
  { val: '24h', lbl: 'Reply to every enquiry' },
  { val: '1:1', lbl: 'Work directly with the founder' },
  { val: '100%', lbl: 'Code & IP ownership for you' },
  { val: 'Weekly', lbl: 'Progress demos' },
]

/**
 * Client projects and work we have built ourselves. `kind` says which is which. Add client
 * projects here only with the client's permission. Pictures and testimonials live in work.ts.
 */
export const SHOWCASE = [
  {
    name: 'Rutu Ice Cream',
    kind: 'Client project',
    status: 'Live',
    desc: 'A one-page website for an ice cream shop in Anand, Gujarat. Visitors browse flavours, put together a party order and send it to the shop on WhatsApp.',
    url: 'https://rutu-ice-cream.vercel.app/',
    cta: 'Visit the site',
    tech: ['HTML', 'CSS', 'JavaScript', 'WhatsApp', 'Google Maps'],
  },
  {
    name: 'Cafesito Coffee & Resto',
    kind: 'Client project',
    status: 'In progress',
    desc: 'A one-page website for a café in Vallabh Vidyanagar, Anand. Visitors look through the pizzas and shakes, pick a day, time and group size, and ask for a table on WhatsApp.',
    url: 'https://cafesito-website.vercel.app/',
    cta: 'See it so far',
    tech: ['HTML', 'CSS', 'JavaScript', 'WhatsApp', 'Google Maps'],
  },
  {
    name: 'Errorless',
    kind: 'Own product',
    status: 'Early access',
    desc: "Paste the code that's failing. Errorless pinpoints the line, explains the root cause in plain language, and hands you the fix, so you spend your time shipping instead of searching.",
    url: 'https://errorless.vercel.app/devmode',
    cta: 'Start Debug',
    tech: ['Next.js', 'TypeScript', 'Clerk', 'Gemini API', 'Kotlin'],
  },
  {
    name: 'CodewithTanvir platform',
    kind: 'This website',
    status: 'Live',
    desc: 'The site you are on: marketing pages, a client dashboard with projects, messages and payments, Razorpay checkout, and a full recruitment system with an applicant tracker.',
    url: '/',
    cta: '',
    tech: ['Next.js 16', 'Supabase', 'Clerk', 'Razorpay'],
  },
]

export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/work', label: 'Work' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/templates', label: 'Templates' },
  { href: '/academy/sales-bizdev', label: 'Academy' },
  { href: '/careers', label: 'Careers' },
  { href: '/contact', label: 'Contact' },
]

// ── Pricing (approved 8 Dec 2026) ──────────────────────────────────────

/**
 * Founding-client offer: the first 3 clients pay the founding price in exchange for a
 * testimonial and permission to publish a case study. Lower this as clients sign;
 * at 0 the site shows standard prices only.
 */
export const FOUNDING_SPOTS_LEFT: number = 3

export type Package = {
  slug: string
  name: string
  for: string
  includes: string[]
  excludes: string[]
  timeline: string
  revisions: string
  foundingInr: number
  standardInr: number
  unit?: string        // e.g. '/month', '/screen'
  from?: boolean       // "from ₹…" — final price after a discovery call
  featured?: boolean
}

export const PACKAGES: Package[] = [
  { slug: 'starter-website', name: 'Starter Website', for: 'Shops, freelancers and local services',
    includes: ['Up to 5 pages, mobile-friendly', 'Contact form + WhatsApp button', 'Google Maps and basic SEO', 'Analytics set up', '1 month of support'],
    excludes: ['Copywriting beyond your text', 'Logo design', 'Domain fee'], timeline: '2 weeks', revisions: '2 rounds',
    foundingInr: 14999, standardInr: 24999 },
  { slug: 'business-website', name: 'Business Website', for: 'Clinics, coaches, agencies and startups', featured: true,
    includes: ['Up to 10 pages', 'Blog or easy content editing', 'Lead forms delivered to your email', 'On-page SEO + Search Console', 'Speed tuning', '1 month of support'],
    excludes: ['Content writing', 'Photography', 'E-commerce'], timeline: '3–4 weeks', revisions: '3 rounds',
    foundingInr: 34999, standardInr: 49999 },
  { slug: 'website-care', name: 'Website Care Plan', for: 'Any website we build or take over', unit: '/month',
    includes: ['Hosting management and updates', 'Backups and uptime checks', 'Up to 2 hours of changes a month', 'Monthly report'],
    excludes: ['New pages or features (quoted)'], timeline: 'Monthly, cancel with 30 days’ notice', revisions: '—',
    foundingInr: 2999, standardInr: 3999 },
  { slug: 'seo-setup', name: 'SEO Setup', for: 'Website owners who want more Google enquiries',
    includes: ['Technical audit and fixes', 'Titles, descriptions and schema', 'Sitemap and Search Console', 'Google Business Profile setup'],
    excludes: ['Ongoing content', 'Backlinks'], timeline: '1–2 weeks', revisions: '1 round',
    foundingInr: 9999, standardInr: 14999 },
  { slug: 'ai-website-assistant', name: 'AI Website Assistant', for: 'Service businesses that get repeat questions',
    includes: ['Chat assistant trained on your services and FAQs', 'Lead capture to your email', 'Added to your existing website'],
    excludes: ['AI usage fees (billed at cost)'], timeline: '1–2 weeks', revisions: '2 rounds',
    foundingInr: 24999, standardInr: 39999 },
  { slug: 'ui-ux-design', name: 'UI/UX Design', for: 'Startups planning an app or product', unit: '/screen',
    includes: ['Figma screens', 'Clickable prototype', 'Developer handoff'],
    excludes: ['Development'], timeline: 'Per scope', revisions: '2 rounds per screen',
    foundingInr: 2500, standardInr: 4000 },
  { slug: 'web-app-mvp', name: 'Web App MVP', for: 'Startups and internal business tools', from: true,
    includes: ['Login and user roles', 'Database and dashboard', 'Admin panel', 'Deployment', 'Scope fixed after a free discovery call'],
    excludes: ['Ongoing hosting costs'], timeline: '6–10 weeks', revisions: 'Per milestone',
    foundingInr: 99000, standardInr: 150000 },
  { slug: 'android-app-mvp', name: 'Android App MVP', for: 'Startups and businesses going mobile', from: true,
    includes: ['React Native Android app', 'Backend and admin', 'Play Store release support', 'Scope fixed after a free discovery call'],
    excludes: ['iOS release', 'Store fees'], timeline: '6–10 weeks', revisions: 'Per milestone',
    foundingInr: 85000, standardInr: 120000 },
]

/** Services sold without a package price. The quote is made for each client, so no figure is shown. */
export type CustomQuote = {
  slug: string         // the service's slug in SERVICES
  name: string
  for: string
  includes: string[]
  /** What the quote is based on. */
  dependsOn: string[]
}

export const CUSTOM_QUOTES: CustomQuote[] = [
  { slug: 'video-editing', name: 'Video Editing', for: 'Businesses and creators who post videos',
    includes: ['Reels, Shorts, YouTube and promo videos', 'Captions, motion graphics and thumbnails if you want them', 'A single video or a monthly batch', 'A written quote before work starts'],
    dependsOn: ['how many videos you need', 'how long each one is', 'the style of editing', 'when you need them'] },
]

/** "a, b, c and d" */
export const listText = (items: string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`

export const formatInr = (n: number) => `₹${n.toLocaleString('en-IN')}`

export const PRICING_FAQS = [
  { q: 'What is the founding-client price?', a: `Our first ${FOUNDING_SPOTS_LEFT > 0 ? 3 : 'few'} clients pay a reduced founding price in exchange for a short written testimonial and permission to show the finished project on our website. After those spots are filled, standard prices apply.` },
  { q: 'How do payments work?', a: 'Projects up to ₹50,000: 50% advance and 50% before launch. Larger projects: 30% advance, 40% at the mid-project demo and 30% before handover. Care plans are billed monthly in advance. UPI, bank transfer or Razorpay.' },
  { q: 'Is GST included?', a: 'CodewithTanvir is not registered under GST, so no GST is charged. The price you are quoted is the price you pay.' },
  { q: 'Do you work with clients outside India?', a: 'Yes. International projects are quoted in US dollars — for example, a Starter Website is $399 and a Business Website $799 at standard prices.' },
  { q: 'What if I need something that is not in a package?', a: 'Tell us what you need. Anything outside a package is quoted in writing before work starts, so there are no surprise charges.' },
  { q: 'How much does video editing cost?', a: `Video editing has no fixed price. The quote is made for you and depends on ${listText(CUSTOM_QUOTES[0].dependsOn)}. Tell us what you need and you get the price in writing before any work starts.` },
]
