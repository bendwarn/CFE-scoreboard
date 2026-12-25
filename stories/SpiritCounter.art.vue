<script setup lang="ts">
import SpiritCounter from '../app/components/SpiritCounter.vue'
import { element, opponent, useSpirit } from '../app/composables/rules'
import { expectMenuTransition } from './support/menu-transition'

const spirit = useSpirit().enemy[0]!
const activate = () => {
  spirit.type = element.fire
  spirit.point = 3
}
const empty = definePlay(({ expect }) => expect(spirit.point).toBe(0))
const active = definePlay(({ expect }) => {
  expect(spirit.type).toBe(element.fire)
  expect(spirit.point).toBe(3)
})
const menuTransition = definePlay((ctx) => {
  const icons = ctx.canvas.querySelectorAll('.spirit .icon-ghost')
  return expectMenuTransition(ctx, icons[0]!, icons[1]!.parentElement!)
})
const menuFollowsSpirit = definePlay(async ({ canvas, user, expect, waitFor }) => {
  const icons = canvas.querySelectorAll('.spirit .icon-ghost')
  const trigger = icons[0]!
  const option = icons[1]!.parentElement!
  const centerX = (element: Element) => {
    const { left, width } = element.getBoundingClientRect()
    return left + width / 2
  }
  const aligned = () =>
    expect(Math.abs(centerX(option) - centerX(trigger)) < 0.5).toBe(true)
  await user.click(trigger)
  // Wait for the fire option to finish entering before selecting it.
  const fire = icons[2]!.parentElement!
  await waitFor(() => expect(centerX(fire) < centerX(trigger) - 1).toBe(true))
  await Promise.all(fire.getAnimations().map((animation) => animation.finished))
  await waitFor(aligned)
  const initialCenter = centerX(trigger)
  spirit.point = 3
  await waitFor(() => expect(Math.abs(centerX(trigger) - initialCenter) > 0.5).toBe(true))
  await waitFor(aligned)
  spirit.point = 0
  await waitFor(() => expect(Math.abs(centerX(trigger) - initialCenter) < 0.5).toBe(true))
  await waitFor(aligned)
  await user.click(icons[2]!)
  expect(spirit.type).toBe(element.fire)
  expect(spirit.point).toBe(2)
  await waitFor(() => expect(option).not.toBeVisible())
})
</script>

<art title="SpiritCounter" category="Scoreboard">
  <variant name="Empty" default :play="empty">
    <div style="width: min(280px, 80vw); padding: 70px 0"><SpiritCounter :pos="opponent.friend" :index="0" /></div>
  </variant>
  <variant name="Active" :play="active">
    <div style="width: min(280px, 80vw); padding: 70px 0">
      <SpiritCounter :pos="opponent.friend" :index="0" @vue:before-mount="activate" />
    </div>
  </variant>
  <variant name="MenuTransition" :play="menuTransition">
    <div style="width: min(280px, 80vw); padding: 70px 0"><SpiritCounter :pos="opponent.friend" :index="0" /></div>
  </variant>
  <variant name="MenuFollowsSpirit" :play="menuFollowsSpirit">
    <div style="width: min(280px, 80vw); padding: 70px 0"><SpiritCounter :pos="opponent.friend" :index="0" /></div>
  </variant>
</art>
