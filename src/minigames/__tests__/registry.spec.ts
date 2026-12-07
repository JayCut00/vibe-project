import { afterEach, describe, expect, it, vi } from 'vitest'

import { games } from '@/minigames/index'
import {
  assertRegistryIsValid,
  getComingSoonGames,
  getGameById,
  getGames,
  getPlayableGames,
  sortGames,
} from '@/minigames/registry'
import type { GameDefinition, GameStatus } from '@/minigames/types'

function makeGame(overrides: Partial<GameDefinition> = {}): GameDefinition {
  return {
    id: 'test-game',
    title: 'Test Game',
    tagline: 'A game used by the registry tests.',
    icon: '🎯',
    status: 'coming-soon',
    players: { min: 1, max: 2 },
    ...overrides,
  }
}

describe('sortGames', () => {
  it('puts playable games first regardless of their order value', () => {
    const sorted = sortGames([
      makeGame({ id: 'first-soon', title: 'First Soon', order: 1 }),
      makeGame({ id: 'playable', title: 'Playable', status: 'playable', order: 100 }),
    ])

    expect(sorted.map((game) => game.id)).toEqual(['playable', 'first-soon'])
  })

  it('sorts each status group by order, then title, with default order 100', () => {
    const sorted = sortGames([
      makeGame({ id: 'zulu', title: 'Zulu', order: 10 }),
      makeGame({ id: 'alpha', title: 'Alpha', order: 10 }),
      makeGame({ id: 'default-order', title: 'Default Order' }),
      makeGame({ id: 'earlier', title: 'Earlier', order: 5 }),
    ])

    expect(sorted.map((game) => game.id)).toEqual(['earlier', 'alpha', 'zulu', 'default-order'])
  })

  it('does not mutate the registry it receives', () => {
    const registry = [
      makeGame({ id: 'beta', title: 'Beta', order: 20 }),
      makeGame({ id: 'alpha', title: 'Alpha', order: 10 }),
    ]

    sortGames(registry)

    expect(registry.map((game) => game.id)).toEqual(['beta', 'alpha'])
  })
})

describe('getGames', () => {
  it('sorts the real registry playable first, then order and title', () => {
    const sorted = getGames()
    const statusRank: Record<GameStatus, number> = { playable: 0, 'coming-soon': 1 }
    const ranks = sorted.map((game) => statusRank[game.status])

    expect(sorted).toHaveLength(games.length)
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b))
  })

  it('returns a fresh copy so callers cannot shrink the source registry', () => {
    const sorted = getGames()

    sorted.splice(0, 1)

    expect(getGames()).toHaveLength(games.length)
  })
})

describe('filters', () => {
  it('splits the registry into playable and coming-soon games without losing entries', () => {
    const playable = getPlayableGames()
    const comingSoon = getComingSoonGames()

    expect([...playable, ...comingSoon]).toHaveLength(games.length)
    expect(playable.every((game) => game.status === 'playable')).toBe(true)
    expect(comingSoon.every((game) => game.status === 'coming-soon')).toBe(true)
    expect(playable.map((game) => game.id)).toEqual(
      getGames()
        .filter((game) => game.status === 'playable')
        .map((game) => game.id),
    )
  })
})

describe('getGameById', () => {
  it('finds a game by id and returns undefined for unknown ids', () => {
    expect(getGameById('cricket')?.title).toBe('Cricket')
    expect(getGameById('nope')).toBeUndefined()
  })
})

describe('assertRegistryIsValid', () => {
  it('accepts the real registry', () => {
    expect(() => assertRegistryIsValid(games)).not.toThrow()
  })

  it('throws on duplicate ids', () => {
    expect(() =>
      assertRegistryIsValid([makeGame({ id: 'cricket' }), makeGame({ id: 'cricket' })]),
    ).toThrow(/Duplicate mini game id "cricket"/)
  })

  it('throws when an id is not kebab-case', () => {
    expect(() => assertRegistryIsValid([makeGame({ id: 'Not Kebab' })])).toThrow(/not kebab-case/)
  })
})

describe('module-load guard', () => {
  afterEach(() => {
    vi.doUnmock('@/minigames/index')
    vi.resetModules()
  })

  it('validates the imported registry immediately', async () => {
    vi.resetModules()
    vi.doMock('@/minigames/index', () => ({
      games: [makeGame({ id: 'duplicate' }), makeGame({ id: 'duplicate' })],
    }))

    await expect(import('@/minigames/registry')).rejects.toThrow(
      /Duplicate mini game id "duplicate"/,
    )
  })
})
