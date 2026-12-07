import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

/**
 * Only private areas require sign-in. Everything else (marketing pages, SEO files such as
 * robots.txt / sitemap.xml / llms.txt / OG images, and unknown URLs) stays public, so
 * crawlers are never redirected to sign-in and missing pages return a real 404.
 */
const isProtectedRoute = createRouteMatcher([
  '/dashboard(.*)',
  '/admin(.*)',
  '/api/admin(.*)',
  '/api/razorpay/verify(.*)',
  '/api/course/content(.*)',
  '/api/course/enrollment-status(.*)',
])

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
