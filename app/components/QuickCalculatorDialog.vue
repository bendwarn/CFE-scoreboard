<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    class="fixed inset-0 m-auto max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] max-w-sm overflow-y-auto rounded-2xl border border-stone-300 bg-amber-50 p-0 text-stone-900 shadow-xl backdrop:bg-black/40"
    @click.self="close"
  >
    <form class="grid gap-3 p-3 sm:p-4" @submit.prevent="submit">
      <header class="flex items-center justify-between gap-2">
        <h2 :id="titleId" class="m-0 text-lg leading-tight font-bold">快捷模式</h2>
        <span
          class="ml-auto rounded-lg px-2 py-1 text-sm font-semibold tabular-nums"
          :class="
            input.category === 'hp'
              ? 'bg-red-100 text-red-900'
              : 'bg-blue-100 text-blue-900'
          "
        >
          {{ input.category === 'hp' ? '生命值' : '防護罩' }} {{ input.initial }}
        </span>
      </header>

      <section class="grid gap-1.5" :aria-labelledby="multiplierId">
        <header class="flex items-center justify-between">
          <h3 :id="multiplierId" class="m-0 text-sm font-semibold">倍率</h3>
          <button
            type="button"
            :class="[keyClass, pressedClass]"
            :aria-pressed="halve"
            :disabled="hasCustomPoints"
            @click="halve = !halve"
          >
            <span aria-hidden="true" class="mr-1">½</span>
            相抵
          </button>
        </header>
        <div class="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            :class="[keyClass, pressedClass]"
            :aria-pressed="multiplier === null"
            :disabled="hasCustomPoints"
            @click="multiplier = null"
          >
            自動{{ levels.length ? ` ×${levels.length}` : '' }}
          </button>
          <button
            v-for="factor in multipliers"
            :key="factor"
            type="button"
            :class="[keyClass, pressedClass]"
            :aria-pressed="multiplier === factor"
            :disabled="hasCustomPoints"
            @click="multiplier = factor"
          >
            ×{{ factor }}
          </button>
        </div>
      </section>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          role="switch"
          :aria-checked="add"
          aria-label="加上點數"
          class="inline-flex min-h-11 cursor-pointer items-center gap-0.5 rounded-lg border border-stone-300 bg-stone-100 p-1 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-amber-800"
          @click="add = !add"
        >
          <span
            class="rounded-md px-2 py-1"
            :class="!add && 'bg-rose-100 text-rose-900 shadow-sm'"
          >
            <span aria-hidden="true" class="mr-1">−</span>扣除
          </span>
          <span
            class="rounded-md px-2 py-1"
            :class="add && 'bg-emerald-100 text-emerald-900 shadow-sm'"
          >
            <span aria-hidden="true" class="mr-1">+</span>加上
          </span>
        </button>
        <div class="flex gap-1.5">
          <button
            v-for="points in fixedPoints"
            :key="points"
            type="button"
            :class="pointColors.light"
            class="min-h-10 min-w-12 touch-manipulation cursor-pointer rounded-lg border px-2 text-sm font-semibold tabular-nums focus-visible:ring-2"
            :aria-label="`${add ? '加上' : '扣除'} ${points} 點`"
            @click="applyPoints(points)"
          >
            {{ add ? '+' : '−' }}{{ points }}
          </button>
        </div>
      </div>

      <footer
        class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-stone-200 pt-2.5"
      >
        <button
          type="button"
          aria-label="自訂點數"
          aria-haspopup="dialog"
          :aria-describedby="previewId"
          :class="
            previewPoints === null
              ? 'border-stone-300 bg-white hover:bg-stone-50 focus-visible:ring-amber-800'
              : pointColors.light
          "
          class="flex min-h-11 touch-manipulation cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-sm font-semibold focus-visible:ring-2"
          @click="keypad?.open(previewPoints)"
        >
          <span class="min-w-0 break-all tabular-nums">{{ preview }}</span>
          <span class="inline-flex shrink-0 items-center gap-1 text-xs text-stone-700">
            <span aria-hidden="true" class="text-lg leading-none">✎</span>
            自訂
          </span>
        </button>
        <output aria-label="變動預覽" class="sr-only">
          <span :id="previewId">{{ preview }}</span>
        </output>
        <button
          type="submit"
          :disabled="previewPoints === null"
          :class="pointColors.solid"
          class="min-h-11 cursor-pointer rounded-lg px-5 font-semibold text-white focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-default disabled:bg-stone-200 disabled:text-stone-600"
        >
          套用
        </button>
      </footer>

      <fieldset :disabled="hasCustomPoints" class="m-0 grid min-w-0 gap-1.5 border-0 p-0">
        <legend class="mb-1 px-0 text-sm font-semibold">牌面等級</legend>
        <div class="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-1.5">
          <span
            class="min-h-10 overflow-x-auto whitespace-nowrap rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-left font-medium tabular-nums"
          >
            {{ levels.join(' + ') }}
          </span>
          <button
            type="button"
            :class="keyClass"
            aria-label="退格"
            :disabled="!levels.length"
            @click="levels.pop()"
          >
            ⌫
          </button>
          <button
            type="button"
            :class="keyClass"
            :disabled="!levels.length"
            @click="levels = []"
          >
            清除
          </button>
        </div>
        <div class="grid grid-cols-5 gap-1.5">
          <button
            v-for="level in cardLevels"
            :key="level"
            type="button"
            :class="keyClass"
            class="text-lg"
            @click="levels.push(level)"
          >
            {{ level }}
          </button>
        </div>
      </fieldset>
    </form>
    <CustomPointsKeypad ref="keypad" v-model="customPoints" />
  </dialog>
