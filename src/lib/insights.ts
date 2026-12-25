/**
 * Insights: answer-first articles for buyers. Each article links to the service it supports and
 * to /contact. Prices are read from PACKAGES so an article can never quote an old price.
 * Rules: no invented statistics, market figures, clients or results. Where a figure depends on
 * the market, say what drives it instead of guessing a number.
 *
 * Paragraph text may contain links written as [anchor text](/path).
 */
import { PACKAGES, formatInr } from '@/lib/site'

export type InsightSection = { h: string; p?: string[]; items?: string[] }

export type Insight = {
  slug: string
  /** Full <title>, 60 characters or fewer. */
  seoTitle: string
  description: string
  h1: string
  published: string // YYYY-MM-DD
  updated: string   // YYYY-MM-DD
  /** The direct answer, shown first. */
  answer: string
  sections: InsightSection[]
  /** The service page this article supports most. */
  service: { slug: string; anchor: string }
}

const pkg = (slug: string) => {
  const p = PACKAGES.find(x => x.slug === slug)
  if (!p) throw new Error(`Unknown package ${slug}`)
  return p
}
const std = (slug: string) => `${pkg(slug).from ? 'from ' : ''}${formatInr(pkg(slug).standardInr)}${pkg(slug).unit ?? ''}`

export const AUTHOR = { name: 'Tanvirahmad Vhora', role: 'Founder, CodewithTanvir', url: '/about' }

