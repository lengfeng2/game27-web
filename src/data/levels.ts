import type { Level } from '@/types'
import { gameConfig } from './config'

export const levels: Level[] = [
  {
    id: 1,
    name: '草原初遇',
    theme: 'grassland',
    themeColor: '#90EE90',
    gridSize: { width: 12, height: 8 },
    path: [
      { x: -1, y: 3 },
      { x: 2, y: 3 },
      { x: 2, y: 1 },
      { x: 5, y: 1 },
      { x: 5, y: 5 },
      { x: 9, y: 5 },
      { x: 9, y: 2 },
      { x: 12, y: 2 }
    ],
    buildablePositions: [
      { x: 1, y: 2 }, { x: 1, y: 4 },
      { x: 3, y: 0 }, { x: 3, y: 2 }, { x: 4, y: 1 },
      { x: 4, y: 4 }, { x: 4, y: 6 }, { x: 6, y: 4 }, { x: 6, y: 6 },
      { x: 8, y: 4 }, { x: 8, y: 6 }, { x: 10, y: 4 },
      { x: 8, y: 1 }, { x: 10, y: 1 }, { x: 10, y: 3 }
    ],
    waves: [
      {
        id: 1,
        monsters: [{ typeId: 'slime', count: 5, delay: 1000 }],
        delay: 0,
        isBossWave: false
      },
      {
        id: 2,
        monsters: [{ typeId: 'slime', count: 8, delay: 800 }],
        delay: 2000,
        isBossWave: false
      },
      {
        id: 3,
        monsters: [
          { typeId: 'slime', count: 5, delay: 1000 },
          { typeId: 'rabbit', count: 3, delay: 800 }
        ],
        delay: 2000,
        isBossWave: false
      },
      {
        id: 4,
        monsters: [{ typeId: 'rabbit', count: 8, delay: 700 }],
        delay: 2000,
        isBossWave: false
      },
      {
        id: 5,
        monsters: [{ typeId: 'bear', count: 3, delay: 1500 }],
        delay: 2000,
        isBossWave: false
      }
    ],
    startGold: 150,
    lives: gameConfig.baseLives,
    unlocked: true,
    completed: false,
    stars: 0
  },
  {
    id: 2,
    name: '森林迷踪',
    theme: 'forest',
    themeColor: '#228B22',
    gridSize: { width: 12, height: 8 },
    path: [
      { x: -1, y: 1 },
      { x: 3, y: 1 },
      { x: 3, y: 4 },
      { x: 1, y: 4 },
      { x: 1, y: 7 },
      { x: 6, y: 7 },
      { x: 6, y: 3 },
      { x: 10, y: 3 },
      { x: 10, y: 6 },
      { x: 12, y: 6 }
    ],
    buildablePositions: [
      { x: 1, y: 0 }, { x: 2, y: 1 }, { x: 4, y: 1 },
      { x: 2, y: 3 }, { x: 4, y: 3 }, { x: 4, y: 5 },
      { x: 0, y: 5 }, { x: 2, y: 5 }, { x: 2, y: 7 },
      { x: 5, y: 6 }, { x: 7, y: 6 }, { x: 5, y: 4 }, { x: 7, y: 4 },
      { x: 7, y: 2 }, { x: 9, y: 2 }, { x: 9, y: 4 },
      { x: 11, y: 5 }, { x: 11, y: 7 }, { x: 9, y: 7 }
    ],
    waves: [
      {
        id: 1,
        monsters: [{ typeId: 'slime', count: 6, delay: 900 }],
        delay: 0,
        isBossWave: false
      },
      {
        id: 2,
        monsters: [
          { typeId: 'slime', count: 4, delay: 1000 },
          { typeId: 'rabbit', count: 4, delay: 700 }
        ],
        delay: 2000,
        isBossWave: false
      },
      {
        id: 3,
        monsters: [{ typeId: 'bear', count: 4, delay: 1200 }],
        delay: 2000,
        isBossWave: false
      },
      {
        id: 4,
        monsters: [{ typeId: 'ghost', count: 6, delay: 800 }],
        delay: 2000,
        isBossWave: false
      },
      {
        id: 5,
        monsters: [
          { typeId: 'bear', count: 3, delay: 1500 },
          { typeId: 'ghost', count: 5, delay: 900 }
        ],
        delay: 2000,
        isBossWave: false
      },
      {
        id: 6,
        monsters: [{ typeId: 'boss_slime_king', count: 1, delay: 0 }],
        delay: 3000,
        isBossWave: true
      }
    ],
    startGold: 200,
    lives: gameConfig.baseLives,
    unlocked: false,
    completed: false,
    stars: 0
  },
  {
    id: 3,
    name: '火山危机',
    theme: 'volcano',
    themeColor: '#8B0000',
    gridSize: { width: 12, height: 8 },
    path: [
      { x: -1, y: 4 },
      { x: 2, y: 4 },
      { x: 2, y: 0 },
      { x: 6, y: 0 },
      { x: 6, y: 4 },
      { x: 4, y: 4 },
      { x: 4, y: 7 },
      { x: 8, y: 7 },
      { x: 8, y: 3 },
      { x: 12, y: 3 }
    ],
    buildablePositions: [
      { x: 0, y: 3 }, { x: 0, y: 5 }, { x: 1, y: 4 },
      { x: 1, y: 1 }, { x: 3, y: 1 }, { x: 3, y: 3 },
      { x: 5, y: 1 }, { x: 7, y: 1 }, { x: 5, y: 3 },
      { x: 5, y: 5 }, { x: 7, y: 5 }, { x: 3, y: 5 },
      { x: 3, y: 7 }, { x: 5, y: 7 }, { x: 7, y: 7 },
      { x: 9, y: 6 }, { x: 9, y: 4 }, { x: 9, y: 2 },
      { x: 11, y: 2 }, { x: 11, y: 4 }, { x: 7, y: 3 }
    ],
    waves: [
      {
        id: 1,
        monsters: [{ typeId: 'rabbit', count: 8, delay: 600 }],
        delay: 0,
        isBossWave: false
      },
      {
        id: 2,
        monsters: [{ typeId: 'bear', count: 5, delay: 1000 }],
        delay: 2000,
        isBossWave: false
      },
      {
        id: 3,
        monsters: [
          { typeId: 'ghost', count: 5, delay: 800 },
          { typeId: 'dragon', count: 2, delay: 2000 }
        ],
        delay: 2000,
        isBossWave: false
      },
      {
        id: 4,
        monsters: [{ typeId: 'dragon', count: 4, delay: 1500 }],
        delay: 2000,
        isBossWave: false
      },
      {
        id: 5,
        monsters: [
          { typeId: 'bear', count: 4, delay: 1200 },
          { typeId: 'dragon', count: 3, delay: 1800 }
        ],
        delay: 2000,
        isBossWave: false
      },
      {
        id: 6,
        monsters: [{ typeId: 'ghost', count: 10, delay: 500 }],
        delay: 2000,
        isBossWave: false
      },
      {
        id: 7,
        monsters: [{ typeId: 'boss_dragon_lord', count: 1, delay: 0 }],
        delay: 3000,
        isBossWave: true
      }
    ],
    startGold: 250,
    lives: gameConfig.baseLives,
    unlocked: false,
    completed: false,
    stars: 0
  }
]

export function getLevel(id: number): Level | undefined {
  return levels.find(l => l.id === id)
}
