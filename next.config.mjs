/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  compress: true,
  images: {
    // WebP only: AVIF encoding is several times slower on the CPU, and the optimised-image
    // cache starts empty after every deploy, so each redeploy re-encodes every size again.
    formats: ['image/webp'],
    // Keep optimised images for 30 days; the template preview images rarely change.
    minimumCacheTTL: 2592000,
    remotePatterns: [
      { protocol: 'https', hostname: 'img.clerk.com' },
      { protocol: 'https', hostname: 'images.clerk.dev' },
      { protocol: 'https', hostname: '*.supabase.co' },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion', 'recharts'],
    // The site is built on the Hostinger server itself, which shares CPU and memory with other
    // sites. By default Next.js starts one build worker per CPU core it can see minus one, and on a
    // shared machine it sees the whole server's cores, so one build can start dozens of Node
    // processes. One worker keeps a build inside the plan's process and memory limits.
    cpus: 1,
    staticGenerationMaxConcurrency: 4,
    // Lower peak memory in the webpack compile at the cost of a slightly slower build.
    webpackMemoryOptimizations: true,
    agentUpgrade: 'security',
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      // Private, signed-in areas: never indexed, even if Google learns a URL from a link.
      // robots.txt also stops crawling them, except /sign-in and /sign-up: public pages link to
      // those, so crawlers must be able to open them and read this header.
      ...['/dashboard', '/dashboard/:path*', '/admin', '/admin/:path*', '/application-status', '/sign-in', '/sign-in/:path*', '/sign-up', '/sign-up/:path*'].map(source => ({
        source,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      })),
      // Template previews are made-up businesses. The page to find in search is /templates/<slug>.
      { source: '/demos/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
    ]
  },
  async redirects() {
    return [
      { source: '/home', destination: '/', permanent: true },
      { source: '/service', destination: '/services', permanent: true },
      { source: '/blog', destination: '/insights', permanent: true },
      { source: '/blog/:slug*', destination: '/insights', permanent: true },
      // Search Console has this URL on file; it was never a page. Send it to the real one.
      { source: '/services/web-development', destination: '/services/full-stack-development', permanent: true },
      { source: '/career', destination: '/academy/sales-bizdev', permanent: true },
      { source: '/academy', destination: '/academy/sales-bizdev', permanent: false },
    ]
  },
}

export default nextConfig
