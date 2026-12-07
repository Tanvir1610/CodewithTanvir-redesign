'use client'

import { useState, useEffect, useCallback } from 'react'
import { useUser } from '@clerk/nextjs'
import { supabase } from '@/lib/supabase'
import type { Notification } from '@/types'

interface UseNotificationsReturn {
  notifications:  Notification[]
  unreadCount:    number
  loading:        boolean
  markRead:       (id: string) => Promise<void>
  markAllRead:    () => Promise<void>
  dismiss:        (id: string) => Promise<void>
  clearAll:       () => Promise<void>
}

export function useNotifications(): UseNotificationsReturn {
  const { user } = useUser()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  const fetchNotifications = useCallback(async () => {
    if (!user) return
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('clerk_id', user.id)
      .single()

    if (!profile) return

    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(30)

    setNotifications((data ?? []) as Notification[])
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchNotifications()
    if (!user) return

    const channel = supabase
      .channel('notifications-rt')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
      }, payload => {
        setNotifications(prev => [payload.new as Notification, ...prev])
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [fetchNotifications, user])

  const markRead = async (id: string) => {
    await supabase.from('notifications').update({ read: true }).eq('id', id)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }

  const markAllRead = async () => {
    const ids = notifications.filter(n => !n.read).map(n => n.id)
    if (!ids.length) return
    await supabase.from('notifications').update({ read: true }).in('id', ids)
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  const dismiss = async (id: string) => {
    await supabase.from('notifications').delete().eq('id', id)
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const clearAll = async () => {
    const ids = notifications.map(n => n.id)
    if (!ids.length) return
    await supabase.from('notifications').delete().in('id', ids)
    setNotifications([])
  }

  return {
    notifications,
    unreadCount: notifications.filter(n => !n.read).length,
    loading,
    markRead, markAllRead, dismiss, clearAll,
  }
}
