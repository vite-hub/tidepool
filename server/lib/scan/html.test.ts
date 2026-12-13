import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { readDeclaration } from './html.ts'

const realFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = realFetch })

test('only the exact attribution on a successful HTML response counts', async () => {
  let calls = 0
  for (const [status, type, value] of [
    [200, 'text/html', ''],
    [200, 'text/html', 'ViteHub/1'],
    [200, 'text/html', 'Other, ViteHub'],
    [404, 'text/html', 'ViteHub'],
    [200, 'application/json', 'ViteHub'],
  ] as const) {
    globalThis.fetch = async () => {
      calls++
      return new Response('Built-With: ViteHub', { status, headers: { 'content-type': type, 'built-with': value } })
    }
    assert.equal(await readDeclaration('example.com'), null)
  }
  assert.equal(calls, 5)
})

test('the title is decoded only for attributed pages', async () => {
  globalThis.fetch = async () => new Response('<title>Fish &amp; Chips &mdash; Home</title>', {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Built-With': 'ViteHub' },
  })
  assert.deepEqual(await readDeclaration('example.com'), { title: 'Fish & Chips — Home', githubRepo: null })
})
