# History

Back to [README](../README.md).

vitehub.fyi started as Tidepool, a port of Daniel Roe's [nuxt.fyi](https://github.com/danielroe/nuxt.fyi) to ViteHub. Tidepool read the Bluesky firehose, detected Nuxt sites, took screenshots, and showed them on a dashboard. The gallery keeps its firehose Daemon, Browser screenshots, moderation, submission Form, and deploy setup, and drops Nuxt detection and the statistics.

The last Tidepool version is commit [`1a1ca3c`](https://github.com/vite-hub/vitehub-fyi/tree/1a1ca3c363af2230279d3cd92b1b0f91210bc00f). The links below point to it.

## Tidepool compared to nuxt.fyi

nuxt.fyi splits its work across a firehose daemon, a Nitro queue app, a Playwright container, cron auth routes, and ImageKit. In Tidepool, each job was one typed file, and ViteHub mapped it to the host backend on Cloudflare Workers, Vercel, or Docker.

| Job | nuxt.fyi | Tidepool on ViteHub |
| --- | --- | --- |
| Firehose | Production-only Vercel Daemon | [`server/daemons/firehose.ts`](https://github.com/vite-hub/vitehub-fyi/blob/1a1ca3c363af2230279d3cd92b1b0f91210bc00f/server/daemons/firehose.ts) through the Bluesky [Channel](https://vitehub.dev/docs/channels) |
| [Queues](https://vitehub.dev/docs/queue) | Nitro app using `vercel.functionRules` | [`server/queues/`](https://github.com/vite-hub/vitehub-fyi/tree/1a1ca3c363af2230279d3cd92b1b0f91210bc00f/server/queues): `detect`, `capture`, `notify`, `reply` |
| Screenshots | Playwright container and `SCANNER_TOKEN` | [`server/browsers/capture.ts`](https://github.com/vite-hub/vitehub-fyi/blob/1a1ca3c363af2230279d3cd92b1b0f91210bc00f/server/browsers/capture.ts) with `defineBrowser` |
| Images | External ImageKit CDN | ViteHub [Blob](https://vitehub.dev/docs/blob) |
| [Schedules](https://vitehub.dev/docs/schedule) | Cron routes using `CRON_SECRET` | [`server/schedules/`](https://github.com/vite-hub/vitehub-fyi/tree/1a1ca3c363af2230279d3cd92b1b0f91210bc00f/server/schedules): `tranco`, `nuxt-versions`, `outbox`, `mentions` |
| Credentials | Webhook URL and password in env vars | A sealed Bluesky [Connection](https://vitehub.dev/docs/connections) locked to one handle |
| Admin CLI | Scripts reading `DATABASE_URL` directly | [`server/operations/scans/`](https://github.com/vite-hub/vitehub-fyi/tree/1a1ca3c363af2230279d3cd92b1b0f91210bc00f/server/operations/scans) for the `vitehub` CLI, Console MCP, and Agents |
| Hosts | Vercel | Cloudflare Workers, Vercel, and Docker from one codebase |
| Local dev | Three dev processes | One process with `pnpm dev` |
