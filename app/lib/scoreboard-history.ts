import type { PiniaPluginContext } from 'pinia'

type Snapshot = Record<string, unknown>
type HistoryRecord = { snapshot: string; timestamp: number }

function isSnapshot(value: unknown): value is Snapshot {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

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

export function scoreboardHistory(
  { store }: PiniaPluginContext,
  { parse, stringify }: typeof import('flatted'),
  persist: boolean,
) {
  if (typeof store.parse !== 'function') return

  function readSnapshot(text: string): Snapshot | undefined {
    try {
      const value: unknown = parse(text)
      if (isSnapshot(value)) return value
    } catch {
      return undefined
    }
  }

  function readHistory(entries: unknown): HistoryRecord[] {
    if (!Array.isArray(entries)) return []
    return entries.filter((entry: unknown): entry is HistoryRecord => {
      if (
        !isSnapshot(entry) ||
        typeof entry.snapshot !== 'string' ||
        typeof entry.timestamp !== 'number' ||
        !Number.isFinite(entry.timestamp)
      ) {
        return false
      }

      const snapshot = readSnapshot(entry.snapshot)
      if (!snapshot) return false
      return typeof store.canRestore === 'function'
        ? store.canRestore(snapshot)
        : Object.keys(snapshot).some((key) => Object.hasOwn(store.$state, key))
    })
  }

  const history = useRefHistory(ref(store.$state), {
    deep: true,
    dump: stringify,
    parse(text) {
      history.batch((cancel) => {
        cancel()
        const snapshot = readSnapshot(text)
        if (snapshot) store.parse(snapshot)
      })
      return store.$state
    },
  })
  if (persist) {
    const saved = reactivePick(history, 'source', 'undoStack', 'redoStack')
    useLocalStorage(store.$id, saved, {
      // Read the stores together on startup. The team size determines other stores' slots.
      listenToStorageChanges: false,
      serializer: {
        read(text) {
          const payload = readSnapshot(text)
          if (payload && isSnapshot(payload.source)) {
            const source = payload.source
            history.batch((cancel) => {
              cancel()
              store.parse(source)
              history.last.value = markRaw({
                snapshot: stringify(store.$state),
                timestamp: Date.now(),
              })
              history.undoStack.value = readHistory(payload.undoStack)
              history.redoStack.value = readHistory(payload.redoStack)
            })
          }
          return saved
        },
        write: stringify,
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
