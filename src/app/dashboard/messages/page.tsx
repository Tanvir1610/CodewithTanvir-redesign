import { Messages } from '@/components/crm/Messages'

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ project?: string | string[] }> }) {
  const { project } = await searchParams
  const initial = typeof project === 'string' ? project : null
  return <Messages key={initial ?? 'all'} initial={initial} />
}
