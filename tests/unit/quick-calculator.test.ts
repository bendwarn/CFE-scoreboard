import { describe, expect, it } from 'vitest'
import {
  calculateCardPoints,
  parseCustomPoints,
  type CardLevel,
} from '../../app/lib/quick-calculator'

describe('quick calculator card points', () => {
  it.each([
    { levels: [4, 4, 3], points: 33 },
    { levels: [1, 1, 5, 5], points: 48 },
    { levels: [3], points: 7 },
    { levels: [], points: null },
  ] satisfies { levels: CardLevel[]; points: number | null }[])(
    'uses the default calculation for $levels',
    ({ levels, points }) => {
      expect(calculateCardPoints(levels, null, false)).toBe(points)
    },
  )

  it('applies a manual multiplier to the card base', () => {
    expect(calculateCardPoints([3], 2, false)).toBe(14)
    expect(calculateCardPoints([4, 4, 3], 8, false)).toBe(88)
  })

  it('rounds up after halving the multiplied points', () => {
    expect(calculateCardPoints([4, 4, 3], null, true)).toBe(17)
    expect(calculateCardPoints([3], 2, true)).toBe(7)
  })
})

describe('quick calculator custom points', () => {
  it('parses a whole number as the exact point amount', () => {
    expect(parseCustomPoints('45')).toBe(45)
    expect(parseCustomPoints('0')).toBe(0)
  })

  it.each(['', '1.5', '-4', '1e2', '2+3', '9007199254740992'])(
    'rejects an invalid point amount %j',
    (input) => {
      expect(parseCustomPoints(input)).toBeNull()
    },
  )
})
