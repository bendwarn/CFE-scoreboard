import { expect, it } from 'vitest'
import { openScoreboard } from './scoreboard'

it('moves the summoning player’s star to the center and can break and undo it', async () => {
  const page = await openScoreboard()
  await page.setViewportSize({ width: 320, height: 568 })
  const ring = page.getByRole('group', { name: '個人星辰' }).last()
  const fire = ring.getByRole('button', { name: '火行星辰', exact: true })
  const water = ring.getByRole('button', { name: '水行星辰', exact: true })
  const teamStar = ring.getByRole('button', { name: '破星，火行隊伍星辰' })

  await water.click({ trial: true })
  const waterPosition = (await water.boundingBox())!
  await fire.click()
  await teamStar.waitFor()
  const currentWaterPosition = (await water.boundingBox())!
  for (const dimension of ['x', 'y', 'width', 'height'] as const) {
    expect(currentWaterPosition[dimension]).toBeCloseTo(waterPosition[dimension], 0)
  }
  expect(await page.getByRole('button', { name: /^破星/ }).count()).toBe(1)
  await expect
    .poll(
      async () => {
        const orbit = (await ring.boundingBox())!
        const star = (await teamStar.boundingBox())!
        return Math.hypot(
          orbit.x + orbit.width / 2 - star.x - star.width / 2,
          orbit.y + orbit.height / 2 - star.y - star.height / 2,
        )
      },
      { timeout: 3000 },
    )
    .toBeLessThan(2)

  await page.reload()
  await teamStar.click()
  await fire.waitFor()
  expect(await fire.getAttribute('aria-pressed')).toBe('true')

  const orbit = (await ring.boundingBox())!
  const y = orbit.y + orbit.height / 2
  await page.mouse.move(orbit.x + orbit.width / 2, y)
  await page.mouse.down()
  await page.mouse.move(5, y, { steps: 20 })
  await page.mouse.move(-20, y)
  await page.mouse.up()
  await teamStar.waitFor()
})

it('clears the held star’s summon mark while retaining the active team star', async () => {
  const page = await openScoreboard()
  await page.setViewportSize({ width: 320, height: 568 })
  const ring = page.getByRole('group', { name: '個人星辰' }).last()
  const fire = ring.getByRole('button', { name: '火行星辰', exact: true })
  const water = ring.getByRole('button', { name: '水行星辰', exact: true })
  const teamFire = ring.getByRole('button', { name: '破星，火行隊伍星辰' })
  const teamWater = ring.getByRole('button', { name: '破星，水行隊伍星辰' })

  await fire.click()
  await teamFire.click()
  expect(await fire.getAttribute('aria-pressed')).toBe('true')
  expect(await fire.getByText('✓', { exact: true }).isVisible()).toBe(true)
  await water.click()

  await fire.click({ delay: 650 })
  expect(await fire.getAttribute('aria-pressed')).toBe('false')
  expect(await fire.getByText('✓', { exact: true }).isVisible()).toBe(false)
  expect(await teamWater.isVisible()).toBe(true)

  await teamWater.click()
  expect(await water.getAttribute('aria-pressed')).toBe('true')
  await water.click()
  expect(await teamWater.getByText('✓', { exact: true }).isVisible()).toBe(true)
  await teamWater.click({ delay: 650 })
  expect(await teamWater.isVisible()).toBe(true)
  expect(await teamWater.getByText('✓', { exact: true }).isVisible()).toBe(false)

  await teamWater.click()
  expect(await water.getAttribute('aria-pressed')).toBe('false')
})
