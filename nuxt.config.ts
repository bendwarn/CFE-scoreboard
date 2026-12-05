// https://v3.nuxtjs.org/docs/directory-structure/nuxt.config
export default defineNuxtConfig({
  ssr: false,
  css: ['~/assets/icons.css'],
  devServer: { host: 'localhost' },
  app: {
    baseURL: '/CFE-scoreboard/',
    head: {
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
      ],
    },
  },
  modules: [
    '@vueuse/nuxt',
    '@vueuse/motion/nuxt',
    '@pinia/nuxt',
    '@unocss/nuxt',
    '@vite-pwa/nuxt',
    '@nuxt/test-utils/module',
    '@nuxtjs/storybook',
  ],
  typescript: {
    // Nuxt's dev/build check remains enabled; Vitest does not need another watcher.
    typeCheck: !process.env.VITEST,
  },
  vite: {
    build: {
      // The generated wasm-bindgen fallback URL also points at this asset.
      assetsInlineLimit: (filePath) => filePath.endsWith('/calcu/pkg/calcu_bg.wasm') ? true : undefined,
    },
  },
  pwa: {
    generateSW: {
      clientsClaim: true,
      // Nuxt rewrites other HTML entries to extensionless URLs during precaching.
      globPatterns: ['**/*.{js,css}', 'index.html'],
    },
    manifest: {
      background_color: '#eae6d1',
      start_url: '/CFE-scoreboard/',
      theme_color: '#eae6d1',
    },
  },
  nitro: { preset: 'github-pages' },
  devtools: { enabled: true },
})
