import { ProjectDetail } from '@/components/crm/Projects'

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  return <ProjectDetail id={(await params).id} />
}
