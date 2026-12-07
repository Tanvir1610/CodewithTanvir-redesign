import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
})

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          clerk_id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'admin' | 'client' | 'intern'
          phone: string | null
          bio: string | null
          company: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      projects: {
        Row: {
          id: string
          title: string
          description: string | null
          status: 'pending' | 'in_progress' | 'review' | 'completed' | 'paused'
          priority: 'low' | 'medium' | 'high' | 'urgent'
          client_id: string | null
          assigned_to: string | null
          progress: number
          start_date: string | null
          end_date: string | null
          budget: number | null
          paid_amount: number
          tech_stack: string[] | null
          repository_url: string | null
          live_url: string | null
          thumbnail_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['projects']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['projects']['Insert']>
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          title: string
          message: string
          type: 'info' | 'success' | 'warning' | 'error' | 'project' | 'payment' | 'meeting' | 'chat' | 'task'
          is_read: boolean
          action_url: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['notifications']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['notifications']['Insert']>
      }
      meetings: {
        Row: {
          id: string
          title: string
          description: string | null
          organizer_id: string | null
          status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled'
          start_time: string
          end_time: string
          meeting_url: string | null
          project_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['meetings']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['meetings']['Insert']>
      }
      messages: {
        Row: {
          id: string
          project_id: string
          sender_id: string | null
          content: string
          message_type: 'text' | 'file' | 'image' | 'system'
          file_url: string | null
          is_read: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['messages']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['messages']['Insert']>
      }
      payments: {
        Row: {
          id: string
          project_id: string | null
          client_id: string | null
          amount: number
          status: 'pending' | 'paid' | 'overdue' | 'cancelled' | 'refunded'
          due_date: string | null
          paid_date: string | null
          invoice_number: string | null
          description: string | null
          payment_method: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['payments']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['payments']['Insert']>
      }
      chatbot_faqs: {
        Row: {
          id: string
          question: string
          answer: string
          category: string
          is_active: boolean
          order_index: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['chatbot_faqs']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['chatbot_faqs']['Insert']>
      }
      tasks: {
        Row: {
          id: string
          project_id: string
          title: string
          description: string | null
          status: 'todo' | 'in_progress' | 'review' | 'done'
          priority: 'low' | 'medium' | 'high' | 'urgent'
          assigned_to: string | null
          due_date: string | null
          completed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['tasks']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['tasks']['Insert']>
      }
    }
  }
}

// Server-side admin client (uses service role key if set, anon key otherwise)
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? supabaseAnonKey,
  { auth: { persistSession: false } }
)
