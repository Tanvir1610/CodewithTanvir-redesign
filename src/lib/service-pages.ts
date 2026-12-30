/**
 * Search-focused content for each service's own page (/services/[slug]).
 * Each page targets ONE search intent. Facts here must stay true: prices and timelines
 * come from PACKAGES / HOME_FAQS, and "built by us" examples come from WORK (src/lib/work.ts).
 * Never add client names, results or counts here unless they are real and approved.
 */

export type DepthSection = { h: string; p?: string[]; items?: string[] }

export type ServicePage = {
  /** Full <title>, 60 characters or fewer so Google shows it whole. */
  seoTitle: string
  /** Meta description, about 140–160 characters. */
  metaDescription: string
  h1: string
  /** Answer-first opening paragraph: what it is, who it is for, what you get. */
  intro: string
  whoFor: string[]
  /** The 400–600 word in-depth section shown right after the intro: problems, scope, deliverables. */
  depth?: DepthSection[]
  /** Slugs from PACKAGES that fit this service. */
  packages: string[]
  /** Steps shown instead of PROCESS, for a service that does not follow the software process. */
  process?: { step: string; title: string; desc: string }[]
  faqs: { q: string; a: string }[]
}

export const SERVICE_PAGES: Record<string, ServicePage> = {
  'full-stack-development': {
    seoTitle: "Full-Stack Web Development Services in India | CodewithTanvir",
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
    depth: [
      {"h": "Problems we solve", "p": ["Most businesses come to us with one of three problems. Their website looks dated, loads slowly on phones and brings in few enquiries. Their team runs on spreadsheets and copy-paste because no tool fits how they actually work. Or they have a product idea and need a working version in front of customers before spending on a bigger build.", "Full-stack development covers all three, because one team builds every layer: the database that stores your data, the backend and APIs that hold the business rules, and the frontend people actually see and use."]},
      {"h": "What a project covers", "p": ["Every project starts with a free discovery call where we agree the goals, the pages or features, the timeline and the price in writing before any code is written. Design comes next as wireframes and Figma screens you approve. Then we build in TypeScript and show you a working demo every week, so you always see real progress instead of waiting for a big reveal.", "A typical scope includes:"], "items": ["Pages or app screens, built mobile-first", "Login, user roles and an admin panel where needed", "Database design in PostgreSQL through Supabase", "Contact and lead forms that arrive in your email", "Payments with Razorpay or Stripe", "Technical SEO: titles, descriptions, sitemap, structured data and Search Console", "Deployment on Vercel, with monitoring after launch"]},
      {"h": "Why we build on Next.js", "p": ["We build websites and web apps with Next.js and React. Pages are rendered on the server, so they load fast and search engines can read them fully, which matters for a business that wants Google enquiries. The same codebase can grow from a five-page website into a web app with logins and dashboards, without starting again.", "This website is built the same way. It runs a client dashboard, online payments and a recruitment system on Next.js, Supabase and Clerk; you can read how in the platform write-up linked below. For how we work with businesses across the country, see [web development company in India](/web-development-company-india)."]},
      {"h": "How we work and how payment works", "p": ["You work directly with the founder, from the first call to launch, and every enquiry gets a reply within 24 hours. A marketing website typically takes 2 to 4 weeks and an MVP web app 6 to 12 weeks. You see progress in a demo every week, and anything outside the agreed scope is quoted in writing before work starts, so there are no surprise charges.", "Projects up to ₹50,000 are paid 50% in advance and 50% before launch. Larger projects are paid 30% in advance, 40% at the mid-project demo and 30% before handover, by UPI, bank transfer or Razorpay. CodewithTanvir is not registered under GST, so no GST is added to the quoted price."]},
      {"h": "What you get at the end", "items": ["A live website or web app on your own domain", "Full ownership of the code and intellectual property", "Search-ready pages with titles, descriptions, structured data and a sitemap", "A post-launch support window, with the Website Care Plan available after it"]},
    ],
    packages: ['starter-website', 'business-website', 'web-app-mvp', 'website-care'],
    faqs: [
      { q: 'How long does a website or web app take?', a: 'A marketing website typically takes 2–4 weeks and an MVP web app 6–12 weeks. You get an exact timeline after a free discovery call.' },
      { q: 'Which technology do you use for web development?', a: 'Next.js and React with TypeScript on the frontend, Node.js or Python on the backend, and PostgreSQL through Supabase for the database, deployed on Vercel.' },
      { q: 'Do I own the code?', a: 'Yes. You get full ownership of the code and intellectual property for the work you pay for.' },
      {"q": "Do you build websites for small businesses?", "a": "Yes. The Starter Website and Business Website packages are made for shops, clinics, coaches, agencies and startups. The pricing page lists what each includes and costs."},
      {"q": "Can you take over and improve an existing website?", "a": "Yes. Tell us what you have; changes are quoted in writing before work starts, and the Website Care Plan covers websites we take over as well as ones we build."},
    ],
  },
  'mobile-app-development': {
    seoTitle: "Mobile App Development Services in India | CodewithTanvir",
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
    depth: [
      {"h": "Problems we solve", "p": ["A mobile app makes sense when your customers or staff need something they use often, on the move: booking, ordering, tracking, field work or a member area. The hard part is usually not the screens. It is the account system, the data behind the app, the admin panel your team uses, and getting through Play Store and App Store review.", "We build all of that as one project, so the app, its backend and its admin panel are designed to work together from the start."]},
      {"h": "What a project covers", "p": ["We build with React Native and Expo, so one TypeScript codebase produces both the Android and the iOS app. A project starts with a free discovery call and a written scope, then Figma designs you approve, then a working demo every week as the app takes shape."], "items": ["Android and iOS app from one codebase", "Sign-in and user accounts", "Backend, database and admin panel", "Push notifications", "Offline support for poor connections", "In-app purchases or payments where needed", "Play Store release support, with App Store release quoted where needed"]},
      {"h": "After launch", "p": ["Apps need care after release: new phone and OS versions, store policy changes, bug fixes and new features. Every project includes a post-launch support window, and monthly maintenance plans are available after it, so the app keeps working as phones and stores change.", "App store fees are not included in our price: they are paid directly to Google and, for iOS, to Apple."]},
      {"h": "How we work and how payment works", "p": ["You work directly with the founder, from the first call to launch, and every enquiry gets a reply within 24 hours. An MVP mobile app typically takes 6 to 10 weeks, depending on the features and the backend it needs. You see progress in a demo every week, and anything outside the agreed scope is quoted in writing before work starts, so there are no surprise charges.", "Projects up to ₹50,000 are paid 50% in advance and 50% before launch. Larger projects are paid 30% in advance, 40% at the mid-project demo and 30% before handover, by UPI, bank transfer or Razorpay. CodewithTanvir is not registered under GST, so no GST is added to the quoted price."]},
      {"h": "What you get at the end", "items": ["The Android app, ready for release, and the iOS app if it is in scope", "Full ownership of the code and intellectual property", "The backend and admin panel, deployed", "A post-launch support window, with monthly maintenance after it"]},
    ],
    packages: ['android-app-mvp', 'ui-ux-design'],
    faqs: [
      { q: 'How long does it take to build a mobile app?', a: 'An MVP mobile app usually takes 6–10 weeks. The exact timeline is agreed after a free discovery call.' },
      { q: 'Does the Android App MVP include iOS?', a: 'The Android App MVP package covers the Android app and Play Store release support. Because it is built in React Native, an iOS version can be added; that release is quoted separately.' },
      { q: 'Why React Native instead of separate native apps?', a: 'One React Native codebase serves both Android and iOS, which usually costs less to build and maintain than two separate native apps, while still feeling native to users.' },
      {"q": "Do you publish the app to the Play Store for me?", "a": "Yes. Play Store release support is part of the Android App MVP package. The store fees themselves are not included and are paid to Google directly."},
      {"q": "Can the app work without an internet connection?", "a": "Yes, where the app needs it. Offline support stores data on the phone and syncs it when the connection comes back."},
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
    faqs: [
      { q: 'Which backend technologies do you use?', a: 'Node.js and Python (FastAPI), with PostgreSQL through Supabase, Docker and AWS where needed.' },
      { q: 'Do you document the API?', a: 'Yes. API documentation is part of the work, so your team or other developers can use and extend it.' },
      { q: 'Can you work on an existing backend?', a: 'Yes. Tell us what you have and what you need; anything outside a package is quoted in writing before work starts.' },
    ],
  },
  'ai-integration': {
    seoTitle: "AI Integration Services in India | CodewithTanvir",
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
    depth: [
      {"h": "Problems we solve", "p": ["AI is useful when it removes repetitive work people already do every day. The common cases are answering the same customer questions again and again, copying details from emails and forms into spreadsheets, searching through documents for one answer, and writing first drafts of routine replies.", "We start from that work, not from the model, and agree in writing what the AI will and will not do before building it."]},
      {"h": "What we build", "items": ["Chat assistants that answer from your own services, FAQs and documents", "Retrieval-augmented generation (RAG): answers based on your own documents instead of the model’s general knowledge", "Workflow automation: read enquiries, pull out the details and add them to your sheet or CRM", "AI-drafted replies that a person checks and approves before they are sent", "AI features inside an existing web or mobile app"]},
      {"h": "How we keep answers reliable", "p": ["A model that sounds confident can still be wrong, so every AI feature we build has evaluation and guardrails. We test it on real examples of the questions it will get, limit it to the topics it should answer, and make it say when it does not know rather than guess. For anything that reaches a customer, you can keep a person in the loop to approve the AI’s draft.", "We work with OpenAI, the Claude API and Google’s Gemini, and choose per project on quality, cost and where your data needs to stay. Errorless, our own AI code debugging tool, is built on the Gemini API; its write-up is linked below."]},
      {"h": "How we work and how payment works", "p": ["You work directly with the founder, from the first call to launch, and every enquiry gets a reply within 24 hours. An AI assistant added to an existing website typically takes 1 to 2 weeks; larger AI features inside a product are scoped and timed after the discovery call. You see progress in a demo every week, and anything outside the agreed scope is quoted in writing before work starts, so there are no surprise charges.", "Projects up to ₹50,000 are paid 50% in advance and 50% before launch. Larger projects are paid 30% in advance, 40% at the mid-project demo and 30% before handover, by UPI, bank transfer or Razorpay. CodewithTanvir is not registered under GST, so no GST is added to the quoted price."]},
      {"h": "Costs to plan for", "p": ["There are two costs: the one-time project price, and the AI model usage fees each time the feature runs. Usage fees are billed at cost, so you pay only for what your assistant actually uses."]},
    ],
    packages: ['ai-website-assistant'],
    faqs: [
      { q: 'What does an AI integration project include?', a: 'Scoping the use case, connecting a model such as OpenAI or the Claude API to your data, building the feature or workflow, and testing its answers with guardrails before launch.' },
      { q: 'Who pays for AI usage?', a: 'AI model usage fees are billed at cost, separately from the project price, so you only pay for what your assistant actually uses.' },
      { q: 'Can AI reply to customers without me checking?', a: 'It is up to you. Many workflows keep a person in the loop: the AI drafts the reply or fills in the details, and you approve before anything is sent.' },
      {"q": "Can I add an AI assistant to my existing website?", "a": "Yes. The AI Website Assistant package adds a chat assistant trained on your services and FAQs to your current website, with leads sent to your email."},
      {"q": "Which AI models do you work with?", "a": "OpenAI, the Claude API and Google’s Gemini, chosen per project. We also use LangChain and vector databases such as Pinecone for document search."},
    ],
  },
  'saas-development': {
    seoTitle: "SaaS Development Company in India | CodewithTanvir",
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
    depth: [
      {"h": "Problems we solve", "p": ["Most of the work in a SaaS product is not the main feature. It is everything around it: sign-up and login, teams and roles, subscription billing, onboarding emails, an admin view, and keeping each customer’s data separate. Founders who build that from scratch often spend months before a customer can pay.", "We build those foundations with proven services, so your time and budget go into the part of the product that makes it worth paying for."]},
      {"h": "What a project covers", "p": ["We usually start with an MVP: the smallest version that real customers can sign up for, use and pay for. The scope is fixed in writing after a free discovery call, and you see a working demo every week."], "items": ["Sign-up, login and role-based access with Clerk", "Multi-tenancy, so each customer’s data stays separate", "Subscription billing with Stripe or Razorpay", "Customer and admin dashboards with analytics", "Onboarding flows and transactional email", "Deployment on Vercel with Supabase for the database"]},
      {"h": "From MVP to full product", "p": ["An MVP usually takes 6 to 12 weeks and a full SaaS product 3 to 6 months. Because the MVP is built on the same stack as the full product, it grows into it instead of being thrown away. Features that can wait, such as advanced analytics or integrations, are planned for after launch, once paying customers show what matters most.", "Our own platform, the website you are on, uses the same building blocks: a signed-in dashboard, Razorpay payments and role-based access. Its write-up is linked below."]},
      {"h": "How we work and how payment works", "p": ["You work directly with the founder, from the first call to launch, and every enquiry gets a reply within 24 hours. The exact timeline for your product is agreed in writing after the discovery call. You see progress in a demo every week, and anything outside the agreed scope is quoted in writing before work starts, so there are no surprise charges.", "Projects up to ₹50,000 are paid 50% in advance and 50% before launch. Larger projects are paid 30% in advance, 40% at the mid-project demo and 30% before handover, by UPI, bank transfer or Razorpay. CodewithTanvir is not registered under GST, so no GST is added to the quoted price."]},
      {"h": "What you get at the end", "items": ["A live product your customers can sign up for and pay for", "Full ownership of the code and intellectual property", "Billing, roles and dashboards working from day one", "A post-launch support window, with monthly maintenance plans after it"]},
    ],
    packages: ['web-app-mvp', 'ui-ux-design'],
    faqs: [
      { q: 'How long does a SaaS product take to build?', a: 'An MVP usually takes 6–12 weeks and a full SaaS product 3–6 months. The exact timeline is agreed after a free discovery call.' },
      { q: 'Which payment providers do you integrate?', a: 'Stripe for international billing and Razorpay for payments in India, including subscriptions.' },
      { q: 'Do you help after launch?', a: 'Yes. Every project includes a post-launch support window, and monthly maintenance plans are available for updates and new features.' },
      {"q": "Can you build a multi-tenant SaaS?", "a": "Yes. Multi-tenancy, where each customer organisation’s data is kept separate, is a standard part of our SaaS builds."},
      {"q": "Should I start with an MVP?", "a": "Usually, yes. The Web App MVP package covers login, roles, a database, a dashboard and an admin panel, with the scope fixed after a free discovery call."},
    ],
  },
  'video-editing': {
    seoTitle: 'Video Editing for Reels, Shorts & YouTube | CodewithTanvir',
    metaDescription:
      'Video editing for businesses and creators: Reels, Shorts, YouTube and promo videos edited from your footage, with a custom quote based on what you need.',
    h1: 'Video editing for Reels, Shorts and YouTube',
    intro:
      'CodewithTanvir edits videos for businesses and creators. You send the footage, and we turn it into Reels, Shorts, YouTube videos or promo videos that are ready to post. Every quote is made for the client, so you pay for what you need.',
    whoFor: [
      'Businesses that want Reels and promo videos from their own footage',
      'YouTubers and creators who want help with editing',
      'Coaches and teachers who record lessons or talks',
    ],
    packages: [],
    process: [
      { step: '01', title: 'Tell us what you need', desc: 'The kind of video, how many, how long, and any video whose style you like.' },
      { step: '02', title: 'Get your quote', desc: 'You get a price in writing for your videos. Work starts only after you agree to it.' },
      { step: '03', title: 'We edit', desc: 'You share the footage, and we edit it and send you the video to check.' },
      { step: '04', title: 'Post it', desc: 'Once you are happy with the video, you get the final file, ready to post.' },
    ],
    faqs: [
      { q: 'How much does video editing cost?', a: 'There is no fixed price. The quote depends on how many videos you need, how long each one is, the style of editing and when you need them. You get it in writing before any work starts.' },
      { q: 'Which videos do you edit?', a: 'Instagram Reels, YouTube Shorts, longer YouTube videos and promo videos. Captions, motion graphics and thumbnails can be part of the quote.' },
      { q: 'Can I get videos edited every month?', a: 'Yes. Ask for a single video or a batch every month, and the quote will cover the number you need.' },
      { q: 'What should I send for a quote?', a: 'Tell us the kind of video, the number of videos, the length you want and your deadline. A link to a video you like helps us understand the style.' },
    ],
  },
}
