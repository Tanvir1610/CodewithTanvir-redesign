/**
 * Public template catalogue: what visitors see on /templates.
 * The prices charged are decided on the server (src/lib/server/templates.ts), which reads
 * the same numbers from here, so the page and the checkout can't disagree.
 */
export type Licence = 'standard' | 'agency'

/** What the buyer downloads: website source code, or an n8n automation workflow. */
export type TemplateKind = 'website' | 'workflow'

export type Template = {
  slug: string
  /** Defaults to 'website'. */
  kind?: TemplateKind
  name: string
  niche: string
  status: 'available' | 'coming-soon'
  standardInr: number
  agencyInr: number
  summary: string
  /** Live demo (or, for a workflow, a walk-through page), served from /public/demos. Coming-soon templates can have one too. */
  demo?: string
  /** Preview image in /public/templates. */
  image?: string
  version?: string
  updated?: string
  /** Website: sections on the page. Workflow: the steps it runs, in order. */
  sections: string[]
  features: string[]
  stack: string[]
}

export const LICENCES: Record<Licence, { label: string; sites: string; text: string }> = {
  standard: { label: 'Standard', sites: '1 website', text: 'One website for one business: your own or one client’s.' },
  agency: { label: 'Agency', sites: 'Up to 10 websites', text: 'For freelancers and agencies building sites for up to 10 clients.' },
}

const WORKFLOW_LICENCES: Record<Licence, { label: string; sites: string; text: string }> = {
  standard: { label: 'Standard', sites: '1 business', text: 'Use the workflow for one business: your own or one client’s.' },
  agency: { label: 'Agency', sites: 'Up to 10 businesses', text: 'For freelancers and agencies setting it up for up to 10 clients.' },
}

export const kindOf = (t: Pick<Template, 'kind'>): TemplateKind => t.kind ?? 'website'

/** Licence wording that fits what is being sold. */
export const licencesFor = (kind: TemplateKind = 'website') => (kind === 'workflow' ? WORKFLOW_LICENCES : LICENCES)

/** Short label used in titles and payment descriptions. */
export const kindLabel = (kind: TemplateKind = 'website') => (kind === 'workflow' ? 'n8n workflow template' : 'website template')

