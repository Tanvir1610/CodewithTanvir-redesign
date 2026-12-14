/**
 * A small, stateless, read-only MCP server (Streamable HTTP transport, JSON responses only).
 * It exposes the tools in AGENT_TOOLS — public business data, nothing private, no writes —
 * so no authentication or session state is needed.
 */
import { createHash } from 'node:crypto'
import { AGENT_TOOLS, InvalidParams } from '@/lib/agent/knowledge'
import { SITE } from '@/lib/site'

/** Newest first. The first entry is offered when a client asks for a version we don't know. */
export const SUPPORTED_PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'] as const

export const SERVER_INFO = {
  name: 'in.codewithtanvir/site',
  title: `${SITE.name} — studio info`,
  version: '1.0.0',
}

export const MCP_PATH = '/mcp'

const INSTRUCTIONS = `Read-only facts about ${SITE.name}, a software studio in ${SITE.address.locality}, ${SITE.address.region}, ${SITE.address.countryName}: services, INR pricing packages, FAQs, open jobs and contact details. To start a project, send the user to ${SITE.url}/contact or ${SITE.email}.`

export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id, Last-Event-ID',
  'Access-Control-Max-Age': '86400',
}

type JsonRpcId = string | number | null
type JsonRpcMessage = { jsonrpc?: unknown; id?: JsonRpcId; method?: unknown; params?: unknown }
type JsonRpcResponse =
  | { jsonrpc: '2.0'; id: JsonRpcId; result: unknown }
  | { jsonrpc: '2.0'; id: JsonRpcId; error: { code: number; message: string } }

const ok = (id: JsonRpcId, result: unknown): JsonRpcResponse => ({ jsonrpc: '2.0', id, result })
const fail = (id: JsonRpcId, code: number, message: string): JsonRpcResponse => ({ jsonrpc: '2.0', id, error: { code, message } })

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function handle(msg: unknown): JsonRpcResponse | null {
  if (!isObject(msg) || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    // A JSON-RPC response sent to us, or garbage: there is nothing to reply to without an id.
    const id = isObject(msg) && (typeof msg.id === 'string' || typeof msg.id === 'number') ? msg.id : null
    return isObject(msg) && ('result' in msg || 'error' in msg) ? null : fail(id, -32600, 'Invalid Request')
  }
  const { method, params } = msg as JsonRpcMessage & { method: string }
  const isNotification = !('id' in msg)
  if (isNotification) return null
  const id = (msg as JsonRpcMessage).id ?? null
  const p = isObject(params) ? params : {}

  switch (method) {
    case 'initialize': {
      const requested = typeof p.protocolVersion === 'string' ? p.protocolVersion : ''
      const protocolVersion = (SUPPORTED_PROTOCOL_VERSIONS as readonly string[]).includes(requested)
        ? requested
        : SUPPORTED_PROTOCOL_VERSIONS[0]
      return ok(id, {
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { ...SERVER_INFO, websiteUrl: SITE.url },
        instructions: INSTRUCTIONS,
      })
    }
    case 'ping':
      return ok(id, {})
    case 'tools/list':
      return ok(id, {
        tools: AGENT_TOOLS.map(t => ({
          name: t.name,
          title: t.title,
          description: t.description,
          inputSchema: t.inputSchema,
          annotations: { title: t.title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
        })),
      })
    case 'tools/call': {
      const tool = AGENT_TOOLS.find(t => t.name === p.name)
      if (!tool) return fail(id, -32602, `Unknown tool: ${String(p.name)}`)
      const args = isObject(p.arguments) ? p.arguments : {}
      try {
        const data = tool.run(args)
        // structuredContent must be an object, so list results are wrapped.
        const structuredContent = isObject(data) ? data : { items: data }
        return ok(id, {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
          structuredContent,
          isError: false,
        })
      } catch (e) {
        if (e instanceof InvalidParams) {
          return ok(id, { content: [{ type: 'text', text: e.message }], isError: true })
        }
        return fail(id, -32603, 'Internal error')
      }
    }
    default:
      return fail(id, -32601, `Method not found: ${method}`)
  }
}

const MAX_BODY_BYTES = 64 * 1024

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...CORS_HEADERS, ...extra },
  })

/** Handles one POST to the MCP endpoint. */
export async function handleMcpPost(req: Request): Promise<Response> {
  const version = req.headers.get('mcp-protocol-version')
  if (version && !(SUPPORTED_PROTOCOL_VERSIONS as readonly string[]).includes(version)) {
    return json(fail(null, -32600, `Unsupported MCP-Protocol-Version: ${version}`), 400)
  }
  const declared = Number(req.headers.get('content-length') ?? 0)
  if (declared > MAX_BODY_BYTES) return json(fail(null, -32600, 'Request too large'), 413)

  const raw = await req.text()
  if (raw.length > MAX_BODY_BYTES) return json(fail(null, -32600, 'Request too large'), 413)

  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return json(fail(null, -32700, 'Parse error'), 400)
  }

  // Batches were allowed in protocol 2025-03-26; answering them costs nothing.
  if (Array.isArray(body)) {
    if (body.length === 0) return json(fail(null, -32600, 'Invalid Request'), 400)
    const replies = body.map(handle).filter((r): r is JsonRpcResponse => r !== null)
    return replies.length ? json(replies) : new Response(null, { status: 202, headers: CORS_HEADERS })
  }
  const reply = handle(body)
  return reply ? json(reply) : new Response(null, { status: 202, headers: CORS_HEADERS })
}

// ── Server Card (SEP-2127, https://github.com/modelcontextprotocol/ext-server-card) ──

export const SERVER_CARD_TYPE = 'application/mcp-server-card+json'

export function serverCard() {
  return {
    $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
    name: SERVER_INFO.name,
    version: SERVER_INFO.version,
    title: SERVER_INFO.title,
    description: `Read-only facts about ${SITE.name}: services, pricing, FAQs, jobs, contact.`,
    websiteUrl: SITE.url,
    icons: [{ src: `${SITE.url}/icon-512.png`, mimeType: 'image/png', sizes: ['512x512'] }],
    remotes: [
      {
        type: 'streamable-http',
        url: `${SITE.url}${MCP_PATH}`,
        supportedProtocolVersions: [...SUPPORTED_PROTOCOL_VERSIONS],
      },
    ],
    // Not part of the card schema (which is open to extra fields); included because discovery
    // tools look for it. Mirrors what `initialize` returns.
    capabilities: { tools: { listChanged: false } },
    authentication: { required: false },
  }
}

/** Serves the Server Card with the spec's CORS, caching and ETag guidance. */
export function serverCardResponse(req: Request): Response {
  const body = JSON.stringify(serverCard(), null, 2)
  const etag = `"${createHash('sha256').update(body).digest('base64url').slice(0, 27)}"`
  const headers = {
    'Content-Type': SERVER_CARD_TYPE,
    'Cache-Control': 'public, max-age=3600',
    ETag: etag,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET',
    'Access-Control-Allow-Headers': 'Content-Type, If-None-Match',
    'Access-Control-Expose-Headers': 'ETag',
  }
  if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers })
  return new Response(body, { headers })
}
