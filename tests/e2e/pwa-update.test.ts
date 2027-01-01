import { once } from 'node:events'
import { createServer } from 'node:http'
import { describe, expect, inject, it, onTestFinished } from 'vitest'
import { openScoreboard } from './scoreboard'

// Chromium bypasses page routes for service worker updates. Give each test its
// own origin and serve two revisions of the same production build there.
async function openInstalledScoreboard() {
  const source = new URL(inject('scoreboardURL'))
  let version = 'A'
  const server = createServer(async (request, response) => {
    const url = new URL(source.origin + request.url)
    const upstream = await fetch(url)
    response.writeHead(upstream.status, {
      'content-type': upstream.headers.get('content-type') ?? 'application/octet-stream',
      'cache-control': 'no-store',
    })
    if (url.pathname === source.pathname) {
      const html = await upstream.text()
      response.end(html.replace(/(buildVersion|buildId):"[^"]*"/g, `$1:"${version}"`))
    } else if (url.pathname.endsWith('/builds/latest.json')) {
      response.end(JSON.stringify({ id: version }))
    } else if (url.pathname.endsWith('/sw.js')) {
      // Change the precache revisions so Workbox fetches the new HTML.
      const worker = await upstream.text()
      response.end(worker.replaceAll(/\b[0-9a-f]{32}\b/g, `${version}-$&`))
    } else {
      response.end(new Uint8Array(await upstream.arrayBuffer()))
    }
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  onTestFinished(() => {
    server.close()
    server.closeAllConnections()
  })
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Missing test server port')
  const page = await openScoreboard(`http://127.0.0.1:${address.port}${source.pathname}`)
  await page.waitForFunction(
    () => navigator.serviceWorker.controller?.state === 'activated',
  )
  const label = async () => (await page.locator('dialog footer').textContent())?.trim()
  const update = page.getByRole('button', { name: '有新版本，點擊更新' })
  expect(await label()).toBe('版本 A')
  expect(await update.count()).toBe(0)
  return {
    page,
    label,
    update,
    publish: () => {
      version = 'B'
    },
  }
}

// Watch mode serves the development app without a service worker.
describe.skipIf(process.env.VITEST_MODE === 'WATCH')('PWA updates', () => {
  it('applies the next version after a single manual reload', async () => {
    const { page, publish, label, update } = await openInstalledScoreboard()
    publish()
    await page.reload()
    await expect.poll(label, { timeout: 8000 }).toBe('版本 B')
    expect(await update.count()).toBe(0)
  })

  it('notices a worker update during calculator preload', async () => {
    const { page, publish, label } = await openInstalledScoreboard()
    await page.addInitScript(() => {
      // Hold the calculator preload for just the first navigation.
      if (sessionStorage.getItem('held')) return
      sessionStorage.setItem('held', 'true')
      const activated = new Promise((resolve) => {
        navigator.serviceWorker.addEventListener('controllerchange', resolve, {
          once: true,
        })
      })
      const fetch = window.fetch
      window.fetch = async (...args) => {
        const response = await fetch(...args)
        if (response.url.endsWith('.wasm')) await activated
        return response
      }
      void navigator.serviceWorker.ready.then((registration) => registration.update())
    })
    publish()
    await page.reload()
    await expect.poll(label, { timeout: 8000 }).toBe('版本 B')
  })

  it('checks on return without interrupting the calculator and can update offline', async () => {
    const { page, publish, label, update } = await openInstalledScoreboard()
    await page.locator('.hp').first().click()
    const calculator = page.locator('dialog[open]')
    await calculator.getByLabel('減號').click()
    await calculator.getByLabel('數字 2').click()
    publish()
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
    await page.getByText('有新版本，點擊更新').waitFor({ state: 'attached' })
    expect(await label()).toBe('版本 A')
    await calculator.getByLabel('等於').click()
    const hp = page.locator('.hp').first()
    await hp.getByText('248', { exact: true }).waitFor()

    await page.context().setOffline(true)
    await update.click()
    await expect.poll(label).toBe('版本 B')
    await hp.getByText('248', { exact: true }).waitFor()
    expect(await update.count()).toBe(0)

    await hp.click()
    await calculator.getByLabel('減號').click()
    await calculator.getByLabel('數字 2').click()
    await calculator.getByLabel('等於').click()
    await hp.getByText('246', { exact: true }).waitFor()
  })
})
