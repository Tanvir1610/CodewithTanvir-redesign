/**
 * Job & internship listings — the single source of truth for /careers, job pages,
 * the sitemap and JobPosting structured data.
 *
 * Rules:
 *  - Only fill in details that are CONFIRMED. Optional fields left `undefined` are simply not shown.
 *  - `deadline` is the last day applications are accepted (inclusive, India time).
 *    After it passes the listing automatically shows "Applications closed".
 *    Leave it out for rolling hiring (the role stays open while `published` is true).
 *  - `formEnvVar` names the environment variable holding the Google Form URL for this role.
 *    No URL configured → the page shows an email fallback instead of a fake form.
 */

export type Job = {
  slug: string
  /** 2–4 capital letters used in application reference IDs, e.g. AT → CWT-AT26-XXXX-XXXX */
  code: string
  title: string
  team: string
  employmentType: 'Internship' | 'Full-time' | 'Part-time' | 'Contract'
  schemaEmploymentType: 'INTERN' | 'FULL_TIME' | 'PART_TIME' | 'CONTRACTOR'
  workMode: 'Remote' | 'Hybrid' | 'On-site'
  /** Countries applicants may apply from (remote roles). Used for Google Jobs. */
  applicantCountries: string[]
  duration?: string
  experience: string
  /** Minimum relevant experience in months (Google for Jobs). Defaults to 0. */
  minExperienceMonths?: number
  eligibility: string[]
  /** Confirmed compensation text, e.g. "Unpaid" or "₹10,000 / month". Undefined = not shown. */
  compensation?: string
  /** Full compensation disclosure shown on the job page. Only confirmed wording. */
  compensationDetails?: string
  /** 3–5 short bullets shown on the listing card. */
  highlights?: string[]
  /** Extra "before you apply" tips shown above the form. */
  applyNotes?: string[]
  /** Only list perks that are confirmed. */
  perks: string[]
  summary: string
  about: string
  responsibilities: string[]
  requiredSkills: string[]
  optionalSkills: string[]
  datePosted: string // YYYY-MM-DD
  deadline?: string  // YYYY-MM-DD (inclusive). Omit for rolling applications.
  openings?: number
  formEnvVar: string
  published: boolean
}

