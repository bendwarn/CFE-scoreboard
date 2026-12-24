<script setup lang="ts">
import StarPersonal from '../app/components/StarPersonal.vue'
import { element, opponent, useStar } from '../app/composables/rules'

const star = useStar()
const selectStar = definePlay(async ({ canvas, user, expect }) => {
  await user.click(canvas.querySelectorAll('.icon-star')[1]!)
  expect(star.enemy.type).toBe(element.fire)
})
</script>

<art title="StarPersonal" category="Scoreboard">
  <variant name="SelectStar" default :play="selectStar">
    <div style="width: min(250px, 80vw)">
      <StarPersonal :pos="opponent.friend" :index="0" />
    </div>
  </variant>
</art>
