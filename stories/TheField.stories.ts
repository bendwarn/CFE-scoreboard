import preview from '../.storybook/preview'
import { expect, userEvent } from 'storybook/test'
import TheField from '../app/components/TheField.vue'
import { element, useField } from '../app/composables/rules'
import { resetScoreboard } from './support/reset'
import { expectMenuTransition } from './support/menu-transition'

const meta = preview.meta({
  title: 'Scoreboard/TheField',
  component: TheField,
  parameters: { layout: 'centered' },
  render: () => ({
    components: { TheField },
    setup() { resetScoreboard() },
    template: '<div style="padding: 80px"><TheField /></div>',
  }),
})

export const Empty = meta.story()
export const Water = meta.story({
  render: () => ({
    components: { TheField },
    setup() {
      resetScoreboard()
      useField().field = element.water
    },
    template: '<div style="padding: 80px"><TheField /></div>',
  }),
  play: async ({ canvasElement }) => {
    await userEvent.click(canvasElement.querySelector('.field > div')!)
    await expect(useField().field).toBeNull()
  },
})

export const MenuTransition = meta.story({
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector('.field > div')!
    const option = canvasElement.querySelector('.field .icon-tiger')!.parentElement!
    await expectMenuTransition(trigger, option)
  },
})
