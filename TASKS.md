# Darting Mini Games — Welcome Screen — completed

Component 1 of the app: the welcome screen that lists every mini game, including ones added in the
future, as tiles. All planned phases are complete (Phase 7 manually verified by user).

Stack: Vue 3 + TypeScript + Vite, `vue-router` 5. No UI library; plain CSS with custom properties.
Alias `@/` → `src/`. Prettier: no semicolons, single quotes, 100 cols, 2-space indent.

Decisions already made:

- Mobile-first, responsive up to desktop.
- Games that are not built yet appear as non-clickable **Coming soon** tiles.
- Visual direction: modern "onyx glass" pub/arcade look — near-black stone surfaces, translucent glass
  layers, warm brass accent, jade secondary, chunky rounded tiles.

The central requirement is that **the welcome screen never needs editing when a game is added**.
The screen renders from a game registry, and the router builds game routes from that same registry.
Adding a game = adding one object to the registry.

File-structure rule (see `AGENTS.md`): every mini game lives in its own folder under
`src/minigames/<game-slug>/`, its components under that folder's `components/`, and its state/rules
in `components/store/use<GameName>Store.ts`. The plan below already follows this.

---

## Target structure

```
src/
  assets/styles/
    tokens.css          # palette, spacing, radius, type, shadows
    base.css            # reset, body background, focus-visible, reduced motion
  components/
    GameTile.vue        # one tile, playable or coming soon (shared app UI)
    GameGrid.vue        # responsive grid + sorting of games (shared app UI)
  minigames/
    types.ts            # GameDefinition, GameStatus
    index.ts            # the registry (single source of truth)
    registry.ts         # helpers: getGames(), getGameById(), groupByStatus()
    <game-slug>/        # one folder per mini game; see AGENTS.md
      <GameName>View.vue
      components/
        <GameComponent>.vue
        store/
          use<GameName>Store.ts
  views/
    WelcomeView.vue     # welcome screen
    GamePlaceholderView.vue  # temporary shell until the first real game view exists
    NotFoundView.vue
  router/
    index.ts            # `/` + `/play/:gameId` routes + 404
  App.vue               # router-view shell only
```

### Registry model (draft)

```ts
export type GameStatus = 'playable' | 'coming-soon'

export interface GameDefinition {
  id: string // stable, kebab-case, used in the URL
  title: string
  tagline: string // one short line for the tile
  icon: string // emoji for v1; swappable for an SVG component later
  status: GameStatus
  players: { min: number; max: number }
  durationMinutes?: number // rough estimate shown as meta
  accent?: string // optional per-game accent colour
  order?: number // manual sort weight within its status group
}
```

Sorting rule: playable games first, then `order` (default 100), then title. Coming-soon tiles keep
their place at the end so the grid reads as "play now / next up".

Seed entries: `501` (playable placeholder), `cricket`, `around-the-clock`, `shanghai`, `bobs-27`
(all coming soon).

---

## Phase 1 — Foundation, tokens and app shell (~1 h) — done

Goal: the app boots into a styled, empty dark shell with no template boilerplate.

Work:

- Delete the Vite starter content from `src/App.vue`; leave `<router-view />` plus a full-height
  flex column wrapper.
- Add `src/assets/styles/tokens.css`: CSS custom properties for
  - background layers (`--bg`, `--surface`, `--surface-raised`), deep charcoal-green base;
  - text (`--text`, `--text-muted`), warm accent (`--accent`, e.g. amber/gold), success/danger;
  - spacing scale (4/8/12/16/24/32/48), radii (12/16/24/999), shadows, font stack;
  - `--content-max: 1120px`, `--tap-min: 48px`.
- Add `src/assets/styles/base.css`: box-sizing reset, margin reset, `body` background gradient,
  `font-family`, `color`, `-webkit-tap-highlight-color`, `:focus-visible` ring, `prefers-reduced-motion`
  guard, `#app { min-height: 100dvh }`.
- Import both stylesheets in `src/main.ts` (tokens before base).
- Update `index.html`: `lang="en"`, title `Darting Mini Games`, `theme-color`.

Done when: `npm run dev` shows a dark full-height page with no starter text, and `npm run build`
passes.

## Phase 2 — Game model and registry (~1 h) — done

Goal: one typed source of truth that the welcome screen and router both read.

Work:

- Create `src/minigames/types.ts` with `GameStatus` and `GameDefinition` as above (keep `icon` a
  string emoji for now; note the future SVG swap in a comment).
- Create `src/minigames/index.ts` exporting `const games: readonly GameDefinition[]` with the five
  seed entries (one `playable`, four `coming-soon`), each with title, tagline, players, duration.
  Each seed that is `playable` must have a matching `src/minigames/<slug>/` folder before it navigates
  (Phase 6).
