import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { JsonLd, breadcrumbLd, faqLd, webPageLd } from '@/components/seo/JsonLd'
import { SITE } from '@/lib/site'
import { CAREER_FAQS } from './faqs'

const TITLE = 'Sales & Business Development Course for Beginners'
const DESCRIPTION =
  `Start a career in tech sales and business development with ${SITE.name}: video lessons, sales scripts, client-acquisition frameworks and a path to a junior BizDev role.`

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/academy/sales-bizdev' })

export default function CareerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={webPageLd({ path: '/academy/sales-bizdev', name: TITLE, description: DESCRIPTION })} />
      <JsonLd data={breadcrumbLd([{ name: 'Academy', path: '/academy/sales-bizdev' }, { name: 'Sales & BizDev Course', path: '/academy/sales-bizdev' }])} />
      <JsonLd data={faqLd(CAREER_FAQS)} />
      {children}
    </>
  )
}
