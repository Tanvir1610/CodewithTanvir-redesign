import { crmRoute } from '@/lib/crm/server'
import { createProject, listProjects } from '@/lib/crm/service'

export const GET = crmRoute(async ({ db, viewer }) => ({ projects: await listProjects(db, viewer) }))
export const POST = crmRoute(({ db, viewer, body }) => createProject(db, viewer, body))
