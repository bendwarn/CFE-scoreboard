import { resolve } from 'node:path'
import { loadMuseaArtFiles, registerMuseaTests } from '@vizejs/vite-plugin-musea/test'
import { afterAll, beforeAll, describe, expect, inject, test } from 'vitest'
import { chromium } from 'playwright'
import { stringify } from 'flatted'

const baseUrl = inject('museaURL')
const artFiles = await loadMuseaArtFiles({ include: ['stories/**/*.art.vue'] })

registerMuseaTests({ afterAll, beforeAll, describe, test }, { artFiles, baseUrl })

test('a preview can change health without reading or overwriting a saved game', async () => {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    const saved = stringify({ source: { enemy: 180, friend: 210 } })
    await page.addInitScript((value) => localStorage.setItem('health', value), saved)
    const url = new URL('/__musea__/preview', baseUrl)
    url.searchParams.set('art', resolve('stories/Scoreboard.art.vue'))
    url.searchParams.set('variant', 'Default')
    await page.goto(url.href)
    const hp = page.locator('.hp').first()
    await hp.getByText('250', { exact: true }).waitFor()
    await hp.click()
    const dialog = page.locator('dialog[open]')
    for (const key of ['減號', '數字 2', '等於']) await dialog.getByLabel(key).click()
    await hp.getByText('248', { exact: true }).waitFor()
    await page.getByRole('button', { name: '對戰設定' }).click()
    await page.getByText('版本 Musea', { exact: true }).waitFor()
    expect(
      await page.evaluate(
        async () => (await navigator.serviceWorker.getRegistrations()).length,
      ),
    ).toBe(0)
    expect(await page.evaluate(() => localStorage.getItem('health'))).toBe(saved)
  } finally {
    await browser.close()
  }
})
