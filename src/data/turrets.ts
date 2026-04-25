import type { TurretType } from '@/types'

export const turretTypes: TurretType[] = [
  {
    id: 'arrow',
    name: '箭塔',
    cost: 50,
    damage: 15,
    range: 120,
    attackSpeed: 800,
    color: '#4CAF50',
    description: '基础炮塔，攻击速度快',
    upgrades: [
      { level: 1, cost: 50, damage: 25, range: 140, attackSpeed: 700 },
      { level: 2, cost: 100, damage: 40, range: 160, attackSpeed: 600 }
    ]
  },
  {
    id: 'ice',
    name: '冰塔',
    cost: 75,
    damage: 10,
    range: 100,
    attackSpeed: 1000,
    color: '#2196F3',
    description: '减速敌人移动速度',
    upgrades: [
      { level: 1, cost: 75, damage: 18, range: 120, attackSpeed: 900 },
      { level: 2, cost: 150, damage: 30, range: 140, attackSpeed: 800 }
    ]
  },
  {
    id: 'cannon',
    name: '炮塔',
    cost: 100,
    damage: 40,
    range: 110,
    attackSpeed: 1500,
    color: '#FF9800',
    description: '高伤害，攻击范围小',
    upgrades: [
      { level: 1, cost: 100, damage: 65, range: 130, attackSpeed: 1400 },
      { level: 2, cost: 200, damage: 100, range: 150, attackSpeed: 1200 }
    ]
  },
  {
    id: 'magic',
    name: '魔法塔',
    cost: 150,
    damage: 30,
    range: 150,
    attackSpeed: 1200,
    color: '#9C27B0',
    description: '远程攻击，伤害中等',
    upgrades: [
      { level: 1, cost: 150, damage: 50, range: 170, attackSpeed: 1100 },
      { level: 2, cost: 300, damage: 80, range: 190, attackSpeed: 1000 }
    ]
  }
]

export function getTurretType(id: string): TurretType | undefined {
  return turretTypes.find(t => t.id === id)
}

export function getTurretStats(typeId: string, level: number): {
  damage: number
  range: number
  attackSpeed: number
} {
  const turretType = getTurretType(typeId)
  if (!turretType) {
    return { damage: 0, range: 0, attackSpeed: 0 }
  }
  
  if (level === 0) {
    return {
      damage: turretType.damage,
      range: turretType.range,
      attackSpeed: turretType.attackSpeed
    }
  }
  
  const upgrade = turretType.upgrades[level - 1]
  if (upgrade) {
    return {
      damage: upgrade.damage,
      range: upgrade.range,
      attackSpeed: upgrade.attackSpeed
    }
  }
  
  return {
    damage: turretType.damage,
    range: turretType.range,
    attackSpeed: turretType.attackSpeed
  }
}
