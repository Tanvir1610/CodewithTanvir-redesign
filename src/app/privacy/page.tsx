import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { LegalPage } from '@/components/legal/LegalPage'
import { PRIVACY_POLICY } from '@/lib/legal'

export const metadata: Metadata = pageMetadata({ title: PRIVACY_POLICY.title, description: PRIVACY_POLICY.description, path: PRIVACY_POLICY.path })

export default function Page() {
  return <LegalPage doc={PRIVACY_POLICY} />
}
