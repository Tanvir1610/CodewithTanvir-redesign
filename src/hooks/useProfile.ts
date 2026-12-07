'use client'

import { useState, useEffect, useCallback } from 'react'
import { useUser } from '@clerk/nextjs'
import { supabase } from '@/lib/supabase'
import type { Profile } from '@/types'

interface UseProfileReturn {
  profile: Profile | null
  isAdmin: boolean
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: string | null }>
}

export function useProfile(): UseProfileReturn {
  const { user, isLoaded } = useUser()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)

  const fetchProfile = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError(null)

    const { data, error: err } = await supabase
      .from('profiles')
      .select('*')
      .eq('clerk_id', user.id)
      .single()

    if (err && err.code !== 'PGRST116') {
      // PGRST116 = row not found — create profile below
      setError(err.message)
    } else if (!data) {
      // Auto-create profile on first sign-in
      const { data: created, error: createErr } = await supabase
        .from('profiles')
        .insert({
          clerk_id:   user.id,
          email:      user.emailAddresses?.[0]?.emailAddress ?? '',
          full_name:  user.fullName ?? '',
          avatar_url: user.imageUrl ?? null,
          role:       user.emailAddresses?.[0]?.emailAddress === process.env.NEXT_PUBLIC_ADMIN_EMAIL
                        ? 'admin' : 'client',
        })
        .select()
        .single()

      if (createErr) setError(createErr.message)
      else setProfile(created as Profile)
    } else {
      setProfile(data as Profile)
    }

    setLoading(false)
  }, [user])

  useEffect(() => {
    if (isLoaded && user) {
      fetchProfile()
    } else if (isLoaded && !user) {
      setLoading(false)
    }
  }, [isLoaded, user, fetchProfile])

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!profile) return { error: 'No profile loaded' }

    const { error: err } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', profile.id)

    if (!err) setProfile(prev => prev ? { ...prev, ...updates } : null)
    return { error: err?.message ?? null }
  }

  const isAdmin =
    profile?.role === 'admin' ||
    user?.emailAddresses?.[0]?.emailAddress === process.env.NEXT_PUBLIC_ADMIN_EMAIL

  return { profile, isAdmin, loading, error, refetch: fetchProfile, updateProfile }
}
