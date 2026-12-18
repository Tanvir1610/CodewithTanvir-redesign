import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

// Several buttons link to /sign-in (Sign in to buy, Academy, dashboard redirect); it must exist.
test('sign-in and sign-up pages exist', () => {
  assert.ok(existsSync('src/app/sign-in/[[...sign-in]]/page.tsx'))
  assert.ok(existsSync('src/app/sign-up/[[...sign-up]]/page.tsx'))
})

test('sign-in page uses path routing on /sign-in', () => {
  const src = readFileSync('src/app/sign-in/[[...sign-in]]/page.tsx', 'utf8')
  assert.match(src, /path="\/sign-in"/)
})
