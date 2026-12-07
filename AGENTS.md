# AGENTS.md

Project rules and conventions for the Darting Mini Games app (Vue 3 + TypeScript + Vite). Read this
before adding files. When the user does not specify a location for new code, follow the structure
below instead of inventing one.

## Hard rule: minigame structure

Every mini game gets its own folder under `src/minigames/`. Nothing game-specific lives outside that
folder.

```
src/
  minigames/
    <game-slug>/                 # folder name === game id === URL slug, kebab-case
      <GameName>View.vue         # entry view rendered by the router for this game
      components/                # everything visual/behavioural for THIS game
        <ComponentName>.vue
        ...
        store/                   # game functionality/state goes here, always
          use<GameName>Store.ts
  components/                    # shared UI used by the welcome screen or 2+ games
  views/                         # app-level screens (welcome, not found, ...)
  router/
  assets/styles/
```

Rules:

1. A new mini game = a new folder `src/minigames/<game-slug>/` plus one registry entry. No other
   folders are created per game.
2. Components belonging to a mini game live in that game's `components/` folder. Do not put game
   components in `src/components/`.
3. Functionality/state ("the store") for a mini game lives **only** in
   `src/minigames/<game-slug>/components/store/`. One store per game by default, named
   `use<GameName>Store.ts`.
4. `src/components/` is reserved for shared UI (welcome tiles/grid, generic controls). If a component
   is used by exactly one game, it belongs in that game's folder.
5. Do not use a game folder for assets shared across games; put those in `src/assets/`.
6. The game folder name is stable: it is the game id and the route/URL slug. Renaming it means
   updating the registry.
7. Entry views must be valid multi-word component names. If the game name starts with a digit,
   prefix it: `501` → `Game501View.vue`.

Example, a game called Cricket:

```
src/minigames/
  cricket/
    CricketView.vue
    components/
      CricketBoard.vue
      CricketScoreRow.vue
      store/
        useCricketStore.ts
```

## Store pattern

No state library is installed; stores are plain Vue composables with module-level state, one per
game. Export a `use<GameName>Store()` function; do not create a store at file scope inside a
component.

```ts
// src/minigames/cricket/components/store/useCricketStore.ts
import { computed, reactive } from 'vue'

interface CricketState {
  activePlayer: string | null
  marks: Record<string, number>
}

const state = reactive<CricketState>({ activePlayer: null, marks: {} })

export function useCricketStore() {
  const isActive = computed(() => state.activePlayer !== null)

  function reset() {
    state.activePlayer = null
    state.marks = {}
  }

  return { state, isActive, reset }
}
```

Keep rules/score logic in the store (pure where possible) so it can be unit-tested without mounting
components. Components read and call the store; they do not own game rules.

## Registry

`src/minigames/index.ts` is the single source of truth for which games exist, their metadata and
their status (`playable` | `coming-soon`). The welcome screen and the router both read it, so a game
appears as a tile without touching the welcome screen.

- Tile order: playable first, then `order`, then title.
- Game ids must be unique, kebab-case, and match the folder name.
- Coming-soon games appear as disabled tiles and must not navigate.

## App conventions

- Vue 3 `<script setup lang="ts">`, Composition API, `@/` alias for `src/`.
- Prettier: no semicolons, single quotes, 100 columns, 2-space indent. Run `npm run lint` and
  `npm run build` before calling work done.
- Styling: scoped CSS plus the design tokens in `src/assets/styles/tokens.css` (onyx glass: near-black
  surfaces, translucent glass layers, warm brass accent, jade secondary). Do not hardcode colours or
  spacing that already has a token.
- Layout is mobile-first and responsive up; tap targets at least `--tap-min` (48px).
- Mini games are presented as tiles on the welcome screen, never as a plain list.

## Adding a new mini game (checklist)

1. Create `src/minigames/<game-slug>/` with the entry view.
2. Put game components in `<game-slug>/components/`.
3. Put game state and rules in `<game-slug>/components/store/use<GameName>Store.ts`.
4. Add the registry entry in `src/minigames/index.ts` (start as `coming-soon` until it is playable).
5. Point the router at the entry view.
6. Verify: `npm run lint`, `npm run build`.
