import { defineConfig } from 'vite-plus'
import type { VueOptions } from '@vizejs/vite-plugin/vite-plus'

export default defineConfig({
  fmt: {
    printWidth: 90,
    semi: false,
    singleQuote: true,
    sortPackageJson: false,
    ignorePatterns: ['**/googlecd28ed25a3832921.html'],
  },
  run: {
    cache: false,
    tasks: {
      'lint:all': ['vp check', "vize lint '**/*.vue' --max-warnings 0"],
      // Vize's Vue content mapper requires the external code flag.
      typecheck: 'tsrs -b --runExternalCode',
      watch: 'vp run typecheck --watch --preserveWatchOutput',
      verify: {
        dependsOn: ['lint:all', 'postinstall'],
        command: ['vp run typecheck', 'vp test run'],
      },
    },
  },
  lint: {
    plugins: ['unicorn', 'typescript', 'oxc', 'vitest'],
    options: { denyWarnings: true, reportUnusedDisableDirectives: 'error' },
    rules: {
      eqeqeq: 'error',
      'typescript/ban-ts-comment': 'error',
      'typescript/no-explicit-any': 'error',
    },
    overrides: [
      {
        files: ['tests/e2e/**/*.{test,spec}.ts'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              paths: [
                {
                  name: '@nuxt/test-utils/e2e',
                  importNames: ['createPage', 'setup', 'createTest'],
                  message:
                    'Use openScoreboard() from ./scoreboard for the Nuxt URL and page cleanup.',
                },
              ],
            },
          ],
        },
      },
      {
        files: ['stories/**/*.{ts,vue}'],
        rules: {
          'no-restricted-properties': [
            'error',
            {
              object: 'localStorage',
              property: 'clear',
              message: 'Use resetScoreboard() to preserve Musea preferences.',
            },
          ],
        },
      },
    ],
  },
  vue: {
    linter: { preset: 'essential', reportUnusedDisableDirectives: true },
  } satisfies VueOptions,
})
