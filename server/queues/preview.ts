import { defineQueue } from 'vite-hub/queue'
import { previewProject, retries } from '../lib/review.ts'
import type { Submission } from '../lib/submit.ts'

export default defineQueue<Submission>({
  concurrency: 2,
  retries,
  run: ({ payload }) => previewProject(payload),
})
