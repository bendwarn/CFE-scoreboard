/// <reference types="@vizejs/vite-plugin-musea/client" />
import type { App } from 'vue'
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
  await init()
}
