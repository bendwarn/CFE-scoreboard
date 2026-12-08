import wasmUrl from '../../calcu/pkg/calcu_bg.wasm?url'

export default defineNuxtPlugin({
  name: 'scoreboard-calculator',
  parallel: true,
  async setup() {
    const [{ default: init }, response] = await Promise.all([
      import('../../calcu/pkg/calcu.js'),
      fetch(wasmUrl),
    ])
    if (!response.ok) throw new Error(`無法載入計算模組（HTTP ${response.status}）`)
    await init({ module_or_path: response })
  },
})
