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
