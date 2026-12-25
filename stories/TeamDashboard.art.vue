<script setup lang="ts">
import TeamDashboard from '../app/components/TeamDashboard.vue'
import { opponent, useShield } from '../app/composables/rules'

const shield = useShield()
let request: { initial: number; category: string; send: (value: string) => void }
const record = (initial: number, category: string, send: (value: string) => void) => {
  request = { initial, category, send }
}
const healthProgress = definePlay(async ({ canvas, user, expect, waitFor }) => {
  const hp = canvas.querySelector('.hp')!
  const fill = canvas.querySelector<HTMLElement>('.hp-fill')!
  const width = () => parseFloat(fill.style.width)
  const widths: number[] = []
  const observer = new MutationObserver(() => widths.push(width()))
  observer.observe(fill, { attributes: true, attributeFilter: ['style'] })
  try {
    expect(width()).toBe(100)
    await user.click(hp)
    expect(request.initial).toBe(250)
    expect(request.category).toBe('hp')
    request.send('125')
    await waitFor(() => expect(width()).toBe(50), { timeout: 15_000 })
    expect(widths.some((value) => value > 50 && value < 100)).toBe(true)
    expect(hp).toHaveTextContent('125')
  } finally {
    observer.disconnect()
  }
})
const invalidHealthResult = definePlay(async ({ canvas, user, expect, waitFor }) => {
  await user.click(canvas.querySelector('.hp')!)
  expect(request.initial).toBe(250)
  expect(request.category).toBe('hp')
  request.send('abc')
  await waitFor(() => expect(canvas.getByText('計算結果為 NaN')).toBeVisible())
})
const updateShield = definePlay(async ({ canvas, user, expect, waitFor }) => {
  await user.click(canvas.querySelector('.shield')!)
  expect(request.initial).toBe(0)
  expect(request.category).toBe('sp')
  request.send('77')
  await waitFor(() => expect(shield.enemy[0]).toBe(77))
})
</script>

<art title="TeamDashboard" category="Scoreboard">
  <variant name="HealthProgress" default :play="healthProgress">
    <TeamDashboard :pos="opponent.friend" @req-cal="record" style="width: min(400px, 100%); height: min(600px, 80vh)" />
  </variant>
  <variant name="InvalidHealthResult" :play="invalidHealthResult">
    <TeamDashboard :pos="opponent.friend" @req-cal="record" style="width: min(400px, 100%); height: min(600px, 80vh)" />
  </variant>
  <variant name="UpdateShield" :play="updateShield">
    <TeamDashboard :pos="opponent.friend" @req-cal="record" style="width: min(400px, 100%); height: min(600px, 80vh)" />
  </variant>
</art>
