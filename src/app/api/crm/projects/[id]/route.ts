import { crmRoute } from '@/lib/crm/server'
import { deleteProject, editProject, getProject } from '@/lib/crm/service'

export const GET = crmRoute(({ db, viewer, id }) => getProject(db, viewer, id))
export const PATCH = crmRoute(({ db, viewer, id, body }) => editProject(db, viewer, id, body))
export const DELETE = crmRoute(({ db, viewer, id }) => deleteProject(db, viewer, id))
