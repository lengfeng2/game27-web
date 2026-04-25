import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GameState, Monster, Turret, Level, Position } from '@/types'
import { getLevel, levels } from '@/data/levels'
import { getTurretType, getTurretStats, turretTypes } from '@/data/turrets'
import { getMonsterType } from '@/data/monsters'
import { gameConfig } from '@/data/config'

export const useGameStore = defineStore('game', () => {
  const state = ref<GameState>({
    status: 'idle',
    currentLevel: null,
    gold: 0,
    lives: 0,
    currentWave: 0,
    totalWaves: 0,
    gameSpeed: 1,
    monsters: [],
    turrets: [],
    selectedTurret: null,
    selectedTurretType: null,
    time: 0
  })

  const isPlaying = computed(() => state.value.status === 'playing')
  const isPaused = computed(() => state.value.status === 'paused')
  const isVictory = computed(() => state.value.status === 'victory')
  const isDefeat = computed(() => state.value.status === 'defeat')
  
  const unlockedLevels = computed(() => {
    return levels.map(level => {
      if (level.id === 1) {
        return { ...level, unlocked: true }
      }
      const previousLevel = levels.find(l => l.id === level.id - 1)
      return { ...level, unlocked: previousLevel?.completed || false }
    })
  })

  function startGame(levelId: number) {
    const level = getLevel(levelId)
    if (!level) return

    state.value = {
      status: 'playing',
      currentLevel: { ...level },
      gold: level.startGold,
      lives: level.lives,
      currentWave: 0,
      totalWaves: level.waves.length,
      gameSpeed: 1,
      monsters: [],
      turrets: [],
      selectedTurret: null,
      selectedTurretType: null,
      time: 0
    }
  }

  function pauseGame() {
    if (state.value.status === 'playing') {
      state.value.status = 'paused'
    }
  }

  function resumeGame() {
    if (state.value.status === 'paused') {
      state.value.status = 'playing'
    }
  }

  function togglePause() {
    if (state.value.status === 'playing') {
      pauseGame()
    } else if (state.value.status === 'paused') {
      resumeGame()
    }
  }

  function setGameSpeed(speed: number) {
    state.value.gameSpeed = Math.max(0.5, Math.min(3, speed))
  }

  function toggleSpeed() {
    const speeds = [1, 2, 3]
    const currentIndex = speeds.indexOf(state.value.gameSpeed)
    const nextIndex = (currentIndex + 1) % speeds.length
    state.value.gameSpeed = speeds[nextIndex]
  }

  function selectTurretType(typeId: string | null) {
    state.value.selectedTurretType = typeId
    state.value.selectedTurret = null
  }

  function selectTurret(turret: Turret | null) {
    state.value.selectedTurret = turret
    state.value.selectedTurretType = null
  }

  function canPlaceTurret(position: Position): boolean {
    if (!state.value.currentLevel) return false
    if (!state.value.selectedTurretType) return false

    const turretType = getTurretType(state.value.selectedTurretType)
    if (!turretType) return false
    if (state.value.gold < turretType.cost) return false

    const isBuildable = state.value.currentLevel.buildablePositions.some(
      p => p.x === position.x && p.y === position.y
    )
    if (!isBuildable) return false

    const hasTurret = state.value.turrets.some(
      t => t.position.x === position.x && t.position.y === position.y
    )
    return !hasTurret
  }

  function placeTurret(position: Position): boolean {
    if (!canPlaceTurret(position)) return false
    if (!state.value.selectedTurretType) return false

    const turretType = getTurretType(state.value.selectedTurretType)
    if (!turretType) return false

    const newTurret: Turret = {
      id: `turret_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      typeId: state.value.selectedTurretType,
      position: { ...position },
      level: 0,
      lastAttackTime: 0,
      angle: 0
    }

    state.value.turrets.push(newTurret)
    state.value.gold -= turretType.cost
    state.value.selectedTurretType = null

    return true
  }

  function canUpgradeTurret(turret: Turret): boolean {
    const turretType = getTurretType(turret.typeId)
    if (!turretType) return false
    if (turret.level >= turretType.upgrades.length) return false

    const upgrade = turretType.upgrades[turret.level]
    return state.value.gold >= upgrade.cost
  }

  function upgradeTurret(turret: Turret): boolean {
    if (!canUpgradeTurret(turret)) return false

    const turretType = getTurretType(turret.typeId)
    if (!turretType) return false

    const upgrade = turretType.upgrades[turret.level]
    state.value.gold -= upgrade.cost
    turret.level += 1

    return true
  }

  function canSellTurret(turret: Turret): number {
    const turretType = getTurretType(turret.typeId)
    if (!turretType) return 0

    let totalCost = turretType.cost
    for (let i = 0; i < turret.level; i++) {
      totalCost += turretType.upgrades[i].cost
    }

    return Math.floor(totalCost * 0.7)
  }

  function sellTurret(turret: Turret): boolean {
    const sellValue = canSellTurret(turret)
    if (sellValue <= 0) return false

    state.value.gold += sellValue
    const index = state.value.turrets.findIndex(t => t.id === turret.id)
    if (index > -1) {
      state.value.turrets.splice(index, 1)
    }

    if (state.value.selectedTurret?.id === turret.id) {
      state.value.selectedTurret = null
    }

    return true
  }

  function spawnMonster(typeId: string) {
    if (!state.value.currentLevel) return

    const monsterType = getMonsterType(typeId)
    if (!monsterType) return

    const path = state.value.currentLevel.path
    const startPos = path[0]

    const newMonster: Monster = {
      id: `monster_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      typeId: typeId,
      health: monsterType.health,
      maxHealth: monsterType.health,
      position: { x: startPos.x, y: startPos.y },
      pathIndex: 0,
      pathProgress: 0,
      speed: monsterType.speed,
      reward: monsterType.reward,
      isBoss: monsterType.isBoss
    }

    state.value.monsters.push(newMonster)
  }

  function damageMonster(monster: Monster, damage: number) {
    monster.health -= damage

    if (monster.health <= 0) {
      state.value.gold += monster.reward
      const index = state.value.monsters.findIndex(m => m.id === monster.id)
      if (index > -1) {
        state.value.monsters.splice(index, 1)
      }
    }
  }

  function monsterReachedEnd(monster: Monster) {
    state.value.lives -= 1
    const index = state.value.monsters.findIndex(m => m.id === monster.id)
    if (index > -1) {
      state.value.monsters.splice(index, 1)
    }

    if (state.value.lives <= 0) {
      state.value.status = 'defeat'
    }
  }

  function startNextWave() {
    if (!state.value.currentLevel) return
    if (state.value.currentWave >= state.value.totalWaves) return

    state.value.currentWave += 1
  }

  function checkWaveComplete() {
    if (!state.value.currentLevel) return

    if (state.value.monsters.length === 0 && state.value.currentWave >= state.value.totalWaves) {
      state.value.status = 'victory'
      const level = levels.find(l => l.id === state.value.currentLevel!.id)
      if (level) {
        level.completed = true
        const lives = state.value.lives
        if (lives >= state.value.currentLevel.lives) {
          level.stars = 3
        } else if (lives >= state.value.currentLevel.lives * 0.5) {
          level.stars = 2
        } else {
          level.stars = 1
        }
      }
    }
  }

  function updateTime(deltaTime: number) {
    state.value.time += deltaTime
  }

  function resetGame() {
    state.value = {
      status: 'idle',
      currentLevel: null,
      gold: 0,
      lives: 0,
      currentWave: 0,
      totalWaves: 0,
      gameSpeed: 1,
      monsters: [],
      turrets: [],
      selectedTurret: null,
      selectedTurretType: null,
      time: 0
    }
  }

  return {
    state,
    isPlaying,
    isPaused,
    isVictory,
    isDefeat,
    unlockedLevels,
    startGame,
    pauseGame,
    resumeGame,
    togglePause,
    setGameSpeed,
    toggleSpeed,
    selectTurretType,
    selectTurret,
    canPlaceTurret,
    placeTurret,
    canUpgradeTurret,
    upgradeTurret,
    canSellTurret,
    sellTurret,
    spawnMonster,
    damageMonster,
    monsterReachedEnd,
    startNextWave,
    checkWaveComplete,
    updateTime,
    resetGame,
    getTurretStats,
    getTurretType,
    getMonsterType,
    turretTypes,
    gameConfig
  }
})
