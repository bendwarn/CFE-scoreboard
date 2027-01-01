<template>
  <div
    class="field z-0 h-16 w-16 touch-none rounded-xl border-2 border-black text-5xl shadow-xl transition duration-500"
    :class="bg"
    ref="fieldref"
  >
    <div class="h-full w-full" :class="text" @click="clickIcon">
      <span v-if="font" class="icon" :class="font" />
    </div>
    <div :class="{ 'element-menu-open': show }">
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
          class="element-menu-option absolute left-0 z-10 h-16 w-16 rounded-xl"
          :class="[elementBG[i], elementStroke[i], transform[i]]"
          :style="{ '--option-delay': `${i * 100}ms` }"
          @click="assignField(i)"
        >
          <span class="icon" :class="fontmap[i]" />
        </div>
      </transition-group>
    </div>
  </div>
</template>

<script setup lang="ts">
import { isNil } from 'lodash-es'
import interact from 'interactjs'
import { historyDragKey } from '../utils/history-drag'

const fontmap = [
  'icon-tiger',
  'icon-phoenix',
  'icon-water',
  'icon-mountain',
  'icon-dragon',
  '',
]
const fieldref = ref()
const registerHistoryDrag = inject(historyDragKey, () => {})
const field = useField()
const { show, toggle, close } = useElementMenu()
onClickOutside(fieldref, close)
const font = computed(() => fontmap[field.field ?? 5])
const bg = computed(() => elementBG[field.field ?? 5])
const text = computed(() => elementStroke[field.field ?? 5])
const transform = [
  '-translate-y-16',
  '-translate-x-16 -translate-y-16',
  '-translate-x-16',
  '-translate-x-16 translate-y-16',
  'translate-y-16',
]

const clickIcon = () => {
  if (!isNil(field.field)) {
    field.field = null
  } else {
    toggle()
  }
}
const assignField = (i: element) => {
  field.field = i
  close()
}
onMounted(() => {
  const target = interact(unrefElement(fieldref)).draggable(true)
  registerHistoryDrag(target)
})
onBeforeUnmount(() => {
  interact(unrefElement(fieldref)).unset()
})
</script>
