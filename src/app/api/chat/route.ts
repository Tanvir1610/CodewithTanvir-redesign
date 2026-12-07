import { NextRequest, NextResponse } from 'next/server'

const SYSTEM_PROMPT = `You are an AI assistant for CodewithTanvir, a premium digital product studio run by Tanvir.

About the studio:
- Full-Stack Web Development (Next.js, TypeScript, Node.js, PostgreSQL)
- Mobile App Development (React Native, Expo, iOS & Android)
- UI/UX Design (Figma, design systems, prototyping)
- Backend & API Development (Node.js, Python, FastAPI, Supabase)
- AI Integration (OpenAI, Claude API, LangChain)
- SaaS Product Development (Clerk, Stripe, Vercel)

Pricing:
- Small projects: $500 – $2,000
- Medium projects: $2,000 – $10,000
- Large / enterprise: $10,000+
- Monthly retainer: from $1,500/mo

Timeline:
- MVP / small app: 2–4 weeks
- Full product: 6–12 weeks
- Design only: 1–3 weeks

Contact: vhoratanvir1610@gmail.com
Response time: within 24 hours

Be concise, professional, and helpful. Encourage the visitor to reach out via the contact page or email.`

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json()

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
        messages: messages
          .filter((m: { role: string }) => m.role !== 'system')
          .map((m: { role: string; content: string }) => ({
            role: m.role,
            content: m.content,
          })),
      }),
    })

    if (!res.ok) throw new Error(`Anthropic error: ${res.status}`)
    const data = await res.json()
    const reply = data.content?.[0]?.text ?? 'I could not generate a response.'
    return NextResponse.json({ reply })
  } catch (err) {
    console.error('Chat API error:', err)
    return NextResponse.json({ reply: 'Sorry, I\'m having trouble right now. Please email vhoratanvir1610@gmail.com directly.' }, { status: 200 })
  }
}
