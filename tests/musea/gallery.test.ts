import type { ArtFileInfo } from '@vizejs/vite-plugin-musea'
import { registerMuseaTests } from '@vizejs/vite-plugin-musea/test'
import { afterAll, beforeAll, describe, expect, inject, test } from 'vitest'
import { chromium } from 'playwright'
import { stringify } from 'flatted'

const baseUrl = inject('museaURL')
const manifest = await fetch(new URL('/__musea__/api/static.json', baseUrl))
const { arts, previews }: {
  arts: ArtFileInfo[]
  previews: Record<string, Record<string, string>>
} = await manifest.json()

for (const variants of Object.values(previews)) {
  for (const [name, path] of Object.entries(variants)) variants[name] = new URL(path, baseUrl).href
}

registerMuseaTests({ afterAll, beforeAll, describe, test }, { artFiles: arts, baseUrl, previewUrls: previews })

test('a preview can change health without reading or overwriting a saved game', async () => {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    const saved = stringify({ source: { enemy: 180, friend: 210 } })
    await page.addInitScript(value => localStorage.setItem('health', value), saved)
    await page.goto(previews['stories/Scoreboard.art.vue']!.Default!)
    const hp = page.locator('.hp').first()
    await hp.getByText('250', { exact: true }).waitFor()
    await hp.click()
    const dialog = page.locator('dialog[open]')
    for (const key of ['減號', '數字 2', '等於']) await dialog.getByLabel(key).click()
    await hp.getByText('248', { exact: true }).waitFor()
    expect(await page.evaluate(() => localStorage.getItem('health'))).toBe(saved)
  } finally {
    await browser.close()
  }
})
