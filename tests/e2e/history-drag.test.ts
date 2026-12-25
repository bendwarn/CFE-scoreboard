import { describe, expect, it } from 'vitest'
import { openScoreboard } from './scoreboard'

describe('history drag', () => {
  it('keeps undo and redo outside the screen, even over another HP dropzone', async () => {
    const page = await openScoreboard()
    await page.setViewportSize({ width: 1000, height: 800 })
    const hp = page.locator('.hp').last()
    const otherHp = page.locator('.hp').first()
    const health = () =>
      page.evaluate(() => {
        const state = window.useNuxtApp!().$pinia.state.value.health
        if (!state) throw new Error('Health store is missing')
        return { enemy: state.enemy, friend: state.friend }
      })
    await otherHp.click()
    let dialog = page.locator('dialog[open]')
    await dialog.getByText('-', { exact: true }).click()
    await dialog.getByText('5', { exact: true }).click()
    await dialog.getByText('=', { exact: true }).click()
    await expect.poll(health).toEqual({ enemy: 245, friend: 250 })

    await hp.click()
    dialog = page.locator('dialog[open]')
    await dialog.getByText('-', { exact: true }).click()
    await dialog.getByText('2', { exact: true }).click()
    await dialog.getByText('=', { exact: true }).click()
    await expect.poll(health).toEqual({ enemy: 245, friend: 248 })

    const box = (await hp.boundingBox())!
    const y = box.y + box.height / 2
    const startX = box.x + box.width / 2
    await page.mouse.move(startX, y)
    await page.mouse.down()
    await page.mouse.move(5, y, { steps: 20 })
    await page.mouse.move(-20, y)
    await page.mouse.up()
    await expect.poll(health).toEqual({ enemy: 245, friend: 250 })

    await page.mouse.move(startX, y)
    await page.mouse.down()
    await page.mouse.move(995, y, { steps: 20 })
    await page.mouse.move(1020, y)
    await page.mouse.up()
    await expect.poll(health).toEqual({ enemy: 245, friend: 248 })

    // Release over the other HP dropzone, inside the history area.
    await page.mouse.move(startX, y)
    await page.mouse.down()
    await page.mouse.move(5, y, { steps: 20 })
    await page.mouse.up()
    await expect.poll(health).toEqual({ enemy: 245, friend: 250 })
  })
})
