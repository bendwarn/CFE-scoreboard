import { createTest } from '@nuxt/test-utils/e2e'
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
  interface ProvidedContext {
    scoreboardURL: string
  }
}

export default async function setup(project: TestProject) {
  const server = createTest({
    dev: true,
    // Storybook's Vite plugin skips the dev server when VITEST is set.
    env: { VITEST: '' },
    nuxtConfig: {
      devtools: { enabled: false },
      typescript: { typeCheck: false },
    },
  })
  try {
    await server.beforeAll()
    const { nuxt, url } = server.ctx
    project.provide('scoreboardURL', new URL(nuxt!.options.app.baseURL, url).href)
    return server.afterAll
  } catch (error) {
    await server.afterAll()
    throw error
  }
}
