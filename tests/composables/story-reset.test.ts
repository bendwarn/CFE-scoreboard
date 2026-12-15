import { expect, it } from 'vitest'
import { resetScoreboard } from '../../stories/support/reset'

it('resets the scoreboard between stories and preserves Storybook preferences', async () => {
  const people = usePeople()
  const health = useHealth()
  localStorage.setItem('storybook-layout', 'mobile')
  people.count = 3
  health.friend = 1
  await nextTick()
  expect(health.canUndo).toBe(true)

  resetScoreboard()
  await nextTick()
  expect(people.count).toBe(2)
  expect(health.friend).toBe(250)
  expect(health.canUndo).toBe(false)
  expect(localStorage.getItem('storybook-layout')).toBe('mobile')
})
