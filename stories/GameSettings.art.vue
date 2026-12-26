<script setup lang="ts">
import GameSettings from '../app/components/GameSettings.vue'
import { useHealth, usePeople } from '../app/composables/rules'

const health = useHealth()
const people = usePeople()
const settings = definePlay(async ({ canvas, expect, user, waitFor }) => {
  const button = (name: string) => canvas.getByRole('button', { name })
  const open = button('對戰設定')
  await user.click(open)
  const dialog = canvas.getByRole('dialog', { name: '對戰設定' })
  const count = canvas.getByRole('status', { name: '每隊人數' })
  const decrease = button('減少人數')
  const increase = button('增加人數')
  expect(count).toHaveTextContent('2 人')
  await user.click(decrease)
  expect(count).toHaveTextContent('1 人')
  expect(decrease).toHaveAttribute('disabled')
  await user.click(increase)
  await user.click(increase)
  expect(count).toHaveTextContent('3 人')
  expect(health.enemy).toBe(300)

  health.enemy = 123
  await user.click(button('初始化局面'))
  await waitFor(() => expect(dialog).not.toBeVisible())
  expect(people.count).toBe(3)
  expect(health.enemy).toBe(300)

  health.undo()
  expect(health.enemy).toBe(123)
  expect(health.canRedo).toBe(true)
  await user.click(open)
  await user.click(button('清空歷史'))
  await waitFor(() => expect(dialog).not.toBeVisible())
  expect(health.enemy).toBe(123)
  expect(health.canUndo).toBe(false)
  expect(health.canRedo).toBe(false)
})
</script>

<art title="GameSettings" category="Scoreboard">
  <variant name="Default" default :play="settings">
    <GameSettings build-version="Musea" />
  </variant>
</art>
