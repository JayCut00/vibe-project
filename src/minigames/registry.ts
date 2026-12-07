import { games } from './index'
import type { GameDefinition } from './types'

const DEFAULT_ORDER = 100
const GAME_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Validates a registry. A bad registry is a programmer error, so it throws loudly rather than
 * silently hiding a game. Exported so the duplicate-id and kebab-case guards can be unit-tested
 * with synthetic entries; production calls it once at import time below.
 */
export function assertRegistryIsValid(registry: readonly GameDefinition[]): void {
  const seen = new Set<string>()

  for (const game of registry) {
    if (!GAME_ID_PATTERN.test(game.id)) {
      throw new Error(
        `Mini game id "${game.id}" is not kebab-case. Ids double as folder names and URL slugs.`,
      )
    }

    if (seen.has(game.id)) {
      throw new Error(`Duplicate mini game id "${game.id}" in src/minigames/index.ts.`)
    }

    seen.add(game.id)
  }
}

function compareWithinStatus(a: GameDefinition, b: GameDefinition): number {
  const orderDifference = (a.order ?? DEFAULT_ORDER) - (b.order ?? DEFAULT_ORDER)
  return orderDifference !== 0 ? orderDifference : a.title.localeCompare(b.title)
}

/** Sorts a registry copy: playable first, then by manual order, then title. */
export function sortGames(registry: readonly GameDefinition[]): GameDefinition[] {
  return [...registry].sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === 'playable' ? -1 : 1
    }

    return compareWithinStatus(a, b)
  })
}

/** All games, playable first, then by manual order, then title. */
export function getGames(): GameDefinition[] {
  return sortGames(games)
}

export function getGameById(id: string): GameDefinition | undefined {
  return games.find((game) => game.id === id)
}

export function getPlayableGames(): GameDefinition[] {
  return getGames().filter((game) => game.status === 'playable')
}

export function getComingSoonGames(): GameDefinition[] {
  return getGames().filter((game) => game.status === 'coming-soon')
}

assertRegistryIsValid(games)
