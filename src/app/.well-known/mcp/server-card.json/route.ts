import { serverCardResponse } from '@/lib/agent/mcp'

/** MCP Server Card for the /mcp endpoint (SEP-2127). */
export const dynamic = 'force-dynamic'

export function GET(req: Request) {
  return serverCardResponse(req)
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'Content-Type, If-None-Match',
    },
  })
}
