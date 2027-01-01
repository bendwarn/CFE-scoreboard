import { definePwaConfig } from '@vite-pwa/nuxt'
import type { VizeNuxtOptions } from '@vizejs/nuxt'

const pwa = definePwaConfig({
  // The scoreboard controls when a newly activated worker may reload the page.
  client: { registerPlugin: false },
  generateSW: {
    clientsClaim: true,
    skipWaiting: true,
    // Nuxt rewrites other HTML entries to extensionless URLs during precaching.
    globPatterns: [
      '**/*.{js,css}',
      '_nuxt/**/*.{svg,wasm}',
      'index.html',
      '32.ico',
      'icon.png',
      'pwa/*.png',
    ],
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
      {
        src: 'pwa/maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  },
})

// Nuxt's Vite root is app/, with stories/ alongside it.
const gallery = {
  lint: false,
  musea: {
    include: ['../stories/**/*.art.vue'],
    previewSetup: '../stories/preview.ts',
  },
} satisfies Partial<VizeNuxtOptions>

export default defineNuxtConfig({
  compatibilityDate: 'latest',
  $env: {
    musea: {
      modules: [['@vizejs/nuxt', gallery]],
      app: { baseURL: '/' },
      buildDir: '.cache/musea',
      dir: { public: 'stories/public' },
      devtools: { enabled: false },
      pwa: { disable: true, manifest: false },
      runtimeConfig: { public: { persistScoreboard: false } },
      // The preview loads UnoCSS itself, outside the Nuxt app.
      unocss: { autoImport: false },
      nitro: {
        preset: 'node-server',
        output: {
          dir: '.cache/musea/output',
          // Nitro clears its output on dev startup too.
          publicDir: process.env.NODE_ENV === 'production' ? 'musea-static' : undefined,
        },
        // Include Musea's index.html redirect alongside the gallery and client assets.
        publicAssets: [{ dir: '#build/dist/client' }],
      },
    },
  },
  ssr: false,
  spaLoadingTemplate: false,
  css: ['~/assets/icons.css'],
  runtimeConfig: {
    public: {
      persistScoreboard: true,
      buildVersion: process.env.BUILD_VERSION || '開發版',
    },
  },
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
  pwa,
  modules: [
    '@vueuse/nuxt',
    '@pinia/nuxt',
    '@unocss/nuxt',
    '@vite-pwa/nuxt',
    '@nuxt/test-utils/module',
  ],
  hooks: {
    'app:resolve'(app) {
      // With static manifest icons, Nuxt would read an empty $pwaIcons plugin before it's generated.
      if (pwa.pwaAssets) return
      app.plugins = app.plugins.filter(
        (plugin) => plugin.name !== 'vite-pwa:nuxt:pwa-icons:plugin',
      )
    },
  },
  typescript: {
    tsConfig: {
      include: [
        '../tests/*.ts',
        '../tests/composables/**/*.ts',
        '../tests/e2e/**/*.ts',
        '../stories/**/*',
        './types/modules.d.ts',
      ],
    },
    nodeTsConfig: {
      include: ['../tests/musea/**/*.ts', '../tests/unit/**/*.ts'],
    },
  },
  vite: {
    // UnoCSS scans the app in test mode without starting its own file watcher.
    mode: process.env.VITEST ? 'test' : undefined,
    plugins: [
      // Remove once @nuxt/vite-builder stops setting css.devSourcemap for each build.
      {
        name: 'nuxt-css-sourcemap',
        config(config) {
          if (config.css?.devSourcemap === undefined) return

          config.dev ??= {}
          config.dev.sourcemap ??= {}
          if (typeof config.dev.sourcemap !== 'boolean') {
            config.dev.sourcemap.css ??= config.css.devSourcemap
          }
          delete config.css.devSourcemap
        },
      },
    ],
  },
  nitro: { preset: 'github-pages' },
  devtools: { enabled: true },
})
