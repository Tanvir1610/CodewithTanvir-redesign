# Client Assistant (chatbot)

A signed-in-only, retrieval-based assistant. It answers from a local knowledge base built from this website's own data.
**No AI model, no external API, no API key, no cost.** It is not a generative AI and must not be described as one.

## How it works
```
site.ts + curated.json ──(npm run chatbot:kb)──> knowledge-base.json ──> engine.ts ──> /api/chat ──> Chatbot.tsx
                                   intent-rules.json (scope rules, replies) ──┘
```
| Piece | File | Edit by hand? |
|---|---|---|
| Website facts (services, packages, prices, FAQs, process, contact, Errorless) | `src/lib/site.ts` | yes (this is also what the website pages use) |
| Hand-written entries + official-services keyword lists | `src/data/chatbot/curated.json` | yes |
| Scope rules, off-topic patterns, reply wording, suggested questions | `src/data/chatbot/intent-rules.json` | yes |
| Generated knowledge base | `src/data/chatbot/knowledge-base.json` | **no - generated** |
| Generator | `scripts/build-chatbot-kb.mjs` | when adding new kinds of entries |
| Answer engine (scoring, scope decisions) | `src/lib/chatbot/engine.ts` | rarely |
| API route (auth, rate limit) | `src/app/api/chat/route.ts` | rarely |
| UI | `src/components/shared/Chatbot.tsx` + `.cb-*` in `globals.css` | for design changes |

## When the website changes
1. Edit `src/lib/site.ts` (prices, services, FAQs, contact details) and/or `curated.json`.
2. `npm run chatbot:kb` (regenerates `knowledge-base.json`).
3. `npm test`. A test fails if the knowledge base is stale, an entry is malformed, an email/price does not match `site.ts`,
   or an unverifiable claim ("guarantee", "award", ...) appears.
4. Commit all changed files together.

## Rules the assistant follows
- It only returns text that is already stored in `knowledge-base.json`; it never composes new claims.
- Greeting, thanks and goodbye get short replies.
- Unrelated topics (jokes, politics, medical/legal advice, general knowledge, coding tutorials, personal advice) get the polite scope message.
- Relevant questions it cannot answer, or that mention a subject unknown to the knowledge base (e.g. a specific tool), get:
  "I don't currently have verified information about that. Please contact our team at <email> so we can help you."
- Never invent prices, timelines, clients or guarantees: put such facts in `site.ts` first.
- Errorless is a separate product (category `product`), never a service.

## Improving an answer
Run `node --experimental-strip-types /tmp/...` style checks or add a case to `tests/chatbot.test.mjs`. To make a question reach an entry,
add a **multi-word keyword** (strongest) or an **example question** to that entry (in `curated.json`, or in the generator for generated entries).

## Privacy
Conversations are not stored on the server or in the browser (no database, no localStorage) and message text is not logged.
History exists only in the open tab and disappears on refresh or sign-out. The API identifies the user only from the Clerk session on the server.

## Limits (be honest with clients)
It matches keywords and example questions; it does not "understand" language. Unusual wording may get the "contact us" reply.
If one message mixes a topic it knows with one it does not (e.g. "clients from the USA and Shopify"), it answers the known part only and does not mention the rest.

## Adding a local model later
`engine.ts` exports `AnswerProvider`. Implement it with a local model and swap it into `route.ts`; the UI, tests and auth stay the same.
Keep the knowledge base as the only source of facts for any generated answer.
