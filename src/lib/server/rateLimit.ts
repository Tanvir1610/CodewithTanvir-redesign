import 'server-only'
import type { NextRequest } from 'next/server'

/**
 * Small fixed-window rate limiter kept in memory.
 * On Vercel each warm function instance has its own memory, so this is a best-effort brake
 * against abuse (bots, runaway scripts), not a hard global quota. For strict limits,
 * swap the store for Upstash Redis / Vercel KV.
 */
const buckets = new Map<string, { count: number; resetAt: number }>()

export function clientIp(req: NextRequest): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown'
}

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now()
  const b = buckets.get(key)
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    if (buckets.size > 5000) for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k)
    return { ok: true, retryAfter: 0 }
  }
  b.count++
  return { ok: b.count <= limit, retryAfter: Math.ceil((b.resetAt - now) / 1000) }
}
