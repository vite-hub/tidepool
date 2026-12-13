import { defineCachedFunction } from 'nitro/cache'
import { defineEventHandler, getQuery } from 'nuxt/server'
import { CDN_CACHE, isCanonicalHitsQuery, parseHitsPage, queryHits } from '../lib/hits-query.ts'

const cachedHits = defineCachedFunction(queryHits, {
  maxAge: 1,
  getKey: ({ page, sort }) => `fyi:${page}:${sort}`,
})

export default defineEventHandler((event) => {
  const raw = getQuery(event)
  const page = parseHitsPage(raw.page)
  const sort = raw.sort === 'oldest' ? 'oldest' : 'latest'
  const q = sanitizeSearchTerm(raw.q)
  const cacheable = isCanonicalHitsQuery(raw, { page: String(page), sort, q: '' })
  event.res.headers.set('cache-control', cacheable ? CDN_CACHE : 'no-store')
  return cacheable ? cachedHits({ page, sort, q }) : queryHits({ page, sort, q })
})
