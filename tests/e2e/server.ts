import { createTest } from '@nuxt/test-utils/e2e'
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
  interface ProvidedContext {
    scoreboardURL: string
  }
}

export default async function setup(project: TestProject) {
  const { watch } = project.globalConfig
  const server = createTest({
    // Share one built app across browsers. Watch mode needs live source updates.
    dev: watch,
    nuxtConfig: {
      devtools: { enabled: false },
      // Test utils starts a Node server, and the PWA precaches index.html.
      nitro: watch ? undefined : { preset: 'node-server', prerender: { routes: ['/'] } },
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
