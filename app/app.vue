<template>
  <Title>CFE scoreboard</Title>
  <NuxtPwaManifest />
  <LazyGameScoreboard />
</template>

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
