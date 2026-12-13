import * as v from 'valibot'
import { readBody } from 'vite-hub/runtime/body'
import { publicFetch } from 'vite-hub/runtime/fetch'
import { config } from '../config.ts'
import { decodeEntities } from './entities.ts'
import { isEgressBlocked } from './egress.ts'

/** Only the project's own HTTPS homepage may declare its attribution. */
export async function readDeclaration(domain: string): Promise<{ title: string | null, githubRepo: string | null } | null> {
  try {
    const response = await publicFetch(`https://${domain}/`, {
      redirect: 'manual',
      headers: { accept: 'text/html', 'user-agent': `vitehub.fyi (+${config.publicUrl})` },
      signal: AbortSignal.timeout(15_000),
    })
    if (!response.ok || response.headers.get('built-with') !== 'ViteHub'
      || !/^text\/html(?:;|$)/i.test(response.headers.get('content-type') ?? '')) {
      await response.body?.cancel()
      return null
    }
    const html = await readBody(response, { maxBytes: 128 * 1024, truncate: true })
    const title = html.match(/<title\b[^>]*>([^<]{1,300})<\/title>/i)?.[1]?.trim()
    return { title: title ? decodeEntities(title) : null, githubRepo: await publicRepository(html, domain) }
  }
  catch (error) {
    if (isEgressBlocked(error)) return null
    throw error
  }
}

const repository = v.object({ private: v.literal(false), homepage: v.string() })

async function publicRepository(html: string, domain: string) {
  const repo = html.match(/<a\b[^>]*?\shref=["']https:\/\/github\.com\/([\w-]+\/[\w.-]+)\/?["']/i)?.[1]
  if (!repo) return null
  try {
    const response = await publicFetch(`https://api.github.com/repos/${repo}`, {
      headers: { 'user-agent': 'vitehub.fyi' },
      redirect: 'manual',
      signal: AbortSignal.timeout(4000),
    })
    if (!response.ok) return null
    const result = v.safeParse(repository, await response.json())
    if (result.success && new URL(result.output.homepage).origin === `https://${domain}`) return repo
  }
  catch {
    // A GitHub outage must not delay publication.
  }
  return null
}
