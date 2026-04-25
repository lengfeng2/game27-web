import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import StartPage from '@/views/StartPage.vue'
import LevelSelect from '@/views/LevelSelect.vue'
import GamePage from '@/views/GamePage.vue'
import GameOver from '@/views/GameOver.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Start',
    component: StartPage
  },
  {
    path: '/levels',
    name: 'LevelSelect',
    component: LevelSelect
  },
  {
    path: '/game/:levelId',
    name: 'Game',
    component: GamePage
  },
  {
    path: '/gameover',
    name: 'GameOver',
    component: GameOver
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router