/**
 * Public template catalogue: what visitors see on /templates.
 * The prices charged are decided on the server (src/lib/server/templates.ts), which reads
 * the same numbers from here, so the page and the checkout can't disagree.
 */
export type Licence = 'standard' | 'agency'

export type Template = {
  slug: string
  name: string
  niche: string
  status: 'available' | 'coming-soon'
  standardInr: number
  agencyInr: number
  summary: string
  /** Live demo, served from /public/demos. */
  demo?: string
  /** Preview image in /public/templates. */
  image?: string
  version?: string
  updated?: string
  sections: string[]
  features: string[]
  stack: string[]
}

export const LICENCES: Record<Licence, { label: string; sites: string; text: string }> = {
  standard: { label: 'Standard', sites: '1 website', text: 'One website for one business: your own or one client’s.' },
  agency: { label: 'Agency', sites: 'Up to 10 websites', text: 'For freelancers and agencies building sites for up to 10 clients.' },
}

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
    slug: 'neem-clinic',
    name: 'Neem',
    niche: 'Clinics, dentists and physiotherapy',
    status: 'coming-soon',
    standardInr: 2499,
    agencyInr: 7499,
    summary: 'Doctor profiles, OPD timings by day, treatments, and appointment requests on WhatsApp.',
    sections: [], features: [], stack: ['Next.js 16', 'React 19', 'Tailwind CSS 4'],
  },
  {
    slug: 'akhada-gym',
    name: 'Akhada',
    niche: 'Gyms and fitness studios',
    status: 'coming-soon',
    standardInr: 1999,
    agencyInr: 5999,
    summary: 'Membership plans, class timetable, trainers, transformation gallery and a free-trial form.',
    sections: [], features: [], stack: ['Next.js 16', 'React 19', 'Tailwind CSS 4'],
  },
  {
    slug: 'pathshala-coaching',
    name: 'Pathshala',
    niche: 'Coaching classes and tuition centres',
    status: 'coming-soon',
    standardInr: 2499,
    agencyInr: 7499,
    summary: 'Courses and batches, results, faculty, fee table and a demo-class enquiry form.',
    sections: [], features: [], stack: ['Next.js 16', 'React 19', 'Tailwind CSS 4'],
  },
  {
    slug: 'adda-cafe',
    name: 'Adda',
    niche: 'Cafes and restaurants',
    status: 'coming-soon',
    standardInr: 1999,
    agencyInr: 5999,
    summary: 'Menu with veg and non-veg marks, Zomato and Swiggy buttons, table booking on WhatsApp.',
    sections: [], features: [], stack: ['Next.js 16', 'React 19', 'Tailwind CSS 4'],
  },
]

export const availableTemplates = () => TEMPLATES.filter(t => t.status === 'available')
export const findTemplate = (slug: string) => TEMPLATES.find(t => t.slug === slug)
