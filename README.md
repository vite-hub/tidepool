# tidepool

**Watch the Bluesky firehose, find the Nuxt sites people share, and screenshot them. One Nuxt app on [ViteHub](https://vitehub.dev).**

![tidepool overview: sites confirmed, domains scanned, and Nuxt versions detected](.github/assets/dashboard.jpg)

tidepool reads every link posted to Bluesky, checks if the site is built with Nuxt, captures a screenshot, and lists the hits with their Nuxt version. The same code runs live on [Cloudflare Workers](https://tidepool.maximogarciamtnez.workers.dev), [Vercel](https://tidepool-rouge.vercel.app), and [Docker](https://tidepool.onmax.me). The demos post nowhere: hits go to a [`sink`](server/channels/sink.ts) Channel.

## Features

- **Firehose ingestion.** Reads the Bluesky [Jetstream](https://github.com/bluesky-social/jetstream) firehose, pulls links from posts, and commits the cursor after each batch.
- **Nuxt detection.** Checks HTML markers, static endpoints, and entry-chunk JavaScript, then verifies versions against npm.
- **Screenshots and moderation.** Captures 1280x800 Chromium JPEGs with cookie banners hidden and grades them with a vision model before saving.
- **Mentions.** Scans links from allow-listed Bluesky `@`-mentions and from `@`-mentions in one Discord test server.
- **Dashboard and submissions.** Lists hits by version, popularity, and category, and takes submissions through a [Form](https://vitehub.dev/docs/forms) on [Postgres](https://vitehub.dev/docs/database).
- **Three hosts, one codebase.** Cloudflare Workers, Vercel, and Docker, with small switches in [`nuxt.config.ts`](nuxt.config.ts).
- **CLI, MCP, and Agents.** Five [scan operations](server/operations/scans/) run from the `vitehub` CLI, local or with `--url <app>`, and from Console MCP and Agents.
- **Safe by default.** [Bluesky credentials](server/connections/bluesky.ts) stay encrypted and locked to one handle. `publicFetch`, the [Browser](server/browsers/capture.ts), and the [Docker sidecar](compose.yaml) block private IPs. See [docs/safety.md](docs/safety.md).

## How it is built

Each backend job is one typed file. ViteHub maps it to the host: [Daemons](https://vitehub.dev/docs/daemon) run on Durable Objects, Vercel Daemons, or Node, and [Browser](https://vitehub.dev/docs/browser) screenshots run on Browser Run, `BROWSER_CDP_URL`, the Browser sidecar, or local Chromium.

| Piece | Files |
| --- | --- |
| Firehose [Daemon](https://vitehub.dev/docs/daemon) | [`server/daemons/firehose.ts`](server/daemons/firehose.ts) |
| [Queues](https://vitehub.dev/docs/queue) | [`detect`](server/queues/detect.ts), [`capture`](server/queues/capture.ts), [`notify`](server/queues/notify.ts), [`reply`](server/queues/reply.ts) |
| [Browser](https://vitehub.dev/docs/browser) | [`server/browsers/capture.ts`](server/browsers/capture.ts) |
| [Schedules](https://vitehub.dev/docs/schedule) | [`tranco`](server/schedules/tranco.ts), [`nuxt-versions`](server/schedules/nuxt-versions.ts), [`outbox`](server/schedules/outbox.ts), [`mentions`](server/schedules/mentions.ts) |
| [Channels](https://vitehub.dev/docs/channels) and [Connections](https://vitehub.dev/docs/connections) | [`bluesky`](server/channels/bluesky.ts), [`discord`](server/channels/discord.ts), [`sink`](server/channels/sink.ts), [Bluesky Connection](server/connections/bluesky.ts) |
| Images | ViteHub [Blob](https://vitehub.dev/docs/blob), set in [`nuxt.config.ts`](nuxt.config.ts) |
| Operations | [`stats`](server/operations/scans/stats.ts), [`submit`](server/operations/scans/submit.ts), [`status`](server/operations/scans/status.ts), [`probe`](server/operations/scans/probe.ts), [`rescan`](server/operations/scans/rescan.ts) |

[`server/daemons/firehose.ts`](server/daemons/firehose.ts)

```ts
export default defineDaemon({
  shutdownTimeout: '25s',
  memory: '1GB',
  async run({ signal }) {
    const bluesky = useChannel('bluesky')
    const [error] = await bluesky.firehose({
      collections: ['app.bsky.feed.post'],
      batchSize: 1000,
      batchWait: `${config.firehoseFlushMs}ms`,
      signal,
      async onEvents(events) {
        // ...
        await recordFirehoseBatch(publish, counts, Date.now())
      },
    })
    if (error) throw error
  },
})
```

[`server/browsers/capture.ts`](server/browsers/capture.ts)

```ts
export default defineBrowser({
  network: { access: 'public', enforce: 'requests' },
  viewport: { width: 1280, height: 800 },
  userAgent: 'Mozilla/5.0 (compatible; Tidepool/0.1)',
  run: async (input: { url: string }, { browser }) => {
    const [openError, session] = await browser.open()
    if (openError) throw openError
    const { page } = session
    await page.goto(input.url, { timeout: '30s', waitUntil: 'networkidle' })
    // ...
    return { image: await page.screenshot({ type: 'jpeg', quality: 80 }), pageText }
  },
})
```

[`server/operations/scans/submit.ts`](server/operations/scans/submit.ts) defines an operation once for the CLI, Console MCP, and Agents. Pass `--url <app>` with a Console key to run it against a deployed host.

```ts
export default defineOperation({
  description: 'Submit a site for a scan. A domain that was scanned recently is not queued again.',
  kind: 'write',
  input: v.object({ domain: v.string() }),
  cli: { positional: ['domain'] },
  run: ({ domain }) => queueSubmit(toDomain(domain), { publish, getScan, recordDomainSeen }),
})
```

```bash
pnpm exec vitehub scans stats
pnpm exec vitehub scans submit vitehub.dev
pnpm exec vitehub scans status vitehub.dev
pnpm exec vitehub daemon get firehose
```

## Run locally

```bash
cp .env.example .env
docker run -d --name tidepool-pg -e POSTGRES_USER=tidepool -e POSTGRES_PASSWORD=tidepool -e POSTGRES_DB=tidepool -p 127.0.0.1:54329:5432 postgres:17
pnpm install
pnpm db:migrate
pnpm dev
```

Set `AI_GATEWAY_API_KEY` in `.env` for hits to appear in the dashboard, because a site is listed only after the vision model grades its screenshot. Run `pnpm test` for the test suite. It uses in-memory Postgres and a fake Browser from `vite-hub/test`.

## Deploy

Every host deploys from `main` against Postgres. Read [docs/deploy.md](docs/deploy.md) for host setup, operations, channels, tests, and Doctor checks, and [docs/safety.md](docs/safety.md) for scan caps and safety rules.

| Host | Command | Files |
| --- | --- | --- |
| [Cloudflare Workers](https://tidepool.maximogarciamtnez.workers.dev) | `HYPERDRIVE_ID=... MIGRATE_DATABASE_URL=... PUBLIC_URL=... scripts/deploy-cloudflare.sh` | [`deploy-cloudflare.sh`](scripts/deploy-cloudflare.sh) |
| [Vercel](https://tidepool-rouge.vercel.app) | `vercel deploy --prod` | [`vercel.json`](vercel.json) |
| [Docker](https://tidepool.onmax.me) | `scripts/deploy-docker.sh <ssh target> <remote dir> <health url>` | [`deploy-docker.sh`](scripts/deploy-docker.sh), [`compose.yaml`](compose.yaml) |

## Credits

tidepool started as a port of [nuxt.fyi](https://github.com/danielroe/nuxt.fyi) by Daniel Roe. [docs/nuxt-fyi.md](docs/nuxt-fyi.md) lists what came from it and what changed. Published under the [MIT License](LICENSE). See more [ViteHub projects](https://vitehub.dev/projects).
