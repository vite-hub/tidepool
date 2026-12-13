import * as v from 'valibot'
import { domainsFromUrls } from './domains.ts'

const PostRecordSchema = v.object({
  text: v.optional(v.string()),
  facets: v.optional(v.array(v.object({
    features: v.optional(v.array(v.object({
      $type: v.optional(v.string()),
      uri: v.optional(v.string()),
    }))),
  }))),
  embed: v.optional(v.object({
    external: v.optional(v.object({ uri: v.optional(v.string()) })),
  })),
})

type PostRecord = v.InferOutput<typeof PostRecordSchema>

const URL_RE = /\bhttps?:\/\/[^\s<>"'`)]+/gi

export function extractUrls(record: PostRecord | undefined): string[] {
  if (!record) return []
  const urls = new Set<string>()

  if (record.facets) {
    for (const facet of record.facets) {
      if (!facet.features) continue
      for (const feature of facet.features) {
        if (feature.$type === 'app.bsky.richtext.facet#link' && feature.uri) {
          urls.add(feature.uri)
        }
      }
    }
  }

  const externalUri = record.embed?.external?.uri
  if (externalUri) urls.add(externalUri)

  if (record.text && urls.size === 0) {
    const matches = record.text.match(URL_RE)
    if (matches) for (const m of matches) urls.add(m)
  }

  return [...urls]
}

/** One shared project per tagged post. Ignore link roundups and unrelated traffic. */
export function announcedProjects(events: readonly { commit: { operation: string, record?: unknown } }[]): Set<string> {
  const projects = new Set<string>()
  for (const { commit } of events) {
    if (commit.operation !== 'create') continue
    const post = v.safeParse(PostRecordSchema, commit.record)
    if (!post.success || !/(?:^|\s)#BuiltWithViteHub(?=$|[\s.,!?])/iu.test(post.output.text ?? '')) continue
    const domains = domainsFromUrls(extractUrls(post.output))
    if (domains.size === 1) for (const domain of domains) projects.add(domain)
  }
  return projects
}