export const JOBS: Job[] = [
  {
    slug: 'android-tester-intern',
    code: 'AT',
    title: 'Android Application Tester Intern',
    team: 'Quality Assurance',
    employmentType: 'Internship',
    schemaEmploymentType: 'INTERN',
    workMode: 'Remote',
    applicantCountries: ['IN'],
    duration: '3 months',
    experience: 'Freshers and students welcome',
    eligibility: [
      'Students and recent graduates from any background',
      'Access to an Android smartphone for testing',
      'Reliable internet connection for remote work and online meetings',
    ],
    compensation: 'Unpaid',
    perks: [
      'Internship certificate on successful completion',
      'Hands-on testing of real Android products',
      'Work directly with the development team',
      'Fully remote — work from anywhere',
    ],
    summary:
      'Test real Android apps on physical devices, find and document bugs, and help the CodewithTanvir team ship reliable mobile products.',
    about:
      'As an Android Application Tester Intern you will be part of our quality assurance process. You will test our Android applications on real devices, explore how they behave across Android versions and screen sizes, and turn what you find into clear, reproducible bug reports for the developers. It is a practical introduction to software testing on live products.',
    responsibilities: [
      'Test Android applications on physical devices',
      'Identify functional, UI and usability issues',
      'Check compatibility across devices and Android versions',
      'Write detailed, reproducible bug reports',
      'Capture screenshots and screen recordings of issues',
      'Perform regression testing after fixes and new releases',
      'Collaborate with developers to verify and close issues',
    ],
    requiredSkills: [
      'Basic knowledge of Android applications',
      'Analytical and problem-solving skills',
      'Strong attention to detail',
      'Clear written communication and documentation',
      'Basic understanding of software testing',
    ],
    optionalSkills: ['Jira', 'Postman', 'Android Studio', 'Firebase', 'Manual testing', 'API testing'],
    highlights: [
      'Check apps across devices and Android versions',
      'Write clear, reproducible bug reports',
      'Work directly with the development team',
      'Certificate on successful completion',
    ],
    datePosted: '2026-12-07',
    deadline: '2026-12-22',
    formEnvVar: 'CAREERS_FORM_URL_ANDROID_TESTER_INTERN',
    published: true,
  },
  // ── Sales hiring: ONE Google Form with role branching (apps-script/SalesHiringForm.gs).
  //    Each role's env var holds a link with the position pre-selected (printed by setup()).
  {
    slug: 'sales-executive',
    code: 'SE',
    title: 'Sales Executive / Sales Team Lead',
    team: 'Sales & Business Development',
    employmentType: 'Contract',
    schemaEmploymentType: 'CONTRACTOR',
    workMode: 'Remote',
    applicantCountries: ['IN'],
    experience: 'Minimum 1 year in sales or business development',
    minExperienceMonths: 12,
    eligibility: [
      'Minimum 1 year of relevant sales or business development experience',
      'Graduate preferred',
      'Previous team coordination or management experience preferred',
      'Experience in IT services, software development, SaaS, digital agencies or technology sales is an advantage',
      'Comfortable managing a remote sales team',
    ],
    compensation: 'Commission-based',
    compensationDetails:
      'This position follows a commission-based compensation model — there is no fixed monthly salary. The final commission percentage, eligible revenue, payment conditions, attribution rules and payment schedule are agreed in writing before onboarding.',
    perks: [],
    highlights: [
      'Lead the sales team',
      'Build client relationships',
      'Drive B2B business growth',
      'Commission-based compensation',
      'Minimum one year relevant experience',
    ],
    summary:
      'Lead and coordinate our sales team, win B2B clients for web, app, UI/UX and AI projects, and drive revenue for CodewithTanvir.',
    about:
      'We are looking for an experienced Sales Executive who can lead and coordinate our sales team, develop business opportunities, manage client relationships and drive revenue for CodewithTanvir. This is not just an individual sales role: you will manage Sales Interns, coordinate prospecting, monitor performance and help the company acquire new clients.',
    responsibilities: [
      'Lead, coordinate and manage the sales team, including Sales Interns',
      'Identify potential B2B clients, startups, entrepreneurs and businesses',
      'Develop sales strategies and client acquisition plans',
      'Generate business opportunities for web development, mobile apps, UI/UX design and AI solutions',
      'Contact prospective clients through calls, email, LinkedIn and approved channels',
      'Understand client requirements and communicate suitable solutions',
      'Manage sales discussions, proposals, negotiations and follow-ups',
      'Maintain sales pipelines and client databases',
      'Monitor team performance and lead quality',
      'Track qualified leads, meetings, conversions and revenue',
      'Coordinate with the development team on client requirements',
      'Prepare regular sales reports and performance updates',
    ],
    requiredSkills: [
      'Sales and business development',
      'Team management and leadership',
      'B2B sales and client acquisition',
      'Lead generation and prospecting',
      'Client relationship management',
      'Negotiation and sales strategy',
      'Professional spoken and written English',
      'MS Excel / Google Sheets',
      'CRM management',
      'Sales reporting',
    ],
    optionalSkills: ['IT / SaaS / agency sales', 'Team management experience', 'Graduate degree'],
    applyNotes: [
      'The position is already selected in the form — you will only see questions for this role.',
      'Have your LinkedIn profile URL ready.',
    ],
    datePosted: '2026-12-12',
    formEnvVar: 'CAREERS_FORM_URL_SALES_EXECUTIVE',
    published: true,
  },
  {
    slug: 'sales-bizdev-intern',
    code: 'SI',
    title: 'Sales & Business Development Intern',
    team: 'Sales & Business Development',
    employmentType: 'Internship',
    schemaEmploymentType: 'INTERN',
    workMode: 'Remote',
    applicantCountries: ['IN'],
    duration: '2–3 months',
    experience: 'Freshers and students welcome',
    eligibility: [
      'Freshers and students are welcome',
      'Students pursuing BBA, B.Com, BBM, MBA or other degrees may apply',
      'Graduates from any discipline may apply',
      'Previous sales, telecalling or customer interaction experience is preferred but not mandatory',
      'Six months of relevant experience is an advantage, not a requirement',
      'Internet access and comfortable communicating online',
    ],
    compensation: 'Performance-based stipend',
    compensationDetails:
      'This is a performance-based internship opportunity. A stipend will be provided based on measurable performance, contribution, and verified business outcomes. Stipend eligibility and calculation will be communicated transparently before onboarding. There is no guaranteed fixed monthly stipend unless separately agreed in writing.',
    perks: [
      'Fully remote with flexible working hours',
      'Learn B2B sales and business development on real client opportunities',
      'No application or registration fee',
    ],
    highlights: [
      'Generate qualified leads',
      'Connect with prospective clients',
      'Learn B2B sales and business development',
      'Remote, flexible 2–3 month internship',
      'Performance-based stipend',
    ],
    summary:
      'Find and qualify potential clients, introduce our services to business owners, and help CodewithTanvir win new business.',
    about:
      "We are looking for motivated Sales & Business Development Interns who can identify potential clients, generate qualified leads, introduce CodewithTanvir's services and help the company acquire new business opportunities. Your main focus is lead generation and client acquisition support, working with the Sales Executive and the Founder.",
    responsibilities: [
      'Research potential businesses, startups, entrepreneurs and prospective clients',
      'Generate qualified leads through LinkedIn, business directories, online research and approved channels',
      "Introduce CodewithTanvir's services to potential clients",
      'Conduct outbound calls and professional outreach',
      'Understand basic client requirements, budget and expectations',
      'Schedule meetings with the Sales Executive or Founder',
      'Follow up with prospective clients',
      'Maintain daily call records, lead databases and CRM / Google Sheets',
      'Submit daily or weekly activity reports',
    ],
    requiredSkills: [
      'Client interaction',
      'Lead generation',
      'Cold calling and prospecting',
      'Business development',
      'Market research',
      'Spoken and written English',
      'Hindi communication',
      'Basic MS Excel / Google Sheets',
      'Follow-up and relationship management',
      'Basic computer skills',
    ],
    optionalSkills: ['LinkedIn prospecting', 'Zoho CRM or other CRM', 'Telecalling experience', 'B2B sales knowledge', 'Negotiation', 'Regional languages'],
    applyNotes: [
      'The position is already selected in the form — you will only see questions for this role.',
      'Have your LinkedIn profile URL ready.',
    ],
    datePosted: '2026-12-12',
    formEnvVar: 'CAREERS_FORM_URL_SALES_INTERN',
    published: true,
  },
]

