import type { PiniaPluginContext, Pinia } from 'pinia'

declare module 'pinia' {
  export interface PiniaCustomProperties {
    canRedo: ComputedRef<boolean>
    canUndo: ComputedRef<boolean>
    redo: () => void
    undo: () => void
    reset: () => void
    resetState: () => void
    clearHistory: () => void
  }
}

function piniaLocal(
  { store }: PiniaPluginContext,
  { parse, stringify }: typeof import('flatted'),
  persist: boolean,
) {
  const safeParse = <T>(text: string, fallback: T): T => {
    try {
      return parse(text) as T
    } catch {
      return fallback
    }
  }

  const history = useRefHistory(ref(store.$state), {
    deep: true,
    dump: stringify,
    parse(text) {
      history.batch((cancel) => {
        cancel()
        const snapshot = safeParse<Record<string, unknown> | null>(text, null)
        if (snapshot && typeof snapshot === 'object') {
          store.parse(snapshot)
        }
      })
      return store.$state
    },
  })
  if (persist) {
    useLocalStorage(store.$id, reactivePick(history, 'source', 'undoStack', 'redoStack'), {
      serializer: {
        read: (text) => safeParse(text, {}),
        write: stringify,
      },
      mergeDefaults(depositObj, rawInit) {
        if (!depositObj || typeof depositObj !== 'object') {
          return rawInit
        }

        const source =
          'source' in depositObj && depositObj.source && typeof depositObj.source === 'object'
            ? depositObj.source
            : null
        if (!source) {
          return rawInit
        }

        const undoStack =
          'undoStack' in depositObj && Array.isArray(depositObj.undoStack)
            ? depositObj.undoStack
            : []
        const redoStack =
          'redoStack' in depositObj && Array.isArray(depositObj.redoStack)
            ? depositObj.redoStack
            : []

        history.batch((cancel) => {
          cancel()
          store.parse(source)
          history.last.value = markRaw({ snapshot: stringify(store.$state), timestamp: Date.now() })
          history.undoStack.value = undoStack
          history.redoStack.value = redoStack
        })
        return rawInit
      },
    })
  }
  const { canRedo, canUndo, redo, undo } = history
  return {
    canRedo,
    canUndo,
    redo,
    undo,
    reset() {
      history.batch(() => store.$reset())
      history.clear()
    },
    resetState() {
      const before = stringify(store.$state)
      if (history.last.value.snapshot !== before) history.commit()
      history.batch((cancel) => {
        store.$reset()
        if (stringify(store.$state) === before) cancel()
      })
    },
    clearHistory() {
      history.commit()
      history.clear()
    },
  }
}

export default defineNuxtPlugin({
  name: 'scoreboard-storage',
  dependsOn: ['pinia'],
  parallel: true,
  async setup({ $pinia, $config }) {
    const serializer = await import('flatted')
    const pinia = $pinia as Pinia
    pinia.use((context) => piniaLocal(context, serializer, $config.public.persistScoreboard))
  },
})
