<script setup lang="ts">
import { ref } from 'vue'
import CalculatorDialog from '../app/components/CalculatorDialog.vue'
import type { ScoreEdit } from '../app/lib/score-calculation'

const calculator = ref<InstanceType<typeof CalculatorDialog>>()
const result = ref<ScoreEdit>()
const openHealth = () => calculator.value?.open({ initial: 250, category: 'hp' })
const openShield = () => calculator.value?.open({ initial: 50, category: 'shield' })
const health = definePlay(async ({ canvas, expect, waitFor }) => {
  expect(canvas.getByRole('dialog')).toHaveClass('bg-red-100')
  await waitFor(() => expect(canvas.getByText('250')).toBeVisible())
})
const shield = definePlay(async ({ canvas, expect, waitFor }) => {
  expect(canvas.getByRole('dialog')).toHaveClass('bg-blue-100')
  await waitFor(() => expect(canvas.getByText('50')).toBeVisible())
})
const calculate = definePlay(async ({ canvas, user, expect, waitFor }) => {
  await waitFor(() => expect(canvas.getByText('250')).toBeVisible())
  for (const label of ['減號', '數字 2', '等於']) {
    await user.click(canvas.querySelector('[aria-label="' + label + '"]')!)
  }
  expect(result.value).toEqual({ kind: 'total', points: 248 })
})
</script>

<art title="CalculatorDialog" category="Scoreboard">
  <variant name="Health" default :play="health">
    <button type="button" @click="openHealth">開啟計算機</button>
    <CalculatorDialog ref="calculator" @vue:mounted="openHealth" @apply-score="result = $event" />
  </variant>
  <variant name="Shield" :play="shield">
    <button type="button" @click="openShield">開啟計算機</button>
    <CalculatorDialog ref="calculator" @vue:mounted="openShield" @apply-score="result = $event" />
  </variant>
  <variant name="Calculate" :play="calculate">
    <button type="button" @click="openHealth">開啟計算機</button>
    <CalculatorDialog ref="calculator" @vue:mounted="openHealth" @apply-score="result = $event" />
  </variant>
</art>
