import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { TEMPLATES, availableTemplates } from '../src/lib/templates.ts'

test('template slugs are unique and URL-safe', () => {
  const slugs = TEMPLATES.map(t => t.slug)
  assert.equal(new Set(slugs).size, slugs.length)
  for (const s of slugs) assert.match(s, /^[a-z0-9-]+$/)
})

test('prices are whole rupees and agency costs more than standard', () => {
  for (const t of TEMPLATES) {
    assert.ok(Number.isInteger(t.standardInr) && t.standardInr > 0, t.slug)
    assert.ok(t.agencyInr > t.standardInr, t.slug)
  }
})

test('every template on sale has a demo, preview image, features and sections that exist', () => {
  assert.ok(availableTemplates().length > 0)
  for (const t of availableTemplates()) {
    assert.ok(t.demo && existsSync(`public${t.demo}`), `${t.slug} demo missing`)
    assert.ok(t.image && existsSync(`public${t.image}`), `${t.slug} image missing`)
    assert.ok(t.features.length > 0 && t.sections.length > 0, `${t.slug} needs features and sections`)
  }
})

test('a coming-soon template that links a demo has the demo and image on disk', () => {
  for (const t of TEMPLATES.filter(t => t.status === 'coming-soon')) {
    if (t.demo) assert.ok(existsSync(`public${t.demo}`), `${t.slug} demo missing`)
    if (t.image) assert.ok(existsSync(`public${t.image}`), `${t.slug} image missing`)
  }
})

test('only templates built with Next.js use the Next.js answers, and the saree store says its checkout is a demo', async () => {
  const { websiteFaqs } = await import('../src/app/templates/faqs.ts')
  for (const t of availableTemplates().filter(t => t.kind !== 'workflow' && !t.stack.some(s => s.startsWith('Next.js')))) {
    const text = JSON.stringify(websiteFaqs(t.slug))
    assert.doesNotMatch(text, /Next\.js|Vercel/, t.slug)
    assert.match(text, /Which licence/, t.slug)
  }
  const saree = TEMPLATES.find(t => t.slug === 'sutravani-saree-store')!
  assert.match(saree.summary, /Checkout is a demo/)
  assert.match(saree.features.join(' '), /AI-generated samples/)
})

test('every workflow on sale has its own FAQ answers', async () => {
  const { workflowFaqs } = await import('../src/app/templates/faqs.ts')
  for (const t of availableTemplates().filter(t => t.kind === 'workflow')) {
    assert.ok(workflowFaqs(t.slug).length > 3, `${t.slug} needs its own FAQs`)
  }
})
