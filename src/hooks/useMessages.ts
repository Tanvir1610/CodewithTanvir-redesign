'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useUser } from '@clerk/nextjs'
import { supabase } from '@/lib/supabase'
import type { Message, MessageThread, Project } from '@/types'

interface UseMessagesOptions {
  projectId?: string    // if provided, loads messages for that project
  autoScroll?: boolean  // auto-scroll to latest message
}

interface UseMessagesReturn {
  messages:     Message[]
  threads:      MessageThread[]
  projects:     Pick<Project, 'id' | 'title' | 'status'>[]
  loading:      boolean
  sending:      boolean
  error:        string | null
  sendMessage:  (content: string, attachmentUrl?: string, attachmentName?: string) => Promise<void>
  markRead:     (messageId: string) => Promise<void>
  markAllRead:  (projectId: string) => Promise<void>
  unreadCount:  number
  bottomRef:    React.RefObject<HTMLDivElement | null>
}

export function useMessages({ projectId, autoScroll = true }: UseMessagesOptions = {}): UseMessagesReturn {
  const { user } = useUser()
  const [messages, setMessages] = useState<Message[]>([])
  const [threads, setThreads]   = useState<MessageThread[]>([])
  const [projects, setProjects] = useState<Pick<Project, 'id' | 'title' | 'status'>[]>([])
  const [loading, setLoading]   = useState(true)
  const [sending, setSending]   = useState(false)
  const [error, setError]       = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement | null>(null)

  // Fetch all projects for sidebar threads
  const fetchProjects = useCallback(async () => {
    const { data } = await supabase
      .from('projects')
      .select('id, title, status')
      .order('updated_at', { ascending: false })
    setProjects((data ?? []) as Pick<Project, 'id' | 'title' | 'status'>[])
  }, [])

  // Fetch messages for active project
  const fetchMessages = useCallback(async () => {
    if (!projectId) { setLoading(false); return }
    setLoading(true)
    const { data, error: err } = await supabase
      .from('messages')
      .select('*, profiles(id, full_name, avatar_url, role)')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true })
    if (err) setError(err.message)
    else setMessages((data ?? []) as Message[])
    setLoading(false)
  }, [projectId])

  // Build thread list with last message + unread count
  const buildThreads = useCallback(async () => {
    const threadData: MessageThread[] = await Promise.all(
      projects.map(async project => {
        const { data: msgs } = await supabase
          .from('messages')
          .select('*')
          .eq('project_id', project.id)
          .order('created_at', { ascending: false })
          .limit(1)

        const { count } = await supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .eq('project_id', project.id)
          .eq('read', false)

        return {
          project,
          lastMessage: (msgs?.[0] as Message) ?? null,
          unreadCount: count ?? 0,
        }
      })
    )
    setThreads(threadData)
  }, [projects])

  useEffect(() => { fetchProjects() }, [fetchProjects])
  useEffect(() => { fetchMessages() }, [fetchMessages])
  useEffect(() => { if (projects.length) buildThreads() }, [projects, buildThreads])

  // Auto-scroll to bottom
  useEffect(() => {
    if (autoScroll) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, autoScroll])

  // Realtime subscription
  useEffect(() => {
    if (!projectId) return

    const channel = supabase
      .channel(`messages:${projectId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `project_id=eq.${projectId}`,
      }, payload => {
        setMessages(prev => [...prev, payload.new as Message])
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [projectId])

  const sendMessage = async (content: string, attachmentUrl?: string, attachmentName?: string) => {
    if (!user || !projectId || !content.trim()) return
    setSending(true)

    // Get sender profile id
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('clerk_id', user.id)
      .single()

    const { error: err } = await supabase.from('messages').insert({
      project_id:      projectId,
      sender_id:       profile?.id ?? user.id,
      content:         content.trim(),
      attachment_url:  attachmentUrl ?? null,
      attachment_name: attachmentName ?? null,
      read:            false,
    })

    if (err) setError(err.message)
    setSending(false)
  }

  const markRead = async (messageId: string) => {
    await supabase.from('messages').update({ read: true }).eq('id', messageId)
    setMessages(prev => prev.map(m => m.id === messageId ? { ...m, read: true } : m))
  }

  const markAllRead = async (pid: string) => {
    await supabase.from('messages').update({ read: true }).eq('project_id', pid).eq('read', false)
    setMessages(prev => prev.map(m => ({ ...m, read: true })))
  }

  const unreadCount = messages.filter(m => !m.read).length

  return {
    messages, threads, projects, loading, sending, error,
    sendMessage, markRead, markAllRead, unreadCount, bottomRef,
  }
}
