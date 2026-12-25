import type { InjectionKey } from 'vue'

export interface HistoryDragEvent {
  interaction: object
  target: Element
  clientX: number
}

interface HistoryDragTarget {
  on(
    type: 'dragstart' | 'dragmove' | 'dragend',
    listener: (event: HistoryDragEvent) => void,
  ): void
}

export const historyDragKey: InjectionKey<(target: HistoryDragTarget) => void> =
  Symbol('historyDrag')
