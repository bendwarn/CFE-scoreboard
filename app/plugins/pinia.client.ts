import type { Pinia } from 'pinia'
import { scoreboardHistory } from '../lib/scoreboard-history'

export default defineNuxtPlugin({
  name: 'scoreboard-storage',
  dependsOn: ['pinia'],
  parallel: true,
  async setup({ $pinia, $config }) {
    const serializer = await import('flatted')
    const pinia = $pinia as Pinia
    pinia.use((context) =>
      scoreboardHistory(context, serializer, $config.public.persistScoreboard),
    )
  },
})
