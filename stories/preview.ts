/// <reference types="@vizejs/vite-plugin-musea/client" />
import { defineAsyncComponent, type App, type Component } from 'vue'
import { createPinia } from 'pinia'
import { MotionPlugin } from '@vueuse/motion'
import VueDigitAnimation from 'vue-digit-animation'
import * as serializer from 'flatted'
import init from '../calcu/pkg/calcu.js'
import { scoreboardHistory } from '../app/lib/scoreboard-history'
import { resetScoreboard } from './support/reset'
import 'virtual:uno.css'
import '../app/assets/icons.css'
import './preview.css'

export default async function setup(app: App) {
  const pinia = createPinia()
  pinia.use((context) => scoreboardHistory(context, serializer, false))
  app.use(pinia)
  app.use(VueDigitAnimation)
  app.use(MotionPlugin)
  resetScoreboard()
  const components = import.meta.glob<{ default: Component }>('../app/components/*.vue')
  for (const [path, load] of Object.entries(components)) {
    const name = path.split('/').pop()!.replace('.vue', '')
    app.component(
      'Lazy' + name[0]!.toUpperCase() + name.slice(1),
      defineAsyncComponent(load),
    )
  }
  await init()
}
