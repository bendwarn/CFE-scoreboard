import { toPlainObject, each } from 'lodash-es'

export enum element {
  metal,
  fire,
  water,
  earth,
  wood,
}
export enum opponent {
  enemy = 'friend',
  friend = 'enemy',
}
export enum bane {
  fire,
  water,
  earth,
  wood,
  metal,
}
interface shieldRecord {
  [_: number]: number
}
interface starRecord {
  type?: element
  summoner?: number
  summoned: boolean[][]
}
interface spiritRecord {
  type: element
  point: Ref<number>
}

export const peopleLimits = Object.freeze({ min: 1, max: 10 })

// History checks the outer object. Fields from older or damaged saves may be missing.
type Snapshot = Record<string, unknown>
const sides = ['enemy', 'friend'] as const
const isRecord = (value: unknown): value is Snapshot =>
  typeof value === 'object' && value !== null
const readSlot = (slots: unknown, index: number | string) =>
  isRecord(slots) ? slots[index] : undefined
const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)
const isPlayerCount = (value: unknown): value is number =>
  isNumber(value) && Number.isInteger(value)
const isElement = (value: unknown): value is element =>
  isNumber(value) && element[value] !== undefined
const isField = (value: unknown): value is element | null =>
  value === null || isElement(value)

export const usePeople = defineStore('people', {
  state: () => {
    return { count: useClamp(2, peopleLimits.min, peopleLimits.max) }
  },
  actions: {
    canRestore(saved: Snapshot) {
      return isPlayerCount(saved.count)
    },
    parse(saved: Snapshot) {
      if (isPlayerCount(saved.count)) this.count = saved.count
    },
  },
})

export const useHealth = defineStore('health', {
  state: () => {
    const people = usePeople()
    const hplimit = 150 + people.count * 50
    return {
      enemy: useClamp(hplimit, 0, hplimit),
      friend: useClamp(hplimit, 0, hplimit),
    }
  },
  actions: {
    swap() {
      ;[this.enemy, this.friend] = [this.friend, this.enemy]
    },
    canRestore(saved: Snapshot) {
      return sides.some((side) => isNumber(saved[side]))
    },
    parse(saved: Snapshot) {
      for (const side of sides) {
        const hp = saved[side]
        if (isNumber(hp)) this[side] = hp
      }
    },
  },
})

export const useShield = defineStore('shield', {
  state: () => {
    const people = usePeople()
    const hplimit = 150 + people.count * 50
    return {
      enemy: toPlainObject(
        Array.from({ length: people.count }, () => useClamp(0, 0, hplimit)),
      ) as shieldRecord,
      friend: toPlainObject(
        Array.from({ length: people.count }, () => useClamp(0, 0, hplimit)),
      ) as shieldRecord,
    }
  },
  actions: {
    canRestore(saved: Snapshot) {
      return sides.some((side) => {
        const slots = saved[side]
        return isRecord(slots) && Object.values(slots).some(isNumber)
      })
    },
    parse(saved: Snapshot) {
      for (const side of sides) {
        each(this[side], (_, i) => {
          const value = readSlot(saved[side], i)
          this[side][+i] = isNumber(value) ? value : 0
        })
      }
    },
  },
})

const starSlots = (count: number, saved?: unknown) =>
  Array.from({ length: count }, (_, i) => {
    const row = readSlot(saved, i)
    return Array.from({ length: 5 }, (_, j) => readSlot(row, j) === true)
  })

export const useStar = defineStore('star', {
  state: () => {
    const people = usePeople()
    const enemy: starRecord = {
      summoned: starSlots(people.count),
    }
    const friend: starRecord = {
      summoned: starSlots(people.count),
    }
    return { enemy, friend }
  },
  actions: {
    toggle(pos: opponent, index: number, type: element) {
      if (this[opponent[pos]].type !== type && this[pos].type !== type) {
        this[pos].summoned[index]![type] = true
        this[pos].type = type
        this[pos].summoner = index
        if (element[type] === bane[this[opponent[pos]].type ?? type]) {
          this.breakStar(opponent[pos])
        }
      }
    },
    breakStar(pos: opponent) {
      this[pos].type = undefined
      this[pos].summoner = undefined
    },
    clearSummoned(pos: opponent, index: number, type: element) {
      const summoned = this[pos].summoned[index]
      if (summoned) summoned[type] = false
    },
    canRestore(saved: Snapshot) {
      return sides.some((side) => {
        const star = saved[side]
        return isRecord(star) && (isElement(star.type) || isRecord(star.summoned))
      })
    },
    parse(saved: Snapshot) {
      const { count } = usePeople()
      for (const side of sides) {
        const star = saved[side]
        if (!isRecord(star)) continue

        const type = isElement(star.type) ? star.type : undefined
        const summoned = starSlots(count, star.summoned)
        const index = star.summoner
        const summoner =
          isNumber(index) && Number.isInteger(index) && index >= 0 && index < count
            ? index
            : undefined

        this[side].type = type
        this[side].summoned = summoned
        this[side].summoner =
          type === undefined
            ? undefined
            : (summoner ??
              Math.max(
                0,
                summoned.findIndex((row) => row[type]),
              ))
      }
    },
  },
})

export const useField = defineStore('field', {
  state: () => ({
    field: null as element | null,
  }),
  actions: {
    canRestore(saved: Snapshot) {
      return isField(saved.field)
    },
    parse(saved: Snapshot) {
      if (isField(saved.field)) this.field = saved.field
    },
  },
})

// https://www.cfecards.org/rule/latest/jing-ling
export const maxSpiritPoints = 6

export const spiritSkills = {
  [element.metal]: [
    { name: '飛刃', cost: 2 },
    { name: '劍雨', cost: 6 },
  ],
  [element.fire]: [
    { name: '螢光', cost: 1 },
    { name: '絢爛', cost: 3 },
  ],
  [element.water]: [
    { name: '川流', cost: 1 },
    { name: '浩瀚', cost: 3 },
  ],
  [element.earth]: [
    { name: '石盾', cost: 2 },
    { name: '岩壁', cost: 6 },
  ],
  [element.wood]: [
    { name: '芬芳', cost: 2 },
    { name: '綻放', cost: 6 },
  ],
} as const

export const useSpirit = defineStore('spirit', {
  state: () => {
    const people = usePeople()
    const enemy: spiritRecord[] = Array.from({ length: people.count }, () => ({
      point: useClamp(0, 0, maxSpiritPoints),
      type: 0,
    }))
    const friend: spiritRecord[] = Array.from({ length: people.count }, () => ({
      point: useClamp(0, 0, maxSpiritPoints),
      type: 0,
    }))
    return { enemy, friend }
  },
  actions: {
    useSkill(pos: opponent, index: number, skillIndex: number) {
      const spirit = this[pos][index]!
      const skill = spiritSkills[spirit.type][skillIndex]
      if (skill && spirit.point >= skill.cost) spirit.point -= skill.cost
    },
    canRestore(saved: Snapshot) {
      return sides.some((side) => {
        const slots = saved[side]
        return (
          isRecord(slots) &&
          Object.values(slots).some(
            (entry) =>
              isRecord(entry) && (isElement(entry.type) || isNumber(entry.point)),
          )
        )
      })
    },
    parse(saved: Snapshot) {
      for (const side of sides) {
        this[side].forEach((spirit, i) => {
          const entry = readSlot(saved[side], i)
          const { type, point } = isRecord(entry) ? entry : {}
          spirit.type = isElement(type) ? type : element.metal
          spirit.point = isNumber(point) ? point : 0
        })
      }
    },
  },
})
