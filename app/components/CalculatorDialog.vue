<template>
  <dialog
    class="top-1/2 left-1/2 aspect-4/5 w-[min(400px,calc(100vw-2rem))] min-w-0 -translate-x-1/2 -translate-y-1/2 grid-cols-4 grid-rows-5 gap-2.5 rounded-xl p-4 text-[clamp(1.5rem,8vw,3rem)] leading-none shadow-lg backdrop:backdrop-blur open:grid"
    :class="bg"
    aria-label="一般計算機"
    ref="dialog"
    @click.self="close"
  >
    <template v-if="calculator">
      <div
        class="col-span-3 min-w-0 justify-start overflow-x-auto rounded-xl border-4 px-3"
        :class="areaColor"
      >
        <span class="m-auto whitespace-nowrap">{{ result }} {{ formula }}</span>
      </div>
      <div
        class="rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-700 active:hover:scale-105 active:hover:shadow-md"
        aria-label="等於"
        @click="equal"
      >
        =
      </div>
      <div
        class="rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-700 active:hover:scale-105 active:hover:shadow-md"
        aria-label="數字 7"
        @click="append('7')"
      >
        7
      </div>
      <div
        class="rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-700 active:hover:scale-105 active:hover:shadow-md"
        aria-label="數字 8"
        @click="append('8')"
      >
        8
      </div>
      <div
        class="rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-700 active:hover:scale-105 active:hover:shadow-md"
        aria-label="數字 9"
        @click="append('9')"
      >
        9
      </div>
      <div
        class="rounded-lg bg-blue-300 text-white shadow hover:bg-blue-400 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-400 active:hover:scale-105 active:hover:shadow-md"
        aria-label="加號"
        @click="append('+')"
      >
        +
      </div>
      <div
        class="rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-700 active:hover:scale-105 active:hover:shadow-md"
        aria-label="數字 4"
        @click="append('4')"
      >
        4
      </div>
      <div
        class="rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-700 active:hover:scale-105 active:hover:shadow-md"
        aria-label="數字 5"
        @click="append('5')"
      >
        5
      </div>
      <div
        class="rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-700 active:hover:scale-105 active:hover:shadow-md"
        aria-label="數字 6"
        @click="append('6')"
      >
        6
      </div>
      <div
        class="rounded-lg bg-blue-300 text-white shadow hover:bg-blue-400 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-400 active:hover:scale-105 active:hover:shadow-md"
        aria-label="減號"
        @click="append('-')"
      >
        -
      </div>
      <div
        class="rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-700 active:hover:scale-105 active:hover:shadow-md"
        aria-label="數字 1"
        @click="append('1')"
      >
        1
      </div>
      <div
        class="rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-700 active:hover:scale-105 active:hover:shadow-md"
        aria-label="數字 2"
        @click="append('2')"
      >
        2
      </div>
      <div
        class="rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-700 active:hover:scale-105 active:hover:shadow-md"
        aria-label="數字 3"
        @click="append('3')"
      >
        3
      </div>
      <div
        class="rounded-lg bg-blue-300 text-white shadow hover:bg-blue-400 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-400 active:hover:scale-105 active:hover:shadow-md"
        aria-label="乘號"
        @click="append('*')"
      >
        *
      </div>
      <div
        class="rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-700 active:hover:scale-105 active:hover:shadow-md"
        aria-label="數字 0"
        @click="append('0')"
      >
        0
      </div>
      <div
        class="rounded-lg bg-red-600 text-white shadow hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-red-700 active:hover:scale-105 active:hover:shadow-md"
        aria-label="清除"
        @click="clean"
      >
        C
      </div>
      <div
        class="rounded-lg bg-white text-gray-900 shadow focus-visible:ring-2 focus-visible:ring-gray-500 focus-visible:ring-offset-2 focus-visible:outline-none active:hover:scale-105 active:hover:bg-gray-100 active:hover:shadow-md"
        aria-label="刪除"
        @click="pop"
      >
        Del
      </div>
      <div
        class="rounded-lg bg-blue-300 text-white shadow hover:bg-blue-400 focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-blue-400 active:hover:scale-105 active:hover:shadow-md"
        aria-label="除號"
        @click="append('/')"
      >
        /
      </div>
    </template>
    <div v-else class="col-span-full row-span-full flex-col gap-4 text-base">
      <p v-if="loadFailed" role="status">無法載入計算機</p>
      <p v-else role="status">正在準備計算機…</p>
      <button
        v-if="loadFailed"
        type="button"
        class="min-h-11 cursor-pointer rounded-lg bg-blue-700 px-4 text-white focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2"
        @click="preload"
      >
        重新載入
      </button>
      <button
        type="button"
        class="min-h-11 cursor-pointer rounded-lg bg-white px-4 focus-visible:ring-2 focus-visible:ring-blue-800"
        @click="close"
      >
        關閉
      </button>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { loadCalculator } from '../lib/calculator-engine'
import type { ScoreEdit, ScoreInput } from '../lib/score-calculation'

const emit = defineEmits<{ applyScore: [edit: ScoreEdit] }>()
const dialog = ref<HTMLDialogElement>()
const input = shallowRef<ScoreInput>({ initial: 0, category: 'hp' })
const calculator = shallowRef<Awaited<ReturnType<typeof loadCalculator>>>()
const loading = ref(false)
const loadFailed = ref(false)
const formula = ref('')
const result = ref('')
const bg = computed(
  () => ({ hp: 'bg-red-100', shield: 'bg-blue-100' })[input.value.category],
)
const areaColor = computed(
  () =>
    ({
      hp: 'text-red-500 border-red-500',
      shield: 'text-blue-500 border-blue-500',
    })[input.value.category],
)

async function preload() {
  if (calculator.value || loading.value) return
  loading.value = true
  loadFailed.value = false
  try {
    calculator.value = await loadCalculator()
  } catch {
    loadFailed.value = true
  } finally {
    loading.value = false
  }
}

onMounted(preload)

function open(request: ScoreInput) {
  input.value = request
  clean()
  dialog.value?.showModal()
}

const append = (element: string) => {
  formula.value += element
}
const pop = () => {
  if (formula.value.length) {
    formula.value = formula.value.slice(0, -1)
  } else {
    result.value = result.value.slice(0, -1)
  }
}
const equal = () => {
  if (!dialog.value?.open || !calculator.value) return

  const expression = result.value + formula.value
  const value = expression ? calculator.value(expression) : ''
  close()
  emit('applyScore', { kind: 'total', points: Number(value || '0') })
}
const clean = () => {
  formula.value = ''
  result.value = String(input.value.initial)
}
const close = () => {
  dialog.value?.close()
}

defineExpose({ open, loading })
</script>
