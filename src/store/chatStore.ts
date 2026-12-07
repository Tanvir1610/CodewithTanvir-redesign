import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { ChatMessage } from '@/types'

// ============================================================
// CHAT STORE — AI chatbot conversation state
// ============================================================

const INITIAL_MESSAGE: ChatMessage = {
  role: 'assistant',
  content:
    "Hi! I'm Tanvir's AI assistant. Ask me anything about services, pricing, timelines, or how to start a project. 👋",
}

interface ChatState {
  messages:    ChatMessage[]
  isOpen:      boolean
  isLoading:   boolean
  error:       string | null

  // Actions
  openChat:    () => void
  closeChat:   () => void
  toggleChat:  () => void
  addMessage:  (msg: ChatMessage) => void
  setLoading:  (v: boolean) => void
  setError:    (err: string | null) => void
  clearChat:   () => void

  // Send message (calls API route)
  sendMessage: (content: string) => Promise<void>
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      messages:  [INITIAL_MESSAGE],
      isOpen:    false,
      isLoading: false,
      error:     null,

      openChat:   () => set({ isOpen: true }),
      closeChat:  () => set({ isOpen: false }),
      toggleChat: () => set(s => ({ isOpen: !s.isOpen })),

      addMessage: msg =>
        set(s => ({ messages: [...s.messages, msg] })),

      setLoading: v    => set({ isLoading: v }),
      setError:   err  => set({ error: err }),

      clearChat:  () => set({ messages: [INITIAL_MESSAGE], error: null }),

      sendMessage: async (content: string) => {
        const { messages, addMessage, setLoading, setError } = get()
        const userMsg: ChatMessage = { role: 'user', content }
        addMessage(userMsg)
        setLoading(true)
        setError(null)

        try {
          const allMessages = [...messages, userMsg]
          const res = await fetch('/api/chat', {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ messages: allMessages }),
          })
          const data = await res.json()
          addMessage({
            role:    'assistant',
            content: data.reply ?? 'Sorry, I could not process that.',
          })
        } catch {
          const errMsg = 'Error reaching the AI. Please try again or email vhoratanvir1610@gmail.com.'
          addMessage({ role: 'assistant', content: errMsg })
          setError(errMsg)
        } finally {
          setLoading(false)
        }
      },
    }),
    {
      name:    'cwt-chat-store',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? sessionStorage : {
          getItem:    () => null,
          setItem:    () => {},
          removeItem: () => {},
        }
      ),
      // Persist messages and open state across page navigations (session only)
      partialize: state => ({
        messages: state.messages.slice(-20), // keep last 20 messages
        isOpen:   state.isOpen,
      }),
    }
  )
)
