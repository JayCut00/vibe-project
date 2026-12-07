# 501 Implementation Plan

## Status

- Planning only. **Do not start implementation until explicitly commanded.**
- Target app: Darting Mini Games (Vue 3 + TypeScript + Vite).
- Scope: deliver a playable local 501 mini game (1-8 players) per the decisions below.

## Inputs / decisions (authoritative)

### Original demands

- When the player has selected e.g. triple + 20, the segment on the dartboard should light up that they have thrown that dart.
- There should be a button to switch between the (triple/double/single) button + 1/20, and a normal keypad that allows the user to input their total score. In case of a normal keypad, the dartboard should be lighting up.

### Confirmed decisions

1. **Layout:** In the middle of the screen there's a dartboard. Above the dartboard are 2 clear segments, home player always on the left, opponent on the right. In this segment it displays the names and the remaining score and the average of the darts thrown. Below the dartboard are the score inputs. The triple/double/single buttons are above the score keypad; it spans the whole width of the input keypad.
2. **Manual keypad lighting:** If the player chooses to use the manual score input (so not pressing T/D/S with number) the dartboard should not light up. It is the complete score for the whole turn.
3. **Double-out:** Enforce now.
4. **Bull:** Correct (25 = outer bull/single bull, 50 = bullseye/double bull).
5. **Scope:** Correct (local playable 501).

### Conflict note (must be respected)

- Original demand said “In case of a normal keypad, the dartboard should be lighting up”.
- Decision 2 explicitly overrides this: **manual keypad total input does not light up the dartboard**.
- The plan follows Decision 2. If this should change, update the plan before implementation.

## AGENTS/rules constraints

- All game-specific code lives under `src/minigames/501/`.
- Components go in `src/minigames/501/components/`.
- Store/state/rules go only in `src/minigames/501/components/store/`.
- Do not put game-specific components in `src/components/`.
- Entry view remains `src/minigames/501/Game501View.vue`.
- Registry/router are already wired for `501`; only touch them if required (prefer no changes).
- Use Vue 3 `<script setup lang="ts">`, Composition API, scoped CSS, tokens from `src/assets/styles/tokens.css`.
- Mobile-first, tap targets >= `--tap-min` (48px).
- Run `npm run lint` and `npm run build` before calling work done (Phase 5 also runs tests).

## Proposed file layout

```text
src/minigames/501/
  Game501View.vue
  components/
    Dartboard501.vue
    ScoreInput501.vue
    PlayerScoreCard.vue
    TurnDarts.vue
    store/
      use501Store.ts
      dartboard.ts
  __tests__/
    dartboard.spec.ts
    use501Store.spec.ts
```

Notes:
- `dartboard.ts` holds pure helpers/constants (segment order, points, labels, validation) so rules are unit-testable without mounting components.
- `PlayerScoreCard.vue` is used for the two top segments (home left, opponent right) and can render empty/placeholder state for <2 players.
- Keep names game-specific/clear; no shared-component extraction.

## Data contract (agreed before parallel work)

```ts
export type Multiplier = 1 | 2 | 3
export type InputMode = 'segment' | 'keypad'
export type Segment = 1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|25 // 25 = bull ring; 50 represented separately

export interface DartThrow {
  id: string
  multiplier: 1 | 2 | 3 // 2 + segment 25 means bullseye (50)
  segment: number       // 0=miss, 1-20, 25=bull
  points: number        // 0-60
  label: string         // e.g. T20, D16, S5, 25, BULL, Miss
  isDouble: boolean
}

export interface TurnRecord {
  playerId: string
  darts: DartThrow[]    // segment mode; may be empty for keypad turns
  total: number
  source: 'segment' | 'keypad'
  busted: boolean
}

export interface DartboardHighlight {
  segment: number       // 0 for miss (not rendered)
  multiplier: 1 | 2 | 3
  key: string           // unique per throw for rendering
}
```

