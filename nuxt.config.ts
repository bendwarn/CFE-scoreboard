import { definePwaConfig } from '@vite-pwa/nuxt'

// Storybook omits this module, so its generated Nuxt types lack the top-level pwa key.
const pwa = definePwaConfig({
  generateSW: {
    clientsClaim: true,
    // Let the next manual reload use an installed update even if other tabs stay open.
    skipWaiting: true,
    // Nuxt rewrites other HTML entries to extensionless URLs during precaching.
    globPatterns: ['**/*.{js,css}', '_nuxt/**/*.{svg,wasm}', 'index.html', '32.ico', 'icon.png', 'pwa/*.png'],
  },
  manifest: {
    id: '/CFE-scoreboard/',
    name: '五行戰鬥牌記分板',
    short_name: '五行記分板',
    description: '五行戰鬥牌的記分板與計算機。',
    lang: 'zh-Hant',
    background_color: '#eae6d1',
    start_url: '/CFE-scoreboard/',
    theme_color: '#eae6d1',
    icons: [
      { src: 'pwa/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'pwa/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'pwa/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
})

export default defineNuxtConfig({
  ssr: false,
  css: ['~/assets/icons.css'],
  runtimeConfig: { public: { persistScoreboard: true, buildVersion: process.env.BUILD_VERSION || '開發版' } },
  devServer: { host: 'localhost' },
  app: {
    baseURL: '/CFE-scoreboard/',
    head: {
      htmlAttrs: { lang: 'zh-Hant' },
      viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
      meta: [
        {
          'http-equiv': 'X-UA-Compatible',
          content: 'IE=edge',
        },
      ],
      link: [
        {
          rel: 'canonical',
          href: 'https://bendwarn.github.io/CFE-scoreboard/',
        },
        { rel: 'icon', href: '32.ico' },
        { rel: 'apple-touch-icon', href: 'icon.png', sizes: '180x180' },
      ],
    },
  },
  modules: [
    '@vueuse/nuxt',
    '@pinia/nuxt',
    '@unocss/nuxt',
    ['@vite-pwa/nuxt', pwa],
    '@nuxt/test-utils/module',
    '@nuxtjs/storybook',
  ],
  typescript: {
    typeCheck: !process.env.VITEST,
    tsConfig: { include: ['../tests/e2e/**/*.ts', './types/modules.d.ts'] },
  },
  // UnoCSS scans the app in test mode without starting its own file watcher.
  vite: process.env.VITEST ? { mode: 'test' } : {},
  nitro: { preset: 'github-pages' },
  devtools: { enabled: true },
})
