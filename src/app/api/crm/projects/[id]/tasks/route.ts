import { crmRoute } from '@/lib/crm/server'
import { addTask } from '@/lib/crm/service'

export const POST = crmRoute(({ db, viewer, id, body }) => addTask(db, viewer, id, body))
