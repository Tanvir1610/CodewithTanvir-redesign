'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Project, ProjectStatus, ProjectPriority } from '@/types'

interface UseProjectsOptions {
  clientId?: string       // filter by client — leave undefined for admin (all projects)
  realtime?: boolean      // subscribe to live changes
}

interface UseProjectsReturn {
  projects: Project[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  createProject: (data: CreateProjectInput) => Promise<{ data: Project | null; error: string | null }>
  updateProject: (id: string, updates: Partial<Project>) => Promise<{ error: string | null }>
  deleteProject: (id: string) => Promise<{ error: string | null }>
  updateStatus:  (id: string, status: ProjectStatus) => Promise<{ error: string | null }>
  updateProgress:(id: string, progress: number) => Promise<{ error: string | null }>
}

export interface CreateProjectInput {
  title: string
  description?: string
  status?: ProjectStatus
  priority?: ProjectPriority
  budget?: number
  tech_stack?: string[]
  deadline?: string
  client_id?: string
}

export function useProjects({ clientId, realtime = true }: UseProjectsOptions = {}): UseProjectsReturn {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState<string | null>(null)

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    setError(null)

    let query = supabase
      .from('projects')
      .select('*, profiles(id, full_name, email, avatar_url)')
      .order('created_at', { ascending: false })

    if (clientId) query = query.eq('client_id', clientId)

    const { data, error: err } = await query
    if (err) setError(err.message)
    else setProjects((data ?? []) as Project[])

    setLoading(false)
  }, [clientId])

  useEffect(() => {
    fetchProjects()

    if (!realtime) return

    const channel = supabase
      .channel('projects-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
        fetchProjects()
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [fetchProjects, realtime])

  const createProject = async (input: CreateProjectInput) => {
    const { data, error: err } = await supabase
      .from('projects')
      .insert({ ...input, progress: 0, status: input.status ?? 'pending' })
      .select()
      .single()
    if (err) return { data: null, error: err.message }
    await fetchProjects()
    return { data: data as Project, error: null }
  }

  const updateProject = async (id: string, updates: Partial<Project>) => {
    const { error: err } = await supabase
      .from('projects')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
    if (!err) await fetchProjects()
    return { error: err?.message ?? null }
  }

  const deleteProject = async (id: string) => {
    const { error: err } = await supabase.from('projects').delete().eq('id', id)
    if (!err) setProjects(prev => prev.filter(p => p.id !== id))
    return { error: err?.message ?? null }
  }

  const updateStatus = (id: string, status: ProjectStatus) =>
    updateProject(id, { status })

  const updateProgress = (id: string, progress: number) =>
    updateProject(id, { progress: Math.min(100, Math.max(0, progress)) })

  return {
    projects, loading, error, refetch: fetchProjects,
    createProject, updateProject, deleteProject, updateStatus, updateProgress,
  }
}