export const RECRUITMENT_STEPS = [
  { title: 'Apply online', desc: 'Fill in the application form for the role. It takes about 15–20 minutes.' },
  { title: 'Application review', desc: 'Our team reviews every application (after the closing date, for roles that have one).' },
  { title: 'Shortlisting', desc: 'Shortlisted candidates are contacted by email with the next steps.' },
  { title: 'Online interview', desc: 'A short video call to talk about your skills, availability and a few practical scenarios.' },
  { title: 'Offer & onboarding', desc: 'Selected candidates receive an offer email and onboarding details.' },
]

export const CAREERS_FAQS = [
  { q: 'Who can apply for internships at CodewithTanvir?', a: 'Students and freshers are welcome. Each listing shows its eligibility and required skills — if you meet them, apply.' },
  { q: 'Are the internships remote?', a: 'Yes. Current openings are fully remote. You will need a reliable internet connection and be able to join online meetings.' },
  { q: 'Is the Android Application Tester internship paid?', a: 'No, it is an unpaid internship. Interns who successfully complete the 3-month internship receive a certificate.' },
  { q: 'How are the sales roles paid?', a: 'The Sales Executive / Sales Team Lead role is commission-based with no fixed monthly salary; commission terms are agreed in writing before onboarding. The Sales & Business Development internship has a performance-based stipend based on measurable performance and verified business outcomes — there is no guaranteed fixed monthly stipend unless separately agreed in writing.' },
  { q: 'How will I know if I am shortlisted?', a: 'Shortlisted candidates are contacted by email using the details provided in the application. Please check your inbox and spam folder.' },
  { q: 'Do I need to pay anything to apply?', a: 'No. CodewithTanvir never charges a fee to apply for a job or internship. Treat any such request as fraudulent.' },
  { q: 'Can I apply for more than one role?', a: 'Yes, you can apply to every role you are eligible for. Submit a separate application for each.' },
]

/** End of the deadline day in India time (UTC+05:30), or null for rolling applications. */
export function deadlineEnd(job: Job): Date | null {
  return job.deadline ? new Date(`${job.deadline}T23:59:59+05:30`) : null
}

export function isOpen(job: Job, now = new Date()): boolean {
  const end = deadlineEnd(job)
  return job.published && (!end || now <= end)
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00+05:30`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })
}

export function getJob(slug: string): Job | undefined {
  return JOBS.find(j => j.slug === slug && j.published)
}

export const publishedJobs = () => JOBS.filter(j => j.published)

/**
 * Google Form URL for a job, read on the server from the environment.
 * Accepts the normal form link (…/viewform) and returns both the public and embed URLs.
 */
export function getApplicationForm(job: Job): { url: string; embedUrl: string } | null {
  const raw = process.env[job.formEnvVar]?.trim()
  if (!raw) return null
  try {
    const u = new URL(raw)
    const okHost = u.hostname === 'docs.google.com' || u.hostname === 'forms.gle'
    if (!okHost) return null
    const url = u.toString()
    if (u.hostname === 'forms.gle') return { url, embedUrl: '' } // short links can't be embedded
    u.searchParams.set('embedded', 'true')
    return { url, embedUrl: u.toString() }
  } catch {
    return null
  }
}
