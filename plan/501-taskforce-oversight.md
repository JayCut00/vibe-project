# 501 Taskforce Oversight

## Purpose

This document gives a quick oversight of the 501 implementation plan: phases, task assignments, dependencies, and workflow. The detailed spec lives in `501-implementation-plan.md` in the same folder.

## Command status

- **Planning complete. Implementation has NOT started.**
- Start implementation only when the user gives the explicit command to begin.

## Taskforce (5 workers for 5 phases)

| Worker | Role | Phase | ~Effort | Primary deliverable |
|---|---|---|---:|---|
| Marta Kowalski | Game logic engineer | Phase 1 | 1h | `use501Store.ts` + `dartboard.ts` (rules, state, pure helpers) |
| Daniel Reed | UI engineer (SVG) | Phase 2 | 1h | `Dartboard501.vue` (board rendering + segment highlights) |
| Priya Nair | UI engineer (inputs) | Phase 3 | 1h | `ScoreInput501.vue` (mode switch, segment input, keypad) |
| Lucas Bennett | Frontend integrator | Phase 4 | 1h | `Game501View.vue` + player/turn components + layout wiring |
| Elena Novak | QA/test engineer | Phase 5 | 1h | unit tests + lint/test/build verification |

## Phase/task overview

### Phase 1 — Marta Kowalski (~1h)
- [ ] Define dart/turn/input types and store state.
- [ ] Implement pure helpers in `dartboard.ts` (points, labels, validation, constants).
- [ ] Implement segment throws, miss, keypad total submit, undo, end turn, reset.
- [ ] Enforce 501 rules: bust, double-out, turn limit, no keypad checkout.
- [ ] Expose `dartboardHighlights` (segment throws only; miss excluded).

### Phase 2 — Daniel Reed (~1h)
- [ ] Build SVG dartboard (20 sectors, rings, bull, bullseye).
- [ ] Render highlight state for thrown segments.
- [ ] Ensure miss never lights up.
- [ ] Keep board responsive and accessible.

### Phase 3 — Priya Nair (~1h)
- [ ] Build mode switch (Segment / Keypad).
- [ ] Segment mode: Single/Double/Triple row (full width) + 1-20 + 25/50 + Miss + Undo.
- [ ] Keypad mode: numeric total entry + clear/backspace/submit.
- [ ] Show validation/errors (invalid total, keypad checkout blocked).
- [ ] Enforce tap target / disabled states.

### Phase 4 — Lucas Bennett (~1h)
- [ ] Compose `Game501View.vue` per layout decision.
- [ ] Add top player cards (home left, opponent right): name, remaining, average.
- [ ] Add center dartboard and bottom input panel.
- [ ] Add turn-darts display and setup/start/reset controls.
- [ ] Wire store <-> components; handle setup/in-progress/bust/win states.

### Phase 5 — Elena Novak (~1h)
- [ ] Add `dartboard.spec.ts` (pure helper coverage).
- [ ] Add `use501Store.spec.ts` (rules + mode behavior).
- [ ] Fix issues found during testing (scope-limited).
- [ ] Run `npm run lint`, `npm run test`, `npm run build`.
- [ ] Confirm no regressions.

## Workflow

```text
Marta (Phase 1: contract + rules)
   |------------------------------|
   |                              |
Daniel (Phase 2: dartboard)   Priya (Phase 3: inputs)
   |                              |
   ---------------|----------------
                  |
            Lucas (Phase 4: integration/layout)
                  |
            Elena (Phase 5: tests + verification)
                  |
             Done (after user command + green checks)
```

### Workflow rules

1. **Phase 1 first:** Marta publishes the store/types contract before Phase 2/3 start coding against it.
2. **Parallel middle:** Daniel and Priya can work in parallel after Phase 1 contract is stable.
3. **Integration after UI parts:** Lucas integrates once Phases 1-3 outputs are ready.
4. **QA last:** Elena validates the integrated result and runs quality gates.
5. **No scope creep:** only 501 game scope; no unrelated refactors.
6. **User gate:** do not begin implementation until the user gives the command.

## Key decisions to preserve during implementation

- Double-out is enforced now.
- Miss does **not** light up the dartboard.
- Manual keypad total input does **not** light up the dartboard (Decision 2 overrides original demand).
- Keypad input is a whole-turn total.
- Top layout: two player segments above dartboard (home left, opponent right) showing name, remaining score, average.
- Bottom layout: T/D/S buttons above keypad and spanning full keypad width.

## Handoff checklist (when implementation is commanded)

- [ ] Confirm Decision 2 conflict resolution is accepted (keypad = no board light).
- [ ] Confirm keypad-checkout rejection is acceptable for double-out enforcement.
- [ ] Assign Phase 1 to Marta and start.
- [ ] After Phase 1, assign Phase 2 to Daniel and Phase 3 to Priya.
- [ ] After Phases 2-3, assign Phase 4 to Lucas.
- [ ] After Phase 4, assign Phase 5 to Elena.
- [ ] Report results and verification output.
