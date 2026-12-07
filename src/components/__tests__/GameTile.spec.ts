import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import GameTile from '@/components/GameTile.vue'
import type { GameDefinition } from '@/minigames/types'

const comingSoonGame: GameDefinition = {
  id: 'cricket',
  title: 'Cricket',
  tagline: 'Close the numbers, stack your marks, block the rest.',
  icon: '🦗',
  status: 'coming-soon',
  players: { min: 2, max: 4 },
  durationMinutes: 25,
}

const playableGame: GameDefinition = {
  id: '501',
  title: '501',
  tagline: 'Count down from 501 and check out before the others.',
  icon: '🎯',
  status: 'playable',
  players: { min: 1, max: 8 },
  durationMinutes: 20,
}

describe('GameTile', () => {
  it('renders the game title, tagline and meta row', () => {
    const wrapper = mount(GameTile, { props: { game: playableGame } })

    expect(wrapper.get('.tile__title').text()).toBe('501')
    expect(wrapper.text()).toContain(playableGame.tagline)
    expect(wrapper.text()).toContain('1–8 players')
    expect(wrapper.text()).toContain('~20 min')
  })

  it('renders the coming-soon badge and disables the tile', () => {
    const wrapper = mount(GameTile, { props: { game: comingSoonGame } })
    const button = wrapper.get('button')

    expect(wrapper.text()).toContain('Cricket')
    expect(wrapper.text()).toContain('Coming soon')
    expect(button.element.disabled).toBe(true)
    expect(button.attributes('aria-describedby')).toBe('game-cricket-status')
  })

  it('emits select with the game id when a playable tile is clicked', async () => {
    const wrapper = mount(GameTile, { props: { game: playableGame } })

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('select')).toEqual([['501']])
  })

  it('does not emit select for a coming-soon tile', async () => {
    const wrapper = mount(GameTile, { props: { game: comingSoonGame } })

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('select')).toBeUndefined()
  })

  it('formats a single-player game without a range', () => {
    const wrapper = mount(GameTile, {
      props: {
        game: { ...comingSoonGame, players: { min: 1, max: 1 }, durationMinutes: undefined },
      },
    })

    expect(wrapper.text()).toContain('1 player')
    expect(wrapper.text()).not.toContain('~')
  })
})
