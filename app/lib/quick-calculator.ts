export const cardLevels = [1, 2, 3, 4, 5] as const
export const multipliers = [2, 3, 4, 5, 6, 8, 12] as const

export type CardLevel = (typeof cardLevels)[number]
export type Multiplier = (typeof multipliers)[number]

export function calculateCardPoints(
  levels: readonly CardLevel[],
  multiplier: Multiplier | null,
  halve: boolean,
): number | null {
  if (!levels.length) return null

  const singleCardBonus = levels.length === 1 ? 4 : 0
  const sum = levels.reduce((total, level) => total + level, singleCardBonus)
  const points = sum * (multiplier ?? levels.length)
  return halve ? Math.ceil(points / 2) : points
}

export function parseCustomPoints(input: string): number | null {
  const digits = input.trim()
  if (!/^\d+$/.test(digits)) return null

  const points = Number(digits)
  return Number.isSafeInteger(points) ? points : null
}
