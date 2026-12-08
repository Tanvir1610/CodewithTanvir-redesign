import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { LegalPage } from '@/components/legal/LegalPage'
import { TERMS } from '@/lib/legal'

export const metadata: Metadata = pageMetadata({ title: TERMS.title, description: TERMS.description, path: TERMS.path })

export default function Page() {
  return <LegalPage doc={TERMS} />
}
