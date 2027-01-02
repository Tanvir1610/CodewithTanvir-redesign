import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { getSupabaseAdmin } from '@/lib/server/supabaseAdmin'
import { COURSES } from '@/lib/server/courses'
import { getAdmin } from '@/lib/server/auth'

/** Lesson video IDs are only returned to signed-in users with an active enrollment, and to the admin. */
export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })
    const slug = req.nextUrl.searchParams.get('slug') || 'sales-bizdev-junior'
    const course = COURSES[slug]
    if (!course) return NextResponse.json({ error: 'Unknown course' }, { status: 404 })

    const { data, error } = await getSupabaseAdmin()
      .from('course_enrollments').select('id')
      .eq('clerk_id', userId).eq('course_slug', slug).eq('status', 'active').maybeSingle()
    if (error) throw error
    if (!data && !(await getAdmin())) return NextResponse.json({ error: 'Not enrolled' }, { status: 403 })

    return NextResponse.json({ title: course.title, lessons: course.lessons, enrolled: !!data }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (err) {
    console.error('Course content error:', err)
    return NextResponse.json({ error: 'Could not load course' }, { status: 500 })
  }
}