export const TEMPLATES: Template[] = [
  {
    slug: 'gulmohar-salon',
    name: 'Gulmohar',
    niche: 'Salons, spas and bridal studios',
    status: 'available',
    standardInr: 1999,
    agencyInr: 5999,
    summary:
      'A one-page website for a salon or spa, with a price list in rupees, offers, gallery, team and a booking form that opens WhatsApp with the appointment already typed.',
    demo: '/demos/gulmohar/index.html',
    image: '/templates/gulmohar.webp',
    version: '1.1.0',
    updated: '2026-12-18',
    sections: ['Hero with booking button and popular prices', 'Full price list in tabs', 'Offers', 'Gallery', 'Team', 'Reviews', 'WhatsApp booking form', 'Hours and Google Map', 'FAQs', 'Footer'],
    features: [
      'Edit one file (site.config.ts) to change every name, price and timing',
      'Booking form sends name, service, date and time to your WhatsApp',
      'Google-ready: titles, social previews and salon structured data with your hours',
      'Phone-first design, light and dark mode',
      'Deploy free on Vercel, or upload to Hostinger as a static site',
      'Setup guide, licence and 6 months of bug fixes',
    ],
    stack: ['Next.js 16', 'React 19', 'Tailwind CSS 4', 'TypeScript'],
  },
  {
    slug: 'ai-enquiry-assistant',
    kind: 'workflow',
    name: 'AI enquiry assistant',
    niche: 'n8n automation for any business that gets enquiries by email',
    status: 'available',
    standardInr: 1999,
    agencyInr: 5999,
    summary:
      'An n8n workflow that reads new Gmail enquiries, logs them to Google Sheets and drafts a polite reply with Google Gemini. Anything about a price, date, discount or promise waits for your one-click approval.',
    demo: '/demos/ai-enquiry-assistant/index.html',
    image: '/templates/ai-enquiry-assistant.webp',
    version: '1.0.0',
    updated: '2026-12-19',
    sections: [
      'New email arrives in Gmail',
      'Gemini checks it is a real enquiry',
      'Name, service, budget and urgency pulled out',
      'Row added to your Google Sheet',
      'Reply drafted in the customer’s language',
      'Risk check for prices, dates and promises',
      'Approve or reject from your inbox',
      'Sheet updated with what was sent',
    ],
    features: [
      'Fill in one Settings box: business name, signature, owner email and sheet link',
      'Nothing about a price, stock, date, discount or promise is sent without your approval',
      'Approve and send, or reject and edit the saved Gmail draft yourself',
      'Optional auto-send for low-risk replies, switched off by default',
      'Every enquiry logged to Google Sheets with its status',
      'Each email handled once, even if you open it on your phone first',
      'Setup guide, sample sheet, licence and 6 months of bug fixes',
    ],
    stack: ['n8n', 'Gmail', 'Google Sheets', 'Google Gemini'],
  },
  {
    slug: 'clinic-whatsapp-booking',
    kind: 'workflow',
    name: 'Clinic WhatsApp booking assistant',
    niche: 'n8n automation for clinics, dentists and physiotherapy',
    status: 'available',
    standardInr: 2499,
    agencyInr: 7499,
    summary:
      'An n8n workflow that lets patients book, reschedule and cancel on your clinic’s WhatsApp number, using each doctor’s Google Calendar. Freed slots go to a waitlist, and reminders and a daily report go out on their own.',
    demo: '/demos/clinic-whatsapp-booking/index.html',
    image: '/templates/clinic-whatsapp-booking.webp',
    version: '1.0.1',
    updated: '2026-12-25',
    sections: [
      'Patient messages your WhatsApp number',
      'Urgent messages get an emergency reply',
      'Gemini reads the text, fixed rules decide',
      'Free slots from each doctor’s Google Calendar',
      'Slot booked, then checked again for clashes',
      'Confirmation with Reschedule and Cancel buttons',
      'Freed slots offered to the waitlist',
      'Reminders 24 hours and 1 hour before',
      'Daily report to the owner at 8 AM',
    ],
    features: [
      'Fill in one Clinic settings box: doctors, fees, working days, hours, slot length and holidays',
      'Understands English, Hindi and Hinglish, like “dentist kal shaam”',
      'Two patients can never get the same slot',
      'Smart waitlist: the first patient to accept a freed slot gets it',
      'Reminders with Confirm, Reschedule and Cancel buttons',
      'One-click setup creates the Google Sheet and submits the WhatsApp templates to Meta',
      'Setup guide, licence and 6 months of bug fixes',
    ],
    stack: ['n8n', 'WhatsApp Cloud API', 'Google Calendar', 'Google Sheets', 'Google Gemini'],
  },
  {
    slug: 'beauty-parlour-whatsapp',
    kind: 'workflow',
    name: 'Beauty parlour WhatsApp assistant',
    niche: 'n8n automation for beauty parlours, salons and spas',
    status: 'available',
    standardInr: 3000,
    agencyInr: 8000,
    summary:
      'An n8n workflow that turns missed calls and WhatsApp messages into parlour bookings. It also sends reminders, fills cancelled slots from a waitlist, brings customers back with offers and asks for Google reviews.',
    demo: '/demos/beauty-parlour-whatsapp/index.html',
    image: '/templates/beauty-parlour-whatsapp.webp',
    version: '1.0.0',
    updated: '2026-12-25',
    sections: [
      'Missed call gets a WhatsApp message with a Book now button',
      'Customer picks a service, day and free time from lists',
      'Booking saved to your Google Sheet',
      'Combo offer straight after booking',
      'Full day? They join the waitlist and get the next freed slot',
      'Reminder the day before, with Confirm and Cancel',
      'Google review request after the visit',
      'Message when a service is due again, or after 60 days away',
      'Festival and birthday offers to customers who agreed',
    ],
    features: [
      'Fill in one Settings box: shop details, hours, slot length, chairs, weekly day off and offers',
      'Services, prices, combos and festival dates live in a Google Sheet you can edit any time',
      'Booking works with lists and buttons, so customers hardly type',
      'Offers go only to customers who agreed, and STOP turns them off',
      'OpenAI answers typed questions from your own services, prices, hours and address',
      'Messages that can’t be delivered are listed in the sheet with the reason',
      'Starter sheet with the text of all 8 WhatsApp templates, ready to copy into Meta',
      'Setup guide, licence and 6 months of bug fixes',
    ],
    stack: ['n8n', 'WhatsApp Cloud API', 'Google Sheets', 'OpenAI'],
  },
  {
    slug: 'neem-clinic',
    name: 'Neem',
    niche: 'Clinics, dentists and physiotherapy',
    status: 'available',
    standardInr: 2499,
    agencyInr: 7499,
    summary: 'Doctor profiles, OPD timings by day, treatments, and appointment requests on WhatsApp.',
    demo: '/demos/neem/index.html',
    image: '/templates/neem.webp',
    version: '1.0.0',
    updated: '2026-12-22',
    sections: ['Hero showing which doctors are in today', 'Doctor profiles with fees and OPD days', 'OPD timings by day', 'Treatments and fees', 'WhatsApp appointment request', 'Reviews', 'Hours, open-now label and map', 'FAQs', 'Footer'],
    features: [
      'Edit one file (site.config.ts) to change doctors, timings, treatments and fees',
      'Each doctor’s OPD hours drive the day tabs and the “in today” card',
      'Appointment form sends patient, doctor, date and session to your WhatsApp',
      'Google-ready: titles, social previews and clinic structured data with your hours and doctors',
      'Phone-first design with a call and WhatsApp bar, light and dark mode',
      'Deploy free on Vercel, or upload to Hostinger as a static site',
      'Setup guide, licence and 6 months of bug fixes',
    ],
    stack: ['Next.js 16', 'React 19', 'Tailwind CSS 4', 'TypeScript'],
  },
  {
    slug: 'akhada-gym',
    name: 'Akhada',
    niche: 'Gyms and fitness studios',
    status: 'available',
    standardInr: 1999,
    agencyInr: 5999,
    summary: 'Membership plans, class timetable, trainers, transformation gallery and a free-trial form.',
    demo: '/demos/akhada/index.html',
    image: '/templates/akhada.webp',
    version: '1.0.0',
    updated: '2026-12-22',
    sections: ['Hero with today’s classes and the free-trial offer', 'Membership plans with monthly, quarterly and yearly prices', 'Class timetable by day', 'Coaches', 'Before-and-after transformations', 'WhatsApp free-trial form', 'Reviews', 'Hours, open-now label and map', 'FAQs', 'Footer'],
    features: [
      'Edit one file (site.config.ts) to change plans, prices, classes and coaches',
      'Plan-length switch shows the total and the price per month',
      'Free-trial form sends name, goals, date and time to your WhatsApp',
      'Google-ready: titles, social previews and gym structured data with your hours',
      'Phone-first design with a call and WhatsApp bar, light and dark mode',
      'Deploy free on Vercel, or upload to Hostinger as a static site',
      'Setup guide, licence and 6 months of bug fixes',
    ],
    stack: ['Next.js 16', 'React 19', 'Tailwind CSS 4', 'TypeScript'],
  },
  {
    slug: 'pathshala-coaching',
    name: 'Pathshala',
    niche: 'Coaching classes and tuition centres',
    status: 'available',
    standardInr: 2499,
    agencyInr: 7499,
    summary: 'Courses and batches, results, faculty, fee table and a demo-class enquiry form.',
    demo: '/demos/pathshala/index.html',
    image: '/templates/pathshala.webp',
    version: '1.0.0',
    updated: '2026-12-22',
    sections: ['Hero with recent results', 'Courses and batches with a filter and seats left', 'Results', 'Faculty', 'Fee table with instalments', 'WhatsApp demo-class form', 'Reviews from parents and students', 'Hours, open-now label and map', 'FAQs', 'Footer'],
    features: [
      'Edit one file (site.config.ts) to change courses, batches, fees, results and faculty',
      'Filter chips for school tuition, boards and JEE/NEET',
      'Demo-class form sends student, class, course and batch to your WhatsApp',
      'Google-ready: titles, social previews and institute structured data with your courses',
      'Phone-first design with a call and WhatsApp bar, light and dark mode',
      'Deploy free on Vercel, or upload to Hostinger as a static site',
      'Setup guide, licence and 6 months of bug fixes',
    ],
    stack: ['Next.js 16', 'React 19', 'Tailwind CSS 4', 'TypeScript'],
  },
  {
    slug: 'adda-cafe',
    name: 'Adda',
    niche: 'Cafes and restaurants',
    status: 'available',
    standardInr: 1999,
    agencyInr: 5999,
    summary: 'Menu with veg and non-veg marks, Zomato and Swiggy buttons, table booking on WhatsApp.',
    demo: '/demos/adda/index.html',
    image: '/templates/adda.webp',
    version: '1.0.0',
    updated: '2026-12-22',
    sections: ['Hero with house favourites', 'Menu in tabs with veg and non-veg marks', 'Order on Zomato and Swiggy', 'Gallery', 'WhatsApp table booking', 'Reviews', 'Hours, open-now label and map', 'FAQs', 'Footer'],
    features: [
      'Edit one file (site.config.ts) to change the menu, prices and timings',
      'Veg-only switch and veg or non-veg mark on every dish',
      'Table booking sends name, guests, date, time and seating to your WhatsApp',
      'Google-ready: titles, social previews and cafe structured data with your hours and cuisines',
      'Phone-first design with a call and WhatsApp bar, light and dark mode',
      'Deploy free on Vercel, or upload to Hostinger as a static site',
      'Setup guide, licence and 6 months of bug fixes',
    ],
    stack: ['Next.js 16', 'React 19', 'Tailwind CSS 4', 'TypeScript'],
  },
  {
    slug: 'sutravani-saree-store',
    name: 'Sutravani',
    niche: 'Saree shops, boutiques and ethnic wear brands',
    status: 'available',
    standardInr: 10000,
    agencyInr: 15000,
    summary:
      'A saree store website with a matching phone app: shop by look, a clothes rail with filters, a three-silk set builder, saved pieces and a bag. Checkout is a demo until you connect your own payments and orders.',
    demo: '/demos/sutravani/index.html',
    image: '/templates/sutravani.webp',
    version: '1.0.0',
    updated: '2026-12-26',
    sections: [
      'Opening scene in a silk shop',
      'Six occasions',
      'Eight full looks with numbered pieces',
      'Colour cards',
      'Clothes rail with filters and sizes',
      'Portraits',
      'Moving picture sequence',
      'Stories',
      'Wedding collection',
      'Three-silk set with 10% off',
      'Bag, saved pieces and demo checkout',
      'Phone app: home, search, looks, bag and orders',
    ],
    features: [
      'Website and phone app that share one bag and one saved list on the same device',
      'The app can be added to a phone’s home screen, with no app store needed',
      'Change products, prices, sizes, looks and filters in one file (js/data.js)',
      'Plain HTML, CSS and JavaScript: no build step, upload it to Hostinger or any HTTPS host',
      'Checkout and the newsletter form are demos: they send nothing until a developer connects your payments, orders and mailing list',
      'Pictures are AI-generated samples, and the products and prices are made up: replace them with your own',
      'Setup guide, licence and 6 months of bug fixes',
    ],
    stack: ['HTML', 'CSS', 'JavaScript'],
  },
]

export const availableTemplates = () => TEMPLATES.filter(t => t.status === 'available')
export const findTemplate = (slug: string) => TEMPLATES.find(t => t.slug === slug)
