import assert from 'node:assert/strict'
import { test } from 'node:test'
import { announcedProjects } from './extract.ts'

const post = (record: unknown, operation = 'create') => ({ commit: { operation, record } })

test('Jetstream keeps only explicit announcements, once per site per batch', () => {
  const declaration = {
    text: 'Just shipped https://example.com #BuiltWithViteHub',
    facets: [{ features: [
      { $type: 'app.bsky.richtext.facet#link', uri: 'https://example.com/' },
      { $type: 'app.bsky.richtext.facet#tag', tag: 'BuiltWithViteHub' },
    ] }],
  }
  assert.deepEqual([...announcedProjects([
    post(declaration),
    post({ text: '#builtwithvitehub https://example.com/docs' }),
    post({ text: 'https://ordinary.com' }),
    post({ text: '#BuiltWithViteHub2 https://other.com' }),
    post({ text: 'https://fragment.com/#BuiltWithViteHub' }),
    post({ text: '#BuiltWithViteHub https://old.com' }, 'delete'),
    post({ text: '#BuiltWithViteHub https://github.com/project' }),
    post({ text: '#BuiltWithViteHub https://one.com https://two.com' }),
    post({ text: 'Our new site #BuiltWithViteHub', embed: { external: { uri: 'https://docs.example.com/' } } }),
    post(null),
  ])], ['example.com', 'docs.example.com'])
})
