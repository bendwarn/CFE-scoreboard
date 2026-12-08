export default defineNuxtPlugin({
  name: 'scoreboard-animation',
  parallel: true,
  async setup({ vueApp }) {
    const [{ default: VueDigitAnimation }, { MotionPlugin }] = await Promise.all([
      import('vue-digit-animation'),
      import('@vueuse/motion'),
    ])
    vueApp.use(VueDigitAnimation)
    vueApp.use(MotionPlugin)
  },
})