Store API (minimum):
- state: `players`, `activePlayerIndex`, `turnStartScore`, `started`, `winnerId`, `inputMode`, `selectedMultiplier`, `currentTurnThrows`, `keypadValue`, `turnHistory`.
- computed: `activePlayer`, `homePlayer`, `awayPlayer` (left/right mapping), `isFinished`, `winner`, `dartboardHighlights` (derived from currentTurnThrows; excludes miss), `currentTurnTotal`, `canSubmitKeypad`, `canUndo`, `averages`.
- actions: `addPlayer`, `removePlayer`, `startGame`, `setInputMode`, `setMultiplier`, `pressKeypadDigit`, `backspaceKeypad`, `clearKeypad`, `submitSegmentThrow(segment)`, `submitMiss()`, `submitKeypadTotal()`, `undoLastAction()`, `endTurn()`, `resetGame()`.

## Game rules (must be implemented)

- Start score: 501 per player.
- Support 1-8 players; default setup should make two-player local play easy (home/away).
- Turn: max 3 darts in segment mode.
- Segment mode score = multiplier * segment (with bull rules: S25=25, D25/BULL=50; T25 invalid).
- **Double-out enforced now:** a player wins only when score reaches exactly 0 and the finishing dart is a double (including D25/bullseye). Reaching 0 on non-double is a bust.
- **Bust:** score < 0, score == 1, or score == 0 with non-double finish. On bust, restore score to turn-start score, clear current turn darts, advance turn.
- Manual keypad total is the complete score for the whole turn (0-180). It applies as one turn action, advances turn (or busts/wins by rules).
- **Keypad + double-out constraint:** because keypad has no per-dart double information, keypad checkout to exactly 0 is **not allowed**. If keypad total would finish the game, reject it with a clear inline message: "Use dart buttons to finish on a double." (This preserves Decision 2 and Decision 3.)
- Keypad totals > 180 or invalid input are rejected.
- Miss: records 0 points, counts as a dart in segment mode, does **not** light up the dartboard.
- Undo: undo last dart in segment mode; undo last committed keypad turn only if no subsequent action and turn state allows (define precisely in store; minimum: undo darts within active turn).
- Average: `(total points scored) / (darts thrown)` * 3 (standard 3-dart average), shown per player; 0.0 / `—` when no darts.

## Layout behavior (Decision 1)

- **Top:** back link, title/context.
- **Above dartboard:** two clear segments/cards. Home player always left, opponent always right.
  - Show: name, remaining score, average.
  - Active player visually indicated.
  - For >2 players, show active player on left and next/selected opponent on right OR show active + next; keep home-left/opponent-right semantics clear (implementation detail: first player is home/left, second is away/right; for N-player rotation, active card is highlighted and list/compact indicator shows rotation). *Minimum acceptable:* 2-player layout exactly as requested; 3-8 player support remains functional via scoreboard strip/list.
- **Middle:** dartboard.
- **Below dartboard:** score inputs.
  - Triple/Double/Single buttons above keypad.
  - Multiplier buttons span whole width of input keypad area.
  - Mode switch (Segment / Keypad) visible and obvious.
  - Segment mode: multiplier + number grid (1-20), 25, 50/BULL, Miss, Undo, End/Next (if needed).
  - Keypad mode: numeric keypad for total turn score + backspace/clear/submit; no T/D/S number-entry meaning.
- Responsive: mobile stacks naturally; desktop keeps dartboard central with cards above and inputs below.

## Phases / taskforce

Total: **5 phases = 5 workers (~1h manual labor each)**. See `501-taskforce-oversight.md` for the workflow overview.

| Phase | Worker (realistic name) | Focus | Est. |
|---|---|---|---|
| 1 | **Marta Kowalski** | Store/domain model + pure dartboard helpers | ~1h |
| 2 | **Daniel Reed** | Dartboard SVG component + highlight rendering | ~1h |
| 3 | **Priya Nair** | Score input panel (segment + keypad modes) | ~1h |
| 4 | **Lucas Bennett** | View composition/layout + wiring | ~1h |
| 5 | **Elena Novak** | Tests, edge cases, accessibility/polish, verification | ~1h |

