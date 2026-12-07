/** Everything the welcome screen and the router need to know about a mini game. */
export type GameStatus = 'playable' | 'coming-soon'

export interface GameDefinition {
  /** Stable kebab-case id. Must match the folder name under `src/minigames/`. */
  id: string
  title: string
  /** One short line for the welcome tile. */
  tagline: string
  /** Emoji for now; swap for an SVG component reference once a game needs custom art. */
  icon: string
  status: GameStatus
  players: {
    min: number
    max: number
  }
  /** Rough length of one round, shown in the tile meta row. */
  durationMinutes?: number
  /** Optional per-game accent colour, defaulting to the app brass accent. */
  accent?: string
  /** Manual sort weight within the playable / coming-soon groups. Lower comes first. */
  order?: number
}
