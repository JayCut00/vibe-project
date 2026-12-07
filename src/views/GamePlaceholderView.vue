<script setup lang="ts">
import { computed, watch } from 'vue'
import type { Component } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

import { getGameById } from '@/minigames/registry'
import Game501View from '@/minigames/501/Game501View.vue'

const props = defineProps<{
  gameId: string
}>()

const router = useRouter()

const playableViews: Record<string, Component> = {
  '501': Game501View,
}

const game = computed(() => getGameById(props.gameId))
const playableView = computed(() => {
  if (!game.value || game.value.status !== 'playable') {
    return undefined
  }

  return playableViews[game.value.id]
})

watch(
  () => props.gameId,
  (gameId) => {
    if (!getGameById(gameId)) {
      void router.replace({ name: 'not-found', params: { pathMatch: ['play', gameId] } })
    }
  },
  { immediate: true },
)
</script>

<template>
  <component :is="playableView" v-if="playableView" />

  <main v-else-if="game" class="game-placeholder">
    <RouterLink class="game-placeholder__back" :to="{ name: 'welcome' }">← All games</RouterLink>

    <p class="game-placeholder__eyebrow">Mini game</p>

    <div class="game-placeholder__heading">
      <span class="game-placeholder__icon" aria-hidden="true">{{ game.icon }}</span>
      <h1 class="game-placeholder__title">{{ game.title }}</h1>
    </div>

    <p class="game-placeholder__tagline">{{ game.tagline }}</p>

    <div class="game-placeholder__card">
      <p class="game-placeholder__status">Coming online soon</p>
      <p class="game-placeholder__note">
        This game is on the board, but it isn't playable yet. Check back after the next throw.
      </p>
    </div>
  </main>
</template>

<style scoped>
.game-placeholder {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-4);
  width: min(100% - 2 * var(--page-pad), var(--content-max));
  margin-inline: auto;
  padding-block: calc(var(--space-6) + env(safe-area-inset-top))
    calc(var(--space-6) + env(safe-area-inset-bottom));
  min-height: 100dvh;
}

.game-placeholder__back {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  min-height: var(--tap-min);
  color: var(--text-muted);
  font-size: var(--step--1);
  font-weight: 500;
  text-decoration: none;
}

@media (prefers-reduced-motion: no-preference) {
  .game-placeholder__back {
    transition: color var(--duration) var(--ease-out);
  }
}

.game-placeholder__back:hover {
  color: var(--accent-strong);
}

.game-placeholder__eyebrow {
  margin-top: var(--space-2);
  color: var(--accent-strong);
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.game-placeholder__heading {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.game-placeholder__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 3.5rem;
  height: 3.5rem;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  background:
    radial-gradient(120% 120% at 20% 0%, rgb(255 255 255 / 10%), transparent 55%),
    linear-gradient(160deg, var(--glass-strong), var(--onyx-850));
  font-size: 1.7rem;
  line-height: 1;
}

.game-placeholder__title {
  font-size: var(--step-4);
  line-height: 1;
  letter-spacing: -0.03em;
}

.game-placeholder__tagline {
  max-width: 34ch;
  color: var(--text-secondary);
  font-size: var(--step-1);
}

.game-placeholder__card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-width: 38rem;
  margin-top: var(--space-4);
  padding: var(--space-5);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  background:
    radial-gradient(130% 110% at 0% 0%, rgb(255 255 255 / 5%), transparent 52%),
    linear-gradient(160deg, var(--glass), rgb(13 16 21 / 72%));
  box-shadow: var(--shadow-glass);
}

.game-placeholder__status {
  color: var(--text);
  font-family: var(--font-display);
  font-size: var(--step-1);
  font-weight: 650;
}

.game-placeholder__note {
  color: var(--text-muted);
  font-size: var(--step--1);
  line-height: 1.6;
}
</style>
