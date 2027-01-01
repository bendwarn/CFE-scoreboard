import { beforeEach, describe, expect, it } from 'vitest'
import {
  element,
  useField,
  useHealth,
  usePeople,
  useShield,
  useSpirit,
  useStar,
} from '../../app/composables/rules'
import type { opponent } from '../../app/composables/rules'

describe('rules stores', () => {
  beforeEach(() => {
    localStorage.clear()
    const people = usePeople()
    people.reset()
    people.count = 2
    useStar().reset()
    useSpirit().reset()
  })

  it('useStar.toggle should set summon and block duplicate pick', () => {
    const star = useStar()

    star.toggle('enemy' as opponent, 0, element.fire)
    expect(star.enemy.type).toBe(element.fire)
    expect(star.enemy.summoner).toBe(0)
    expect(star.enemy.summoned[0]![element.fire]).toBe(true)

    star.toggle('friend' as opponent, 0, element.fire)
    expect(star.friend.type).toBeUndefined()
    expect(star.friend.summoned[0]![element.fire]).toBe(false)
  })

  it('useStar.toggle should clear opponent type when element is countered', () => {
    const star = useStar()

    star.toggle('enemy' as opponent, 0, element.fire)
    star.toggle('friend' as opponent, 0, element.water)

    expect(star.friend.type).toBe(element.water)
    expect(star.enemy.type).toBeUndefined()
    expect(star.enemy.summoner).toBeUndefined()
  })

  it('restores the summoning slot from current and older star saves', () => {
    const star = useStar()
    star.parse({
      enemy: { type: element.fire, summoned: [[], [false, true]] },
      friend: { type: element.earth, summoner: 1, summoned: [[], []] },
    })

    expect(star.enemy.summoner).toBe(1)
    expect(star.friend.summoner).toBe(1)
    star.breakStar('enemy' as opponent)
    expect(star.enemy.type).toBeUndefined()
    expect(star.enemy.summoner).toBeUndefined()
    expect(star.enemy.summoned[1]![element.fire]).toBe(true)
  })

  it('useSpirit.parse should keep point clamped and reactive after parse', () => {
    const spirit = useSpirit()
    spirit.parse({
      enemy: [
        { type: element.wood, point: 99 },
        { type: element.fire, point: -3 },
      ],
      friend: [
        { type: element.earth, point: 5 },
        { type: element.water, point: 1 },
      ],
    })

    expect(spirit.enemy[0]!.type).toBe(element.wood)
    expect(spirit.enemy[0]!.point).toBe(6)
    expect(spirit.enemy[1]!.point).toBe(0)

    spirit.enemy[0]!.point++
    spirit.enemy[1]!.point--
    expect(spirit.enemy[0]!.point).toBe(6)
    expect(spirit.enemy[1]!.point).toBe(0)
  })

  it.each([
    [element.metal, 2, 6],
    [element.fire, 1, 3],
    [element.water, 1, 3],
    [element.earth, 2, 6],
    [element.wood, 2, 6],
  ])('charges spirit %i only when it can pay the skill cost', (type, first, second) => {
    const spirits = useSpirit()
    const side = 'friend' as opponent
    const spirit = spirits[side][1]!
    spirit.type = type
    spirit.point = second
    spirits.useSkill(side, 1, 0)
    expect(spirit.point).toBe(second - first)

    spirits.useSkill(side, 1, 1)
    expect(spirit.point).toBe(second - first)

    spirit.point = second
    spirits.useSkill(side, 1, 1)
    expect(spirit.point).toBe(0)
  })

  it('keeps valid values when saved health, shields or field data are damaged', () => {
    const hp = useHealth()
    hp.reset()
    hp.parse({ enemy: '50', friend: 180 })
    expect(hp.enemy).toBe(250)
    expect(hp.friend).toBe(180)

    const shield = useShield()
    shield.parse({ enemy: { 0: 25, 1: 'broken' } })
    expect(shield.enemy).toMatchObject({ 0: 25, 1: 0 })

    const field = useField()
    field.parse({ field: element.metal })
    field.parse({ field: 99 })
    expect(field.field).toBe(element.metal)
    field.parse({ field: null })
    expect(field.field).toBeNull()
  })

  it('restores valid star and spirit slots without trusting malformed entries', () => {
    const star = useStar()
    star.parse({ enemy: { type: 99, summoned: [[true, 'false'], null] } })
    expect(star.enemy.type).toBeUndefined()
    expect(star.enemy.summoned).toEqual([
      [true, false, false, false, false],
      [false, false, false, false, false],
    ])

    const spirit = useSpirit()
    spirit.parse({
      friend: [
        { type: 'fire', point: 3 },
        { type: element.wood, point: '5' },
      ],
    })
    expect(spirit.friend).toMatchObject([
      { type: element.metal, point: 3 },
      { type: element.wood, point: 0 },
    ])
  })

  it('replays older positions using the current team size', async () => {
    const shield = useShield()
    const star = useStar()
    const spirit = useSpirit()
    shield.reset()
    shield.enemy[0] = 25
    star.toggle('enemy' as opponent, 1, element.fire)
    spirit.enemy[0]!.point = 3
    await nextTick()

    usePeople().count = 3
    allreset()
    shield.undo()
    star.undo()
    spirit.undo()

    expect(shield.enemy).toMatchObject({ 0: 25, 1: 0, 2: 0 })
    expect(star.enemy.summoner).toBe(1)
    expect(star.enemy.summoned).toHaveLength(3)
    expect(star.enemy.summoned[1]![element.fire]).toBe(true)
    expect(star.enemy.summoned[2]).toEqual([false, false, false, false, false])
    expect(spirit.enemy.map(({ point }) => point)).toEqual([3, 0, 0])
  })
})
