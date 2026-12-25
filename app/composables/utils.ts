export enum countChange {
  decrease = -1,
  initial,
  increase,
}

const positionStores = () => [
  useHealth(),
  useShield(),
  useStar(),
  useField(),
  useSpirit(),
]

export function allreset() {
  positionStores().forEach((store) => store.resetState())
}

export function clearAllHistory() {
  usePeople().clearHistory()
  positionStores().forEach((store) => store.clearHistory())
}
