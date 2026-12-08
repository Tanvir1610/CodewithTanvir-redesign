import { NextRequest, NextResponse } from 'next/server'
import { clientIp, rateLimit } from '@/lib/server/rateLimit'
import { PACKAGES, FOUNDING_SPOTS_LEFT, formatInr } from '@/lib/site'

const MAX_MESSAGES = 12
const MAX_CHARS = 2000

type ChatMsg = { role: 'user' | 'assistant'; content: string }

const SYSTEM_PROMPT = `You are an AI assistant for CodewithTanvir, a founder-led software studio run by Tanvir Ahmad Vhora (India, registered micro enterprise, works remotely with clients worldwide).

Honesty rules: never invent clients, projects, reviews, numbers or guarantees. CodewithTanvir is a new studio; if asked for past client work, say it is building its first client portfolio and point to its own product Errorless and this website.

About the studio:
- Full-Stack Web Development (Next.js, TypeScript, Node.js, PostgreSQL)
- Mobile App Development (React Native, Expo, iOS & Android)
- UI/UX Design (Figma, design systems, prototyping)
- Backend & API Development (Node.js, Python, FastAPI, Supabase)
- AI Integration (OpenAI, Claude API, LangChain)
- SaaS Product Development (Clerk, Stripe, Vercel)

Pricing (INR, no GST charged; full details at /pricing):
${PACKAGES.map(p => `- ${p.name}: ${p.from ? 'from ' : ''}${formatInr(FOUNDING_SPOTS_LEFT > 0 ? p.foundingInr : p.standardInr)}${p.unit ?? ''}${FOUNDING_SPOTS_LEFT > 0 ? ` founding price (standard ${formatInr(p.standardInr)})` : ''}`).join('\n')}
${FOUNDING_SPOTS_LEFT > 0 ? '- Founding prices are for the first 3 clients, in exchange for a testimonial and case-study permission.' : ''}
- Apps are scoped after a free discovery call. Never promise prices outside this list; anything else is quoted via /contact.

Typical timelines (confirmed per project):
- Marketing website: 2–4 weeks
- MVP web or mobile app: 6–12 weeks
- Design only: 1–3 weeks

Contact: tanvir@codewithtanvir.in (or the contact form at /contact)
Response time: within 24 hours

Be concise, professional, and helpful. Encourage the visitor to reach out via the contact page or email.`

export async function POST(req: NextRequest) {
  try {
    const rl = rateLimit(`chat:${clientIp(req)}`, 15, 60_000)
    if (!rl.ok) return NextResponse.json({ reply: 'You are sending messages too quickly — please wait a minute.' }, { status: 429 })

    const body = await req.json().catch(() => null)
    const raw: unknown[] = Array.isArray(body?.messages) ? body.messages : []
    // Only keep well-formed user/assistant turns, cap count and length (cost + abuse control)
    const messages: ChatMsg[] = raw
      .filter((m): m is ChatMsg => !!m && typeof m === 'object'
        && ((m as ChatMsg).role === 'user' || (m as ChatMsg).role === 'assistant')
        && typeof (m as ChatMsg).content === 'string')
      .map(m => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))
      .slice(-MAX_MESSAGES)
    while (messages.length && messages[0].role !== 'user') messages.shift()
    if (!messages.length) return NextResponse.json({ reply: 'Please type a message.' }, { status: 400 })
    if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY.startsWith('your_')) {
      return NextResponse.json({ reply: 'The assistant is offline right now. Please use the contact page or email tanvir@codewithtanvir.in.' })
    }

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY ?? '',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 400,
        system: SYSTEM_PROMPT,
        messages,
      }),
    })

    if (!res.ok) throw new Error(`Anthropic error: ${res.status}`)
    const data = await res.json()
    const reply = data.content?.[0]?.text ?? 'I could not generate a response.'
    return NextResponse.json({ reply })
  } catch (err) {
    console.error('Chat API error:', err)
    return NextResponse.json({ reply: 'Sorry, I\'m having trouble right now. Please email tanvir@codewithtanvir.in directly.' }, { status: 200 })
  }
}
