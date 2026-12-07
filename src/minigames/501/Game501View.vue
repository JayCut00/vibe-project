<script setup lang="ts">
import { RouterLink } from 'vue-router'

// Scaffold entry view. The 501 board, throw input and score display are built in the 501 phase.
// State and rules already live in ./components/store/use501Store.ts (see AGENTS.md).
</script>

<template>
  <main class="game-501">
    <RouterLink class="game-501__back" :to="{ name: 'welcome' }">← All games</RouterLink>
    <h1 class="game-501__title">501</h1>
    <p class="game-501__note">Game screen scaffold — the store is ready, the board is next.</p>
  </main>
</template>

<style scoped>
.game-501 {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  width: min(100% - 2 * var(--page-pad), var(--content-max));
  margin-inline: auto;
  padding-block: var(--space-6) calc(var(--space-6) + env(safe-area-inset-bottom));
  min-height: 100dvh;
}

.game-501__back {
  align-self: flex-start;
  color: var(--text-muted);
  font-size: var(--step--1);
  text-decoration: none;
}

.game-501__back:hover {
  color: var(--accent);
}

.game-501__title {
  font-size: var(--step-3);
}

.game-501__note {
  color: var(--text-secondary);
}
</style>
