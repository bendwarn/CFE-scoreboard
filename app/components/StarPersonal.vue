<template>
  <div
    ref="ring"
    class="star star-ring"
    role="group"
    aria-label="個人星辰"
    @pointerdown="resetLongPress"
    @keydown="resetLongPress"
  >
    <button
      v-for="(name, i) in stars"
      :key="name"
      type="button"
      class="star-ring__button"
      :class="{ 'star-ring__button--team': i === active }"
      :style="{ '--slot-angle': `${(i * 360) / stars.length}deg` }"
      :aria-label="i === active ? `破星，${name}行隊伍星辰` : `${name}行星辰`"
      :aria-pressed="i === active ? undefined : (summoned?.[i] ?? false)"
      :aria-describedby="summoned?.[i] ? summonedDescriptionId : undefined"
      aria-keyshortcuts="Delete"
      v-on-long-press="(event: PointerEvent) => holdStar(i, event)"
      @click="selectStar(i)"
      @contextmenu.prevent
      @keydown.delete.prevent="star.clearSummoned(pos, index, i)"
    >
      <span :class="elementStroke[i]" class="star-ring__mark" aria-hidden="true">
        <span :class="elementFill[i]" class="icon icon-star" />
      </span>
      <span v-if="summoned?.[i]" class="star-ring__summoned" aria-hidden="true">✓</span>
    </button>
    <span :id="summonedDescriptionId" hidden>已召喚過</span>
  </div>
</template>

<script setup lang="ts">
import { vOnLongPress } from '@vueuse/components'
import interact from 'interactjs'
import { historyDragKey } from '../utils/history-drag'

const props = defineProps<{ pos: opponent; index: number }>()
const star = useStar()
const ring = ref<HTMLDivElement>()
const summonedDescriptionId = useId()
const registerHistoryDrag = inject(historyDragKey, () => {})
const team = computed(() => star[props.pos])
const summoned = computed(() => team.value.summoned[props.index])
const active = computed(() =>
  team.value.summoner === props.index ? team.value.type : undefined,
)
const stars = ['金', '火', '水', '土', '木']
let longPressedStar: element | undefined

function resetLongPress() {
  longPressedStar = undefined
}

function holdStar(type: element, event: PointerEvent) {
  if (
    !event.isPrimary ||
    event.button !== 0 ||
    !(event.target instanceof Node) ||
    !ring.value?.contains(event.target)
  ) {
    return
  }

  longPressedStar = type
  star.clearSummoned(props.pos, props.index, type)
}

function selectStar(type: element) {
  if (type === longPressedStar) {
    resetLongPress()
    return
  }

  if (type === active.value) {
    star.breakStar(props.pos)
  } else {
    star.toggle(props.pos, props.index, type)
  }
}

onMounted(() => {
  if (ring.value) registerHistoryDrag(interact(ring.value).draggable(true))
})

onBeforeUnmount(() => {
  if (ring.value) interact(ring.value).unset()
})
</script>

<style scoped>
.star-ring {
  position: relative;
  width: min(100%, 8.75rem, calc(30dvh - 2.5rem));
  aspect-ratio: 1;
  container-type: inline-size;
  align-self: center;
  flex-shrink: 0;
}

.star-ring::before {
  position: absolute;
  inset: 18%;
  border: 1px solid #92400e55;
  border-radius: 50%;
  content: '';
  pointer-events: none;
}

.star-ring__button {
  --orbit: 32cqw;

  position: absolute;
  top: 50%;
  left: 50%;
  display: grid;
  width: 34%;
  aspect-ratio: 1;
  place-items: center;
  border: 1px solid #b4530944;
  border-radius: 50%;
  background: #ffefbd;
  padding: 0;
  cursor: pointer;
  font-size: 22cqw;
  -webkit-touch-callout: none;
  transform: translate(-50%, -50%) rotate(var(--slot-angle))
    translateY(calc(-1 * var(--orbit))) rotate(calc(-1 * var(--slot-angle)));
  transition:
    transform 440ms cubic-bezier(0.18, 0.78, 0.22, 1),
    width 440ms ease-out,
    font-size 440ms ease-out,
    background-color 180ms ease-out;
}

.star-ring__button:hover {
  background: #fffbeb;
}

.star-ring__button[aria-pressed='true'] {
  border-color: #78350f;
  background: #fffbeb;
  box-shadow:
    inset 0 0 0 1px #78350f,
    0 0 0 2px #f59e0b80;
}

.star-ring__button--team {
  --orbit: 0px;

  z-index: 1;
  width: 32%;
  border-color: #fbbf24;
  background: #451a03;
  box-shadow: 0 0 0 2px #d9770660;
  font-size: 23cqw;
}

.star-ring__button--team:hover {
  background: #78350f;
}

.star-ring__button:focus-visible {
  outline: 2px solid #78350f;
  outline-offset: 2px;
}

.star-ring__mark {
  display: grid;
  place-items: center;
  filter: drop-shadow(0 0 0.7px currentColor) drop-shadow(0 1px 0.6px currentColor);
}

.star-ring__summoned {
  position: absolute;
  right: -7%;
  bottom: -7%;
  display: grid;
  width: 42%;
  aspect-ratio: 1;
  place-items: center;
  border: 1px solid #fffbeb;
  border-radius: 50%;
  background: #78350f;
  color: #fffdf7;
  font-size: 9cqw;
  font-weight: 900;
  line-height: 1;
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .star-ring__button {
    transition: none;
  }
}
</style>
