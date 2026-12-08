/**
 * Single source of truth for brand, contact and content data.
 * Used by pages, metadata, JSON-LD structured data, sitemap and llms.txt,
 * so what search engines / AI answer engines read always matches what users see.
 */

export const SITE = {
  // Public address of the site. Set NEXT_PUBLIC_SITE_URL=https://codewithtanvir.in in Vercel once the
  // domain is connected; until then canonical links, sitemap and schema use the vercel.app address.
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://codewithtanvircompany.vercel.app').replace(/\/$/, ''),
  name: 'CodewithTanvir',
  legalName: 'CodewithTanvir',
  tagline: 'Code. Design. Strategy. Growth.',
  description:
    'CodewithTanvir is a full-stack product studio that designs and builds web apps, mobile apps, SaaS products and AI integrations for startups and businesses — with Next.js, React Native, Supabase and modern AI tooling.',
  shortDescription:
    'Full-stack web & mobile app development, UI/UX design and AI integration studio.',
  email: 'tanvir@codewithtanvir.in',
  founder: 'Tanvir Ahmad Vhora',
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
    a: 'CodewithTanvir is a product studio that designs and builds full-stack web applications, cross-platform mobile apps, SaaS products, backend APIs and AI integrations — from first idea to launch and ongoing support.',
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
    a: 'Every project is quoted in Indian rupees (or US dollars for international clients) after a free discovery call. You get a fixed quote or a milestone-based estimate in writing before any work starts — no hidden costs.',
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

/** Work we have built ourselves. Add client projects here only with the client's permission. */
export const SHOWCASE = [
  {
    name: 'Errorless',
    kind: 'Own product',
    status: 'Launching soon',
    desc: 'A software product built and owned by CodewithTanvir, developed end to end in-house.',
    url: 'https://errorless.vercel.app',
    tech: [] as string[], // fill in Errorless's real stack
  },
  {
    name: 'CodewithTanvir platform',
    kind: 'This website',
    status: 'Live',
    desc: 'The site you are on: marketing pages, a client dashboard with projects, messages and payments, Razorpay checkout, and a full recruitment system with an applicant tracker.',
    url: '/',
    tech: ['Next.js 16', 'Supabase', 'Clerk', 'Razorpay'],
  },
]

export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/academy/sales-bizdev', label: 'Academy' },
  { href: '/careers', label: 'Careers' },
  { href: '/contact', label: 'Contact' },
]
