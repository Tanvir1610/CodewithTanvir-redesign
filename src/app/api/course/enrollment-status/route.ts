import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ enrolled: false })
    const slug = req.nextUrl.searchParams.get('slug') || 'sales-bizdev-junior'
    const { data, error } = await getSupabaseAdmin()
      .from('course_enrollments')
      .select('course_slug, status, enrolled_at')
      .eq('clerk_id', userId).eq('course_slug', slug).eq('status', 'active')
      .maybeSingle()
    if (error) throw error
    return NextResponse.json({ enrolled: !!data, enrollment: data || null })
  } catch (err) {
    console.error('Enrollment status error:', err)
    return NextResponse.json({ enrolled: false, error: 'Could not check enrollment' }, { status: 500 })
  }
}
