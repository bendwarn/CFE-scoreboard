<script setup lang="ts">
import StarPersonal from '../app/components/StarPersonal.vue'
import { element, opponent, useStar } from '../app/composables/rules'

const star = useStar()
const selectStar = definePlay(async ({ canvas, user, expect }) => {
  await user.click(canvas.getByRole('button', { name: '火行星辰' }))
  expect(star.enemy.type).toBe(element.fire)
  await user.click(canvas.getByRole('button', { name: '破星，火行隊伍星辰' }))
  expect(star.enemy.type).toBe(undefined)
  expect(star.enemy.summoned[0]![element.fire]).toBe(true)
})
</script>

<art title="StarPersonal" category="Scoreboard">
  <variant name="SelectStar" default :play="selectStar">
    <div style="width: min(250px, 80vw)">
      <StarPersonal :pos="opponent.friend" :index="0" />
    </div>
  </variant>
</art>
