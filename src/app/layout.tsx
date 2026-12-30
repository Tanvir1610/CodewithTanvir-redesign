import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { ClerkProvider } from '@clerk/nextjs'
import { Toaster } from 'sonner'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'

// Self-hosted fonts (no render-blocking request to Google Fonts → faster LCP, no layout shift from late CSS)
import '@fontsource/bebas-neue/400.css'
import '@fontsource/space-grotesk/400.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/600.css'
import '@fontsource/space-grotesk/700.css'
import '@fontsource/space-mono/400.css'
import '@fontsource/space-mono/700.css'
import './globals.css'

import { JsonLd } from '@/components/seo/JsonLd'
import { webMcpScript } from '@/lib/agent/webmcp-script'
import { AGENT_TOOLS } from '@/lib/agent/knowledge'
import { SITE, SERVICES } from '@/lib/site'

// Read-only tools offered to in-browser agents via WebMCP; they run on the /mcp server.
// Registered by an inline <head> script so they exist before the page finishes loading.
const webMcpBoot = webMcpScript(AGENT_TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })))

// Vercel sets VERCEL=1 at build time; the analytics scripts only work when hosted there.
const ON_VERCEL = process.env.VERCEL === '1'

const DEFAULT_TITLE = `${SITE.name} — Web, App & AI Development Studio`

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: DEFAULT_TITLE, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    'web development company', 'full-stack development', 'mobile app development', 'UI/UX design agency',
    'Next.js development', 'React Native app development', 'SaaS development', 'AI integration services',
    'hire Next.js developer', 'startup MVP development', 'Supabase developer', SITE.name, SITE.founder,
  ],
  authors: [{ name: SITE.founder, url: SITE.url }],
  creator: SITE.founder,
  publisher: SITE.name,
  formatDetection: { email: false, address: false, telephone: false },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    type: 'website',
    locale: SITE.locale,
    url: SITE.url,
    siteName: SITE.name,
    title: DEFAULT_TITLE,
    description: SITE.description,
  },
  twitter: {
    card: 'summary_large_image',
    site: SITE.twitter,
    creator: SITE.twitter,
    title: DEFAULT_TITLE,
    description: SITE.description,
  },
  // NOTE: no canonical here on purpose — a root canonical is inherited by every page
  // and would tell Google all pages are duplicates of the homepage. Each page sets its own.
  category: 'technology',
  // Search Console / Bing Webmaster ownership checks — paste the codes into Vercel env vars.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#08080a' },
    { media: '(prefers-color-scheme: light)', color: '#f7f6f3' },
  ],
  colorScheme: 'dark light',
  width: 'device-width',
  initialScale: 1,
}

/* Site-wide entity graph. Page-specific schema (FAQ, Breadcrumbs, Services) lives on each page. */
const siteLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['Organization', 'ProfessionalService'],
      '@id': `${SITE.url}/#org`,
      name: SITE.name,
      legalName: SITE.legalName,
      url: SITE.url,
      logo: { '@type': 'ImageObject', url: `${SITE.url}/icon-512.png`, width: 512, height: 512 },
      image: `${SITE.url}/opengraph-image`,
      description: SITE.description,
      slogan: SITE.tagline,
      email: SITE.email,
      telephone: SITE.phone,
      address: {
        '@type': 'PostalAddress',
        addressLocality: SITE.address.locality,
        addressRegion: SITE.address.region,
        addressCountry: SITE.address.country,
      },
      foundingDate: SITE.foundingYear,
      founder: { '@id': `${SITE.url}/#founder` },
      identifier: { '@type': 'PropertyValue', propertyID: 'Udyam Registration Number', value: SITE.udyam },
      areaServed: 'Worldwide',
      priceRange: '$$',
      knowsAbout: ['Web development', 'Mobile app development', 'UI/UX design', 'SaaS', 'Artificial intelligence', 'Next.js', 'React Native', 'TypeScript', 'Supabase', 'Video editing'],
      contactPoint: { '@type': 'ContactPoint', contactType: 'sales', email: SITE.email, telephone: SITE.phone, availableLanguage: ['English', 'Hindi'] },
      sameAs: Object.values(SITE.socials),
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Services',
        itemListElement: SERVICES.map(s => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: s.title, description: s.short, url: `${SITE.url}/services/${s.slug}` },
        })),
      },
    },
    {
      '@type': 'Person',
      '@id': `${SITE.url}/#founder`,
      name: SITE.founder,
      jobTitle: 'Founder & Full-Stack Engineer',
      worksFor: { '@id': `${SITE.url}/#org` },
      url: `${SITE.url}/about`,
      sameAs: [SITE.socials.github, SITE.socials.linkedin, SITE.socials.instagram],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      description: SITE.shortDescription,
      publisher: { '@id': `${SITE.url}/#org` },
      inLanguage: 'en',
    },
  ],
}

// Runs before paint: applies the saved theme (no flash) and flags that JS is on,
// so scroll-reveal animations only hide content when they can actually reveal it.
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('cw-ds-theme');d.setAttribute('data-theme',t==='light'?'light':'dark');}catch(e){}})();`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider appearance={{ variables: { colorPrimary: '#5b84ff', colorBackground: '#101014', colorInput: '#16161b', colorForeground: '#f2f2f4', borderRadius: '6px' } }}>
      <html lang="en" data-theme="dark" suppressHydrationWarning>
        <head>
          <script dangerouslySetInnerHTML={{ __html: bootScript }} />
          <script dangerouslySetInnerHTML={{ __html: webMcpBoot }} />
          <JsonLd data={siteLd} />
        </head>
        <body suppressHydrationWarning>
          <a href="#main" className="skip-link">Skip to content</a>
          {children}
          {/* Privacy-friendly, cookie-free traffic + Core Web Vitals. Their scripts are served from
              /_vercel/*, which only exists on Vercel; elsewhere (Hostinger) they 404 and log console errors. */}
          {ON_VERCEL && <Analytics />}
          {ON_VERCEL && <SpeedInsights />}
          {/* Visit alerts for people we emailed: does nothing unless the link carries a lead code
              (?ref=CWT-…). Ordinary visitors are never reported. Disclosed in the privacy policy. */}
          <Script src="/cwt-signal.js" strategy="afterInteractive" />
          <Toaster
            position="top-right"
            richColors
            theme="dark"
            toastOptions={{ style: { background: '#101014', border: '1px solid rgba(255,255,255,0.1)', color: '#f2f2f4', borderRadius: '6px', fontFamily: "'Space Grotesk', sans-serif", fontSize: '13px' } }}
          />
        </body>
      </html>
    </ClerkProvider>
  )
}
