<script setup lang="ts">
import TheField from '../app/components/TheField.vue'
import { element, useField } from '../app/composables/rules'
import { expectMenuTransition } from './support/menu-transition'

const field = useField()
const empty = definePlay(({ expect }) => expect(field.field).toBe(null))
const clearWater = definePlay(async ({ canvas, user, expect }) => {
  expect(field.field).toBe(element.water)
  await user.click(canvas.querySelector('.field > div')!)
  expect(field.field).toBe(null)
})
const menuTransition = definePlay((ctx) =>
  expectMenuTransition(
    ctx,
    ctx.canvas.querySelector('.field > div')!,
    ctx.canvas.querySelector('.field .icon-tiger')!.parentElement!,
  ),
)
</script>

<art title="TheField" category="Scoreboard">
  <variant name="Empty" default :play="empty">
    <div style="padding: 80px"><TheField /></div>
  </variant>
  <variant name="Water" :play="clearWater">
    <div style="padding: 80px"><TheField @vue:before-mount="field.field = element.water" /></div>
  </variant>
  <variant name="MenuTransition" :play="menuTransition">
    <div style="padding: 80px"><TheField /></div>
  </variant>
</art>
