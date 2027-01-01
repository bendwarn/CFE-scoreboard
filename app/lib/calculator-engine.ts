import wasmUrl from '../../calcu/pkg/calcu_bg.wasm?url'

let pending: Promise<typeof import('../../calcu/pkg/calcu.js').calculate> | undefined

async function initializeCalculator() {
  const [{ default: init, calculate }, response] = await Promise.all([
    import('../../calcu/pkg/calcu.js'),
    fetch(wasmUrl),
  ])
  if (!response.ok) throw new Error(`無法載入計算模組（HTTP ${response.status}）`)
  await init({ module_or_path: response })
  return calculate
}

export function loadCalculator() {
  pending ??= initializeCalculator().catch((error) => {
    pending = undefined
    throw error
  })
  return pending
}