export const INSIGHTS: Insight[] = [
  {
    slug: 'website-cost-in-india',
    seoTitle: 'How Much Does a Website Cost in India? | CodewithTanvir',
    description:
      'What decides the price of a business website in India, the costs people forget, and what our own packages cost, explained by a web development studio.',
    h1: 'How much does a business website cost in India?',
    published: '2026-12-15',
    updated: '2026-12-15',
    answer:
      `It depends mostly on three things: how many pages and features the site needs, who builds it, and what it costs to run each year. As a concrete reference, our standard prices are ${std('starter-website')} for a Starter Website for shops and local services, ${std('business-website')} for a Business Website with a blog and SEO, and ${std('web-app-mvp')} for a custom web app. Running costs such as the domain, hosting and maintenance come on top of any build price.`,
    sections: [
      { h: 'What decides the price', p: [
        'Two websites that look similar can be priced very differently, because the price follows the work behind the page, not the look of it. These are the factors that move it most:'],
        items: [
          'Pages: a five-page site for a shop is a different job from a twenty-page site for a clinic with several services and locations.',
          'Features: a contact form is simple; online booking, payments, customer logins or a product catalogue each add real work.',
          'Design: adapting a ready-made layout costs less than a design made for your brand from scratch.',
          'Content: if you supply the text and photos, the price stays lower. Copywriting and photography are separate work.',
          'Search and speed: titles, descriptions, structured data, a sitemap and speed tuning take time, and they are what helps a site bring in Google enquiries.',
          'Support: whether someone fixes problems and makes small changes after launch, or you are on your own.',
        ] },
      { h: 'Who builds it changes the price', p: [
        'A do-it-yourself website builder has the lowest upfront cost, but your time is the price, and you are limited to what the builder allows. A freelancer usually costs less than a studio and can be a good fit for a simple site; ask who handles support if they become unavailable. A studio costs more per project, and in return you should get a written scope, a fixed price, a process and someone accountable after launch.',
        'Whichever you choose, ask who will own the website. With us you get full ownership of the code; with some providers and builders you rent the site and lose it if you stop paying.'] },
      { h: 'The running costs people forget', p: ['The build price is not the whole cost. Plan for these as well:'],
        items: [
          'Domain name: renewed every year.',
          'Hosting: a monthly or yearly fee, higher for sites with apps, logins or heavy traffic.',
          'Business email on your own domain, if you want it.',
          'Maintenance: updates, backups, security fixes and small changes.',
          'Payment gateway fees, if you take payments online: providers such as Razorpay charge a fee on each transaction.',
          'GST: many providers add GST to their quotes. CodewithTanvir is not registered under GST, so our prices have no GST added.',
        ] },
      { h: 'What our packages cost', p: [
        'These are our standard prices, listed here so you have real numbers to compare. The [pricing page](/pricing) shows what each package includes and excludes, and any founding-client offer that is currently open.'],
        items: [
          `Starter Website (up to 5 pages, contact form, WhatsApp button, basic SEO): ${std('starter-website')}`,
          `Business Website (up to 10 pages, blog, lead forms, on-page SEO, speed tuning): ${std('business-website')}`,
          `SEO Setup for an existing site: ${std('seo-setup')}`,
          `Website Care Plan (hosting management, backups, small changes): ${std('website-care')}`,
          `Web App MVP (login, database, dashboard, admin panel): ${std('web-app-mvp')}, scoped after a discovery call`,
        ] },
      { h: 'How to get an accurate quote', p: [
        'A quote is only as accurate as the brief behind it. Before you ask anyone for a price, write down the pages you need, the features (forms, booking, payments, logins), whether you will supply the text and photos, two or three websites you like, and when you need it live.',
        'If your site needs more than pages and forms, such as customer accounts or a dashboard, read about our [full-stack web development for startups](/services/full-stack-development). For a fixed quote on your own project, [send us your requirements](/contact) and we will reply within 24 hours.'] },
    ],
    service: { slug: 'full-stack-development', anchor: 'full-stack web development for startups' },
  },
  {
    slug: 'nextjs-for-startups',
    seoTitle: 'Next.js for Startups: When It Makes Sense | CodewithTanvir',
    description:
      'When Next.js is the right choice for a startup website or web app, when it is not, and what a Next.js project usually involves, from a studio that builds with it.',
    h1: 'Next.js development for startups: when it makes sense',
    published: '2026-12-15',
    updated: '2026-12-15',
    answer:
      'Next.js makes sense when your website needs to be found on Google and also has to grow into a real web app, with logins, dashboards or payments. It is usually more than you need for a simple brochure site that you want to edit yourself, and it is not the tool for a mobile app on its own.',
    sections: [
      { h: 'What Next.js is', p: [
        'Next.js is a framework built on React, one of the most widely used libraries for building web interfaces. It adds what a production website needs on top of React: pages that are rendered on the server, routing, image handling, and server code for forms and APIs, all in one project.',
        'The part that matters most for a business is server rendering. Each page arrives as finished HTML, so it shows quickly and search engines can read it fully, while it still behaves like an app once it has loaded.'] },
      { h: 'When it makes sense', items: [
        'Your website is a sales channel: you need pages that load fast and rank, not just a pretty landing page.',
        'You expect to add app features later, such as customer accounts, a dashboard, bookings or payments, and do not want to rebuild the site to get them.',
        'You want one codebase for the marketing site and the product, so one team can work on both.',
        'You want to hire for it later: React and TypeScript are widely known, so other developers can pick up the code.',
      ] },
      { h: 'When something else fits better', items: [
        'A simple brochure site that a non-technical owner wants to edit every day may be better on a content management system or a website builder.',
        'A mobile app on its own is built with React Native or native code; Next.js can still serve its website and admin panel.',
        'A very small one-page campaign site with no future plans does not need a framework at all.',
      ] },
      { h: 'What a Next.js project usually includes', p: [
        'Next.js is the core, and a few proven services sit around it so that nothing basic is built from scratch. On our projects that usually means TypeScript, Supabase for the PostgreSQL database and file storage, Clerk for sign-in and user roles, Razorpay or Stripe for payments, and deployment on Vercel or a Node.js host.',
        'This website is built that way. Behind the marketing pages are a client dashboard, online payments and a recruitment system, all on Next.js, Supabase and Clerk; [here is how we built the CodewithTanvir platform](/work/codewithtanvir-platform).'] },
      { h: 'From first version to full product', p: [
        'The usual path for a startup is a fast marketing site first, then a minimum viable product with the few features customers will pay for, then everything else once real users show what matters. Next.js suits that path because each step builds on the one before rather than replacing it.',
        'If you are at the first step, see our [full-stack web development for startups](/services/full-stack-development). If you are planning a subscription product, read about [SaaS MVP development in India](/services/saas-development), or [tell us what you are building](/contact).'] },
    ],
    service: { slug: 'full-stack-development', anchor: 'full-stack web development for startups' },
  },
  {
    slug: 'ai-integration-for-indian-businesses',
    seoTitle: 'AI Integration for Indian Businesses: Uses, Costs, Risks',
    description:
      'Practical AI use cases for Indian businesses, the two costs to budget for, and the risks to manage, explained by a studio that builds AI features and automation.',
    h1: 'AI integration for Indian businesses: use cases, costs and risks',
    published: '2026-12-15',
    updated: '2026-12-15',
    answer:
      'The AI projects that pay off are the ones that remove repetitive work your team already does: answering the same customer questions, copying enquiry details into spreadsheets, searching documents and drafting routine replies. Budget for two costs, the one-time build and the ongoing AI usage fees, and manage two main risks: wrong answers and careless handling of personal data.',
    sections: [
      { h: 'Use cases that work well', items: [
        'Customer support on your website: an assistant that answers questions from your own services, prices and FAQs, and passes the rest to a person.',
        'Enquiry handling: read each new enquiry email or form, pull out the name, service, budget and urgency, and add them to your sheet or CRM.',
        'Reply drafting: the AI writes a first draft of a routine reply and a person approves it before it is sent.',
        'Document search: staff ask questions in plain language and get answers from your policies, manuals or past proposals (this is called retrieval-augmented generation, or RAG).',
        'Developer and internal tools: AI features inside your own software, such as summaries, classification or code help.',
      ] },
      { h: 'Start with the work, not the model', p: [
        'The best first project is a task that happens many times a week, follows a pattern and has a clear right answer. Write down how it is done today, how long it takes and what a good result looks like. That becomes the test the AI has to pass before it goes live.',
        'Not every problem needs AI. If a fixed rule or a simple form solves it, that is cheaper and more reliable, and a good partner will tell you so.'] },
      { h: 'What it costs', p: [
        `There are two costs. The first is building it: connecting a model to your data, building the feature and testing it. As a reference, the standard price of our AI Website Assistant, a chat assistant trained on your services and FAQs and added to your existing website, is ${std('ai-website-assistant')}.`,
        'The second is usage. AI providers such as OpenAI, Anthropic (the Claude API) and Google (Gemini) charge for each request, based on how much text goes in and out. The monthly amount depends on how many conversations or documents the feature handles and which model it uses, so it should be estimated from your real volumes. On our projects these fees are billed at cost.'] },
      { h: 'Risks, and how to manage them', items: [
        'Wrong answers: AI can sound confident and still be wrong. Limit it to your own content, test it on real questions before launch, and make it hand over to a person when it is unsure.',
        'Customer-facing mistakes: for anything sent to a customer, keep a person in the loop to approve the AI’s draft, at least at first.',
        'Personal data: decide what customer data the AI may see, avoid sending more than it needs, and check how the provider stores it. India’s Digital Personal Data Protection Act, 2023 sets duties for businesses that process personal data, so check your obligations with a legal adviser.',
        'Cost surprises: set usage limits and alerts so a spike in traffic cannot run up an unexpected bill.',
        'Lock-in: keep your prompts, data and evaluation tests in your own systems, so you can change AI provider later.',
      ] },
      { h: 'Where to begin', p: [
        'Pick one repetitive task, measure it, and build the smallest version that removes it, with a person approving the output. Expand only once it works on real cases.',
        'We build this kind of work as [AI integration for customer support](/services/ai-integration) and workflow automation. Our own product Errorless uses the Gemini API for code debugging; [here is how we built it](/work/errorless). To talk through a use case for your business, [contact us](/contact).'] },
    ],
    service: { slug: 'ai-integration', anchor: 'AI integration for customer support' },
  },
  {
    slug: 'react-native-app-cost-india',
    seoTitle: 'React Native App Development Cost in India | CodewithTanvir',
    description:
      'What a React Native app costs to build in India, what drives the price, the running costs after launch and how to keep the first version affordable.',
    h1: 'How much does a React Native app cost in India?',
    published: '2026-12-15',
    updated: '2026-12-15',
    answer:
      `The price depends on the number of screens, the features behind them, the backend the app needs and whether you launch on Android, iOS or both. As a concrete reference, our standard price for an Android App MVP, a React Native app with its backend, admin panel and Play Store release support, is ${std('android-app-mvp')}. An iOS release is quoted separately, and store fees are paid to Google and Apple directly.`,
    sections: [
      { h: 'What drives the cost', items: [
        'Screens and flows: each screen has to be designed, built and tested on different phone sizes.',
        'Accounts: sign-up, login, profiles and roles add work on the app and the backend.',
        'Payments and subscriptions, if users pay inside the app.',
        'Offline use: storing data on the phone and syncing it later is real extra work.',
        'Push notifications, maps, camera, location and other phone features.',
        'The backend and admin panel your team uses to manage users, content and orders.',
        'Design: a custom design costs more than adapting a ready-made one.',
      ] },
      { h: 'Why React Native can cost less', p: [
        'React Native lets one TypeScript codebase run on both Android and iOS. Compared with building two separate native apps, that usually means less code to write, test and maintain, and one team instead of two. For most business apps, such as booking, ordering, member areas and field tools, it feels native to users.',
        'Apps that lean heavily on advanced phone hardware or graphics can still be better off native, and a good developer will tell you if yours is one of them.'] },
      { h: 'Costs after launch', items: [
        'Store accounts: Google Play charges a one-time registration fee and Apple charges a yearly developer programme fee.',
        'Backend hosting and database, which grow with your users.',
        'Updates for new Android and iOS versions and for store policy changes.',
        'Bug fixes and new features once real users start giving feedback.',
      ] },
      { h: 'How to keep the first version affordable', p: [
        'Start with the smallest app that does one job well for your users, and launch it on the platform most of them use. In India most smartphone users are on Android, so many businesses launch an Android app first and add iOS once the app has proved itself.',
        'Design before you build. A clickable prototype of the main screens, made in Figma during [UI/UX design](/services/ui-ux-design), shows what is really needed before any development money is spent.',
        'For the full scope of what we build, see our [mobile app development](/services/mobile-app-development) service, compare packages on the [pricing page](/pricing), or [send us your app idea](/contact?service=mobile-app-development) for a fixed quote.'] },
    ],
    service: { slug: 'mobile-app-development', anchor: 'mobile app development' },
  },
  {
    slug: 'ai-chatbot-cost-india',
    seoTitle: 'AI Chatbot Development Cost in India | CodewithTanvir',
    description:
      'What an AI chatbot for a business website costs in India: the three kinds of chatbot, the build and usage costs, and what pushes the price up.',
    h1: 'How much does an AI chatbot cost in India?',
    published: '2026-12-15',
    updated: '2026-12-15',
    answer:
      `An AI chatbot has two costs: building it once, and the AI usage fees every time it answers. As a reference, the standard price of our AI Website Assistant, trained on your services and FAQs and added to your existing website with leads sent to your email, is ${std('ai-website-assistant')}. Usage fees depend on how many conversations it handles and which AI model it uses, and on our projects they are billed at cost.`,
    sections: [
      { h: 'Three kinds of chatbot, three price levels', items: [
        'Answer-bank assistant (no AI model): it only returns answers you have written and approved. It cannot make things up and has no usage fees, but it cannot answer questions you did not prepare for. The assistant on our own website works this way.',
        'AI assistant on your own content: an AI model answers in natural language using your services, FAQs and documents. It handles far more questions, and needs testing and limits so it stays accurate.',
        'AI agent that takes actions: it also books appointments, creates CRM entries or checks order status in your systems. Each connection adds build and testing work.',
      ] },
      { h: 'What pushes the price up', items: [
        'Content preparation: collecting, cleaning and structuring the information the chatbot answers from.',
        'Channels: a website chat is the simplest. WhatsApp needs the WhatsApp Business Platform, which has its own setup and per-message charges from Meta.',
        'Languages: answering well in Hindi, Gujarati or other languages needs testing in each language.',
        'Integrations with your CRM, booking system, sheets or order database.',
        'Testing and guardrails: checking answers against real questions and setting what the bot must not answer.',
        'Handover to a person, with the conversation history passed along.',
      ] },
      { h: 'Keeping usage costs under control', p: [
        'AI providers charge for the text that goes in and out of each request, so cost grows with traffic and with how much context each answer needs. Choose the smallest model that answers your questions well, send only the content each question needs, and set monthly limits and alerts. Review the costs after the first month of real use and adjust.'] },
      { h: 'Where to start', p: [
        'Collect the 30 to 50 questions customers ask most often, with the answers you give today. That list shows which kind of chatbot you need and becomes the test it must pass before launch.',
        'See what we build under [AI integration services](/services/ai-integration), read about [AI use cases, costs and risks for Indian businesses](/insights/ai-integration-for-indian-businesses), or [ask us for a quote](/contact?service=ai-integration).'] },
    ],
    service: { slug: 'ai-integration', anchor: 'AI integration services' },
  },
  {
    slug: 'saas-mvp-development-india',
    seoTitle: 'SaaS MVP Development in India: Scope & Cost | CodewithTanvir',
    description:
      'What to put in a SaaS MVP, what to leave out, how billing works for Indian customers, and what an MVP costs and takes, from a studio that builds them.',
    h1: 'SaaS MVP development in India: scope, cost and timeline',
    published: '2026-12-15',
    updated: '2026-12-15',
    answer:
      `A SaaS MVP is the smallest version of your product that real customers can sign up for, use and pay for. It needs sign-up and login, the one core feature people will pay for, billing and a basic admin view, and little else. Our standard price for a Web App MVP is ${std('web-app-mvp')}, with the scope fixed after a free discovery call, and it typically takes ${pkg('web-app-mvp').timeline}.`,
    sections: [
      { h: 'What belongs in the MVP', items: [
        'Sign-up, login and roles, so each user sees only their own data.',
        'The core feature: the one job your customers will pay you to do.',
        'Billing: subscriptions or one-time payments.',
        'A basic admin view for you to see users and payments.',
        'Onboarding and transactional emails: welcome, password reset, receipts.',
      ] },
      { h: 'What can wait', items: [
        'Advanced analytics and reports.',
        'Integrations with other tools, unless the product depends on one.',
        'A mobile app, if the web app works on phones.',
        'Extra languages, themes and settings.',
      ] },
      { h: 'Billing for Indian and international customers', p: [
        'For customers in India, Razorpay supports cards, UPI and subscriptions in rupees. For international customers, Stripe is the usual choice. Decide early which you need, because pricing plans, invoices and taxes are shaped around it, and check your GST and invoicing obligations with your accountant before you start charging.'] },
      { h: 'How the build usually runs', p: [
        'After the discovery call, the core screens are designed and approved first, often as a clickable prototype made during [UI/UX design](/services/ui-ux-design). Then the product is built with a working demo every week: accounts and data structure first, then the core feature, then billing and emails, then launch.',
        'Underneath, the [backend and API development](/services/backend-api-development) decides how well the product scales, so the data model is planned for many customers from the start, with each customer’s data kept separate.',
        'Our own platform uses the same building blocks: a signed-in dashboard, Razorpay payments and role-based access. [See how we built the CodewithTanvir platform](/work/codewithtanvir-platform), read about our [SaaS development](/services/saas-development) service, or [tell us about your product](/contact?service=saas-development).'] },
    ],
    service: { slug: 'saas-development', anchor: 'SaaS development' },
  },
  {
    slug: 'choose-software-development-company-india',
    seoTitle: 'How to Choose a Software Development Company in India',
    description:
      'A practical checklist for choosing a software or web development company in India: what to ask, what to get in writing and the red flags to avoid.',
    h1: 'How to choose a software development company in India',
    published: '2026-12-15',
    updated: '2026-12-15',
    answer:
      'Choose the company that shows you real work, gives you a written scope and a fixed price, tells you exactly who will build your project, gives you ownership of the code, and shows progress regularly. Avoid anyone who will not put the scope in writing, wants the full payment in advance or guarantees results such as rankings or sales.',
    sections: [
      { h: 'What to check before you sign', items: [
        'Real work you can see. A new studio may only have its own products to show; that is fine if it says so instead of borrowing logos.',
        'A written scope: the pages, features and deliverables, and what is not included.',
        'A fixed price, or a clear rate with an estimate, and how extra work is quoted.',
        'Who does the work: the person you speak to, an in-house team or subcontractors.',
        'Ownership: the contract should say you own the code and the design once you have paid.',
        'Payment in milestones tied to visible progress, not everything up front.',
        'How often you will see progress, and how quickly they reply.',
        'What happens after launch: the support window and the cost of maintenance.',
      ] },
      { h: 'Questions to ask in the first call', items: [
        'Which parts of my project would you build first, and why?',
        'What technology would you use, and how easy is it to hire for later?',
        'What do you need from me, and by when?',
        'What usually goes wrong on projects like mine, and how do you prevent it?',
      ] },
      { h: 'Red flags', items: [
        'No written scope, or a scope that says only “website” or “app”.',
        'Full payment in advance.',
        'Guaranteed Google rankings, sales or leads. No one can promise those.',
        'Vague answers about who owns the code or the accounts.',
        'No work they can show at all, and no honest explanation why.',
      ] },
      { h: 'How we answer these questions', p: [
        'We are a new, founder-led studio, so you work directly with the founder who writes your code. Our [selected work](/work) says which projects were made for clients and which are our own products. Every project has a written scope and a fixed price, payment is in milestones, you see a demo every week, and you own the code. Our prices are public on the [pricing page](/pricing).',
        'To see how we approach a project, read about our [full-stack web development](/services/full-stack-development), or [book a free discovery call](/contact).'] },
    ],
    service: { slug: 'full-stack-development', anchor: 'full-stack web development' },
  },
]

export const getInsight = (slug: string) => INSIGHTS.find(i => i.slug === slug)
export const insightsForService = (serviceSlug: string) =>
  INSIGHTS.filter(i => i.service.slug === serviceSlug || i.sections.some(s => s.p?.some(p => p.includes(`(/services/${serviceSlug})`))))

export const wordCount = (i: Insight) =>
  [i.answer, ...i.sections.flatMap(s => [s.h, ...(s.p ?? []), ...(s.items ?? [])])].join(' ').split(/\s+/).length
