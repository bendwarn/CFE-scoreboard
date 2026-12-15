import { describe, expect, it } from 'vitest'
import { stringify } from 'flatted'
import type { Request } from 'playwright-core'
import { newScoreboardPage } from './scoreboard'

const isWasmUrl = (value: URL) => value.pathname.endsWith('.wasm')
const isWasmFetch = (request: Request) =>
  isWasmUrl(new URL(request.url())) && request.resourceType() === 'fetch'

describe('scoreboard startup', () => {
  it('keeps the gear spinning until WebAssembly is ready', async () => {
    const page = await newScoreboardPage()
    const wasm = Promise.withResolvers<undefined>()

    try {
      await page.route(isWasmUrl, async (route) => {
        if (isWasmFetch(route.request())) await wasm.promise
        await route.continue()
      })
      await Promise.all([
        page.waitForRequest(isWasmFetch),
        page.goto('./', { waitUntil: 'commit' }),
      ])

      const loader = page.getByRole('status').filter({ hasText: '載入記分板' })
      await loader.waitFor()
      expect(await loader.locator('svg').evaluate((gear) => getComputedStyle(gear).animationName))
        .toBe('scoreboard-loading-rotate')
      expect(await page.getByRole('button', { name: '對戰設定' }).count()).toBe(0)

      wasm.resolve(undefined)
      await loader.waitFor({ state: 'hidden' })
      await page.getByRole('button', { name: '對戰設定' }).waitFor()
    } finally {
      wasm.resolve(undefined)
    }
  })

  it('opens the Dashboard story on the same origin without changing the saved game', async () => {
    const page = await newScoreboardPage()
    const saved = stringify({ source: { enemy: 180, friend: 210 } })
    await page.addInitScript((value) => localStorage.setItem('health', value), saved)
    await page.goto(
      '/_storybook/iframe.html?id=scoreboard-dashboard--health-progress&viewMode=story',
      { waitUntil: 'commit' },
    )
    await page.locator('.hp').getByText('125', { exact: true }).waitFor()
    expect(await page.evaluate(() => localStorage.getItem('health'))).toBe(saved)
  })
})
