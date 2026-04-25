import type { MonsterType } from '@/types'

export const monsterTypes: MonsterType[] = [
  {
    id: 'slime',
    name: '史莱姆',
    health: 50,
    speed: 1.0,
    reward: 10,
    color: '#8BC34A',
    size: 0.6,
    isBoss: false
  },
  {
    id: 'rabbit',
    name: '小兔子',
    health: 40,
    speed: 1.5,
    reward: 12,
    color: '#FFC0CB',
    size: 0.5,
    isBoss: false
  },
  {
    id: 'bear',
    name: '小熊',
    health: 120,
    speed: 0.7,
    reward: 25,
    color: '#795548',
    size: 0.8,
    isBoss: false
  },
  {
    id: 'ghost',
    name: '幽灵',
    health: 60,
    speed: 1.3,
    reward: 15,
    color: '#E0E0E0',
    size: 0.6,
    isBoss: false
  },
  {
    id: 'dragon',
    name: '小龙',
    health: 200,
    speed: 0.6,
    reward: 40,
    color: '#F44336',
    size: 0.9,
    isBoss: false
  },
  {
    id: 'boss_slime_king',
    name: '史莱姆之王',
    health: 500,
    speed: 0.5,
    reward: 100,
    color: '#4CAF50',
    size: 1.5,
    isBoss: true
  },
  {
    id: 'boss_dragon_lord',
    name: '龙王',
    health: 1000,
    speed: 0.4,
    reward: 200,
    color: '#D32F2F',
    size: 1.8,
    isBoss: true
  }
]

export function getMonsterType(id: string): MonsterType | undefined {
  return monsterTypes.find(m => m.id === id)
}
