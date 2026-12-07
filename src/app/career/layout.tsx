import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { JsonLd, breadcrumbLd, faqLd, webPageLd } from '@/components/seo/JsonLd'
import { SITE } from '@/lib/site'
import { CAREER_FAQS } from './faqs'

const TITLE = 'Career — Junior Sales & Business Development Course'
const DESCRIPTION =
  `Start a career in tech sales and business development with ${SITE.name}: video lessons, sales scripts, client-acquisition frameworks and a path to a junior BizDev role.`

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/career' })

export default function CareerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={webPageLd({ path: '/career', name: TITLE, description: DESCRIPTION })} />
      <JsonLd data={breadcrumbLd([{ name: 'Career', path: '/career' }])} />
      <JsonLd data={faqLd(CAREER_FAQS)} />
      {children}
    </>
  )
}
