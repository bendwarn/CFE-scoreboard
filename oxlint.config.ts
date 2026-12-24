import { defineConfig } from 'oxlint'

export default defineConfig({
  ignorePatterns: ['calcu/pkg/**'],
  rules: { 'typescript/no-explicit-any': 'error' },
  overrides: [
    {
      files: ['tests/e2e/**/*.{test,spec}.ts'],
      rules: {
        'no-restricted-imports': ['error', {
          paths: [{
            name: '@nuxt/test-utils/e2e',
            importNames: ['createPage', 'setup', 'createTest'],
            message: 'Use openScoreboard() from ./scoreboard for the Nuxt URL and page cleanup.',
          }],
        }],
      },
    },
    {
      files: ['stories/**/*.{ts,vue}'],
      rules: {
        'no-restricted-properties': ['error', {
          object: 'localStorage',
          property: 'clear',
          message: 'Use resetScoreboard() to preserve Musea preferences.',
        }],
      },
    },
    {
      files: [
        'app/app.vue',
        'app/components/Dashboard.vue',
        'app/composables/rules.ts',
        'tests/app.test.ts',
        'tests/composables/pinia-history.test.ts',
      ],
      rules: { 'typescript/no-explicit-any': 'off' },
    },
  ],
})
