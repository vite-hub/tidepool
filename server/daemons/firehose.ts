import { useChannel } from 'vite-hub/channels/server'
import { defineDaemon } from 'vite-hub/daemon'
import { config } from '../lib/config.ts'
import { announcedProjects } from '../lib/extract.ts'
import { log } from '../lib/log.ts'
import { queueProject } from '../lib/submit.ts'

function untilAborted(signal: AbortSignal): Promise<void> {
  return new Promise(resolve => signal.addEventListener('abort', () => resolve(), { once: true }))
}

export default defineDaemon({
  shutdownTimeout: '25s',
  memory: '1GB',
  async run({ signal }) {
    // Safety switch: with FIREHOSE_ENABLED=0 the Daemon idles and reads nothing.
    if (!config.firehoseEnabled) {
      log.info('[firehose] FIREHOSE_ENABLED=0; not reading Jetstream')
      await untilAborted(signal)
      return
    }

    const bluesky = useChannel('bluesky')
    // The Channel keeps the cursor of each batch after `onEvents` resolves. A batch that throws
    // comes again on the next run, and the Daemon restarts with backoff.
    const [error] = await bluesky.firehose({
      collections: ['app.bsky.feed.post'],
      batchSize: 1000,
      batchWait: `${config.firehoseFlushMs}ms`,
      signal,
      async onEvents(events) {
        for (const domain of announcedProjects(events)) {
          const result = await queueProject(domain, 'bluesky')
          if (result.status === 'busy') break
        }
      },
    })
    if (error) throw error
  },
})