---

## Phase 1 — Marta Kowalski (Store/domain model)

**Goal:** implement the game rules and UI state as testable store/composable logic.

**Files:**
- `src/minigames/501/components/store/use501Store.ts` (rewrite/extend scaffold)
- `src/minigames/501/components/store/dartboard.ts` (new)

**Tasks:**
- Define types (`Multiplier`, `InputMode`, `DartThrow`, `TurnRecord`, `DartboardHighlight`, state interfaces).
- Add standard dartboard segment order constant and pure helpers: `getDartPoints`, `getDartLabel`, `isDouble`, `isValidKeypadTotal`, `formatAverage`.
- Implement state: players, active turn, mode, selected multiplier, current throws, keypad value, history, winner.
- Implement actions: setup/start/reset, multiplier/mode selection, segment throw, miss, keypad input/submit, undo, end turn.
- Enforce rules: 501 start, 3 darts max, bust (including <0, ==1, ==0 non-double), double-out win, keypad no-checkout rule, turn advance.
- Expose `dartboardHighlights` computed from current segment-mode throws excluding misses.
- Keep module-level reactive state pattern per AGENTS.

**Acceptance criteria:**
- Store can drive the full game without UI.
- Double-out is enforced for segment throws.
- Keypad submit applies whole-turn total and never produces dartboard highlights.
- Miss adds a dart (0 points) but no highlight.
- Bust restores turn-start score.

**Handoff:** exports/types/API contract frozen for Phases 2-4.

## Phase 2 — Daniel Reed (Dartboard SVG + highlight rendering)

**Goal:** render a correct dartboard and light up thrown segments.

**Files:**
- `src/minigames/501/components/Dartboard501.vue` (new)
- (read-only) `src/minigames/501/components/store/dartboard.ts` for segment order/constants

**Tasks:**
- Build SVG dartboard with 20 sectors in standard order, inner/outer single, double ring, treble ring, outer bull (25), bullseye (50).
- Props: `highlights: DartboardHighlight[]`, `disabled?: boolean`, optional `activeMultiplier`.
- Emit `segment-click` payload `{ segment: number; multiplier: 1|2|3 }` when a board segment is clicked (multiplier inferred by ring, or use selected multiplier prop if design chooses; prefer ring-accurate click).
- Visual highlight for highlighted segments: clear brass/accent glow/fill, visible on dark theme.
- **Miss never lights up** (ignore/highlights never contain miss).
- No highlight behavior required for keypad mode because store will provide no highlights (Decision 2).
- Accessible: `role`/labels for segments, focusable targets where practical, visible focus.
- Responsive sizing (SVG scales to container).

**Acceptance criteria:**
- Selecting T20 in segment mode lights T20 segment.
- Multiple darts in current turn can be highlighted.
- Miss produces no lit segment.
- Board looks correct on mobile/desktop.

**Depends on:** Phase 1 contract.

## Phase 3 — Priya Nair (Score input panel)

**Goal:** implement both input modes with the required controls.

**Files:**
- `src/minigames/501/components/ScoreInput501.vue` (new)

**Tasks:**
- Mode switch: `Dartboard input` / `Keypad` (or `Segment` / `Keypad`) with clear active state.
- **Segment mode (default):**
  - Multiplier buttons: Single / Double / Triple. **Span full width of keypad/input area** (Decision 1).
  - Number buttons 1-20.
  - Bull (25) and Bullseye/50 buttons (disabled/handled for invalid triple-bull).
  - Miss button.
  - Undo last dart action.
- **Keypad mode:**
  - Digits 0-9, backspace, clear, submit.
  - Shows typed total.
  - Submit applies whole-turn total (store action).
  - No dartboard lighting (by contract; no highlight emission).
  - Helper/error text area for invalid total / checkout-must-be-double message.
- Emit/call store actions via props/events or direct store usage consistent with project pattern (prefer direct store in component or explicit props; keep simple).
- Disabled states for not-started/finished/invalid actions.
- Tap targets >= 48px, mobile-first.

