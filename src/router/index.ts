import { createRouter, createWebHistory } from 'vue-router'

import { APP_NAME } from '@/config/app'
import { getGameById } from '@/minigames/registry'
import GamePlaceholderView from '@/views/GamePlaceholderView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import WelcomeView from '@/views/WelcomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'welcome',
      component: WelcomeView,
    },
    {
      path: '/play/:gameId',
      name: 'game',
      component: GamePlaceholderView,
      props: true,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
    },
  ],
})

router.afterEach((to) => {
  if (to.name === 'welcome') {
    document.title = APP_NAME
    return
  }

  if (to.name === 'game') {
    const gameId = typeof to.params.gameId === 'string' ? to.params.gameId : undefined
    const game = gameId ? getGameById(gameId) : undefined

    document.title = game ? `${game.title} — ${APP_NAME}` : `Not found — ${APP_NAME}`
    return
  }

  document.title = `Not found — ${APP_NAME}`
})

export default router
