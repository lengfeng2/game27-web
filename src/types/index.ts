export interface Position {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export interface TurretType {
  id: string
  name: string
  cost: number
  damage: number
  range: number
  attackSpeed: number
  color: string
  description: string
  upgrades: TurretUpgrade[]
}

export interface TurretUpgrade {
  level: number
  cost: number
  damage: number
  range: number
  attackSpeed: number
}

export interface Turret {
  id: string
  typeId: string
  position: Position
  level: number
  lastAttackTime: number
  angle: number
}

export interface MonsterType {
  id: string
  name: string
  health: number
  speed: number
  reward: number
  color: string
  size: number
  isBoss: boolean
}

export interface Monster {
  id: string
  typeId: string
  health: number
  maxHealth: number
  position: Position
  pathIndex: number
  pathProgress: number
  speed: number
  reward: number
  isBoss: boolean
}

export interface Wave {
  id: number
  monsters: WaveMonster[]
  delay: number
  isBossWave: boolean
}

export interface WaveMonster {
  typeId: string
  count: number
  delay: number
}

export interface Level {
  id: number
  name: string
  theme: string
  themeColor: string
  gridSize: Size
  path: Position[]
  buildablePositions: Position[]
  waves: Wave[]
  startGold: number
  lives: number
  unlocked: boolean
  completed: boolean
  stars: number
}

export interface GameState {
  status: 'idle' | 'playing' | 'paused' | 'victory' | 'defeat'
  currentLevel: Level | null
  gold: number
  lives: number
  currentWave: number
  totalWaves: number
  gameSpeed: number
  monsters: Monster[]
  turrets: Turret[]
  selectedTurret: Turret | null
  selectedTurretType: string | null
  time: number
}

export interface GameConfig {
  tileSize: number
  monsterBaseSpeed: number
  baseGold: number
  baseLives: number
}