- Create `src/minigames/registry.ts` with:
  - `getGames()` → sorted copy (playable first, then `order`, then title);
  - `getGameById(id)` → `GameDefinition | undefined`;
  - `getPlayableGames()` / `getComingSoonGames()`.
  - Guard against duplicate ids at module load (throw in dev only).
- Keep `id` validation simple: kebab-case regex, checked at module load.
- Scaffold `src/minigames/501/` with `Game501View.vue` and
  `components/store/use501Store.ts` (player setup, scoring, busts, turn order). Double-out,
  throw-history undo and the board UI stay for the 501 game phase.

Done when: `npm run type-check` passes and a temporary `console.table(getGames())` shows the sorted
list.

## Phase 3 — Welcome screen skeleton and header (~1 h) — done

Goal: a real route at `/` with the Dartygames brand, intro and a reserved grid area.

Work:

- Add `src/config/app.ts` with `APP_NAME`, `APP_NAME_PARTS` and `APP_TAGLINE` so the app name is never
  hardcoded per screen. App name: **Dartygames**.
- Create `src/views/WelcomeView.vue`: `<main>` → hero (`<header>` with "Welcome" eyebrow, onyx glass
  dartboard mark, `Darty` + brass `games` wordmark, tagline) → `<section aria-labelledby>`
  "Mini games" with a live `1 ready · 5 total` chip read from the registry → temporary dashed grid
  slot → footer with `APP_NAME` and "More games on the way".
- Keep the brand inline in the view; extract `AppBrand.vue` only when a second screen needs it.
- Router: add `{ path: '/', name: 'welcome', component: WelcomeView }`, which also removes the
  "no match" console warning.
- Update `index.html` title and description to Dartygames.
- Respect safe areas: `env(safe-area-inset-top)` in the page padding, bottom inset after the footer.
- The dashed grid slot is temporary and is replaced by `GameGrid` + `GameTile` in Phases 4–5.

Done when: `/` shows the Dartygames header, tagline and registry counts at 390 and 1280 widths, with
no horizontal scroll and no router/console errors; `npm run lint` and `npm run build` pass.

## Phase 4 — GameTile component (~1 h) — done

Goal: a single, reusable tile that handles both playable and coming-soon states.

Work:

- Create `src/components/GameTile.vue`, `<script setup lang="ts">`, props
  `{ game: GameDefinition }`, emit `select` with the game id.
- Structure: `<button>` when playable, `<div role="group">`-ish static card when coming soon — or a
  single `<button>` with `:disabled` for coming soon. Prefer the single button with `disabled` plus
  `aria-describedby` pointing at the "Coming soon" badge text, so the card is announced consistently
  and can never navigate.
- Content: icon (large, `aria-hidden`), title, tagline, meta row (`players` as "1–4 players",
  duration as "~10 min"), status badge for coming soon.
- Visuals: dark raised surface, 1px subtle border, 20–24px radius, 16px padding, accent glow on
  hover/focus/active, `transform: translateY(-2px)` on hover (suppressed under reduced motion),
  `min-height` so rows stay even, icon in a tinted rounded square.
- Coming-soon treatment: reduced opacity + grayscale, `cursor: not-allowed`, badge, no hover lift.
- Ensure the whole card is the tap target and ≥48px.

Done when: dropping two hardcoded tiles (one of each state) into `WelcomeView` looks right at
360px and 1280px.

## Phase 5 — Responsive grid, sorting and welcome-screen polish (~1 h) — done

Goal: every registered game renders automatically, in a good-looking responsive grid.

Work:

- Create `src/components/GameGrid.vue`:
  - `<ul>` + `<li>` semantics, `list-style: none`;
  - `display: grid`, `gap: 12px`, `grid-template-columns: 1fr`, `repeat(2, 1fr)` at ≥560px,
    `repeat(3, 1fr)` at ≥900px, capped by `max-width: var(--content-max)` and centred;
  - render `getGames()` through `v-for` with `:key="game.id"`, listen for `select`.
- Optional but cheap: a segmented filter ("All / Playable / Coming soon") with local state, only if
  the list grows past ~8 games. If added, keep it keyboard accessible and keep "All" the default.
- Welcome screen: count line derived from the registry ("2 games ready · 4 coming soon"), empty-state
  message if the registry is empty (should never happen, but the grid must not look broken).
- Spacing pass on phone: 16px page padding, generous gap before footer.

Done when: adding a sixth object to `src/minigames/index.ts` makes a sixth tile appear with no other
edits, and the layout holds at 360 / 560 / 900 / 1280px.

## Phase 6 — Routing from tiles (~1 h) — done

