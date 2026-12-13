/**
 * Response shapes for the API endpoints served from `server/api/`
 */

export type NsfwLabel = 'safe' | 'suggestive' | 'nsfw'

export interface ImageSources {
  screenshotKey: string | null
  ogImageKey: string | null
  nsfwLabel: NsfwLabel | null
  /** Vision-model description of the screenshot, usable as the screenshot's `alt`. Null
   *  when the row was never classified. */
  altText: string | null
  /** Vision-model verdict on the screenshot: `ok` when it shows the page, a wall or
   *  failure state otherwise. Null when the row was never classified. */
  captureQuality: string | null
}

export interface HitRow {
  domain: string
  githubRepo: string | null
  scannedAt: number
  title: string | null
  image: ImageSources
  siteCategory: string | null
}

export interface HitsResponse {
  total: number
  page: number
  pageSize: number
  pageCount: number
  sort: string
  order: string
  hits: HitRow[]
}
