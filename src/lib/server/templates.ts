import 'server-only'
import { findTemplate, type Licence } from '@/lib/templates'

/**
 * Where each paid template's zip lives in the private Supabase Storage bucket "templates".
 * Upload a new version, then change the path here. Buyers always get the newest file.
 */
export const TEMPLATE_FILES: Record<string, string> = {
  'gulmohar-salon': 'gulmohar/gulmohar-v1.1.0.zip',
  'ai-enquiry-assistant': 'ai-enquiry-assistant/ai-enquiry-assistant-v1.0.0.zip',
  'clinic-whatsapp-booking': 'clinic-whatsapp-booking/clinic-whatsapp-booking-v1.0.1.zip',
  'beauty-parlour-whatsapp': 'beauty-parlour-whatsapp/beauty-parlour-whatsapp-v1.0.0.zip',
  'neem-clinic': 'neem/neem-v1.0.0.zip',
  'akhada-gym': 'akhada/akhada-v1.0.0.zip',
  'pathshala-coaching': 'pathshala/pathshala-v1.0.0.zip',
  'adda-cafe': 'adda/adda-v1.0.0.zip',
  'sutravani-saree-store': 'sutravani/sutravani-v1.0.0.zip',
}

export const TEMPLATE_BUCKET = 'templates'

export const isLicence = (v: unknown): v is Licence => v === 'standard' || v === 'agency'

/** Server-side price. Only templates that are on sale and have a file can be bought. */
export function templateQuote(slug: string, licence: Licence) {
  const t = findTemplate(slug)
  if (!t || t.status !== 'available' || !TEMPLATE_FILES[slug]) return null
  const price = licence === 'agency' ? t.agencyInr : t.standardInr
  return { template: t, licence, price }
}
