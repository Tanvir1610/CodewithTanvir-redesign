import { crmRoute } from '@/lib/crm/server'
import { getProfile, saveProfile } from '@/lib/crm/service'

export const GET = crmRoute(async ({ db, viewer }) => ({ profile: await getProfile(db, viewer) }))
export const PATCH = crmRoute(({ db, viewer, body }) => saveProfile(db, viewer, body))
