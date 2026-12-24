import type { VueOptions } from 'vize'

// Use an explicit lint config because Nuxt reserves the app's Vite configuration.
export default {
  vue: {
    linter: {
      preset: 'essential',
      ruleOptions: {
        'vue/multi-word-component-names': { ignores: ['Dashboard', 'Gear', 'Spirits', 'calculator'] },
      },
    },
    entries: [{
      files: ['app/components/StarTeam.vue'],
      linter: { rules: { 'vue/require-toggle-inside-transition': 'off' } },
    }],
  } satisfies VueOptions,
}
