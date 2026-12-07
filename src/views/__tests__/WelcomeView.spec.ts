import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { describe, expect, it } from 'vitest'

import { getGames, getPlayableGames } from '@/minigames/registry'
import WelcomeView from '@/views/WelcomeView.vue'

const StubView = { template: '<div />' }

async function mountWelcome() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'welcome', component: StubView },
      { path: '/play/:gameId', name: 'game', component: StubView },
    ],
  })

  await router.push('/')
  await router.isReady()

  const wrapper = mount(WelcomeView, { global: { plugins: [router] } })

  return { wrapper, router }
}

describe('WelcomeView', () => {
  it('renders exactly one tile per registry entry, in registry order', async () => {
    const { wrapper } = await mountWelcome()
    const sortedGames = getGames()
    const tiles = wrapper.findAll('button.tile')

    expect(tiles).toHaveLength(sortedGames.length)
    expect(tiles.map((tile) => tile.get('.tile__title').text())).toEqual(
      sortedGames.map((game) => game.title),
    )
  })

  it('derives the ready count from the registry', async () => {
    const { wrapper } = await mountWelcome()

    expect(wrapper.get('.count-chip__ready').text()).toBe(`${getPlayableGames().length} ready`)
  })

  it('navigates to the game route when a playable tile is selected', async () => {
    const { wrapper, router } = await mountWelcome()

    await wrapper.get('button.tile--playable').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('game')
    expect(router.currentRoute.value.params.gameId).toBe(getPlayableGames()[0]?.id)
  })
})
