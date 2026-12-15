import { expect, it } from 'vitest'
import { openScoreboard } from './scoreboard'

it('adds 7 to just the second shield and keeps it after reload', async () => {
  const page = await openScoreboard()
  const shields = page.locator('.shield')
  const visibleValues = () => shields.allInnerTexts()
  await expect.poll(visibleValues).toEqual(['', '', '', ''])

  await shields.nth(1).click()
  const dialog = page.locator('dialog[open]')
  await dialog.getByLabel('加號').click()
  await dialog.getByLabel('數字 7').click()
  await dialog.getByLabel('等於').click()
  await dialog.waitFor({ state: 'hidden' })

  const expected = ['', '7', '', '']
  await expect.poll(visibleValues).toEqual(expected)
  await page.reload()
  await expect.poll(visibleValues).toEqual(expected)
})
