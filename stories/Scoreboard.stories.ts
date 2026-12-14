import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import GameScoreboard from '../app/components/GameScoreboard.vue'
import { resetScoreboard } from './support/reset'

const meta = {
  title: 'Scoreboard/完整記分板',
  component: GameScoreboard,
  parameters: { layout: 'fullscreen' },
  render: () => ({
    components: { GameScoreboard },
    setup() { resetScoreboard() },
    template: '<GameScoreboard />',
  }),
} satisfies Meta<typeof GameScoreboard>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  play: async ({ canvas }) => {
    await canvas.findByRole('button', { name: '對戰設定' }, { timeout: 10_000 })
  },
}
