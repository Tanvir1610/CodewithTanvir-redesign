import type { MetadataRoute } from 'next'
import { SITE, SERVICES } from '@/lib/site'
import { publishedJobs } from '@/lib/jobs'
import { SERVICE_PAGES } from '@/lib/service-pages'
import { WORK } from '@/lib/work'
import { INSIGHTS } from '@/lib/insights'
import { availableTemplates } from '@/lib/templates'

const ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '/',         priority: 1.0, changeFrequency: 'weekly'  },
  { path: '/services', priority: 0.9, changeFrequency: 'monthly' },
  ...SERVICES.filter(s => SERVICE_PAGES[s.slug]).map(s => ({ path: `/services/${s.slug}`, priority: 0.9, changeFrequency: 'monthly' as const })),
  { path: '/pricing',  priority: 0.9, changeFrequency: 'monthly' },
  { path: '/templates', priority: 0.8, changeFrequency: 'weekly' },
  ...availableTemplates().map(t => ({ path: `/templates/${t.slug}`, priority: 0.8, changeFrequency: 'monthly' as const })),
  { path: '/work',     priority: 0.8, changeFrequency: 'monthly' },
  ...WORK.map(w => ({ path: `/work/${w.slug}`, priority: 0.8, changeFrequency: 'monthly' as const })),
  { path: '/web-development-company-india', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/insights', priority: 0.7, changeFrequency: 'weekly' },
  ...INSIGHTS.map(a => ({ path: `/insights/${a.slug}`, priority: 0.7, changeFrequency: 'monthly' as const })),
  { path: '/about',    priority: 0.8, changeFrequency: 'monthly' },
  { path: '/contact',  priority: 0.8, changeFrequency: 'yearly'  },
  { path: '/website-check', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/careers',  priority: 0.8, changeFrequency: 'weekly'  },
  ...publishedJobs().map(j => ({ path: `/careers/${j.slug}`, priority: 0.8, changeFrequency: 'weekly' as const })),
  { path: '/academy/sales-bizdev', priority: 0.7, changeFrequency: 'monthly' },
  // Legal pages stay public and linked from the footer, but are left out of the sitemap:
  // they are not pages anyone should land on from search.
]

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  return ROUTES.map(r => ({
    url: `${SITE.url}${r.path === '/' ? '' : r.path}`,
    lastModified,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }))
}
