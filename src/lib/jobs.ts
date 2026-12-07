/**
 * Job & internship listings — the single source of truth for /careers, job pages,
 * the sitemap and JobPosting structured data.
 *
 * Rules:
 *  - Only fill in details that are CONFIRMED. Optional fields left `undefined` are simply not shown.
 *  - `deadline` is the last day applications are accepted (inclusive, India time).
 *    After it passes the listing automatically shows "Applications closed".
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
  eligibility: string[]
  /** Confirmed compensation text, e.g. "Unpaid" or "₹10,000 / month". Undefined = not shown. */
  compensation?: string
  /** Only list perks that are confirmed. */
  perks: string[]
  summary: string
  about: string
  responsibilities: string[]
  requiredSkills: string[]
  optionalSkills: string[]
  datePosted: string // YYYY-MM-DD
  deadline: string   // YYYY-MM-DD (inclusive)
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
    datePosted: '2026-12-07',
    deadline: '2026-12-22',
    formEnvVar: 'CAREERS_FORM_URL_ANDROID_TESTER_INTERN',
    published: true,
  },
]

export const RECRUITMENT_STEPS = [
  { title: 'Apply online', desc: 'Fill in the application form for the role. It takes about 15–20 minutes.' },
  { title: 'Application review', desc: 'Our team reviews every application after the deadline.' },
  { title: 'Shortlisting', desc: 'Shortlisted candidates are contacted by email with the next steps.' },
  { title: 'Online interview', desc: 'A short video call to talk about your skills, availability and a few practical scenarios.' },
  { title: 'Offer & onboarding', desc: 'Selected candidates receive an offer email and onboarding details.' },
]

export const CAREERS_FAQS = [
  { q: 'Who can apply for internships at CodewithTanvir?', a: 'Students and freshers are welcome. Each listing shows its eligibility and required skills — if you meet them, apply.' },
  { q: 'Are the internships remote?', a: 'Yes. Current openings are fully remote. You will need a reliable internet connection and be able to join online meetings.' },
  { q: 'Is the Android Application Tester internship paid?', a: 'No, it is an unpaid internship. Interns who successfully complete the 3-month internship receive a certificate.' },
  { q: 'How will I know if I am shortlisted?', a: 'Shortlisted candidates are contacted by email using the details provided in the application. Please check your inbox and spam folder.' },
  { q: 'Do I need to pay anything to apply?', a: 'No. CodewithTanvir never charges a fee to apply for a job or internship. Treat any such request as fraudulent.' },
  { q: 'Can I apply for more than one role?', a: 'Yes, you can apply to every role you are eligible for. Submit a separate application for each.' },
]

/** End of the deadline day in India time (UTC+05:30). */
export function deadlineEnd(job: Job): Date {
  return new Date(`${job.deadline}T23:59:59+05:30`)
}

export function isOpen(job: Job, now = new Date()): boolean {
  return job.published && now <= deadlineEnd(job)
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
