import { createPage, setup } from '@nuxt/test-utils/e2e'
import { inject, onTestFinished } from 'vitest'

const baseURL = inject('scoreboardURL')
await setup({ host: baseURL })

export async function newScoreboardPage() {
  const page = await createPage(undefined, { baseURL })
  onTestFinished(() => page.close())
  return page
}

export async function openScoreboard() {
  const page = await newScoreboardPage()
  await page.goto('./', { waitUntil: 'hydration' })
  page.setDefaultTimeout(6000)
  return page
}
