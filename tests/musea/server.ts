import { build, preview } from 'vite'
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
  interface ProvidedContext {
    museaURL: string
  }
}

export default async function setup(project: TestProject) {
  const config = {
    configFile: 'musea.config.ts',
    build: { outDir: '.cache/musea' },
    logLevel: 'warn' as const,
  }
  await build(config)
  const server = await preview({ ...config, preview: { host: '127.0.0.1', port: 0 } })
  project.provide('museaURL', server.resolvedUrls!.local[0]!)
  return () => server.close()
}
