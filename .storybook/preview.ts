import type { Preview } from '@storybook-vue/nuxt'
import { INITIAL_VIEWPORTS } from 'storybook/viewport'
import './preview.css'

const preview: Preview = {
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
}

export default preview
