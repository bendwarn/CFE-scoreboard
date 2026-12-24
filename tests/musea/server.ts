import { createServer } from 'vite'
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
  interface ProvidedContext {
    museaURL: string
  }
}

export default async function setup(project: TestProject) {
  const server = await createServer({
    configFile: 'musea.config.ts',
    // Musea skips its preview middleware in Vite's test mode.
    mode: 'development',
    server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  })
  try {
    await server.listen()
    project.provide('museaURL', server.resolvedUrls!.local[0]!)
    return () => server.close()
  } catch (error) {
    await server.close()
    throw error
  }
}
