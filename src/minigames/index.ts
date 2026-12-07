import type { GameDefinition } from './types'

/**
 * The single source of truth for every mini game, playable or not.
 * Adding a game here makes it appear on the welcome screen; nothing else needs to change.
 */
export const games: readonly GameDefinition[] = [
  {
    id: '501',
    title: '501',
    tagline: 'Count down from 501 and check out before the others.',
    icon: '🎯',
    status: 'playable',
    players: { min: 1, max: 8 },
    durationMinutes: 20,
    order: 10,
  },
  {
    id: 'cricket',
    title: 'Cricket',
    tagline: 'Close the numbers, stack your marks, block the rest.',
    icon: '🦗',
    status: 'coming-soon',
    players: { min: 2, max: 8 },
    durationMinutes: 25,
    order: 20,
  },
  {
    id: 'around-the-clock',
    title: 'Around the Clock',
    tagline: 'Work your way around the board, one number at a time.',
    icon: '🕛',
    status: 'coming-soon',
    players: { min: 1, max: 8 },
    durationMinutes: 10,
    order: 30,
  },
  {
    id: 'shanghai',
    title: 'Shanghai',
    tagline: 'Singles, doubles, trebles — then the bull for the big finish.',
    icon: '🐉',
    status: 'coming-soon',
    players: { min: 2, max: 8 },
    durationMinutes: 15,
    order: 40,
  },
  {
    id: 'bobs-27',
    title: 'Bob’s 27',
    tagline: 'Doubles only. Every miss costs you points.',
    icon: '🎲',
    status: 'coming-soon',
    players: { min: 1, max: 1 },
    durationMinutes: 10,
    order: 50,
  },
]
