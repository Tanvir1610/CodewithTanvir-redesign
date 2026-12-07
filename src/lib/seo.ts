import type { Metadata } from 'next'
import { SITE } from '@/lib/site'

const OG_IMAGE = { url: '/opengraph-image', width: 1200, height: 630, alt: `${SITE.name} — Web, App & AI Development Studio` }

/**
 * Builds complete per-page metadata. Next.js replaces (not merges) nested openGraph/twitter
 * objects, so every page must carry its own image, url and type — this helper guarantees it.
 */
export function pageMetadata({
  title, description, path, absoluteTitle = false, ogType = 'website',
}: { title: string; description: string; path: string; absoluteTitle?: boolean; ogType?: 'website' | 'profile' | 'article' }): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE.name}`
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: ogType, url: path, siteName: SITE.name, locale: SITE.locale,
      title: fullTitle, description, images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image', site: SITE.twitter, creator: SITE.twitter,
      title: fullTitle, description, images: [OG_IMAGE.url],
    },
  }
}
