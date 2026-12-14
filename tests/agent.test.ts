import { test } from 'node:test'
import assert from 'node:assert/strict'
import { prefersMarkdown, markdownUrl, markdownRoute, isMarkdownPage } from '../src/lib/agent/pages.ts'

test('agents asking for Markdown get it', () => {
  assert.equal(prefersMarkdown('text/markdown'), true)
  assert.equal(prefersMarkdown('text/markdown, text/html;q=0.9'), true)
  assert.equal(prefersMarkdown('text/x-markdown'), true)
  assert.equal(prefersMarkdown('text/html;q=0.5, text/markdown'), true)
})

test('browsers and generic clients keep getting HTML', () => {
  const chrome = 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8'
  assert.equal(prefersMarkdown(chrome), false)
  assert.equal(prefersMarkdown('*/*'), false)
  assert.equal(prefersMarkdown(null), false)
  assert.equal(prefersMarkdown(''), false)
  assert.equal(prefersMarkdown('text/html, text/markdown;q=0.5'), false)
  assert.equal(prefersMarkdown('text/markdown;q=0'), false)
})

test('Markdown URLs map to pages and internal routes', () => {
  assert.equal(markdownUrl('/'), '/index.md')
  assert.equal(markdownUrl('/pricing'), '/pricing.md')
  assert.equal(markdownRoute('/'), '/md/index')
  assert.equal(markdownRoute('/careers'), '/md/careers')
  assert.equal(isMarkdownPage('/pricing'), true)
  assert.equal(isMarkdownPage('/dashboard'), false)
})

// ── WebMCP inline registration script ────────────────────────────────────
import vm from 'node:vm'
import { webMcpScript } from '../src/lib/agent/webmcp-script.ts'

const TOOLS = [
  { name: 'get_faqs', description: 'FAQs </script> safe', inputSchema: { type: 'object', properties: {} } },
  { name: 'list_services', description: 'Services', inputSchema: { type: 'object', properties: {} } },
]

type RegisteredTool = {
  name: string
  description: string
  annotations: { readOnlyHint?: boolean }
  execute: (input: Record<string, unknown>) => Promise<unknown>
}
type FetchCall = { url: string; body: { params: unknown } }

function runScript(opts: { onDocument?: boolean; registerTool?: (t: RegisteredTool) => unknown } = {}) {
  const registered: RegisteredTool[] = []
  const calls: FetchCall[] = []
  const mc = { registerTool: opts.registerTool ?? ((t: RegisteredTool) => { registered.push(t) }) }
  const fetch = async (url: string, init: { body: string }) => {
    calls.push({ url, body: JSON.parse(init.body) })
    return { json: async () => ({ jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: '{}' }], structuredContent: { ok: true }, isError: false } }) }
  }
  const ctx = vm.createContext({
    document: opts.onDocument ? { modelContext: mc } : {},
    navigator: opts.onDocument ? {} : { modelContext: mc },
    fetch, JSON, Error,
  })
  vm.runInContext(webMcpScript(TOOLS), ctx)
  return { registered, calls }
}

test('WebMCP script never lets tool text close the <script> tag', () => {
  assert.equal(webMcpScript(TOOLS).includes('</script>'), false)
})

test('WebMCP script registers every tool on navigator.modelContext or document.modelContext', () => {
  for (const onDocument of [false, true]) {
    const { registered } = runScript({ onDocument })
    assert.deepEqual(registered.map(t => t.name), ['get_faqs', 'list_services'])
    assert.equal(registered[0].annotations.readOnlyHint, true)
    assert.equal(typeof registered[0].execute, 'function')
    assert.equal(registered[0].description, 'FAQs </script> safe')
  }
})

test('WebMCP tool execute calls the MCP server and returns structured content', async () => {
  const { registered, calls } = runScript()
  const out = await registered[0].execute({ topic: 'pricing' })
  assert.deepEqual(out, { ok: true })
  assert.equal(calls[0].url, '/mcp')
  assert.deepEqual(calls[0].body.params, { name: 'get_faqs', arguments: { topic: 'pricing' } })
})

test('WebMCP script survives a registerTool that throws or rejects, and browsers without WebMCP', () => {
  assert.doesNotThrow(() => runScript({ registerTool: () => { throw new Error('dup') } }))
  assert.doesNotThrow(() => runScript({ registerTool: () => Promise.reject(new Error('dup')) }))
  assert.doesNotThrow(() => vm.runInContext(webMcpScript(TOOLS), vm.createContext({ document: {}, navigator: {} })))
})
