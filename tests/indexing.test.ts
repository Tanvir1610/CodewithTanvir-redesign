import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import nextConfig from '../next.config.mjs'
import { prefillChoice, prefillRedirect } from '../src/lib/prefill.ts'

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

test('template previews and their files are kept out of search', async () => {
  const rules = await nextConfig.headers!()
  const rule = rules.find(r => r.source === '/demos/:path*')
  assert.match(rule?.headers.find(h => h.key === 'X-Robots-Tag')?.value ?? '', /noindex/)
  const pages = readdirSync('public/demos', { recursive: true, encoding: 'utf8' }).filter(f => f.endsWith('.html'))
  assert.ok(pages.length >= 9)
  for (const page of pages) {
    const html = readFileSync(`public/demos/${page}`, 'utf8')
    assert.match(html, /<meta name="robots" content="noindex/, `${page} should be noindex`)
    assert.doesNotMatch(html, /<link rel="canonical" href="https:\/\/www\.example\.com/, page)
  }
})

test('no link on the site gives a form page a second address', () => {
  const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter(f => /\.tsx?$/.test(f))
  for (const file of files) {
    // Comments may mention the old form.
    const code = readFileSync(`src/${file}`, 'utf8').replace(/^\s*(\/\/|\*|\/\*).*$/gm, '')
    assert.doesNotMatch(code, /(\/contact|\/website-check|WEBSITE_CHECK_PATH\})\?/, file)
  }
})

test('old ?package= links go to the one page and keep the choice', () => {
  assert.equal(prefillRedirect('/contact', '?package=starter-website'), '/contact#package=starter-website')
  assert.equal(prefillRedirect('/contact/', '?service=seo&utm_source=x'), '/contact?utm_source=x#service=seo')
  assert.equal(prefillRedirect('/website-check', '?from=home'), '/website-check#from=home')
  assert.equal(prefillRedirect('/contact', ''), null)
  assert.equal(prefillRedirect('/contact', '?utm_source=x'), null)
  assert.equal(prefillRedirect('/pricing', '?package=mvp'), null)
})

test('the forms read the choice from # and from old ? links', () => {
  assert.equal(prefillChoice('package', { hash: '#package=web-app-mvp', search: '' }), 'web-app-mvp')
  assert.equal(prefillChoice('service', { hash: '', search: '?service=seo' }), 'seo')
  assert.equal(prefillChoice('service', { hash: '#main', search: '' }), null)
})
