import { crmRoute } from '@/lib/crm/server'
import { overview } from '@/lib/crm/service'

export const GET = crmRoute(({ db, viewer }) => overview(db, viewer))
