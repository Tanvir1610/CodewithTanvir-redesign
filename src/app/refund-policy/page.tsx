import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { LegalPage } from '@/components/legal/LegalPage'
import { REFUND_POLICY } from '@/lib/legal'

export const metadata: Metadata = pageMetadata({ title: REFUND_POLICY.title, description: REFUND_POLICY.description, path: REFUND_POLICY.path })

export default function Page() {
  return <LegalPage doc={REFUND_POLICY} />
}
