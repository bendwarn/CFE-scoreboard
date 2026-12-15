import preview from '../.storybook/preview'
import GameScoreboard from '../app/components/GameScoreboard.vue'
import { resetScoreboard } from './support/reset'

const meta = preview.meta({
  title: 'Scoreboard/完整記分板',
  component: GameScoreboard,
  parameters: { layout: 'fullscreen' },
  render: () => ({
    components: { GameScoreboard },
    setup() { resetScoreboard() },
    template: '<GameScoreboard />',
  }),
})

export const Default = meta.story({
  play: async ({ canvas }) => {
    await canvas.findByRole('button', { name: '對戰設定' }, { timeout: 10_000 })
  },
})
