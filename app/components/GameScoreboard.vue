<template>
  <div
    class="h-90vh m-0 w-screen flex-col bg-green-100 text-gray-700 lg:h-screen lg:flex-row"
  >
    <div
      id="undo"
      class="pointer-events-none absolute left-0 z-1 h-full w-1/12"
      :class="doBorder"
    ></div>
    <div
      id="redo"
      class="pointer-events-none absolute right-0 z-1 h-full w-1/12"
      :class="doBorder"
    ></div>
    <div
      class="pointer-events-none absolute top-2/3 left-1 z-3 -translate-y-1/2 rounded-full bg-black/10 px-2 py-3 text-xs text-gray-700 backdrop-blur-sm"
    >
      <span class="[writing-mode:vertical-rl]"
        ><span class="text-lg leading-none">↓</span>拖到該側上一步</span
      >
    </div>
    <div
      class="pointer-events-none absolute top-2/3 right-1 z-3 -translate-y-1/2 rounded-full bg-black/10 px-2 py-3 text-xs text-gray-700 backdrop-blur-sm"
    >
      <span class="[writing-mode:vertical-rl]"
        ><span class="text-lg leading-none">↑</span>拖到該側下一步</span
      >
    </div>
    <CalculatorDialog ref="dialog" @apply-score="applyScore" />
    <QuickCalculatorDialog
      v-if="quickCalculator"
      ref="quickDialog"
      @apply-score="applyScore"
    />
    <TeamDashboard
      :pos="'enemy' as opponent"
      class="h-1/2 w-full rotate-180 border-t-2 border-black lg:h-full lg:flex-1 lg:rotate-0 lg:border-t-0 lg:border-r-2"
      @req-cal="showCal"
    />
    <TeamDashboard
      :pos="'friend' as opponent"
      class="h-1/2 w-full border-t-2 border-black lg:h-full lg:flex-1 lg:border-t-0 lg:border-l-2"
      @req-cal="showCal"
    />
    <TheField class="absolute right-0 lg:right-auto" />
    <GameSettings
      v-model:quick-calculator="quickCalculator"
      :build-version="buildVersion"
      class="absolute left-0 lg:bottom-0 lg:left-auto"
    />
    <span
      v-if="dialog?.loading"
      role="status"
      class="pointer-events-none absolute left-18 z-10 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2 py-1 text-sm text-amber-950 shadow lg:bottom-4 lg:left-[calc(50%+2.5rem)]"
    >
      <span class="icon icon-gear motion-safe:animate-spin" aria-hidden="true" />
      載入計算機…
    </span>
    <ScoreChangeNumbers ref="scoreChangeNumbers" />
  </div>
</template>

<script lang="ts" setup>
import { find } from 'lodash-es'
import type { ScoreDialog, ScoreEdit, ScoreRequest } from '../lib/score-calculation'
import { historyDragKey, type HistoryDragEvent } from '../utils/history-drag'

defineProps<{ buildVersion: string }>()

const dialog = ref<ScoreDialog & { loading: boolean }>()
const quickDialog = ref<ScoreDialog>()
const scoreChangeNumbers = ref<{
  show: (target: HTMLElement, points: number, critical: boolean) => void
}>()
const quickCalculator = useLocalStorage('quick-calculator', false)
let activeRequest: ScoreRequest | undefined

function showCal(request: ScoreRequest) {
  const calculator = quickCalculator.value ? quickDialog.value : dialog.value
  if (!calculator) return

  activeRequest = request
  calculator.open(request.input)
}

function applyScore(edit: ScoreEdit) {
  const request = activeRequest
  if (!request) return

  activeRequest = undefined
  const points = request.apply(edit)
  scoreChangeNumbers.value?.show(
    request.target,
    points,
    edit.kind === 'change' && edit.critical,
  )
}

const rules = {
  hp: useHealth(),
  shield: useShield(),
  star: useStar(),
  field: useField(),
  spirit: useSpirit(),
}
type HistoryDirection = 'undo' | 'redo'
type HistoryRule = (typeof rules)[keyof typeof rules]
const drags = new Map<object, { rule: HistoryRule; preview: HistoryDirection | null }>()
const doBorder = ref('')

const onDragStart = (event: HistoryDragEvent) => {
  const rule = find(rules, (_, key) => event.target.classList.contains(key))
  if (!rule) return
  drags.set(event.interaction, { rule, preview: null })
  doBorder.value = 'border-dashed border-4'
}

const onDragMove = (event: HistoryDragEvent) => {
  const drag = drags.get(event.interaction)
  if (!drag) return
  const direction =
    event.clientX <= window.innerWidth / 12
      ? 'undo'
      : event.clientX >= (window.innerWidth * 11) / 12
        ? 'redo'
        : null
  if (direction === drag.preview) return

  if (drag.preview) {
    drag.rule[drag.preview === 'undo' ? 'redo' : 'undo']()
    drag.preview = null
  }
  if (direction && drag.rule[direction === 'undo' ? 'canUndo' : 'canRedo']) {
    drag.rule[direction]()
    drag.preview = direction
  }
}

const onDragEnd = (event: HistoryDragEvent) => {
  drags.delete(event.interaction)
  if (!drags.size) doBorder.value = ''
}

provide(historyDragKey, (target) => {
  target.on('dragstart', onDragStart)
  target.on('dragmove', onDragMove)
  target.on('dragend', onDragEnd)
})

onBeforeUnmount(() => {
  drags.clear()
})
</script>
