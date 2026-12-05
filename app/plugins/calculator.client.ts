import { initSync } from '../../calcu/pkg/calcu.js'
import wasmDataUrl from '../../calcu/pkg/calcu_bg.wasm?url&inline'

export default defineNuxtPlugin(async () => {
  const encodedWasm = wasmDataUrl.slice(wasmDataUrl.indexOf(',') + 1)
  const bytes = Uint8Array.from(atob(encodedWasm), (byte) => byte.charCodeAt(0))
  const module = await WebAssembly.compile(bytes)
  initSync({ module })
})
