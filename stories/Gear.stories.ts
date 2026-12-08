import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import Gear from '../app/components/Gear.vue'
import { useHealth, usePeople } from '../app/composables/rules'
import { resetScoreboard } from './support/reset'

const meta = {
  title: 'Scoreboard/Gear',
  component: Gear,
  parameters: { layout: 'centered' },
  render: () => ({
    components: { Gear },
    setup() { resetScoreboard() },
    template: '<Gear />',
  }),
} satisfies Meta<typeof Gear>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const settings = canvas.getByRole('button', { name: '對戰設定' })
    await userEvent.click(settings)
    const dialog = canvas.getByRole('dialog', { name: '對戰設定' })
    const menu = within(dialog)
    const count = menu.getByRole('status', { name: '每隊人數' })
    const decrease = menu.getByRole('button', { name: '減少人數' })
    const increase = menu.getByRole('button', { name: '增加人數' })
    const health = useHealth()

    await expect(count).toHaveTextContent('2 人')
    await userEvent.click(decrease)
    await expect(count).toHaveTextContent('1 人')
    await expect(decrease).toBeDisabled()
    await userEvent.click(increase)
    await userEvent.click(increase)
    await expect(count).toHaveTextContent('3 人')
    await expect(health.enemy).toBe(300)

    health.enemy = 123
    await userEvent.click(menu.getByRole('button', { name: '初始化局面' }))
    await waitFor(() => expect(dialog).not.toBeVisible())
    await expect(usePeople().count).toBe(3)
    await expect(health.enemy).toBe(300)

    health.undo()
    await expect(health.enemy).toBe(123)
    await expect(health.canRedo).toBe(true)

    await userEvent.click(settings)
    await userEvent.click(menu.getByRole('button', { name: '清空歷史' }))
    await waitFor(() => expect(dialog).not.toBeVisible())
    await expect(health.enemy).toBe(123)
    await expect(health.canUndo).toBe(false)
    await expect(health.canRedo).toBe(false)
  },
}
