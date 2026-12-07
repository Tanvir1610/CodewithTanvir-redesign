import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null = null

export class ServerConfigError extends Error {}

/**
 * Supabase client with the service-role key. SERVER ONLY — bypasses Row Level Security,
 * so every caller must do its own authorization check first.
 *
 * Unlike the old helper, this never silently falls back to the public anon key:
 * a missing key is a configuration error we want to see, not a write that quietly fails.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (client) return client
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key || key.startsWith('your_')) {
    throw new ServerConfigError('SUPABASE_SERVICE_ROLE_KEY / NEXT_PUBLIC_SUPABASE_URL are not configured on the server')
  }
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  return client
}
