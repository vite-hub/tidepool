import { readBody } from 'vite-hub/runtime/body'
import { publicFetch } from 'vite-hub/runtime/fetch'
import { config } from '../config.ts'
import { decodeEntities } from './entities.ts'
import { isEgressBlocked } from './egress.ts'

/** Only the project's own HTTPS homepage may declare its attribution. */
export async function readDeclaration(domain: string): Promise<{ title: string | null } | null> {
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
    return { title: title ? decodeEntities(title) : null }
  }
  catch (error) {
    if (isEgressBlocked(error)) return null
    throw error
  }
}
