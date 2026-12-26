<template>
  <Title>CFE scoreboard</Title>
  <NuxtPwaManifest />
  <LazyGameScoreboard :build-version="buildVersion" @vue:mounted="refreshIfNeeded" />
</template>

<script setup lang="ts">
const { buildVersion } = useRuntimeConfig().public
const { $pwa } = useNuxtApp()

function refreshIfNeeded() {
  if ($pwa?.needRefresh) $pwa.updateServiceWorker()
}
</script>

<style>
body {
  font-family:
    system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang TC',
    'Microsoft JhengHei', 'Noto Sans CJK TC', sans-serif;
}

div {
  @apply flex items-center justify-center text-center select-none;
}
</style>
