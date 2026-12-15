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
]

export const getInsight = (slug: string) => INSIGHTS.find(i => i.slug === slug)
export const insightsForService = (serviceSlug: string) =>
  INSIGHTS.filter(i => i.service.slug === serviceSlug || i.sections.some(s => s.p?.some(p => p.includes(`(/services/${serviceSlug})`))))

export const wordCount = (i: Insight) =>
  [i.answer, ...i.sections.flatMap(s => [s.h, ...(s.p ?? []), ...(s.items ?? [])])].join(' ').split(/\s+/).length
