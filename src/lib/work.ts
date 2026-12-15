/**
 * "Selected work": transparent portfolio pages for products CodewithTanvir built itself.
 * Every entry is our own work and is labelled as such. Facts come from the founder
 * (Errorless) or from this repository (the platform). Never add a client name, a result
 * or a number here unless it is real and you can stand behind it.
 */

export type WorkScreenshot = { src: string; alt: string; width: number; height: number }

export type WorkItem = {
  slug: string
  name: string
  /** Shown on every card and page so nobody mistakes it for client work. */
  label: 'Our product' | 'Built by us'
  status: string
  seoTitle: string
  metaDescription: string
  h1: string
  summary: string
  problem: string
  role: string
  decisions: { title: string; detail: string }[]
  features: string[]
  stack: string[]
  /** Where things stand today. Only true statements. */
  statusNote: string
  next?: string
  links: { label: string; href: string }[]
  /** Files in /public. Leave empty until real screenshots exist. */
  screenshots: WorkScreenshot[]
  /** Service slugs this work demonstrates. */
  services: string[]
  /** The "at a glance" case-study block. Leave timeline out unless the dates are known. */
  glance: { product: string; scope: string; outcome: string; timeline?: string }
}

/** Descriptive link text for each service, used where work pages link to services. */
export const SERVICE_ANCHORS: Record<string, string> = {
  'full-stack-development': 'full-stack web development',
  'mobile-app-development': 'mobile app development',
  'ui-ux-design': 'UI/UX design',
  'backend-api-development': 'backend and API development',
  'ai-integration': 'AI integration services',
  'saas-development': 'SaaS development',
}

export const WORK: WorkItem[] = [
  {
    slug: 'errorless',
    name: 'Errorless',
    label: 'Our product',
    status: 'Early access',
    seoTitle: 'Errorless: AI Code Debugging Tool | CodewithTanvir',
    metaDescription:
      'Errorless is our own AI developer tool for debugging, generating, analysing and optimising code, built with Next.js, Clerk and the Gemini API. Now in early access.',
    h1: 'Errorless: an AI tool that helps developers debug and improve code',
    summary:
      'Errorless is a developer productivity tool built and run by CodewithTanvir. Paste the code that is failing and it points to the problem line, explains the root cause in plain language and suggests a fix. It can also generate, analyse and optimise code, and has an IDE-style chat.',
    problem:
      'Developers lose a lot of time on bugs: reading stack traces, searching for the cause and trying fixes one by one. Errorless puts the explanation and a suggested fix next to the code, so the time goes into building instead of searching.',
    role:
      'Tanvirahmad Vhora designed and built Errorless independently, as its sole developer, under CodewithTanvir: product design, the web app, the AI integration and the Android app.',
    decisions: [
      { title: 'AI requests go through our own backend', detail: 'The browser does not call the AI model directly. Each Debug, Generate, Analyze, Optimize or chat request goes to Next.js API routes on the server, which call the Gemini API.' },
      { title: 'One web stack from page to API', detail: 'Next.js with TypeScript serves both the interface and the server routes, deployed on Vercel, so one codebase covers the product.' },
      { title: 'Sign-in handled by Clerk', detail: 'Clerk provides authentication, so accounts and sessions are not built from scratch.' },
      { title: 'A native Android app', detail: 'The Android version is written natively in Kotlin with Gradle.' },
    ],
    features: ['Debug: find the failing line and explain the cause', 'Generate code from a description', 'Analyze existing code', 'Optimize code', 'IDE-style chat about your code'],
    stack: ['Next.js', 'TypeScript', 'Next.js API routes', 'Clerk', 'Vercel', 'Gemini API', 'Kotlin', 'Gradle'],
    statusNote:
      'Early access. The AI features currently run in the cloud: submitted code is processed through the Errorless backend by the Gemini API, not on your device.',
    next: 'Work is under way on a local-AI architecture, so that supported coding models can eventually run on the user’s own device with less reliance on external AI APIs.',
    links: [{ label: 'Try Errorless', href: 'https://errorless.vercel.app/devmode' }],
    screenshots: [],
    services: ['ai-integration', 'full-stack-development', 'saas-development', 'mobile-app-development', 'ui-ux-design'],
    glance: {
      product: 'Errorless, our own product (not client work)',
      scope: 'Product design, the web app, server API routes, AI integration, sign-in and a native Android version',
      outcome: 'In early access on the web with five AI features: Debug, Generate, Analyze, Optimize and IDE chat',
    },
  },
  {
    slug: 'codewithtanvir-platform',
    name: 'CodewithTanvir platform',
    label: 'Built by us',
    status: 'Live',
    seoTitle: 'Next.js Platform with Client Dashboard | CodewithTanvir',
    metaDescription:
      'Our own website and platform: a Next.js 16 site with a client dashboard, Razorpay payments, a recruitment system and instant lead alerts, built in-house.',
    h1: 'The CodewithTanvir platform: website, client dashboard and recruitment system',
    summary:
      'The site you are on is more than a brochure. Behind the marketing pages is a signed-in client dashboard, online payments, a full recruitment system and a lead pipeline, all built in-house with the same stack we use for client projects.',
    problem:
      'A new studio needs to win enquiries, onboard clients, take payments and hire, without paying for and stitching together a separate tool for each job.',
    role:
      'Designed and built in-house by Tanvirahmad Vhora: design, frontend, backend, database, integrations and deployment.',
    decisions: [
      { title: 'Leads are saved before anything else happens', detail: 'A contact-form enquiry is stored in the database first. Only then is a signed alert sent so the owner gets an email at once. Requests older than five minutes are rejected and each signature is accepted once, and the form still succeeds if the alert fails, so no enquiry is lost.' },
      { title: 'One source of truth for content', detail: 'Services, prices, FAQs and contact details live in one file that feeds the pages, the structured data, the sitemap and llms.txt, so what search engines read always matches what visitors see.' },
      { title: 'An assistant that cannot make things up', detail: 'The signed-in help assistant is retrieval-based, not generative AI: it only returns answers stored in a knowledge base generated from the site’s own data, and tests fail if that knowledge base goes stale.' },
      { title: 'Built to be found', detail: 'Every page has its own title, description and canonical URL, plus structured data for the organisation, services, FAQs and job posts.' },
    ],
    features: ['Service, pricing and careers pages', 'Client dashboard: projects, messages, meetings and payments', 'Razorpay checkout', 'Recruitment system with online applications and an applicant tracker', 'Instant email alerts for new enquiries', 'Signed-in help assistant answering from verified site data'],
    stack: ['Next.js 16', 'TypeScript', 'Supabase', 'Clerk', 'Razorpay', 'Google Apps Script', 'Vercel'],
    statusNote: 'Live at codewithtanvir.in.',
    links: [{ label: 'Contact form', href: '/contact' }, { label: 'Careers', href: '/careers' }],
    screenshots: [],
    services: ['full-stack-development', 'backend-api-development', 'saas-development', 'ui-ux-design'],
    glance: {
      product: 'The CodewithTanvir website and platform, our own (not client work)',
      scope: 'Design, marketing pages, client dashboard, payments, recruitment system, lead alerts, SEO and deployment',
      outcome: 'Live at codewithtanvir.in, handling the studio’s enquiries, client dashboard, payments and job applications',
    },
  },
]

export const getWork = (slug: string) => WORK.find(w => w.slug === slug)
export const workForService = (serviceSlug: string) => WORK.filter(w => w.services.includes(serviceSlug))
