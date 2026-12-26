<script setup lang="ts">
import GameScoreboard from '../app/components/GameScoreboard.vue'

const mounted = definePlay(async ({ canvas, waitFor, expect }) => {
  await waitFor(
    () => expect(canvas.getByRole('button', { name: '對戰設定' })).toBeVisible(),
    { timeout: 10_000 },
  )
})
</script>

<art title="完整記分板" category="Scoreboard">
  <variant name="Default" default :play="mounted">
    <GameScoreboard build-version="Musea" />
  </variant>
</art>
