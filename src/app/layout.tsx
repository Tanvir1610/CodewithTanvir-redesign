import type { Metadata, Viewport } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import { Toaster } from 'sonner'
import Script from 'next/script'
import './globals.css'

const SITE_URL  = 'https://codewithtanvir.in'
const SITE_NAME = 'CodewithTanvir'
const DESC      = 'Premium Full-Stack Development, Mobile App Development, and UI/UX Design studio. We build future-ready digital products with Next.js, React Native, Supabase, and AI integration.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'CodewithTanvir — We Code. We Design. We Build Solutions.',
    template: '%s | CodewithTanvir',
  },
  description: DESC,
  keywords: [
    'full-stack developer', 'web development', 'app development', 'UI/UX design',
    'Next.js developer', 'React Native', 'Supabase', 'TypeScript', 'AI integration',
    'SaaS development', 'freelance developer India', 'CodewithTanvir', 'Tanvir Vhora',
    'hire developer', 'mobile app developer', 'startup development',
  ],
  authors: [{ name: 'Tanvir Vhora', url: SITE_URL }],
  creator: 'Tanvir Vhora',
  publisher: 'CodewithTanvir',
  robots: {
    index: true, follow: true,
    googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: 'CodewithTanvir — We Code. We Design. We Build Solutions.',
    description: DESC,
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'CodewithTanvir — Digital Product Studio' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@CodewithTanvir',
    creator: '@CodewithTanvir',
    title: 'CodewithTanvir — We Code. We Design. We Build Solutions.',
    description: DESC,
    images: ['/og-image.png'],
  },
  alternates: { canonical: SITE_URL },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
  category: 'technology',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#080808' },
    { media: '(prefers-color-scheme: light)', color: '#f7f6f3' },
  ],
  colorScheme: 'dark light',
  width: 'device-width',
  initialScale: 1,
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#org`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      description: DESC,
      email: 'tanvir@codewithtanvir.in',
      foundingDate: '2021',
      founder: { '@id': `${SITE_URL}/#tanvir` },
      areaServed: 'Worldwide',
      sameAs: [
        'https://www.instagram.com/CodewithTanvir',
        'https://www.linkedin.com/in/tanvir-vhora-400086414/',
        'https://github.com/CodewithTanvir',
      ],
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#tanvir`,
      name: 'Tanvir Vhora',
      jobTitle: 'Founder & Full-Stack Engineer',
      worksFor: { '@id': `${SITE_URL}/#org` },
      url: SITE_URL,
      sameAs: [
        'https://github.com/CodewithTanvir',
        'https://www.linkedin.com/in/tanvir-vhora-400086414/',
        'https://www.instagram.com/CodewithTanvir',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      publisher: { '@id': `${SITE_URL}/#org` },
      inLanguage: 'en',
    },
    {
      '@type': 'ProfessionalService',
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      description: DESC,
      email: 'tanvir@codewithtanvir.in',
      serviceType: ['Web Development', 'Mobile App Development', 'UI/UX Design', 'AI Integration'],
      areaServed: 'Worldwide',
      priceRange: '₹₹',
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: 'What does CodewithTanvir build?', acceptedAnswer: { '@type': 'Answer', text: 'Full-stack web apps, cross-platform mobile apps, design systems, backend APIs, AI integrations and complete SaaS products — from concept to deployment.' } },
        { '@type': 'Question', name: 'Do you work with clients remotely?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. Working remotely with startups and businesses worldwide, available for full-time roles and selected contract work.' } },
        { '@type': 'Question', name: 'Which technologies do you specialise in?', acceptedAnswer: { '@type': 'Answer', text: 'Next.js, TypeScript, React Native, Node.js, Python, Supabase, design systems in Figma, and AI tooling such as OpenAI, the Claude API and LangChain.' } },
      ],
    },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider appearance={{ variables: { colorPrimary: '#4f7cff', colorBackground: '#0f0f0f', colorInputBackground: '#1a1a1a', colorText: '#f0f0f0', borderRadius: '0px' } }}>
      <html lang="en" data-theme="dark" suppressHydrationWarning>
        <head>
          {/* Apply saved theme before paint to avoid a flash of the wrong theme. Dark-first by brand identity. */}
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){try{var t=localStorage.getItem('cw-ds-theme');document.documentElement.setAttribute('data-theme',t==='light'?'light':'dark');}catch(e){}})();`,
            }}
          />
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Space+Grotesk:wght@300;400;500;600;700&family=Space+Mono:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet" />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        </head>
        <body suppressHydrationWarning>
          {children}
          <Toaster position="top-right" richColors theme="dark" toastOptions={{ style: { background: '#0f0f0f', border: '1px solid rgba(255,255,255,0.07)', color: '#f0f0f0', borderRadius: '0px', fontFamily: "'Space Mono', monospace", fontSize: '11px' } }} />
        </body>
      </html>
    </ClerkProvider>
  )
}
