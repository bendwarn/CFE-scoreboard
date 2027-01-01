import { beforeEach, describe, it, expect } from 'vitest'
import { parse, stringify } from 'flatted'

describe('localstorage', () => {
  beforeEach(() => {
    const pinia = useNuxtApp().$pinia
    usePeople().$dispose()
    delete pinia.state.value.people
    localStorage.clear()
  })

  const checkLocal = (name: string) => {
    return parse(localStorage.getItem(name)!)
  }

  it('should have localStorage', async () => {
    const p = usePeople()
    expect(p.count).toBe(2)
    expect(checkLocal('people')).toHaveProperty('source.count', p.count)
    p.count++
    await nextTick()
    expect(checkLocal('people')).toHaveProperty('undoStack[0].snapshot', '[{"count":2}]')
  })
  it.each(['3', 2.5, null])('ignores an invalid saved player count of %j', (count) => {
    localStorage.setItem('people', stringify({ source: { count } }))
    expect(usePeople().count).toBe(2)
  })

  it('should recover from localStorage', async () => {
    localStorage.setItem(
      'people',
      stringify({
        source: { count: 3 },
        undoStack: [{ snapshot: stringify({ count: 2 }), timestamp: 1708422189454 }],
        redoStack: [],
      }),
    )
    const p = usePeople()
    expect(p.count).toBe(3)
    expect(p.canUndo).toBe(true)
    p.undo()
    await nextTick()
    expect(p.count).toBe(2)
    expect(checkLocal('people')).toHaveProperty('source.count', 2)
  })

  it('skips damaged entries in both stacks and keeps the valid steps in order', async () => {
    const step = (count: number) => ({ snapshot: stringify({ count }), timestamp: count })
    const damaged = [
      null,
      { snapshot: 'bad flatted', timestamp: 1 },
      { snapshot: stringify([]), timestamp: 2 },
      { snapshot: stringify({ count: '3' }), timestamp: 3 },
      { snapshot: stringify({ count: 4 }), timestamp: '4' },
    ]
    localStorage.setItem(
      'people',
      stringify({
        source: { count: 5 },
        undoStack: [...damaged, step(4), damaged[0], step(3)],
        redoStack: [...damaged, step(6), damaged[0], step(7)],
      }),
    )

    const people = usePeople()
    for (const count of [6, 7]) {
      expect(people.canRedo).toBe(true)
      people.redo()
      expect(people.count).toBe(count)
    }
    expect(people.canRedo).toBe(false)
    for (const count of [6, 5, 4, 3]) {
      expect(people.canUndo).toBe(true)
      people.undo()
      expect(people.count).toBe(count)
    }
    expect(people.canUndo).toBe(false)
    await nextTick()
    expect(checkLocal('people')).toMatchObject({
      source: { count: 3 },
      undoStack: [],
      redoStack: [
        step(4),
        { snapshot: stringify({ count: 5 }), timestamp: expect.any(Number) },
        step(6),
        step(7),
      ],
    })
  })
})
