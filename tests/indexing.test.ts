import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import nextConfig from '../next.config.mjs'

// noindex only works on pages crawlers may open, so the two files have to agree.
const robotsSource = readFileSync('src/app/robots.txt/route.ts', 'utf8')
const blocked = [...robotsSource.match(/const PRIVATE = \[(.*?)\]/s)![1].matchAll(/'([^']+)'/g)].map(m => m[1])
const isBlocked = (path: string) => blocked.some(p => path.startsWith(p))

test('robots.txt lets crawlers open the sign-in pages, so their noindex can be read', () => {
  assert.equal(isBlocked('/sign-in?redirect_url=%2Ftemplates%2Fgulmohar-salon'), false)
  assert.equal(isBlocked('/sign-up'), false)
})

test('sign-in and sign-up still answer with noindex', async () => {
  const rules = await nextConfig.headers!()
  for (const source of ['/sign-in', '/sign-in/:path*', '/sign-up', '/sign-up/:path*']) {
    const rule = rules.find(r => r.source === source)
    assert.ok(rule, `no header rule for ${source}`)
    assert.match(rule.headers.find(h => h.key === 'X-Robots-Tag')?.value ?? '', /noindex/)
  }
})

test('private areas stay blocked from crawling', () => {
  for (const path of ['/dashboard', '/dashboard/payments', '/admin/recruitment', '/api/contact', '/application-status']) {
    assert.ok(isBlocked(path), `${path} should be blocked`)
  }
})

test('robots.txt blocks none of the public sections', () => {
  for (const path of ['/', '/services/backend-api-development', '/pricing', '/templates/gulmohar-salon', '/work/errorless',
    '/insights/website-cost-in-india', '/about', '/contact', '/website-check', '/careers/sales-executive', '/academy/sales-bizdev']) {
    assert.equal(isBlocked(path), false, `${path} should be open`)
  }
})
