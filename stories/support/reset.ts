import {
  useField,
  useHealth,
  usePeople,
  useShield,
  useSpirit,
  useStar,
} from '../../app/composables/rules'

export function resetScoreboard() {
  usePeople().reset()
  useHealth().reset()
  useShield().reset()
  useSpirit().reset()
  useStar().reset()
  useField().reset()
}
