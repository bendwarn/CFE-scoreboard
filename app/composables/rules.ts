import { times, constant, toPlainObject, each } from 'lodash-es'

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
  summoned: boolean[][]
}
interface spiritRecord {
  type: element
  point: Ref<number>
}

export const peopleLimits = Object.freeze({ min: 1, max: 10 })

export const usePeople = defineStore('people', {
  state: () => {
    return { count: useClamp(2, peopleLimits.min, peopleLimits.max) }
  },
  actions: {
    parse(lsValue: any) {
      this.count = lsValue.count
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
    parse(lsValue: any) {
      this.enemy = lsValue.enemy
      this.friend = lsValue.friend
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
    parse(lsValue: any) {
      each(this.enemy, (_, i) => {
        this.enemy[+i] = lsValue.enemy?.[i] ?? 0
      })
      each(this.friend, (_, i) => {
        this.friend[+i] = lsValue.friend?.[i] ?? 0
      })
    },
  },
})

const starSlots = (count: number, saved: boolean[][] = []) =>
  Array.from({ length: count }, (_, i) => saved[i] ?? times(5, constant(false)))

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
      if (this[opponent[pos]].type != type && this[pos].type != type) {
        this[pos].summoned[index]![type] = true
        this[pos].type = type
        if (element[type] == bane[this[opponent[pos]].type ?? type]) {
          this[opponent[pos]].type = undefined
        }
      }
    },
    parse(lsValue: any) {
      const { count } = usePeople()
      this.enemy.type = lsValue.enemy.type
      this.enemy.summoned = starSlots(count, lsValue.enemy.summoned)
      this.friend.type = lsValue.friend.type
      this.friend.summoned = starSlots(count, lsValue.friend.summoned)
    },
  },
})

export const useField = defineStore('field', {
  state: () => ({
    field: null as element | null,
  }),
  actions: {
    parse(lsValue: any) {
      this.field = lsValue.field
    },
  },
})

export const useSpirit = defineStore('spirit', {
  state: () => {
    const people = usePeople()
    const enemy: spiritRecord[] = Array.from({ length: people.count }, () => ({
      point: useClamp(0, 0, 6),
      type: 0,
    }))
    const friend: spiritRecord[] = Array.from({ length: people.count }, () => ({
      point: useClamp(0, 0, 6),
      type: 0,
    }))
    return { enemy, friend }
  },
  actions: {
    parse(lsValue: any) {
      for (const pos of ['enemy', 'friend'] as const) {
        this[pos].forEach((spirit, i) => {
          const saved = lsValue[pos]?.[i]
          spirit.type = saved?.type ?? element.metal
          spirit.point = saved?.point ?? 0
        })
      }
    },
  },
})