</template>

<script setup lang="ts">
import {
  calculateCardPoints,
  cardLevels,
  multipliers,
  type CardLevel,
  type Multiplier,
} from '../lib/quick-calculator'
import type { ScoreEdit, ScoreInput } from '../lib/score-calculation'

const emit = defineEmits<{ applyScore: [edit: ScoreEdit] }>()

const dialog = ref<HTMLDialogElement>()
const input = shallowRef<ScoreInput>({ initial: 0, category: 'hp' })
const keypad = ref<{ open: (initialPoints: number | null) => void }>()
const titleId = useId()
const multiplierId = useId()
const previewId = useId()
const levels = ref<CardLevel[]>([])
const multiplier = ref<Multiplier | null>(null)
const halve = ref(false)
const add = ref(false)
const customPoints = ref<number | null>(null)
const fixedPoints = [10, 20]

const keyClass =
  'min-h-10 touch-manipulation cursor-pointer rounded-lg border border-stone-300 bg-white px-2 text-sm font-semibold enabled:hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-amber-800 disabled:cursor-default disabled:opacity-45'
const pressedClass = 'aria-pressed:border-amber-700 aria-pressed:bg-amber-200'

const pointColors = computed(() =>
  add.value
    ? {
        light:
          'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 focus-visible:ring-emerald-800',
        solid:
          'bg-emerald-700 enabled:hover:bg-emerald-800 focus-visible:ring-emerald-800',
      }
    : {
        light:
          'border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100 focus-visible:ring-rose-800',
        solid: 'bg-rose-700 enabled:hover:bg-rose-800 focus-visible:ring-rose-800',
      },
)
const hasCustomPoints = computed(() => customPoints.value !== null)
const previewPoints = computed(
  () =>
    customPoints.value ??
    calculateCardPoints(levels.value, multiplier.value, halve.value),
)
const preview = computed(() => {
  const points = previewPoints.value
  return points === null ? '—' : `${add.value ? '加上' : '扣除'} ${points} 點`
})

function open(request: ScoreInput) {
  input.value = request
  levels.value = []
  multiplier.value = null
  halve.value = false
  add.value = request.category === 'shield' && request.initial === 0
  customPoints.value = null
  dialog.value?.showModal()
}

function close() {
  dialog.value?.close()
}

function applyPoints(points: number, critical = false) {
  if (!dialog.value?.open) return
  close()
  emit('applyScore', { kind: 'change', points: add.value ? points : -points, critical })
}

function submit() {
  const points = previewPoints.value
  if (points === null) return

  const effectiveMultiplier = multiplier.value ?? levels.value.length
  applyPoints(points, !hasCustomPoints.value && effectiveMultiplier > 5)
}

defineExpose({ open })
</script>
