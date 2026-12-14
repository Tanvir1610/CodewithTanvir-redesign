import { CORS_HEADERS, handleMcpPost } from '@/lib/agent/mcp'

/**
 * MCP server endpoint (Streamable HTTP). Stateless and read-only; see lib/agent/mcp.ts.
 * Discovery: /mcp/server-card and /.well-known/mcp/server-card.json
 */
export const dynamic = 'force-dynamic'

export function POST(req: Request) {
  return handleMcpPost(req)
}

// This server never opens a server-to-client SSE stream, so GET is not allowed (per spec: 405).
export function GET() {
  return new Response('This MCP endpoint accepts JSON-RPC over POST. Server card: /mcp/server-card\n', {
    status: 405,
    headers: { Allow: 'POST, OPTIONS', 'Content-Type': 'text/plain; charset=utf-8', ...CORS_HEADERS },
  })
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS })
}
