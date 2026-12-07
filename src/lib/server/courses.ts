import 'server-only'

/**
 * Server-side course catalogue: prices, coupons and video IDs live here so they are
 * never shipped to the browser and can't be changed by the client.
 */
export type Lesson = { id: string; si?: string; title: string; desc: string; duration: string }
export type Course = { slug: string; title: string; priceInr: number; lessons: Lesson[] }

export const COURSES: Record<string, Course> = {
  'sales-bizdev-junior': {
    slug: 'sales-bizdev-junior',
    title: 'Sales & Business Development Junior Course',
    priceInr: 1000,
    lessons: [
      { id: 'StVqS0jD7Ls', si: 'J1kmjdlkkFYmwTE0', title: 'Sales Fundamentals & Client Acquisition', desc: 'Learn the core principles of sales, client outreach, and building a pipeline from scratch.', duration: '45 min' },
      { id: 'xQuKdFNK7tk', si: '82mOJrraY1eKEPzr', title: 'Business Development Strategy', desc: 'Master how to identify opportunities, pitch services, and close high-value deals.', duration: '38 min' },
    ],
  },
}

/**
 * Coupons: COURSE_COUPONS env var, e.g. "CWT2024:500,LAUNCH50:500" (code:rupees off).
 * Defaults to the existing CWT2024 → ₹500 off so current behaviour is unchanged.
 */
function coupons(): Record<string, number> {
  const raw = process.env.COURSE_COUPONS ?? 'CWT2024:500'
  const out: Record<string, number> = {}
  for (const part of raw.split(',')) {
    const [code, off] = part.split(':').map(s => s?.trim())
    const n = Number(off)
    if (code && Number.isFinite(n) && n > 0) out[code.toUpperCase()] = n
  }
  return out
}

export function quote(slug: string, coupon?: string | null) {
  const course = COURSES[slug]
  if (!course) return null
  const code = coupon?.trim().toUpperCase() || ''
  const off = code ? coupons()[code] ?? 0 : 0
  const price = Math.max(1, course.priceInr - off)
  return { course, price, fullPrice: course.priceInr, discount: course.priceInr - price, couponApplied: off > 0 ? code : null }
}
