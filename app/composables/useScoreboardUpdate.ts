export function useScoreboardUpdate() {
  const updateReady = ref(false)
  const { baseURL, buildAssetsDir, buildId } = useRuntimeConfig().app
  const applyUpdate = () => window.location.reload()

  onMounted(() => {
    if (import.meta.dev || !('serviceWorker' in navigator)) return

    const workers = navigator.serviceWorker
    const [navigation] = performance.getEntriesByType('navigation')
    let autoReload =
      !document.hidden &&
      navigation &&
      'type' in navigation &&
      navigation.type === 'reload'

    // A slow download must not interrupt a player who has resumed playing.
    const keepPlaying = () => {
      autoReload = false
    }
    useEventListener(window, ['pointerdown', 'keydown'], keepPlaying, {
      capture: true,
      once: true,
    })

    function offerUpdate() {
      if (updateReady.value) return
      updateReady.value = true
      if (autoReload) reloadNuxtApp()
    }

    // skipWaiting + clientsClaim also fire controllerchange on first install.
    let controlled = !!workers.controller
    useEventListener(workers, 'controllerchange', () => {
      const isUpdate = controlled && workers.controller
      controlled = !!workers.controller
      if (isUpdate) offerUpdate()
    })

    // A worker can take control while the calculator is still loading. Workbox
    // precaches this exact URL alongside the HTML, including in offline mode.
    async function checkInstalledBuild() {
      const installed = await $fetch<{ id: string }>(
        `${buildAssetsDir}builds/latest.json`,
        {
          baseURL,
          retry: 0,
        },
      ).catch(() => undefined)
      if (installed?.id && installed.id !== buildId) offerUpdate()
    }

    let registration: ServiceWorkerRegistration | undefined
    async function checkForUpdate() {
      try {
        registration ??= await workers.register(`${baseURL}sw.js`, {
          updateViaCache: 'none',
        })
        if (registration.active && !registration.installing) await registration.update()
      } catch {
        // An offline launch can still use the installed scoreboard.
        keepPlaying()
      }
    }

    useEventListener(document, 'visibilitychange', () => {
      keepPlaying()
      if (document.visibilityState === 'visible') void checkForUpdate()
    })
    useEventListener(window, 'online', checkForUpdate)
    if (controlled) void checkInstalledBuild()
    void checkForUpdate()
  })

  return { updateReady, applyUpdate }
}
