import type { RouterConfig } from 'nuxt/schema'

export default {
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash }
    if (to.query.page !== from.query.page) return { el: '#sites', top: 16 }
    return false
  },
} satisfies RouterConfig
