const components = import.meta.glob('../components/*.vue')

export default defineNuxtPlugin({
  name: 'scoreboard-components',
  parallel: true,
  async setup() {
    await Promise.all(Object.values(components).map((load) => load()))
  },
})
