/**
 * "Selected work": transparent portfolio pages for client projects and for products
 * CodewithTanvir built itself. The label on each entry says which one it is. Facts come from
 * the founder (Errorless), the client's site (Rutu Ice Cream, Cafesito) or this repository (the
 * platform). Never add a client name, a result or a number here unless it is real, you can
 * stand behind it and the client is happy to be shown.
 */

export type WorkScreenshot = { src: string; alt: string; width: number; height: number }

/** A client's own words. Copy them exactly as the client gave them, with their permission. */
export type Testimonial = { quote: string; name: string; role: string }

export type WorkItem = {
  slug: string
  name: string
  /** Shown on every card and page, so it is always clear what is client work and what is our own. */
  label: 'Client project' | 'Our product' | 'Built by us'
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
  /** Nothing is shown anywhere until both the quote and the name are filled in. */
  testimonial?: Testimonial
}

/** Descriptive link text for each service, used where work pages link to services. */
export const SERVICE_ANCHORS: Record<string, string> = {
  'full-stack-development': 'full-stack web development',
  'mobile-app-development': 'mobile app development',
  'ui-ux-design': 'UI/UX design',
  'backend-api-development': 'backend and API development',
  'ai-integration': 'AI integration services',
  'saas-development': 'SaaS development',
  'video-editing': 'video editing',
}

