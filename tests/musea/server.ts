import { createTest } from '@nuxt/test-utils/e2e'
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
  interface ProvidedContext {
    museaURL: string
  }
}

export default async function setup(project: TestProject) {
  const server = createTest({
    dev: true,
    envName: 'musea',
    // Only the child server needs Musea's middleware, which skips Vite test mode.
    env: { VITEST: '' },
  })
  try {
    await server.beforeAll()
    project.provide('museaURL', server.ctx.url!)
    return server.afterAll
  } catch (error) {
    await server.afterAll()
    throw error
  }
}
