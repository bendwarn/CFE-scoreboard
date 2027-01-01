<template>
  <div class="score-change-layer" aria-hidden="true">
    <span
      v-for="change in changes"
      :key="change.id"
      class="score-change-number"
      :class="{
        'score-change-number--critical': change.critical,
        'score-change-number--gain': change.points > 0,
      }"
      :style="{
        left: `${change.x}px`,
        top: `${change.y}px`,
        '--drift': `${change.drift}px`,
        '--lift': `${change.lift}px`,
      }"
      @animationend.self="dismiss(change.id)"
    >
      <span class="score-change-number__content">
        <span v-if="change.critical" class="score-change-number__label">爆擊</span>
        <span class="score-change-number__value">
          {{ change.points > 0 ? '+' : '−' }}{{ Math.abs(change.points) }}
        </span>
      </span>
    </span>
  </div>
</template>

<script setup lang="ts">
interface ScoreChange {
  id: number
  points: number
  critical: boolean
  x: number
  y: number
  drift: number
  lift: number
}

const changes = ref<ScoreChange[]>([])
let nextId = 0

function show(target: HTMLElement, points: number, criticalHit: boolean) {
  if (points === 0 || !target.isConnected) return

  const bounds = target.getBoundingClientRect()
  const { innerWidth, innerHeight } = window
  const x = bounds.left + bounds.width / 2
  const y = bounds.top + bounds.height / 2
  const id = nextId++
  const critical = points < 0 && criticalHit
  const towardCenter = innerWidth / 2 - x
  const distance = Math.min(innerWidth * 0.17, critical ? 100 : 76)
  const alternatingDirection = id % 2 === 0 ? 1 : -1
  const direction =
    Math.abs(towardCenter) > distance ? Math.sign(towardCenter) : alternatingDirection
  const lift = critical ? 105 : 76
  const vertical = y < lift + 44 ? 1 : -1
  const inset = critical ? 64 : 40

  changes.value.push({
    id,
    points,
    critical,
    x: Math.min(innerWidth - inset, Math.max(inset, x)),
    y: Math.min(innerHeight - 28, Math.max(28, y)),
    drift: direction * distance,
    lift: vertical * lift,
  })
}

function dismiss(id: number) {
  changes.value = changes.value.filter((change) => change.id !== id)
}

defineExpose({ show })
</script>

<style scoped>
.score-change-layer {
  position: fixed;
  z-index: 30;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.score-change-number {
  position: absolute;
  animation: score-change-arc 950ms both;
}

.score-change-number--critical {
  animation-duration: 1150ms;
}

.score-change-number__content {
  display: flex;
  width: max-content;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  animation: score-change-pop 220ms ease-out both;
}

.score-change-number__value {
  color: #ffe4e6;
  font-size: clamp(1.75rem, 6vw, 2.7rem);
  font-style: italic;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  letter-spacing: -0.045em;
  -webkit-text-stroke: 0.09em #500724;
  paint-order: stroke fill;
  filter: drop-shadow(0 2px 2px #50072480);
}

.score-change-number--gain .score-change-number__value {
  color: #d1fae5;
  -webkit-text-stroke-color: #064e3b;
  filter: drop-shadow(0 2px 2px #064e3b80);
}

.score-change-number--critical .score-change-number__content {
  animation: score-change-critical 320ms ease-out both;
}

.score-change-number--critical .score-change-number__value {
  color: #fef3c7;
  font-size: clamp(2.6rem, 8vw, 4rem);
  -webkit-text-stroke-color: #5c2406;
  filter: drop-shadow(0 3px 3px #78350fa0);
}

.score-change-number__label {
  display: inline-flex;
  align-items: center;
  gap: 0.35em;
  border: 1px solid #fbbf24;
  border-radius: 0.25rem;
  background: #451a03;
  padding: 0.13rem 0.45rem;
  color: #fef3c7;
  font-size: 0.7rem;
  font-weight: 900;
  line-height: 1;
  transform: skewX(-8deg);
}

.score-change-number__label::before,
.score-change-number__label::after {
  content: '✦';
  color: #fbbf24;
}

@keyframes score-change-arc {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%);
  }

  9% {
    opacity: 1;
  }

  48% {
    transform: translate(calc(-50% + var(--drift) * 0.62), calc(-50% + var(--lift)));
  }

  75% {
    opacity: 1;
  }

  100% {
    opacity: 0;
    transform: translate(calc(-50% + var(--drift)), calc(-50% + var(--lift) * 0.64));
  }
}

@keyframes score-change-pop {
  from {
    transform: scale(0.75);
  }

  to {
    transform: scale(1);
  }
}

@keyframes score-change-critical {
  0% {
    transform: scale(0.58) rotate(-10deg);
  }

  42% {
    transform: scale(1.27) rotate(3deg);
  }

  70% {
    transform: scale(0.96) rotate(-1deg);
  }

  100% {
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .score-change-number {
    transform: translate(-50%, -50%);
    animation: score-change-fade 900ms both;
  }

  .score-change-number .score-change-number__content {
    animation: none;
  }

  @keyframes score-change-fade {
    0%,
    75% {
      opacity: 1;
    }

    100% {
      opacity: 0;
    }
  }
}
</style>
