'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Payment, PaymentStatus } from '@/types'

interface UsePaymentsOptions {
  clientId?: string
  realtime?: boolean
}

interface UsePaymentsReturn {
  payments:      Payment[]
  loading:       boolean
  error:         string | null
  totalRevenue:  number
  pending:       number
  overdue:       number
  refetch:       () => Promise<void>
  createPayment: (data: CreatePaymentInput) => Promise<{ data: Payment | null; error: string | null }>
  updatePayment: (id: string, updates: Partial<Payment>) => Promise<{ error: string | null }>
  markAsPaid:    (id: string, method?: Payment['method']) => Promise<{ error: string | null }>
  deletePayment: (id: string) => Promise<{ error: string | null }>
}

export interface CreatePaymentInput {
  amount: number
  currency?: string
  description?: string
  due_date?: string
  project_id?: string
  client_id?: string
  status?: PaymentStatus
  method?: Payment['method']
}

export function usePayments({ clientId, realtime = true }: UsePaymentsOptions = {}): UsePaymentsReturn {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState<string | null>(null)

  const fetchPayments = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('payments')
      .select('*, projects(id, title), profiles(id, full_name, email)')
      .order('created_at', { ascending: false })

    if (clientId) query = query.eq('client_id', clientId)

    const { data, error: err } = await query
    if (err) setError(err.message)
    else setPayments((data ?? []) as Payment[])
    setLoading(false)
  }, [clientId])

  useEffect(() => {
    fetchPayments()

    if (!realtime) return
    const channel = supabase
      .channel('payments-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payments' }, fetchPayments)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [fetchPayments, realtime])

  const createPayment = async (input: CreatePaymentInput) => {
    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`
    const { data, error: err } = await supabase
      .from('payments')
      .insert({ ...input, invoice_number: invoiceNumber, currency: input.currency ?? 'USD', status: input.status ?? 'pending' })
      .select()
      .single()
    if (err) return { data: null, error: err.message }
    await fetchPayments()
    return { data: data as Payment, error: null }
  }

  const updatePayment = async (id: string, updates: Partial<Payment>) => {
    const { error: err } = await supabase
      .from('payments')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
    if (!err) await fetchPayments()
    return { error: err?.message ?? null }
  }

  const markAsPaid = (id: string, method?: Payment['method']) =>
    updatePayment(id, { status: 'paid', paid_at: new Date().toISOString(), ...(method ? { method } : {}) })

  const deletePayment = async (id: string) => {
    const { error: err } = await supabase.from('payments').delete().eq('id', id)
    if (!err) setPayments(prev => prev.filter(p => p.id !== id))
    return { error: err?.message ?? null }
  }

  // Derived stats
  const totalRevenue = payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0)
  const pending      = payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0)
  const overdue      = payments.filter(p => p.status === 'overdue').length

  return {
    payments, loading, error, totalRevenue, pending, overdue,
    refetch: fetchPayments, createPayment, updatePayment, markAsPaid, deletePayment,
  }
}
