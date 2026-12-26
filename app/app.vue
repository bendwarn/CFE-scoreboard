<template>
  <Title>CFE scoreboard</Title>
  <NuxtPwaManifest />
  <LazyGameScoreboard :build-version="buildVersion" />
  <aside
    aria-live="polite"
    class="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex h-10vh items-center justify-center lg:bottom-20 lg:h-auto"
  >
    <button
      v-if="updateReady"
      type="button"
      aria-label="有新版本，點擊更新"
      class="pointer-events-auto h-full max-h-11 touch-manipulation cursor-pointer rounded-full border-2 border-black bg-amber-100 px-4 text-sm font-medium text-amber-950 shadow-lg hover:bg-amber-200 focus-visible:ring-2 focus-visible:ring-amber-800 lg:h-auto lg:max-h-none lg:rounded-xl lg:p-2"
      @click="applyUpdate"
    >
      有新版本<span class="lg:hidden">，</span><span class="lg:block">點擊更新</span>
    </button>
  </aside>
</template>

<script setup lang="ts">
const { buildVersion } = useRuntimeConfig().public
const { updateReady, applyUpdate } = useScoreboardUpdate()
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
