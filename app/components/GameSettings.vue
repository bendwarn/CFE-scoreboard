<template>
  <button
    v-bind="$attrs"
    type="button"
    class="gear grid h-16 w-16 touch-manipulation cursor-pointer place-items-center rounded-xl border-2 border-black bg-orange-300 text-5xl shadow-lg hover:bg-orange-400 focus-visible:ring-2 focus-visible:ring-orange-800"
    aria-label="對戰設定"
    aria-haspopup="dialog"
    @click="menu?.showModal()"
  >
    <span class="icon icon-gear" aria-hidden="true" />
  </button>

  <dialog
    ref="menu"
    :aria-labelledby="titleId"
    class="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-xs overflow-y-auto rounded-2xl border-2 border-black bg-amber-50 p-0 text-gray-900 shadow-xl backdrop:bg-black/40"
    @click.self="closeMenu"
  >
    <section class="p-5">
      <header class="mb-5 flex items-center justify-between gap-3">
        <h2 :id="titleId" class="m-0 text-xl font-bold">對戰設定</h2>
        <button
          type="button"
          autofocus
          class="min-h-11 cursor-pointer rounded-lg px-3 text-sm font-medium hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-orange-800"
          @click="closeMenu"
        >
          關閉
        </button>
      </header>

      <p class="m-0 font-medium">每隊人數</p>
      <div class="mt-2 grid grid-cols-[3rem_1fr_3rem] gap-3">
        <button
          type="button"
          aria-label="減少人數"
          :disabled="people.count <= peopleLimits.min"
          class="h-12 cursor-pointer rounded-lg border border-amber-700 bg-amber-100 text-2xl enabled:hover:bg-amber-200 focus-visible:ring-2 focus-visible:ring-orange-800 disabled:cursor-default disabled:opacity-40"
          @click="changePeople(-1)"
        >
          −
        </button>
        <output aria-label="每隊人數" class="text-lg font-semibold tabular-nums">
          {{ people.count }} 人
        </output>
        <button
          type="button"
          aria-label="增加人數"
          :disabled="people.count >= peopleLimits.max"
          class="h-12 cursor-pointer rounded-lg border border-amber-700 bg-amber-100 text-2xl enabled:hover:bg-amber-200 focus-visible:ring-2 focus-visible:ring-orange-800 disabled:cursor-default disabled:opacity-40"
          @click="changePeople(1)"
        >
          +
        </button>
      </div>
      <p class="mt-2 mb-5 text-sm text-gray-700">調整人數會初始化局面。</p>

      <fieldset class="m-0 mb-5 grid grid-cols-2 gap-2 border-0 p-0">
        <legend class="mb-2 px-0 font-medium">數字輸入</legend>
        <label>
          <input
            v-model="quickCalculator"
            type="radio"
            :name="titleId"
            :value="false"
            class="peer sr-only"
          />
          <span :class="modeClass">一般計算機</span>
        </label>
        <label>
          <input
            v-model="quickCalculator"
            type="radio"
            :name="titleId"
            :value="true"
            class="peer sr-only"
          />
          <span :class="modeClass">快捷模式</span>
        </label>
      </fieldset>

      <div class="grid grid-cols-1 gap-2">
        <button
          type="button"
          class="min-h-11 w-full cursor-pointer rounded-lg border border-amber-700 px-4 font-medium text-amber-900 hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-orange-800 focus-visible:ring-offset-2"
          @click="clearHistory"
        >
          清空歷史
        </button>
        <button
          type="button"
          class="min-h-11 w-full cursor-pointer rounded-lg bg-red-700 px-4 font-medium text-white hover:bg-red-800 focus-visible:ring-2 focus-visible:ring-red-800 focus-visible:ring-offset-2"
          @click="initializePosition"
        >
          初始化局面
        </button>
      </div>
      <footer class="mt-4 text-center text-xs text-gray-600">
        版本 {{ buildVersion }}
      </footer>
    </section>
  </dialog>
</template>

<script lang="ts" setup>
import { peopleLimits } from '../composables/rules'
import { allreset, clearAllHistory } from '../composables/utils'

defineProps<{ buildVersion: string }>()
const quickCalculator = defineModel<boolean>('quickCalculator', { default: false })

const people = usePeople()
const menu = ref<HTMLDialogElement>()
const titleId = useId()
const modeClass =
  'grid min-h-11 cursor-pointer place-items-center rounded-lg border border-amber-700 px-2 text-center text-sm font-medium text-amber-950 hover:bg-amber-100 peer-checked:bg-amber-200 peer-focus-visible:ring-2 peer-focus-visible:ring-orange-800'

const closeMenu = () => menu.value?.close()

const changePeople = (delta: -1 | 1) => {
  const previous = people.count
  people.count += delta
  if (people.count !== previous) allreset()
}

const initializePosition = () => {
  allreset()
  closeMenu()
}

const clearHistory = () => {
  clearAllHistory()
  closeMenu()
}
</script>
