import { createPage, setup } from '@nuxt/test-utils/e2e'
import { inject, onTestFinished } from 'vitest'

await setup({ host: inject('scoreboardURL') })

export async function openScoreboard() {
  const page = await createPage('/')
  page.setDefaultTimeout(6000)
  onTestFinished(() => page.close())
  return page
}
