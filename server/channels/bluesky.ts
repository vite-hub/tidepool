import { defineChannel } from 'vite-hub/channels'
import { bluesky } from 'vite-hub/channels/adapters'

// The public Jetstream stream needs no sign-in. We never pull or send account messages.
export default defineChannel({
  adapter: bluesky({ connection: 'bluesky', maxReplay: '25h' }),
})
