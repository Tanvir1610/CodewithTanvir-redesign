'use client'

import { useEffect } from 'react'

export type WebMcpToolSpec = { name: string; description: string; inputSchema: Record<string, unknown> }

/** Runs a tool on the site's MCP server (/mcp) and returns its structured result. */
async function callTool(name: string, input: Record<string, unknown>, signal?: AbortSignal) {
  const res = await fetch('/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: input ?? {} } }),
    signal,
  })
  const msg = await res.json()
  if (msg.error) throw new Error(msg.error.message)
  const text = msg.result?.content?.[0]?.text ?? ''
  if (msg.result?.isError) throw new Error(text || 'Tool failed')
  return msg.result?.structuredContent ?? text
}

/**
 * Registers the site's read-only tools with WebMCP on page load, so in-browser agents can ask
 * about services, pricing, FAQs, jobs and contact details without scraping the page.
 * Renders nothing; does nothing in browsers without WebMCP.
 */
export function WebMcpTools({ tools }: { tools: WebMcpToolSpec[] }) {
  useEffect(() => {
    const modelContext = document.modelContext ?? navigator.modelContext
    if (!modelContext || typeof modelContext.registerTool !== 'function') return

    const controller = new AbortController()
    for (const t of tools) {
      try {
        const registered = modelContext.registerTool(
          {
            name: t.name,
            description: t.description,
            inputSchema: t.inputSchema,
            annotations: { readOnlyHint: true },
            execute: (input, ctx) => callTool(t.name, input, ctx?.signal),
          },
          { signal: controller.signal },
        )
        // Newer Chrome returns a promise; a rejection (e.g. duplicate name) must not surface as an error.
        if (registered instanceof Promise) registered.catch(() => {})
      } catch {
        // Older WebMCP builds may throw on re-registration; the tool is still available.
      }
    }
    return () => controller.abort()
  }, [tools])

  return null
}
