export function useElementMenu() {
  const show = refAutoReset(false, 2_000)
  const toggle = useThrottleFn(useToggle(show), 50, false)

  function close() {
    if (show.value) show.value = false
  }

  return { show, toggle, close }
}
