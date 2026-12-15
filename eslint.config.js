import { createConfigForNuxt } from '@nuxt/eslint-config/flat'

export default createConfigForNuxt(
  {},
  { ignores: ['calcu/pkg/'] },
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
    files: ['stories/**/*.ts'],
    rules: {
      'no-restricted-properties': ['error', {
        object: 'localStorage',
        property: 'clear',
        message: 'Use resetScoreboard() to preserve Storybook preferences.',
      }],
    },
  },
  {
    files: ['**/*.vue'],
    rules: {
      'vue/attributes-order': 'off',
      'vue/html-self-closing': 'off',
      'vue/multi-word-component-names': ['error', {
        ignores: ['Dashboard', 'Gear', 'Spirits', 'calculator'],
      }],
    },
  },
  {
    files: ['app/components/StarTeam.vue'],
    rules: { 'vue/require-toggle-inside-transition': 'off' },
  },
  {
    files: [
      'app/app.vue',
      'app/components/Dashboard.vue',
      'app/composables/rules.ts',
      'tests/app.test.ts',
      'tests/composables/pinia-history.test.ts',
    ],
    rules: { '@typescript-eslint/no-explicit-any': 'off' },
  },
)
