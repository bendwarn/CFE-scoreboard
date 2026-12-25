<script setup lang="ts">
import { onMounted, ref } from 'vue'
import CalculatorDialog from '../app/components/CalculatorDialog.vue'

const calculator = ref<InstanceType<typeof CalculatorDialog>>()
const result = ref('')
const open = () => calculator.value?.$el.showModal()
onMounted(open)
const health = definePlay(({ canvas, expect }) => {
  expect(canvas.getByRole('dialog')).toHaveClass('bg-red-100')
  expect(canvas.getByText('250')).toBeVisible()
})
const shield = definePlay(({ canvas, expect }) => {
  expect(canvas.getByRole('dialog')).toHaveClass('bg-blue-100')
  expect(canvas.getByText('50')).toBeVisible()
})
const calculate = definePlay(async ({ canvas, user, expect }) => {
  for (const label of ['減號', '數字 2', '等於']) {
    await user.click(canvas.querySelector('[aria-label="' + label + '"]')!)
  }
  expect(result.value).toBe('248')
})
</script>

<art title="CalculatorDialog" category="Scoreboard">
  <variant name="Health" default :play="health">
    <button type="button" @click="open">開啟計算機</button>
    <CalculatorDialog ref="calculator" initial="250" container="hp" @give-result="result = $event" />
  </variant>
  <variant name="Shield" :play="shield">
    <button type="button" @click="open">開啟計算機</button>
    <CalculatorDialog ref="calculator" initial="50" container="sp" @give-result="result = $event" />
  </variant>
  <variant name="Calculate" :play="calculate">
    <button type="button" @click="open">開啟計算機</button>
    <CalculatorDialog ref="calculator" initial="250" container="hp" @give-result="result = $event" />
  </variant>
</art>
