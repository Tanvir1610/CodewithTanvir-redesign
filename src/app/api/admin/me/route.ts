import { NextResponse } from 'next/server'
import { getAdmin } from '@/lib/server/auth'

/** Lets the dashboard UI know whether to show admin links. The real checks happen in each admin API. */
export async function GET() {
  const admin = await getAdmin()
  return NextResponse.json({ isAdmin: !!admin }, { headers: { 'Cache-Control': 'private, no-store' } })
}
