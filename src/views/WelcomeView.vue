<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { APP_NAME, APP_NAME_PARTS, APP_TAGLINE } from '@/config/app'
import { getComingSoonGames, getGameById, getGames, getPlayableGames } from '@/minigames/registry'
import GameGrid from '@/components/GameGrid.vue'

const router = useRouter()

const games = computed(() => getGames())
const readyCount = computed(() => getPlayableGames().length)
const comingSoonCount = computed(() => getComingSoonGames().length)

function onSelectGame(gameId: string): void {
  const game = getGameById(gameId)

  if (game?.status !== 'playable') {
    return
  }

  void router.push({ name: 'game', params: { gameId } })
}
</script>

<template>
  <main class="welcome">
    <header class="hero">
      <div class="brand-lockup">
        <span class="brand-mark" aria-hidden="true">
          <img class="brand-mark__image" src="/Logo.png" alt="" />
        </span>

        <div class="brand-copy">
          <p class="brand-kicker">Darts mini games</p>
          <h1 class="wordmark">
            <span class="wordmark__lead">{{ APP_NAME_PARTS.lead }}</span>
            <span class="wordmark__accent">{{ APP_NAME_PARTS.accent }}</span>
          </h1>
          <p class="brand-tagline">{{ APP_TAGLINE }}</p>
        </div>
      </div>
    </header>

    <section class="games" aria-labelledby="games-heading">
      <h2 id="games-heading" class="sr-only">Mini games</h2>

      <div class="games__head">
        <p class="count-chip">
          <span class="count-chip__ready">{{ readyCount }} ready</span>
          <span class="count-chip__dot" aria-hidden="true"></span>
          <span class="sr-only">, </span>
          <span>{{ comingSoonCount }} coming soon</span>
        </p>
      </div>

      <GameGrid :games="games" @select="onSelectGame" />
    </section>

    <footer class="welcome__footer">
      <span class="welcome__brand">{{ APP_NAME }}</span>
      <span class="welcome__note">More games on the way</span>
    </footer>
  </main>
</template>

<style scoped>
.welcome {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-6);
  width: min(100% - 2 * var(--page-pad), var(--content-max));
  margin-inline: auto;
  padding-block: calc(var(--space-6) + env(safe-area-inset-top))
    calc(var(--space-6) + env(safe-area-inset-bottom));
}

/* ---- Hero ------------------------------------------------------------- */

.hero {
  display: flex;
  flex-direction: column;
}

.brand-lockup {
  display: inline-flex;
  align-items: center;
  gap: var(--space-4);
  width: fit-content;
  max-width: 100%;
  padding: var(--space-4) var(--space-5);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-xl);
  background:
    radial-gradient(140% 120% at 0% 0%, rgb(255 255 255 / 7%), transparent 52%),
    linear-gradient(145deg, var(--glass-strong), rgb(13 16 21 / 78%));
  box-shadow:
    inset 0 1px 0 var(--glass-highlight),
    0 24px 48px -30px rgb(0 0 0 / 85%),
    0 0 0 1px rgb(242 179 84 / 4%);
  backdrop-filter: blur(var(--glass-blur));
}

.brand-mark {
  display: block;
  flex: none;
  width: 4.25rem;
  height: 4.25rem;
  overflow: hidden;
  border: 1px solid var(--glass-border-strong);
  border-radius: 1.1rem;
  background: var(--onyx-850);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 10%),
    0 10px 24px -14px rgb(0 0 0 / 75%);
}

.brand-mark__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.brand-copy {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
  padding-block: 0.1rem;
}

.brand-kicker {
  color: var(--accent-strong);
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.wordmark {
  display: inline-flex;
  align-items: baseline;
  padding-bottom: 0.08em;
  font-size: var(--step-4);
  line-height: 1;
  letter-spacing: -0.035em;
}

.wordmark__lead {
  color: var(--text);
}

.wordmark__accent {
  color: var(--accent);
}

@supports (background-clip: text) or (-webkit-background-clip: text) {
  .wordmark__accent {
    background-image: linear-gradient(
      120deg,
      var(--accent-strong),
      var(--accent) 45%,
      var(--accent-deep)
    );
    background-clip: text;
    -webkit-background-clip: text;
    color: transparent;
  }
}

.brand-tagline {
  max-width: 30ch;
  margin-top: 0.15rem;
  color: var(--text-muted);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  line-height: 1.45;
  text-wrap: pretty;
}

/* ---- Games section ---------------------------------------------------- */

.games {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-4);
}

.games__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-start;
  gap: var(--space-3);
}

.count-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: 0.35rem 0.75rem;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-pill);
  background: var(--glass);
  color: var(--text-muted);
  font-size: var(--step--1);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  backdrop-filter: blur(var(--glass-blur));
}

.count-chip__ready {
  color: var(--accent-strong);
  font-weight: 650;
}

.count-chip__dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--text-faint);
}



/* ---- Footer ----------------------------------------------------------- */

.welcome__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
  margin-top: auto;
  padding-top: var(--space-5);
  border-top: 1px solid var(--glass-border);
  color: var(--text-muted);
  font-size: var(--step--1);
}

.welcome__brand {
  color: var(--text-secondary);
  font-weight: 600;
  letter-spacing: 0.01em;
}

/* ---- Wider screens ---------------------------------------------------- */

@media (min-width: 720px) {
  .welcome {
    padding-block: calc(var(--space-8) + env(safe-area-inset-top))
      calc(var(--space-6) + env(safe-area-inset-bottom));
  }

  .brand-lockup {
    gap: var(--space-5);
    padding: var(--space-5) var(--space-6);
  }

  .brand-mark {
    width: 5rem;
    height: 5rem;
  }

  .brand-tagline {
    font-size: var(--step--1);
  }
}
</style>
