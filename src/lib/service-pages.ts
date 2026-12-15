/**
 * Search-focused content for each service's own page (/services/[slug]).
 * Each page targets ONE search intent. Facts here must stay true: prices and timelines
 * come from PACKAGES / HOME_FAQS, and "built by us" examples come from SHOWCASE.
 * Never add client names, results or counts here unless they are real and approved.
 */

export type ServicePage = {
  /** Full <title>, 60 characters or fewer so Google shows it whole. */
  seoTitle: string
  /** Meta description, about 140–160 characters. */
  metaDescription: string
  h1: string
  /** Answer-first opening paragraph: what it is, who it is for, what you get. */
  intro: string
  whoFor: string[]
  /** Slugs from PACKAGES that fit this service. */
  packages: string[]
  /** Names from SHOWCASE that show this kind of work (our own products, labelled as such). */
  builtByUs: string[]
  faqs: { q: string; a: string }[]
}

export const SERVICE_PAGES: Record<string, ServicePage> = {
  'full-stack-development': {
    seoTitle: 'Full-Stack Web Development for Startups | CodewithTanvir',
    metaDescription:
      'Full-stack web development with Next.js, TypeScript and Supabase: business websites, web apps and MVPs for startups and growing businesses in India and abroad.',
    h1: 'Full-stack web development for startups and growing businesses',
    intro:
      'CodewithTanvir builds websites and web applications end to end: the database, the backend and APIs, and a fast, search-friendly frontend in Next.js. You work directly with the founder, see a demo every week and own all of the code.',
    whoFor: [
      'Businesses that need a fast website that brings in enquiries',
      'Startups that need a web app or MVP to launch and test',
      'Teams that need an internal tool, dashboard or admin panel',
    ],
    packages: ['starter-website', 'business-website', 'web-app-mvp', 'website-care'],
    builtByUs: ['CodewithTanvir platform'],
    faqs: [
      { q: 'How long does a website or web app take?', a: 'A marketing website typically takes 2–4 weeks and an MVP web app 6–12 weeks. You get an exact timeline after a free discovery call.' },
      { q: 'Which technology do you use for web development?', a: 'Next.js and React with TypeScript on the frontend, Node.js or Python on the backend, and PostgreSQL through Supabase for the database, deployed on Vercel.' },
      { q: 'Do I own the code?', a: 'Yes. You get full ownership of the code and intellectual property for the work you pay for.' },
    ],
  },
  'mobile-app-development': {
    seoTitle: 'React Native App Development, iOS & Android | CodewithTanvir',
    metaDescription:
      'Cross-platform mobile app development with React Native and Expo: one codebase for Android and iOS, with backend, admin panel and Play Store release support.',
    h1: 'React Native app development for Android and iOS',
    intro:
      'CodewithTanvir builds cross-platform mobile apps with React Native and Expo, so one codebase runs on Android and iOS. A project covers the app, its backend and admin panel, and help releasing it to the stores.',
    whoFor: [
      'Startups launching their first mobile app',
      'Businesses that want an app for their customers or staff',
      'Products that already have a website and now need an app',
    ],
    packages: ['android-app-mvp', 'ui-ux-design'],
    builtByUs: [],
    faqs: [
      { q: 'How long does it take to build a mobile app?', a: 'An MVP mobile app usually takes 6–10 weeks. The exact timeline is agreed after a free discovery call.' },
      { q: 'Does the Android App MVP include iOS?', a: 'The Android App MVP package covers the Android app and Play Store release support. Because it is built in React Native, an iOS version can be added; that release is quoted separately.' },
      { q: 'Why React Native instead of separate native apps?', a: 'One React Native codebase serves both Android and iOS, which usually costs less to build and maintain than two separate native apps, while still feeling native to users.' },
    ],
  },
  'ui-ux-design': {
    seoTitle: 'UI/UX Design for Web and Mobile Apps | CodewithTanvir',
    metaDescription:
      'UI/UX design for web and mobile apps: research, wireframes, Figma screens, clickable prototypes and developer handoff. Priced per screen with clear revisions.',
    h1: 'UI/UX design for web and mobile apps',
    intro:
      'CodewithTanvir designs product interfaces in Figma: user flows, wireframes, high-fidelity screens and a clickable prototype you can test before any code is written, with files prepared for a clean developer handoff.',
    whoFor: [
      'Startups planning an app or product before development',
      'Teams redesigning a product that is hard to use',
      'Developers who need production-ready screens to build from',
    ],
    packages: ['ui-ux-design'],
    builtByUs: [],
    faqs: [
      { q: 'How is UI/UX design priced?', a: 'Design is priced per screen and includes Figma screens, a clickable prototype and developer handoff, with two rounds of revisions per screen. See the pricing page for the current rate.' },
      { q: 'Can you also build the design?', a: 'Yes. The same team can develop the design as a website, web app or mobile app, or hand the Figma files to your own developers.' },
      { q: 'What do I get at the end?', a: 'Figma files with every agreed screen, a clickable prototype and handoff notes your developers can build from.' },
    ],
  },
  'backend-api-development': {
    seoTitle: 'Backend & API Development (Node.js, Python) | CodewithTanvir',
    metaDescription:
      'Backend and API development with Node.js, Python and FastAPI: secure REST and GraphQL APIs, real-time features, databases and documentation built to scale.',
    h1: 'Backend and API development with Node.js and Python',
    intro:
      'CodewithTanvir builds the server side of products: REST and GraphQL APIs, real-time features with WebSockets, authentication, databases and the documentation your team needs, built with Node.js or Python.',
    whoFor: [
      'Products that need an API for a web or mobile app',
      'Businesses connecting their tools, payments or data',
      'Teams that need an existing backend made faster or more secure',
    ],
    packages: ['web-app-mvp'],
    builtByUs: ['CodewithTanvir platform'],
    faqs: [
      { q: 'Which backend technologies do you use?', a: 'Node.js and Python (FastAPI), with PostgreSQL through Supabase, Docker and AWS where needed.' },
      { q: 'Do you document the API?', a: 'Yes. API documentation is part of the work, so your team or other developers can use and extend it.' },
      { q: 'Can you work on an existing backend?', a: 'Yes. Tell us what you have and what you need; anything outside a package is quoted in writing before work starts.' },
    ],
  },
  'ai-integration': {
    seoTitle: 'AI Integration: Chatbots, RAG & Automation | CodewithTanvir',
    metaDescription:
      'AI integration for websites and products: custom AI chatbots, RAG on your own documents, LLM features and workflow automation, built with guardrails.',
    h1: 'AI integration services: chatbots, RAG and automation',
    intro:
      'CodewithTanvir adds practical AI to new and existing products: chat assistants that answer from your own content, retrieval-augmented generation (RAG) over your documents, LLM features and automation of repetitive work, with evaluation and guardrails so answers stay reliable.',
    whoFor: [
      'Service businesses that answer the same questions every day',
      'Teams that spend hours on copy-paste and data entry',
      'Products that want an AI feature their users will actually use',
    ],
    packages: ['ai-website-assistant'],
    builtByUs: ['Errorless'],
    faqs: [
      { q: 'What does an AI integration project include?', a: 'Scoping the use case, connecting a model such as OpenAI or the Claude API to your data, building the feature or workflow, and testing its answers with guardrails before launch.' },
      { q: 'Who pays for AI usage?', a: 'AI model usage fees are billed at cost, separately from the project price, so you only pay for what your assistant actually uses.' },
      { q: 'Can AI reply to customers without me checking?', a: 'It is up to you. Many workflows keep a person in the loop: the AI drafts the reply or fills in the details, and you approve before anything is sent.' },
    ],
  },
  'saas-development': {
    seoTitle: 'SaaS Product Development, MVP to Launch | CodewithTanvir',
    metaDescription:
      'SaaS development from idea to launch: authentication, subscription billing with Stripe or Razorpay, dashboards, onboarding and multi-tenant architecture.',
    h1: 'SaaS product development, from MVP to launch',
    intro:
      'CodewithTanvir builds SaaS products end to end: sign-up and roles, subscription billing with Stripe or Razorpay, dashboards, onboarding emails and multi-tenant architecture, starting with an MVP you can put in front of customers.',
    whoFor: [
      'Founders turning an idea into a first paid product',
      'Businesses turning an internal tool into a product they can sell',
      'Teams that need billing, roles and dashboards added to an app',
    ],
    packages: ['web-app-mvp', 'ui-ux-design'],
    builtByUs: ['CodewithTanvir platform'],
    faqs: [
      { q: 'How long does a SaaS product take to build?', a: 'An MVP usually takes 6–12 weeks and a full SaaS product 3–6 months. The exact timeline is agreed after a free discovery call.' },
      { q: 'Which payment providers do you integrate?', a: 'Stripe for international billing and Razorpay for payments in India, including subscriptions.' },
      { q: 'Do you help after launch?', a: 'Yes. Every project includes a post-launch support window, and monthly maintenance plans are available for updates and new features.' },
    ],
  },
}
