import { describe, expect, it } from 'vitest'
import { openScoreboard } from './scoreboard'

describe('calculator e2e', () => {
  it.each(['online', 'offline'])('computes hp on first use while %s', async (mode) => {
    const page = await openScoreboard()
    if (mode === 'offline') await page.context().setOffline(true)
    const hp = page.locator('.hp').first()
    await hp.click()
    const dialog = page.locator('dialog[open]')
    await dialog.getByLabel('減號').click()
    await dialog.getByLabel('數字 2').click()
    await dialog.getByLabel('等於').click()

    await dialog.waitFor({ state: 'hidden' })
    await hp.getByText('248', { exact: true }).waitFor()
  })

  it.each([
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 1440, height: 900 },
  ])('keeps the calculator inside a $width × $height viewport', async (viewport) => {
    const page = await openScoreboard()
    await page.setViewportSize(viewport)
    await page.locator('.hp').first().click()
    const dialog = page.locator('dialog[open]')
    await dialog.waitFor({ state: 'visible' })
    const box = (await dialog.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height)
    await expect.poll(() => page.getByLabel('等於').isVisible()).toBe(true)
  })
})