export const WORK: WorkItem[] = [
  {
    slug: 'rutu-ice-cream',
    name: 'Rutu Ice Cream',
    label: 'Client project',
    status: 'Live',
    seoTitle: 'Rutu Ice Cream: Website for a Shop in Anand | CodewithTanvir',
    metaDescription:
      'A one-page website for Rutu Ice Cream, an ice cream shop in Anand, Gujarat, with a flavour picker, party orders on WhatsApp, opening hours and directions.',
    h1: 'Rutu Ice Cream: a one-page website that starts orders on WhatsApp',
    summary:
      'Rutu Ice Cream is a shop in Anand, Gujarat, that makes tawa rolls and nitrogen ice cream. We designed and built its website: visitors browse flavours, put together a party order and send it to the shop on WhatsApp.',
    problem:
      'The shop’s Google listing had no website, so people who found it there had no page to browse flavours or plan a party order before getting in touch.',
    role:
      'Tanvirahmad Vhora leads the project and is the shop’s direct contact. Design, build and publishing were done by CodewithTanvir.',
    decisions: [
      { title: 'Orders start as a WhatsApp message', detail: 'Visitors pick flavours, the occasion, the number of guests, a date and pickup or delivery, and the page writes the message for them. Nothing is sent until they press send in WhatsApp, and they deal with the shop directly.' },
      { title: 'One page with no framework', detail: 'The site is a single HTML page with plain CSS and JavaScript, hosted on Vercel. A shop site this size does not need a database or a content system.' },
      { title: 'Opening status in Indian time', detail: 'The page works out from the shop’s hours whether it is open now, in Indian time, whatever time zone the visitor’s phone is set to.' },
      { title: 'Motion the visitor can stop', detail: 'A button pauses the animations and the page remembers the choice. Visitors who ask their device for less motion get a still page from the start.' },
    ],
    features: ['Flavour picker with search and filters', 'Party and bulk order builder that writes the WhatsApp message', 'Live open or closed status', 'Call, WhatsApp and directions buttons always in reach on phones', 'Map that loads only when the visitor gets near it', 'Light and dark colours that follow the visitor’s device'],
    stack: ['HTML', 'CSS', 'JavaScript', 'WhatsApp links', 'Google Maps', 'Vercel'],
    statusNote:
      'Live on a Vercel address. The ice cream pictures are computer-made illustrations, not photos of the shop’s products.',
    next: 'The shop’s full menu, prices and own photos are still to be added.',
    links: [{ label: 'Visit the Rutu site', href: 'https://rutu-ice-cream.vercel.app/' }],
    screenshots: [
      { src: '/work/rutu-ice-cream-home.webp', alt: 'Rutu Ice Cream home page: three ice cream rolls on a steel tawa above the words “Rolled on the tawa. Scooped till midnight.”', width: 1373, height: 832 },
      { src: '/work/rutu-ice-cream-party-order.webp', alt: 'Party order form on the Rutu site, with the WhatsApp message it writes shown beside it', width: 1373, height: 868 },
    ],
    services: ['full-stack-development', 'ui-ux-design'],
    glance: {
      product: 'The website of Rutu Ice Cream, a client project',
      scope: 'Page design, writing, the flavour picker, the WhatsApp order builder, illustrations and publishing',
      outcome: 'Live, with 12 flavours to browse and party orders that open in WhatsApp ready to send',
    },
    // Fill this in only with the shop's own words. While it is empty the site shows no testimonial.
    testimonial: { quote: '', name: '', role: '' },
  },
  {
    slug: 'cafesito',
    name: 'Cafesito Coffee & Resto',
    label: 'Client project',
    status: 'In progress',
    seoTitle: 'Cafesito: Café Website Design in Anand | CodewithTanvir',
    metaDescription:
      'A one-page website for Cafesito Coffee & Resto in Vallabh Vidyanagar, Anand, with a visual menu, table requests on WhatsApp and directions.',
    h1: 'Cafesito: a café website where a table request starts on WhatsApp',
    summary:
      'Cafesito Coffee & Resto is a café in Vallabh Vidyanagar, Anand. We designed and built a one-page website for it: visitors look through the pizzas, garlic bread and shakes, pick a day, time and group size, and send a table request on WhatsApp.',
    problem:
      'The café’s Google listing had no website, so people who found it there had no page to see the food or ask for a table.',
    role:
      'Tanvirahmad Vhora leads the project and is the café’s direct contact. Design and build are done by CodewithTanvir.',
    decisions: [
      { title: 'A table request, not a booking system', detail: 'Visitors slide to a time, choose a day and the number of people, and the page writes the message for them. Nothing is sent until they press send in WhatsApp, and the café confirms the table itself.' },
      { title: 'The food leads the page', detail: 'Each dish is shown with a large picture of its own, and the colours come from the café’s green wall and yellow chairs.' },
      { title: 'One page with no framework', detail: 'The site is plain HTML, CSS and JavaScript with a small animation library, hosted on Vercel. A café site this size does not need a database or a content system.' },
      { title: 'Details in one settings file', detail: 'The WhatsApp number, opening hours, dishes and prices sit in one file, so adding the full menu later is a small change.' },
    ],
    features: ['Pizzas, garlic bread and shakes shown one by one', '“Fill your table” menu that visitors can copy as a list', 'Table request that writes the WhatsApp message', 'Live open or closed status in Indian time', 'Address, directions and common questions', 'A still version for visitors who ask their device for less motion'],
    stack: ['HTML', 'CSS', 'JavaScript', 'Motion', 'WhatsApp links', 'Google Maps', 'Vercel'],
    statusNote:
      'The first version is up on a Vercel address, with six dishes from the menu. It is not in Google yet.',
    next: 'The full menu and prices go in before the site launches.',
    links: [{ label: 'See the Cafesito site so far', href: 'https://cafesito-website.vercel.app/' }],
    screenshots: [
      { src: '/work/cafesito-home.webp', alt: 'Cafesito home page: a tall chocolate milk shake in front of the café’s name on a green wall', width: 1358, height: 860 },
      { src: '/work/cafesito-table-request.webp', alt: 'Table request on the Cafesito site: a time slider, day and group size, with the WhatsApp message it writes', width: 1358, height: 550 },
    ],
    services: ['full-stack-development', 'ui-ux-design'],
    glance: {
      product: 'The website of Cafesito Coffee & Resto, a client project',
      scope: 'Page design, writing, the visual menu, the WhatsApp table request and publishing',
      outcome: 'A working first version, with six dishes and table requests that open in WhatsApp ready to send',
    },
  },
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

/** The item's testimonial, or undefined while the quote or the name is still empty. */
export const testimonialOf = (w: WorkItem): Testimonial | undefined =>
  w.testimonial?.quote.trim() && w.testimonial.name.trim() ? w.testimonial : undefined

export const getWork = (slug: string) => WORK.find(w => w.slug === slug)
export const workForService = (serviceSlug: string) => WORK.filter(w => w.services.includes(serviceSlug))
