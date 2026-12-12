import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'
import { publishedJobs } from '@/lib/jobs'

const ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '/',         priority: 1.0, changeFrequency: 'weekly'  },
  { path: '/services', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/pricing',  priority: 0.9, changeFrequency: 'monthly' },
  { path: '/about',    priority: 0.8, changeFrequency: 'monthly' },
  { path: '/contact',  priority: 0.8, changeFrequency: 'yearly'  },
  { path: '/careers',  priority: 0.8, changeFrequency: 'weekly'  },
  ...publishedJobs().map(j => ({ path: `/careers/${j.slug}`, priority: 0.8, changeFrequency: 'weekly' as const })),
  { path: '/academy/sales-bizdev', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/privacy',  priority: 0.3, changeFrequency: 'yearly'  },
  { path: '/refund-policy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms',    priority: 0.3, changeFrequency: 'yearly'  },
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
