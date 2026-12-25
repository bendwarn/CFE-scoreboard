import { globSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { musea } from '@vizejs/vite-plugin-musea'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import unoConfig from './uno.config.ts'

export default defineConfig({
  publicDir: false,
  // Musea's virtual preview entries aren't visible to Vite's dependency scanner.
  optimizeDeps: {
    entries: ['stories/preview.ts', 'app/components/*.vue'],
    include: ['@vueuse/core', '@vueuse/math'],
  },
  build: { outDir: 'musea-static' },
  plugins: [
    musea({
      include: ['stories/**/*.art.vue'],
      previewSetup: 'stories/preview.ts',
    }),
    vue({ exclude: /\.art\.vue$/ }),
    // Without HMR the first preview needs all styles before lazy components load.
    UnoCSS(
      process.env.VITEST
        ? {
            ...unoConfig,
            configFile: false,
            content: {
              inline: globSync(unoConfig.content?.filesystem ?? []).map((id) => ({
                id,
                code: readFileSync(id, 'utf8'),
              })),
            },
          }
        : undefined,
    ),
    // The gallery runs without Nuxt or its service worker.
    AutoImport({
      dts: false,
      imports: [
        'vue',
        'pinia',
        '@vueuse/core',
        { '@vueuse/math': ['useClamp', 'usePrecision'] },
      ],
      dirs: ['app/composables', 'stories/runtime'],
      vueTemplate: true,
    }),
  ],
})
