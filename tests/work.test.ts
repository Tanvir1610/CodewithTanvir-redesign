import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { SHOWCASE } from '../src/lib/site.ts'
import { WORK, testimonialOf } from '../src/lib/work.ts'

test('work slugs are unique and URL-safe', () => {
  const slugs = WORK.map(w => w.slug)
  assert.equal(new Set(slugs).size, slugs.length)
  for (const s of slugs) assert.match(s, /^[a-z0-9-]+$/)
})

test('every homepage project has its own page, and both agree on what is client work', () => {
  for (const p of SHOWCASE) {
    const w = WORK.find(w => w.name === p.name)
    assert.ok(w, `${p.name} has no entry in work.ts`)
    assert.equal(p.kind === 'Client project', w.label === 'Client project', `${p.name} is labelled differently in site.ts and work.ts`)
    if (p.url.startsWith('http')) assert.ok(w.links.some(l => l.href === p.url), `${p.name} links to a different address in work.ts`)
  }
})

test('every screenshot is on disk and described', () => {
  for (const w of WORK) for (const s of w.screenshots) {
    assert.ok(existsSync(`public${s.src}`), `${s.src} missing`)
    assert.ok(s.alt.length > 10, `${s.src} needs alt text`)
  }
})

test('a testimonial shows only when both the quote and the name are filled in', () => {
  const base = WORK[0]
  const withQuote = (quote: string, name: string) => testimonialOf({ ...base, testimonial: { quote, name, role: 'Owner' } })
  assert.equal(testimonialOf({ ...base, testimonial: undefined }), undefined)
  assert.equal(withQuote('', ''), undefined)
  assert.equal(withQuote('  ', 'Test name'), undefined)
  assert.equal(withQuote('Test quote', ' '), undefined)
  assert.equal(withQuote('Test quote', 'Test name')?.quote, 'Test quote')
})
