import { defineQueue } from 'vite-hub/queue'
import { reviewProject, retries } from '../lib/review.ts'
import type { Submission } from '../lib/submit.ts'

export default defineQueue<Submission>({
  concurrency: 8,
  retries,
  run: ({ payload }) => reviewProject(payload),
})
