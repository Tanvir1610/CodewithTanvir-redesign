import type { Metadata } from 'next'
import { SignIn } from '@clerk/nextjs'
import { AuthShell } from '@/components/auth/AuthShell'

export const metadata: Metadata = { title: 'Sign in', robots: { index: false, follow: false } }

/**
 * Full-page sign-in. Links such as "Sign in to buy" and the dashboard redirect send people
 * here, with ?redirect_url= saying where to go back to afterwards; Clerk reads it itself.
 */
export default function SignInPage() {
  return (
    <AuthShell>
      <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" />
    </AuthShell>
  )
}
