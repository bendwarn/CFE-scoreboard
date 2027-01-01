import { describe, expect, it } from 'vitest'
import type { Request } from 'playwright-core'
import { newScoreboardPage } from './scoreboard'

const isWasmUrl = (value: URL) => value.pathname.endsWith('.wasm')
const isWasmFetch = (request: Request) =>
  isWasmUrl(new URL(request.url())) && request.resourceType() === 'fetch'

describe('scoreboard startup', () => {
  it('keeps the board usable while the preload gear spins', async () => {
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

      const loader = page.getByRole('status').filter({ hasText: '載入計算機' })
      await loader.waitFor()
      expect(
        await loader
          .locator('.icon-gear')
          .evaluate((gear) => getComputedStyle(gear).animationName),
      ).not.toBe('none')
      expect(await page.getByText('載入記分板…', { exact: true }).count()).toBe(0)
      await page.getByRole('button', { name: '對戰設定' }).click()
      const settings = page.getByRole('dialog', { name: '對戰設定' })
      await settings.getByRole('button', { name: '增加人數' }).click()
      await settings.getByRole('status', { name: '每隊人數' }).getByText('3 人').waitFor()
      await settings.getByRole('button', { name: '關閉' }).click()

      await page.locator('.hp').first().click()
      const calculator = page.getByRole('dialog', { name: '一般計算機' })
      await calculator.getByText('正在準備計算機…').waitFor()

      wasm.resolve(undefined)
      await calculator.getByLabel('等於').waitFor()
      await page.keyboard.press('Escape')
      await loader.waitFor({ state: 'hidden' })
    } finally {
      wasm.resolve(undefined)
    }
  })

  it('allows quick scoring after a failed preload and retries the regular calculator', async () => {
    const page = await newScoreboardPage()
    let fail = true
    await page.route(isWasmUrl, async (route) => {
      if (fail && isWasmFetch(route.request())) {
        await route.fulfill({ status: 503 })
      } else {
        await route.continue()
      }
    })
    await page.goto('./', { waitUntil: 'hydration' })

    const hp = page.locator('.hp').first()
    await hp.click()
    const calculator = page.getByRole('dialog', { name: '一般計算機' })
    await calculator.getByText('無法載入計算機').waitFor()
    await calculator.getByRole('button', { name: '關閉' }).click()

    const settingsButton = page.getByRole('button', { name: '對戰設定' })
    const settings = page.getByRole('dialog', { name: '對戰設定' })
    await settingsButton.click()
    await settings.getByText('快捷模式', { exact: true }).click()
    await settings.getByRole('button', { name: '關閉' }).click()
    await hp.click()
    const quickCalculator = page.getByRole('dialog', { name: '快捷模式' })
    await quickCalculator.getByRole('button', { name: '扣除 10 點' }).click()
    await hp.getByText('240', { exact: true }).waitFor()

    await settingsButton.click()
    await settings.getByText('一般計算機', { exact: true }).click()
    await settings.getByRole('button', { name: '關閉' }).click()
    await hp.click()
    fail = false
    await calculator.getByRole('button', { name: '重新載入' }).click()
    await calculator.getByLabel('減號').click()
    await calculator.getByLabel('數字 2').click()
    await calculator.getByLabel('等於').click()
    await expect.poll(() => hp.innerText()).toBe('238')
  })
})
