import preview from '../.storybook/preview'
import StarTeam from '../app/components/StarTeam.vue'
import { element, opponent, useStar } from '../app/composables/rules'
import { resetScoreboard } from './support/reset'

const meta = preview.meta({
  title: 'Scoreboard/StarTeam',
  component: StarTeam,
  args: { pos: opponent.friend },
  parameters: { layout: 'centered' },
  render: (args) => ({
    components: { StarTeam },
    setup() {
      resetScoreboard()
      return { args }
    },
    template: '<StarTeam v-bind="args" />',
  }),
})

export const Empty = meta.story()
export const Fire = meta.story({
  render: (args) => ({
    components: { StarTeam },
    setup() {
      resetScoreboard()
      useStar()[args.pos].type = element.fire
      return { args }
    },
    template: '<StarTeam v-bind="args" />',
  }),
})
