/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'img.clerk.com' },
      { protocol: 'https', hostname: 'images.clerk.dev' },
      { protocol: 'https', hostname: '*.supabase.co' },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion', 'recharts'],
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
      // robots.txt also stops crawling them; this header covers redirects and direct hits.
      ...['/dashboard', '/dashboard/:path*', '/admin', '/admin/:path*', '/application-status', '/sign-in', '/sign-in/:path*', '/sign-up', '/sign-up/:path*'].map(source => ({
        source,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      })),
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