**Acceptance criteria:**
- User can switch modes.
- Segment mode records a dart via multiplier + number.
- Keypad mode records a turn total.
- Multiplier row spans full width above keypad.

**Depends on:** Phase 1 contract.

## Phase 4 — Lucas Bennett (View composition/layout + wiring)

**Goal:** assemble the 501 screen to match Decision 1.

**Files:**
- `src/minigames/501/Game501View.vue` (rewrite)
- `src/minigames/501/components/PlayerScoreCard.vue` (new)
- `src/minigames/501/components/TurnDarts.vue` (new)

**Tasks:**
- Build layout: header/back/title, top player segments, center dartboard, bottom input panel.
- **Top player segments:** two clear cards above dartboard. Home player always left, opponent always right. Each shows name, remaining score, darts average.
- Active player indicator; winner state.
- Player setup/start/reset controls (minimal, usable): add player name, start game, reset/new game. Default two players (`Home`, `Away`) for quick start.
- Wire `Dartboard501` highlights from store. Wire segment click to store (optional convenience) respecting selected multiplier/ring.
- Wire `ScoreInput501` to store actions/state.
- `TurnDarts.vue`: show current turn darts (up to 3) with labels/points and bust indicator.
- Handle states: setup, in-progress, bust feedback, finished/winner.
- Responsive styling with tokens; no hardcoded colors that have tokens.

**Acceptance criteria:**
- Layout matches Decision 1.
- Segment-mode throw lights dartboard segment.
- Keypad-mode total scores without lighting dartboard.
- Double-out enforced in real play.
- Works on narrow mobile and desktop.

**Depends on:** Phases 1-3.

## Phase 5 — Elena Novak (Tests, edge cases, verification)

**Goal:** lock behavior with tests and pass quality gates.

**Files:**
- `src/minigames/501/__tests__/dartboard.spec.ts` (new)
- `src/minigames/501/__tests__/use501Store.spec.ts` (new)
- Small fixes in Phase 1-4 files only if needed (bug fixes, no scope creep)

**Tasks:**
- `dartboard.spec.ts`: points/labels for S/D/T, bull/50/miss, invalid triple bull, keypad total validation, segment highlight mapping excludes miss.
- `use501Store.spec.ts`: start/reset, segment throw scoring, 3-dart turn limit, bust on over/1/non-double-zero, double-out win, undo, keypad total apply, keypad checkout rejection, miss no-highlight, averages, mode switching.
- Component test only if cheap/stable (optional): ScoreInput501 mode switch.
- Run and fix: `npm run lint`, `npm run test`, `npm run build`.
- Confirm existing tests still pass.

**Acceptance criteria:**
- New tests cover demands/decisions.
- `npm run lint`, `npm run test`, `npm run build` pass.
- No regressions in existing registry/welcome tests.

**Depends on:** Phases 1-4.

## Risks / open edges (resolve before or during implementation)

1. **PNG not inspected by this model:** layout details beyond Decision 1 may differ. Decision 1 is treated as source of truth.
2. **Keypad checkout vs double-out:** keypad cannot prove a double. Plan rejects keypad finishes (exact 0) and requires dart-button checkout. Confirm if acceptable.
3. **>2 players display:** Decision 1 specifies two top segments (home left/opponent right). For 3-8 players, keep two-segment top layout meaningful (active vs next/opponent) and ensure rotation still works; add compact player strip only if needed.
4. **Average definition:** use standard 3-dart average (`points scored / darts thrown * 3`). Display `0.0` before first dart.
5. **Undo scope:** minimum undo within active turn; confirm whether undo should cross committed turns (nice-to-have, not required).

## Definition of done

- 501 is playable end-to-end locally.
- Segment mode: multiplier + number records dart and lights the correct dartboard segment; miss records but does not light.
- Keypad mode: total score input records whole turn; dartboard does not light up.
- Double-out enforced.
- Home/away cards above dartboard show names, remaining score, average.
- Triple/double/single controls above keypad and span full width.
- Lint, tests, build pass.
