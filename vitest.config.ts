import { defineVitestProject } from '@nuxt/test-utils/config'
import { defineConfig } from 'vitest/config'

// Leave CPU capacity for Chromium and Nuxt alongside the test workers.
const maxWorkers = '50%'

export default defineConfig({
  test: {
    maxWorkers,
    projects: [
      {
        test: {
          name: 'unit',
          include: ['tests/unit/**/*.{test,spec}.ts', 'tests/composables/play.test.ts'],
          environment: 'node',
        },
      },
      {
        test: {
          name: 'e2e',
          globalSetup: ['./tests/e2e/server.ts'],
          include: ['tests/e2e/**/*.{test,spec}.ts'],
          environment: 'node',
          // Chromium startup and the first request to Nuxt can take longer on CI.
          testTimeout: 30_000,
          hookTimeout: 30_000,
        },
      },
      await defineVitestProject({
        test: {
          name: 'nuxt',
          // defineVitestProject opts out of inheriting the root config.
          maxWorkers,
          // These tests run without a Nitro server to generate the app manifest.
          environmentOptions: {
            nuxt: { overrides: { experimental: { appManifest: false } } },
          },
          include: ['tests/**/*.{test,spec}.ts'],
          exclude: [
            'tests/e2e/**',
            'tests/unit/**',
            'tests/musea/**',
            'tests/composables/play.test.ts',
          ],
        },
      }),
      {
        test: {
          name: 'musea',
          globalSetup: ['./tests/musea/server.ts'],
          include: ['tests/musea/**/*.test.ts'],
          environment: 'node',
          testTimeout: 30_000,
          hookTimeout: 30_000,
        },
      },
    ],
  },
})
