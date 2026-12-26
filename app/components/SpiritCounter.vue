<template>
  <div
    ref="spref"
    class="spirit @container relative w-full justify-evenly gap-0.5 px-0.5 text-4xl"
  >
    <div v-if="spirit.point" class="w-6 flex-col gap-0.5 @[7.5rem]:contents">
      <button
        v-for="({ name, cost }, i) in spiritSkills[spirit.type]"
        :key="name"
        type="button"
        :title="name"
        :aria-label="`${name}，消耗 ${cost} 點靈力`"
        :disabled="spirit.point < cost"
        class="aspect-square w-9 max-w-full cursor-pointer rounded-full bg-red-700 text-base font-bold text-white tabular-nums enabled:hover:bg-red-800 focus-visible:ring-2 focus-visible:ring-red-900 disabled:cursor-default disabled:bg-black/10 disabled:text-gray-600"
        @click="spirits.useSkill(pos, index, i)"
      >
        −{{ cost }}
      </button>
    </div>
    <OnClickOutside @trigger="modal" class="relative min-w-0">
      <span
        class="icon icon-ghost"
        :class="elementFill[spirit.point ? spirit.type : 5]"
        @click="throttleToggle()"
      />
      <div class="absolute left-1/2 z-10">
        <transition-group
          enter-from-class="opacity-0 !translate-none"
          leave-to-class="opacity-0 !translate-none"
          enter-active-class="transition duration-100"
          leave-active-class="transition duration-100"
        >
          <div
            v-show="show"
            v-for="(n, i) in 5"
            :key="i"
            class="absolute h-12 w-12"
            :class="[elementFill[i], transform[i], delay[i]]"
            @click="assignSpirit(i)"
          >
            <span class="icon icon-ghost" />
          </div>
        </transition-group>
      </div>
    </OnClickOutside>
    <digit-wheel
      v-show="spirit.point"
      class="shrink-0"
      size="4xl"
      :digit="spirit.point"
      :duration="500"
    />
    <button
      v-if="spirit.point"
      type="button"
      class="icon icon-circle-plus cursor-pointer text-green-400 disabled:cursor-default disabled:text-gray-600 disabled:opacity-50"
      aria-label="增加 1 點靈力"
      :disabled="spirit.point >= maxSpiritPoints"
      @click="spirit.point++"
    />
  </div>
</template>

<script lang="ts" setup>
import interact from 'interactjs'
import { historyDragKey } from '../utils/history-drag'
import { OnClickOutside } from '@vueuse/components'

const props = defineProps<{ pos: opponent; index: number }>()
const spref = ref()
const spirits = useSpirit()
const spirit = computed(() => spirits[props.pos][props.index]!)
const registerHistoryDrag = inject(historyDragKey, () => {})

const [show, toggle] = useToggle()
const throttleToggle = useThrottleFn(toggle, 50, false)
const delay = ['', 'delay-100', 'delay-200', 'delay-300', 'delay-400']
const transform = [
  '-translate-y-10',
  '-translate-x-10 -translate-y-10',
  '-translate-x-10',
  '-translate-x-10 translate-y-10',
  'translate-y-10',
]

const modal = () => {
  if (show.value) {
    throttleToggle()
  }
}
const assignSpirit = (i: element) => {
  spirit.value.type = i
  spirit.value.point = 2
  throttleToggle()
}
onMounted(() => {
  registerHistoryDrag(interact(unrefElement(spref)).draggable(true))
})
onBeforeUnmount(() => {
  interact(unrefElement(spref)).unset()
})
</script>
