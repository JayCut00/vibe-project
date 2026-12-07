<script setup lang="ts">
import { computed } from 'vue'

import type { GameDefinition } from '@/minigames/types'

const props = defineProps<{
  game: GameDefinition
}>()

const emit = defineEmits<{
  select: [id: string]
}>()

const isPlayable = computed(() => props.game.status === 'playable')
const statusId = computed(() => `game-${props.game.id}-status`)

function formatPlayers(min: number, max: number): string {
  if (min === max) {
    return `${min} player${min === 1 ? '' : 's'}`
  }

  return `${min}–${max} players`
}

function formatDuration(minutes: number): string {
  return `~${minutes} min`
}

function onSelect(): void {
  if (!isPlayable.value) {
    return
  }

  emit('select', props.game.id)
}
</script>

<template>
  <button
    type="button"
    class="tile"
    :class="isPlayable ? 'tile--playable' : 'tile--soon'"
    :disabled="!isPlayable"
    :aria-describedby="isPlayable ? undefined : statusId"
    :style="{ '--game-accent': game.accent ?? 'var(--accent)' }"
    @click="onSelect"
  >
    <span class="tile__icon" aria-hidden="true">
      <span class="tile__icon-glyph">{{ game.icon }}</span>
    </span>

    <span class="tile__body">
      <span class="tile__top">
        <span class="tile__title">{{ game.title }}</span>
        <span v-if="!isPlayable" :id="statusId" class="tile__badge">Coming soon</span>
      </span>

      <span class="tile__tagline">{{ game.tagline }}</span>

      <span class="tile__meta">
        <span>{{ formatPlayers(game.players.min, game.players.max) }}</span>
        <span
          v-if="game.durationMinutes !== undefined"
          class="tile__meta-sep"
          aria-hidden="true"
        ></span>
        <span v-if="game.durationMinutes !== undefined" class="sr-only">, </span>
        <span v-if="game.durationMinutes !== undefined">{{
          formatDuration(game.durationMinutes)
        }}</span>
      </span>
    </span>
  </button>
</template>

<style scoped>
.tile {
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
  width: 100%;
  min-width: 0;
  min-height: 9.5rem;
  padding: var(--space-4);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  background:
    radial-gradient(130% 110% at 0% 0%, rgb(255 255 255 / 6%), transparent 52%),
    linear-gradient(160deg, var(--glass-strong), rgb(13 16 21 / 78%));
  box-shadow: var(--shadow-glass);
  color: var(--text);
  text-align: left;
  backdrop-filter: blur(var(--glass-blur));
}

/* Use the app focus colour, not a per-game accent that could be too dark. */
.tile:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

.tile--playable {
  cursor: pointer;
}

@media (hover: hover) {
  .tile--playable:hover {
    border-color: var(--glass-border-strong);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 10%),
      0 28px 56px -24px rgb(0 0 0 / 85%),
      0 0 0 1px color-mix(in srgb, var(--game-accent) 18%, transparent),
      0 18px 44px -22px color-mix(in srgb, var(--game-accent) 28%, transparent);
  }
}

/* Pressed state is visible on touch and with reduced motion. */
.tile--playable:active {
  border-color: var(--glass-border-strong);
  background-color: rgb(0 0 0 / 18%);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 6%),
    0 16px 32px -20px rgb(0 0 0 / 82%),
    0 0 0 1px color-mix(in srgb, var(--game-accent) 14%, transparent);
}

@media (prefers-reduced-motion: no-preference) {
  .tile {
    transition:
      transform var(--duration) var(--ease-out),
      border-color var(--duration) var(--ease-out),
      box-shadow var(--duration) var(--ease-out),
      background-color var(--duration) var(--ease-out);
  }
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .tile--playable:hover {
    transform: translateY(-2px);
  }

  .tile--playable:active {
    transform: translateY(0);
  }
}

/*
 * Coming soon is conveyed by the text badge and by a flat, icon-desaturated
 * surface. Do not fade the whole tile: it pushes meta/badge text below 4.5:1.
 */
.tile--soon {
  cursor: not-allowed;
  border-color: rgb(255 255 255 / 8%);
  background:
    radial-gradient(130% 110% at 0% 0%, rgb(255 255 255 / 3%), transparent 52%),
    linear-gradient(160deg, rgb(13 16 21 / 70%), rgb(9 11 15 / 76%));
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 3%);
}

.tile--soon .tile__icon {
  filter: saturate(0.2) grayscale(0.8);
  opacity: 0.7;
}

.tile--soon .tile__title {
  color: var(--text-secondary);
}

.tile--soon .tile__tagline {
  color: var(--text-muted);
}

.tile__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 3.25rem;
  height: 3.25rem;
  border: 1px solid color-mix(in srgb, var(--game-accent) 24%, var(--glass-border));
  border-radius: var(--radius-md);
  background:
    radial-gradient(120% 120% at 20% 0%, rgb(255 255 255 / 12%), transparent 55%),
    linear-gradient(
      160deg,
      color-mix(in srgb, var(--game-accent) 16%, var(--onyx-800)),
      var(--onyx-850)
    );
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 8%);
}

.tile__icon-glyph {
  font-size: 1.6rem;
  line-height: 1;
  filter: drop-shadow(0 6px 10px rgb(0 0 0 / 28%));
}

.tile__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
  padding-top: 0.1rem;
}

.tile__top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-2) var(--space-3);
}

.tile__title {
  color: var(--text);
  font-family: var(--font-display);
  font-size: var(--step-1);
  font-weight: 650;
  line-height: 1.15;
  letter-spacing: -0.01em;
  text-wrap: balance;
}

.tile__badge {
  display: inline-flex;
  align-items: center;
  flex: none;
  padding: 0.28rem 0.6rem;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-pill);
  background: rgb(255 255 255 / 4%);
  color: var(--text-muted);
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
}

.tile__tagline {
  max-width: 28ch;
  color: var(--text-secondary);
  font-size: var(--step--1);
  line-height: 1.55;
  text-wrap: pretty;
}

.tile__meta {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.55rem;
  margin-top: auto;
  padding-top: var(--space-2);
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.01em;
  font-variant-numeric: tabular-nums;
}

.tile__meta-sep {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--text-faint);
}

@media (min-width: 720px) {
  .tile {
    min-height: 10.5rem;
    padding: var(--space-5);
  }

  .tile__icon {
    width: 3.5rem;
    height: 3.5rem;
  }
}
</style>
