<template>
  <div class="relative flex-col">
    <div
      class="hp relative h-1/5 w-11/12 touch-none items-end overflow-hidden rounded-b-xl border-x-2 border-b-2 border-black bg-red-100 text-5xl text-red-600 shadow-xl lg:items-center"
      :class="hpBorder"
      ref="hpref"
    >
      <div
        class="hp-fill pointer-events-none absolute inset-y-0 left-0 bg-red-300"
        :style="{ width: `${(hpTransition / (150 + people.count * 50)) * 100}%` }"
      ></div>
      <span class="relative">{{ hptrans }}</span>
    </div>
    <div class="relative h-4/5 w-4/5 touch-none items-stretch">
      <div
        v-for="(n, i) in people.count"
        :key="i"
        :ref="shieldrefs.set"
        class="flex-1 flex-col items-stretch justify-between rounded-b-xl border-x-2 border-b-2 border-black bg-amber-200 shadow-lg"
      >
        <div
          class="shield h-1/6 rounded-b-2xl bg-sky-200 text-4xl text-blue-800 shadow-lg"
        >
          <div v-show="shtrans[i]">{{ shtrans[i]?.toFixed() }}</div>
        </div>
        <SpiritCounter :pos="pos" :index="i" />
        <StarPersonal :pos="pos" :index="i" />
      </div>
    </div>
    <div class="absolute z-20 flex-col" v-show="show" v-motion-roll-visible-bottom>
      <p>計算結果為 NaN</p>
    </div>
  </div>
</template>

<script lang="ts" setup>
import interact from 'interactjs'
import { map } from 'lodash-es'
import { historyDragKey } from '../utils/history-drag'
import type { ScoreInput, ScoreEdit, ScoreRequest } from '../lib/score-calculation'

const props = defineProps<{ pos: opponent }>()
const emit = defineEmits<{ reqCal: [request: ScoreRequest] }>()
const people = usePeople()
const hp = useHealth()
const shield = useShield()
const hpBorder = ref('')
const hpref = ref()
const shieldrefs = useTemplateRefsList()
const registerHistoryDrag = inject(historyDragKey, () => {})

const hpoint = toRefs(hp)[props.pos]
const hpTransition = useTransition(hpoint)
const hptrans = usePrecision(hpTransition, 0)
const shpoints = computed(() => map(shield[props.pos]))
const shtrans = useTransition(shpoints)

const show = autoResetRef(false, 2000)

function applyCalculation(points: Ref<number>, edit: ScoreEdit): number {
  const before = points.value
  if (!Number.isFinite(before)) return 0

  const result = edit.kind === 'total' ? edit.points : before + edit.points
  if (!Number.isFinite(result)) {
    show.value = true
    return 0
  }

  points.value = result
  return points.value - before
}

function requestCalculation(
  category: ScoreInput['category'],
  target: HTMLElement,
  points: () => Ref<number>,
) {
  emit('reqCal', {
    input: { initial: points().value, category },
    target,
    apply: (edit) => applyCalculation(points(), edit),
  })
}

onMounted(() => {
  const healthBar = unrefElement(hpref)
  const hpTarget = interact(healthBar)
    .draggable(true)
    .dropzone({
      accept: '.hp',
      ondropactivate() {
        hpBorder.value = 'border-dashed !border-x-4 !border-b-4'
      },
      ondropdeactivate() {
        hpBorder.value = ''
      },
      ondrop(event) {
        const x = event.dragEvent.clientX
        if (x > window.innerWidth / 12 && x < (window.innerWidth * 11) / 12) {
          hp.swap()
        }
      },
    })
    .on('click', () => {
      requestCalculation('hp', healthBar, () => hpoint)
    })
  registerHistoryDrag(hpTarget)
  watch(
    () => people.count,
    (_count, _previous, onCleanup) => {
      const elements = shieldrefs.value.map(
        (ele) => ele.firstElementChild as HTMLDivElement,
      )
      elements.forEach((ele, i) => {
        const target = interact(ele)
          .draggable(true)
          .on('click', () => {
            requestCalculation('shield', ele, () => toRef(shield[props.pos], i))
          })
        registerHistoryDrag(target)
      })
      onCleanup(() => elements.forEach((ele) => interact(ele).unset()))
    },
    { immediate: true, flush: 'post' },
  )
})
onBeforeUnmount(() => {
  interact(unrefElement(hpref)).unset()
})
</script>
