<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    class="fixed inset-0 m-auto max-h-[calc(100dvh-1rem)] w-[calc(100vw-2rem)] max-w-72 overflow-y-auto rounded-2xl border border-stone-300 bg-amber-50 p-0 text-stone-900 shadow-xl backdrop:bg-black/40"
    @click.self="close"
  >
    <form class="grid gap-3 p-3" @submit.prevent="confirm">
      <header class="flex items-center justify-between gap-2">
        <h3 :id="titleId" class="m-0 text-lg font-bold">自訂點數</h3>
        <button
          type="button"
          autofocus
          class="min-h-11 cursor-pointer rounded-lg px-2 text-sm hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-amber-800"
          @click="close"
        >
          取消
        </button>
      </header>
      <output
        aria-label="輸入的點數"
        class="min-h-11 rounded-lg border border-stone-300 bg-white px-3 py-2 text-right text-2xl leading-none font-semibold break-all tabular-nums"
      >
        {{ draft || '—' }}
      </output>
      <p v-if="invalid" role="alert" class="m-0 text-sm text-red-800">
        點數超出可輸入範圍
      </p>
      <div class="grid grid-cols-3 gap-2">
        <button
          v-for="digit in 9"
          :key="digit"
          type="button"
          :class="keyClass"
          class="text-xl"
          @click="appendDigit(digit)"
        >
          {{ digit }}
        </button>
        <button type="button" :class="keyClass" :disabled="!draft" @click="draft = ''">
          清除
        </button>
        <button type="button" :class="keyClass" class="text-xl" @click="appendDigit(0)">
          0
        </button>
        <button
          type="button"
          :class="keyClass"
          aria-label="退格"
          :disabled="!draft"
          @click="draft = draft.slice(0, -1)"
        >
          ⌫
        </button>
      </div>
      <button
        type="submit"
        :disabled="invalid"
        class="min-h-11 cursor-pointer rounded-lg bg-amber-800 font-semibold text-white enabled:hover:bg-amber-900 focus-visible:ring-2 focus-visible:ring-amber-800 focus-visible:ring-offset-2 disabled:cursor-default disabled:opacity-45"
      >
        確認
      </button>
    </form>
  </dialog>
</template>

<script setup lang="ts">
import { parseCustomPoints } from '../lib/quick-calculator'

const points = defineModel<number | null>({ required: true })
const dialog = ref<HTMLDialogElement>()
const titleId = useId()
const draft = ref('')
const parsedDraft = computed(() => parseCustomPoints(draft.value))
const invalid = computed(() => draft.value !== '' && parsedDraft.value === null)
const keyClass =
  'min-h-12 touch-manipulation cursor-pointer rounded-lg border border-stone-300 bg-white font-semibold enabled:hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-amber-800 disabled:cursor-default disabled:opacity-45'

function open(initialPoints: number | null) {
  draft.value = initialPoints === null ? '' : String(initialPoints)
  dialog.value?.showModal()
}

function close() {
  dialog.value?.close()
}

function appendDigit(digit: number) {
  draft.value = (draft.value === '0' ? '' : draft.value) + digit
}

function confirm() {
  if (invalid.value) return
  points.value = parsedDraft.value
  close()
}

defineExpose({ open })
</script>
