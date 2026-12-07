import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { JsonLd, breadcrumbLd, webPageLd } from '@/components/seo/JsonLd'
import { SITE } from '@/lib/site'

const TITLE = 'Contact Us — Get a Free Project Quote'
const DESCRIPTION =
  `Tell us about your web, mobile or AI project and get a clear plan, timeline and quote within 24 hours. Email ${SITE.email} or use the form.`

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/contact' })

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={webPageLd({ path: '/contact', name: TITLE, description: DESCRIPTION, type: 'ContactPage' })} />
      <JsonLd data={breadcrumbLd([{ name: 'Contact', path: '/contact' }])} />
      {children}
    </>
  )
}
