# How tidepool differs from nuxt.fyi

Back to [README](../README.md).

tidepool started as a port of Daniel Roe's [nuxt.fyi](https://github.com/danielroe/nuxt.fyi) to [ViteHub](https://vitehub.dev). This page records what came from nuxt.fyi and what changed.

## What came from nuxt.fyi

- Bluesky [Jetstream](https://github.com/bluesky-social/jetstream) ingestion and link extraction.
- Nuxt detection through HTML markers, static endpoints, and entry-chunk JavaScript.
- 1280x800 Chromium screenshots with cookie banners hidden, graded by a vision model.
- Replies to Bluesky `@`-mentions, daily Tranco rank and npm version refreshes, and the dashboard.

## What changed

nuxt.fyi splits work across a firehose daemon, a Nitro queue app, a Playwright container, cron auth routes, and ImageKit. In tidepool, each job is one typed file and ViteHub maps it to the host backend.

| Job | nuxt.fyi | tidepool on ViteHub |
| --- | --- | --- |
| Firehose | Production-only Vercel Daemon | [`server/daemons/firehose.ts`](../server/daemons/firehose.ts) via the [Bluesky Channel](../server/channels/bluesky.ts) |
| [Queues](https://vitehub.dev/docs/queue) | Nitro app using `vercel.functionRules` | [`server/queues/`](../server/queues/): [`detect`](../server/queues/detect.ts), [`capture`](../server/queues/capture.ts), [`notify`](../server/queues/notify.ts), [`reply`](../server/queues/reply.ts) |
| Screenshots | Playwright container and `SCANNER_TOKEN` | [`server/browsers/capture.ts`](../server/browsers/capture.ts) with `defineBrowser` |
| Images | External ImageKit CDN | ViteHub [Blob](https://vitehub.dev/docs/blob) in [`nuxt.config.ts`](../nuxt.config.ts) |
| [Schedules](https://vitehub.dev/docs/schedule) | Cron routes using `CRON_SECRET` | [`server/schedules/`](../server/schedules/): [`tranco`](../server/schedules/tranco.ts), [`nuxt-versions`](../server/schedules/nuxt-versions.ts), [`outbox`](../server/schedules/outbox.ts), [`mentions`](../server/schedules/mentions.ts) |
| [Channels](https://vitehub.dev/docs/channels) and [Connections](https://vitehub.dev/docs/connections) | Webhook URL and password in env vars | [`server/channels/`](../server/channels/): [`bluesky`](../server/channels/bluesky.ts), [`discord`](../server/channels/discord.ts), [`sink`](../server/channels/sink.ts), and [Bluesky Connection](../server/connections/bluesky.ts) |
| Admin CLI | Scripts reading `DATABASE_URL` directly | [`server/operations/scans/`](../server/operations/scans/): [`stats`](../server/operations/scans/stats.ts), [`submit`](../server/operations/scans/submit.ts), [`status`](../server/operations/scans/status.ts), [`probe`](../server/operations/scans/probe.ts), [`rescan`](../server/operations/scans/rescan.ts) |
| Hosts | Vercel | Cloudflare Workers, Vercel, and Docker from one codebase |
| Local dev | Three dev processes | One process with `pnpm dev` |

tidepool also adds a Discord Channel, sealed Bluesky credentials, public-only egress for `publicFetch` and the Browser, and in-memory tests through `vite-hub/test`.
