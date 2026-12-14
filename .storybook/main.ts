import { defineMain } from '@storybook-vue/nuxt/node'
import type { Stats } from 'node:fs'

export default defineMain({
  stories: ['../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: ['@storybook/addon-vitest'],
  framework: {
    name: '@storybook-vue/nuxt',
    // Static previews must not register the site's service worker.
    options: { disabledModules: ['@vite-pwa/nuxt'] },
  },
  async viteFinal(config, { configType }) {
    const watch = config.server?.watch
    // Nuxt ignores story files, but Storybook needs to watch them for HMR.
    if (configType === 'DEVELOPMENT' && watch && Array.isArray(watch.ignored)) {
      config.server = {
        ...config.server,
        watch: {
          ...watch,
          ignored: watch.ignored.map((rule) =>
            typeof rule === 'function'
              ? (file: string, stats?: Stats) =>
                  /\.stories\.[cm]?[jt]sx?$/.test(file)
                    ? false
                    : (rule as (file: string, stats?: Stats) => boolean)(file, stats)
              : rule,
          ),
        },
      }
    }
    config.optimizeDeps ??= {}
    config.optimizeDeps.include = [
      // The Nuxt preset still requests a dependency removed from the Vue renderer.
      ...(config.optimizeDeps.include ?? []).filter(
        (dependency) => dependency !== '@nuxtjs/storybook > @storybook-vue/nuxt > @storybook/vue3 > lodash/kebabCase',
      ),
      'vue-digit-animation > numeral',
      'interactjs',
    ]
    return config
  },
})