Goal: playable tiles navigate; coming-soon tiles do not.

Work:

- Router: `{ path: '/play/:gameId', name: 'game', component: GamePlaceholderView, props: true }`
  and a catch-all `NotFoundView`. The placeholder is app-level (`src/views/`) and temporary; when a
  game is really built, its entry view lives at `src/minigames/<game-slug>/<GameName>View.vue` and the
  route resolves that instead (see `AGENTS.md`).
- `GamePlaceholderView`: read `gameId` prop, look up `getGameById`, show game title + "coming
  online soon" placeholder + a back link; `watch` the param and route to not-found for unknown ids.
- Optional registry-driven metadata: `document.title` per route via `router.afterEach` or a tiny
  `usePageTitle` helper.
- Tile select handler in `WelcomeView`: `router.push({ name: 'game', params: { gameId } })` for
  playable games only; coming soon does nothing (button disabled).
- Back navigation: browser back must return to `/` with the list scroll position intact (default
  behaviour is fine; do not force scroll-to-top on the welcome route).

Done when: 501 tile navigates and back works; Cricket tile cannot be activated by mouse, touch or
keyboard; `/play/nope` shows NotFound.

## Phase 7 — Accessibility and motion pass (~1 h) — done

Goal: the screen is usable without a mouse and readable for low-vision users.

Work:

- Keyboard sweep: Tab order follows visual order, focus ring visible on dark surfaces, Enter/Space
  activate playable tiles only, no focus trap.
- Semantics: one `<h1>`, section heading `<h2>`, list markup, badges are text (not colour-only),
  icons `aria-hidden`, disabled state explained in the accessible name/description.
- Contrast: text ≥4.5:1, muted text not below 4.5:1 for meta, badge colours checked against the
  tile surface. Fix tokens rather than patching locally.
- Motion: all hover/lift/glow transitions inside `@media (prefers-reduced-motion: no-preference)`.
- Touch: no hover-only information; active/pressed state visible.

Done when: a keyboard-only pass works end to end and a contrast checker shows no failures on the
welcome screen. (Manually verified by user.)

## Phase 8 — Tests, docs and handoff (~1 h) — done

Goal: the "add a game" workflow is locked in and documented.

Work:

- Add Vitest + `@vue/test-utils` (+ `jsdom`) as dev deps, `npm run test` script, minimal config in
  `vite.config.ts`.
- Tests: registry sorting/filtering, duplicate-id guard, `GameTile` renders title/meta and is
  disabled for coming soon, `WelcomeView` renders one tile per registry entry.
- Document in `README.md` a **"Adding a mini game"** section that points to `AGENTS.md`: add the
  registry object → create `src/minigames/<game-slug>/` with its components and
  `components/store/use<GameName>Store.ts` → flip `status` to `playable` → point the router at the
  game's view. Include a 5-line example.
- Update this file's checkboxes and add the next component's heading.

Done when: `npm run test`, `npm run lint` and `npm run build` all pass.

---

## Manual QA checklist (run at the end) — done

- [x] 360×640 phone portrait: one column, no horizontal scroll, tiles reachable with thumb.
- [x] 768×1024 tablet: two columns.
- [x] 1280×800 desktop: three columns, content centred, not stretched edge to edge.
- [x] All tiles from the registry render; playable ones first; count line matches.
- [x] Coming-soon tiles are visibly disabled and cannot be activated.
- [x] Playable tile → game placeholder → back returns to the welcome screen.
- [x] Unknown game URL shows the not-found view.
- [x] Keyboard-only: Tab, Enter, Space behave as described. (Manually verified by user.)
- [x] Reduced-motion OS setting removes lifts/transitions.
- [x] `npm run lint`, `npm run type-check`, `npm run build`, `npm run test` pass.

## Out of scope for this component

- Actual game logic, scoring, throw input, player management, persistence, sound, PWA/offline,
  backend/leaderboards, light theme.
- Real artwork: icons stay emoji until a game needs custom art, at which point `GameDefinition.icon`
  becomes an SVG component reference in a follow-up phase.

## Open questions

- Should the welcome screen remember a "last played" game and surface a resume card? (Nice-to-have,
  does not block.)
- Should coming-soon tiles be ordered manually via `order`, or driven by a roadmap doc? Current plan:
  manual `order`, default 100.

---

## Next component — 501 game screen (board, throws and scoring)

The welcome screen component is complete. The next component is the first real mini game: 501. It
builds on the scaffold in `src/minigames/501/` and `components/store/use501Store.ts`, and covers the
board UI, throw input, double-out checkout, bust handling and undo. `501` is already marked playable
and routed to `Game501View.vue`; the remaining work is the game UI/logic UX on that view.
