'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Meeting, MeetingStatus, MeetingPlatform } from '@/types'

interface UseMeetingsOptions {
  upcoming?: boolean   // filter to only future meetings
  realtime?: boolean
}

interface UseMeetingsReturn {
  meetings:       Meeting[]
  upcoming:       Meeting[]
  loading:        boolean
  error:          string | null
  refetch:        () => Promise<void>
  createMeeting:  (data: CreateMeetingInput) => Promise<{ data: Meeting | null; error: string | null }>
  updateMeeting:  (id: string, updates: Partial<Meeting>) => Promise<{ error: string | null }>
  deleteMeeting:  (id: string) => Promise<{ error: string | null }>
  cancelMeeting:  (id: string) => Promise<{ error: string | null }>
  completeMeeting:(id: string, notes?: string) => Promise<{ error: string | null }>
  todayCount:     number
  thisWeekCount:  number
}

export interface CreateMeetingInput {
  title: string
  description?: string
  platform: MeetingPlatform
  meeting_url?: string
  start_time: string
  end_time: string
  project_id?: string
  attendees?: string[]
  notes?: string
}

export function useMeetings({ upcoming: filterUpcoming = false, realtime = true }: UseMeetingsOptions = {}): UseMeetingsReturn {
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState<string | null>(null)

  const fetchMeetings = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('meetings')
      .select('*, projects(id, title)')
      .order('start_time', { ascending: true })

    if (filterUpcoming) {
      query = query.gte('start_time', new Date().toISOString())
    }

    const { data, error: err } = await query
    if (err) setError(err.message)
    else setMeetings((data ?? []) as Meeting[])
    setLoading(false)
  }, [filterUpcoming])

  useEffect(() => {
    fetchMeetings()
    if (!realtime) return
    const channel = supabase
      .channel('meetings-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'meetings' }, fetchMeetings)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [fetchMeetings, realtime])

  const createMeeting = async (input: CreateMeetingInput) => {
    const { data, error: err } = await supabase
      .from('meetings')
      .insert({ ...input, status: 'scheduled', attendees: input.attendees ?? [] })
      .select()
      .single()
    if (err) return { data: null, error: err.message }
    await fetchMeetings()
    return { data: data as Meeting, error: null }
  }

  const updateMeeting = async (id: string, updates: Partial<Meeting>) => {
    const { error: err } = await supabase
      .from('meetings')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
    if (!err) await fetchMeetings()
    return { error: err?.message ?? null }
  }

  const deleteMeeting = async (id: string) => {
    const { error: err } = await supabase.from('meetings').delete().eq('id', id)
    if (!err) setMeetings(prev => prev.filter(m => m.id !== id))
    return { error: err?.message ?? null }
  }

  const cancelMeeting   = (id: string) => updateMeeting(id, { status: 'cancelled' })
  const completeMeeting = (id: string, notes?: string) =>
    updateMeeting(id, { status: 'completed', ...(notes ? { notes } : {}) })

  const now       = new Date()
  const weekEnd   = new Date(now); weekEnd.setDate(now.getDate() + 7)
  const todayStr  = now.toISOString().slice(0, 10)

  const upcoming     = meetings.filter(m => new Date(m.start_time) > now && m.status === 'scheduled')
  const todayCount   = meetings.filter(m => m.start_time.slice(0, 10) === todayStr).length
  const thisWeekCount= meetings.filter(m => {
    const d = new Date(m.start_time)
    return d >= now && d <= weekEnd
  }).length

  return {
    meetings, upcoming, loading, error, refetch: fetchMeetings,
    createMeeting, updateMeeting, deleteMeeting, cancelMeeting, completeMeeting,
    todayCount, thisWeekCount,
  }
}
