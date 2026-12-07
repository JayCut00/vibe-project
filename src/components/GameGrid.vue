<script setup lang="ts">
import GameTile from '@/components/GameTile.vue'
import type { GameDefinition } from '@/minigames/types'

defineProps<{
  games: readonly GameDefinition[]
}>()

const emit = defineEmits<{
  select: [id: string]
}>()

function onSelect(gameId: string): void {
  emit('select', gameId)
}
</script>

<template>
  <p v-if="games.length === 0" class="game-grid__empty">No games yet.</p>

  <ul v-else class="game-grid" role="list">
    <li v-for="game in games" :key="game.id" class="game-grid__item">
      <GameTile :game="game" @select="onSelect" />
    </li>
  </ul>
</template>

<style scoped>
.game-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
  align-content: start;
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}

.game-grid__item {
  min-width: 0;
}

.game-grid__empty {
  padding: var(--space-6);
  border: 1px dashed var(--glass-border-strong);
  border-radius: var(--radius-lg);
  background: linear-gradient(160deg, var(--glass-soft), transparent 60%);
  color: var(--text-muted);
  font-size: var(--step--1);
  text-align: center;
}

@media (min-width: 560px) {
  .game-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 900px) {
  .game-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
