import { createTest } from '@nuxt/test-utils/e2e'
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
  interface ProvidedContext {
    scoreboardURL: string
  }
}

export default async function setup(project: TestProject) {
  const buildDir = `.nuxt/test/${crypto.randomUUID()}`
  const server = createTest({
    dev: true,
    buildDir,
    nuxtConfig: { typesDir: buildDir, storybook: { enabled: false }, devtools: { enabled: false } },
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
