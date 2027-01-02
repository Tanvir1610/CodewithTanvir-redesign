import { crmRoute } from '@/lib/crm/server'
import { deleteTask, editTask } from '@/lib/crm/service'

export const PATCH = crmRoute(({ db, viewer, id, body }) => editTask(db, viewer, id, body))
export const DELETE = crmRoute(({ db, viewer, id }) => deleteTask(db, viewer, id))
