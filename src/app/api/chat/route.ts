import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { assertSameOrigin } from '@/lib/server/auth'
import { rateLimit } from '@/lib/server/rateLimit'
import { createRetrievalProvider, type IntentRules, type KnowledgeBase } from '@/lib/chatbot/engine'
import knowledgeBase from '@/data/chatbot/knowledge-base.json'
import intentRules from '@/data/chatbot/intent-rules.json'

/**
 * Client Assistant API.
 *
 * - Signed-in users only: identity comes from the Clerk session on the server, never from a client flag.
 * - Answers come from the local knowledge base (src/data/chatbot). No external AI/API is called, no key is needed.
 * - Conversations are NOT stored on the server and message text is NOT logged, so there is no history to read,
 *   and one user can never reach another user's messages.
 */
const provider = createRetrievalProvider(knowledgeBase as unknown as KnowledgeBase, intentRules as unknown as IntentRules)

const noStore = { 'Cache-Control': 'no-store' }

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'Please sign in to use the client assistant.' }, { status: 401, headers: noStore })
  }

  const bad = assertSameOrigin(req) // JSON only, same site only (CSRF guard)
  if (bad) return bad

  const rl = rateLimit(`chat:${userId}`, 20, 60_000)
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'You are sending messages too quickly. Please wait a moment and try again.' },
      { status: 429, headers: { ...noStore, 'Retry-After': String(rl.retryAfter) } },
    )
  }

  let body: unknown
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400, headers: noStore }) }
  const message = typeof (body as { message?: unknown })?.message === 'string' ? (body as { message: string }).message : ''

  const reply = await provider.answer(message)
  if (reply.kind === 'invalid') return NextResponse.json({ error: reply.text }, { status: 400, headers: noStore })

  return NextResponse.json({ reply: { kind: reply.kind, text: reply.text, links: reply.links } }, { headers: noStore })
}
