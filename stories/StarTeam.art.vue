<script setup lang="ts">
import StarTeam from '../app/components/StarTeam.vue'
import { element, opponent, useStar } from '../app/composables/rules'

const star = useStar()
const empty = definePlay(({ expect }) => expect(star.enemy.type).toBe(undefined))
const fire = definePlay(({ canvas, expect }) => {
  expect(star.enemy.type).toBe(element.fire)
  expect(canvas.querySelector('.star')).toHaveClass('text-red-500')
})
</script>

<art title="StarTeam" category="Scoreboard">
  <variant name="Empty" default :play="empty">
    <StarTeam :pos="opponent.friend" />
  </variant>
  <variant name="Fire" :play="fire">
    <StarTeam :pos="opponent.friend" @vue:before-mount="star.enemy.type = element.fire" />
  </variant>
</art>
