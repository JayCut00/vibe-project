<script setup lang="ts">
import { RouterLink } from 'vue-router'

import { APP_NAME } from '@/config/app'
</script>

<template>
  <main class="not-found">
    <p class="not-found__eyebrow">{{ APP_NAME }}</p>
    <p class="not-found__code" aria-hidden="true">404</p>
    <h1 class="not-found__title">Page not found</h1>
    <p class="not-found__message">
      This page doesn't exist, or the game you're looking for isn't here.
    </p>

    <RouterLink class="not-found__link" :to="{ name: 'welcome' }">← All games</RouterLink>
  </main>
</template>

<style scoped>
.not-found {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: var(--space-3);
  width: min(100% - 2 * var(--page-pad), 40rem);
  margin-inline: auto;
  padding-block: calc(var(--space-8) + env(safe-area-inset-top))
    calc(var(--space-6) + env(safe-area-inset-bottom));
  min-height: 100dvh;
}

.not-found__eyebrow {
  color: var(--accent-strong);
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.not-found__code {
  color: var(--text-faint);
  font-family: var(--font-display);
  font-size: clamp(4rem, 12vw, 7rem);
  font-weight: 700;
  line-height: 0.9;
  letter-spacing: -0.04em;
}

.not-found__title {
  font-size: var(--step-3);
}

.not-found__message {
  max-width: 32ch;
  color: var(--text-secondary);
  font-size: var(--step-0);
}

.not-found__link {
  display: inline-flex;
  align-items: center;
  min-height: var(--tap-min);
  margin-top: var(--space-3);
  padding: 0.75rem 1rem;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-pill);
  background: var(--glass);
  color: var(--text-secondary);
  font-size: var(--step--1);
  font-weight: 600;
  text-decoration: none;
  backdrop-filter: blur(var(--glass-blur));
}

@media (prefers-reduced-motion: no-preference) {
  .not-found__link {
    transition:
      border-color var(--duration) var(--ease-out),
      color var(--duration) var(--ease-out),
      background-color var(--duration) var(--ease-out);
  }
}

.not-found__link:hover {
  border-color: var(--glass-border-strong);
  color: var(--accent-strong);
}

.not-found__link:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}
</style>
