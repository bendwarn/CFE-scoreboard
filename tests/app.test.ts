import { mountSuspended } from '@nuxt/test-utils/runtime'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, inject, onBeforeUnmount, onMounted } from 'vue'
import GameScoreboard from '../app/components/GameScoreboard.vue'
import { historyDragKey, type HistoryDragEvent } from '../app/utils/history-drag'

const listeners = new Map<string, (event: HistoryDragEvent) => void>()
const TeamDashboardStub = defineComponent({
  setup() {
    const registerHistoryDrag = inject(historyDragKey)!
    onMounted(() => {
      registerHistoryDrag({
        on(type, listener) {
          listeners.set(type, listener)
        },
      })
    })
    onBeforeUnmount(() => listeners.clear())
  },
  template: '<div />',
})

describe('app undo/redo drag flow', () => {
  beforeEach(() => {
    listeners.clear()
    localStorage.clear()
    usePeople().reset()
    useHealth().reset()
  })

  it('gates history by availability and restores a preview when returning to the center', async () => {
    const hp = useHealth()
    const undoSpy = vi.spyOn(hp, 'undo')
    const redoSpy = vi.spyOn(hp, 'redo')
    const wrapper = await mountSuspended(GameScoreboard, {
      props: { buildVersion: 'test' },
      global: {
        stubs: {
          CalculatorDialog: { template: '<dialog />' },
          TeamDashboard: TeamDashboardStub,
          TheField: { template: '<div />' },
          GameSettings: { template: '<div />' },
        },
      },
    })

    const target = document.createElement('div')
    target.classList.add('hp')
    const event = { interaction: {}, target, clientX: 0 }
    listeners.get('dragstart')!(event)
    listeners.get('dragmove')!(event)
    expect(undoSpy).not.toHaveBeenCalled()
    listeners.get('dragend')!(event)

    hp.enemy--
    await nextTick()
    listeners.get('dragstart')!(event)
    listeners.get('dragmove')!(event)
    expect(undoSpy).toHaveBeenCalledTimes(1)
    listeners.get('dragmove')!({ ...event, clientX: -20 })
    expect(undoSpy).toHaveBeenCalledTimes(1)
    listeners.get('dragmove')!({ ...event, clientX: window.innerWidth / 2 })
    expect(redoSpy).toHaveBeenCalledTimes(1)
    listeners.get('dragend')!(event)
    wrapper.unmount()
    expect(listeners.size).toBe(0)
  })
})
