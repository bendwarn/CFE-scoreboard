import addonVitest from '@storybook/addon-vitest'
import { definePreview } from '@storybook-vue/nuxt'
import { INITIAL_VIEWPORTS } from 'storybook/viewport'
import './preview.css'

export default definePreview({
  addons: [addonVitest()],
  parameters: {
    // Nuxt serves Storybook on the app's origin. Keep story edits in memory.
    nuxt: {
      runtimeConfig: {
        app: { baseURL: new URL('.', window.location.href).pathname },
        public: { persistScoreboard: false },
      },
    },
    viewport: { options: INITIAL_VIEWPORTS },
  },
})
