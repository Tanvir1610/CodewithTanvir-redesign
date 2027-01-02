import { Settings } from '@/components/crm/Settings'

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  const { tab } = await searchParams
  return <Settings initial={typeof tab === 'string' ? tab : undefined} />
}
