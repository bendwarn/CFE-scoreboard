import { expect, it } from 'vitest'
import { openScoreboard } from './scoreboard'

it('adds 7 to just the second shield and keeps it after reload', async () => {
  const page = await openScoreboard()
  const shields = page.locator('.shield')
  const expectShieldValues = async (values: string[]) => {
    // Wait for both dashboards to mount before polling the animated values.
    await shields.nth(values.length - 1).waitFor()
    await expect.poll(() => shields.allInnerTexts(), { timeout: 3000 }).toEqual(values)
  }
  await expectShieldValues(['', '', '', ''])

  await shields.nth(1).click()
  const dialog = page.locator('dialog[open]')
  await dialog.getByLabel('加號').click()
  await dialog.getByLabel('數字 7').click()
  await dialog.getByLabel('等於').click()
  await dialog.waitFor({ state: 'hidden' })

  const expected = ['', '7', '', '']
  await expectShieldValues(expected)
  await page.reload()
  await expectShieldValues(expected)
})
