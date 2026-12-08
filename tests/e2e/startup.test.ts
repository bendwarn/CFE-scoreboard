import { describe, expect, it } from 'vitest'
import { getBrowser, setup, url } from '@nuxt/test-utils/e2e'
import type { Request } from 'playwright-core'

const isWasmUrl = (value: URL) => value.pathname.endsWith('.wasm')
const isWasmFetch = (request: Request) =>
  isWasmUrl(new URL(request.url())) && request.resourceType() === 'fetch'

describe('scoreboard startup', async () => {
  await setup({ host: 'http://localhost:3000', build: false, server: false })

  it('keeps the gear spinning until WebAssembly is ready', async () => {
    const page = await (await getBrowser()).newPage()
    const wasm = Promise.withResolvers<undefined>()

    try {
      await page.route(isWasmUrl, async (route) => {
        if (isWasmFetch(route.request())) await wasm.promise
        await route.continue()
      })
      await Promise.all([
        page.waitForRequest(isWasmFetch),
        page.goto(url('/CFE-scoreboard/'), { waitUntil: 'commit' }),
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
      await page.close()
    }
  })
})
