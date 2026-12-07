import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createClient } from '@supabase/supabase-js'

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ enrolled: false })

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey) {
      console.error('Missing Supabase env vars in enrollment-status route')
      return NextResponse.json({ enrolled: false })
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseKey)
    const slug = req.nextUrl.searchParams.get('slug') || 'sales-bizdev-junior'

    const { data } = await supabaseAdmin
      .from('course_enrollments')
      .select('*')
      .eq('clerk_id', userId)
      .eq('course_slug', slug)
      .eq('status', 'active')
      .maybeSingle()

    return NextResponse.json({ enrolled: !!data, enrollment: data || null })
  } catch (err) {
    console.error('Enrollment status error:', err)
    return NextResponse.json({ enrolled: false })
  }
}
