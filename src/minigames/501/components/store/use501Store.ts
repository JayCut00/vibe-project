import { computed, reactive } from 'vue'

export const STARTING_SCORE = 501

export interface FiveOhOnePlayer {
  id: string
  name: string
  score: number
}

interface Game501State {
  players: FiveOhOnePlayer[]
  activePlayerIndex: number
  /** Score at the start of the active player's turn, restored on a bust. */
  turnStartScore: number
  started: boolean
  winnerId: string | null
}

const state = reactive<Game501State>({
  players: [],
  activePlayerIndex: 0,
  turnStartScore: STARTING_SCORE,
  started: false,
  winnerId: null,
})

let nextPlayerNumber = 1

/**
 * 501 game store. Scaffold for the 501 build: player setup, scoring, busts and turn order.
 * Still to come with the full game: double-out rule, per-turn throw history/undo, and the board UI.
 */
export function use501Store() {
  const activePlayer = computed<FiveOhOnePlayer | null>(
    () => state.players[state.activePlayerIndex] ?? null,
  )

  const isFinished = computed(() => state.winnerId !== null)

  const winner = computed(
    () => state.players.find((player) => player.id === state.winnerId) ?? null,
  )

  function addPlayer(name: string) {
    const trimmed = name.trim()

    if (!trimmed || state.started) {
      return
    }

    state.players.push({
      id: `player-${nextPlayerNumber++}`,
      name: trimmed,
      score: STARTING_SCORE,
    })
  }

  function removePlayer(id: string) {
    if (state.started) {
      return
    }

    const index = state.players.findIndex((player) => player.id === id)

    if (index === -1) {
      return
    }

    state.players.splice(index, 1)

    if (state.activePlayerIndex >= state.players.length) {
      state.activePlayerIndex = 0
      state.turnStartScore = state.players[0]?.score ?? STARTING_SCORE
    }
  }

  function startGame() {
    if (state.started || state.players.length === 0) {
      return
    }

    for (const player of state.players) {
      player.score = STARTING_SCORE
    }

    state.started = true
    state.activePlayerIndex = 0
    state.turnStartScore = STARTING_SCORE
    state.winnerId = null
  }

  /** Records a single dart. Returns false when the throw is rejected. */
  function recordThrow(points: number): boolean {
    const player = activePlayer.value

    if (!state.started || isFinished.value || !player) {
      return false
    }

    if (!Number.isFinite(points) || points < 0) {
      return false
    }

    const remaining = player.score - points

    // Bust: going below zero or leaving 1 means the turn scores nothing.
    if (remaining < 0 || remaining === 1) {
      player.score = state.turnStartScore
      endTurn()
      return true
    }

    player.score = remaining

    // Double-out is not enforced yet; it lands with the full 501 game.
    if (remaining === 0) {
      state.winnerId = player.id
      return true
    }

    return true
  }

  function endTurn() {
    if (!state.started || state.players.length === 0 || isFinished.value) {
      return
    }

    state.activePlayerIndex = (state.activePlayerIndex + 1) % state.players.length
    state.turnStartScore = activePlayer.value?.score ?? STARTING_SCORE
  }

  function resetGame() {
    state.started = false
    state.winnerId = null
    state.activePlayerIndex = 0
    state.turnStartScore = STARTING_SCORE

    for (const player of state.players) {
      player.score = STARTING_SCORE
    }
  }

  return {
    state,
    activePlayer,
    isFinished,
    winner,
    addPlayer,
    removePlayer,
    startGame,
    recordThrow,
    endTurn,
    resetGame,
  }
}
