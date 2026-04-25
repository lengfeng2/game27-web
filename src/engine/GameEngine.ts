import * as PIXI from 'pixi.js'
import type { Position, Level, Turret, Monster, Wave } from '@/types'
import { getTurretStats, getTurretType } from '@/data/turrets'
import { getMonsterType } from '@/data/monsters'
import { gameConfig } from '@/data/config'
import { useGameStore } from '@/stores/game'

export class GameEngine {
  private app: PIXI.Application
  private container: PIXI.Container
  private gameStore: ReturnType<typeof useGameStore>
  
  private mapContainer: PIXI.Container
  private pathContainer: PIXI.Container
  private buildableContainer: PIXI.Container
  private turretContainer: PIXI.Container
  private monsterContainer: PIXI.Container
  private bulletContainer: PIXI.Container
  private uiContainer: PIXI.Container
  
  private tileSize: number = gameConfig.tileSize
  private currentLevel: Level | null = null
  
  private waveTimer: number = 0
  private waveMonsterIndex: number = 0
  private waveMonsterTimer: number = 0
  private currentWaveData: Wave | null = null
  
  private bullets: Bullet[] = []
  private onPlaceTurretCallback: ((pos: Position) => void) | null = null
  private onSelectTurretCallback: ((turret: Turret | null) => void) | null = null

  constructor(canvas: HTMLCanvasElement, gameStore: ReturnType<typeof useGameStore>) {
    this.gameStore = gameStore
    
    this.app = new PIXI.Application({
      view: canvas,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: 0x2c3e50,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true
    })
    
    this.container = new PIXI.Container()
    this.app.stage.addChild(this.container)
    
    this.mapContainer = new PIXI.Container()
    this.pathContainer = new PIXI.Container()
    this.buildableContainer = new PIXI.Container()
    this.turretContainer = new PIXI.Container()
    this.monsterContainer = new PIXI.Container()
    this.bulletContainer = new PIXI.Container()
    this.uiContainer = new PIXI.Container()
    
    this.container.addChild(this.mapContainer)
    this.container.addChild(this.pathContainer)
    this.container.addChild(this.buildableContainer)
    this.container.addChild(this.turretContainer)
    this.container.addChild(this.monsterContainer)
    this.container.addChild(this.bulletContainer)
    this.container.addChild(this.uiContainer)
    
    this.app.ticker.add(this.update.bind(this))
    
    window.addEventListener('resize', this.onResize.bind(this))
  }

  private onResize() {
    this.app.renderer.resize(window.innerWidth, window.innerHeight)
    this.centerMap()
  }

  private centerMap() {
    if (!this.currentLevel) return
    
    const mapWidth = this.currentLevel.gridSize.width * this.tileSize
    const mapHeight = this.currentLevel.gridSize.height * this.tileSize
    
    const scaleX = (window.innerWidth - 300) / mapWidth
    const scaleY = (window.innerHeight - 100) / mapHeight
    const scale = Math.min(scaleX, scaleY, 1)
    
    this.mapContainer.scale.set(scale)
    this.pathContainer.scale.set(scale)
    this.buildableContainer.scale.set(scale)
    this.turretContainer.scale.set(scale)
    this.monsterContainer.scale.set(scale)
    this.bulletContainer.scale.set(scale)
    
    const offsetX = (window.innerWidth - mapWidth * scale) / 2
    const offsetY = (window.innerHeight - mapHeight * scale) / 2 + 30
    
    this.mapContainer.position.set(offsetX, offsetY)
    this.pathContainer.position.set(offsetX, offsetY)
    this.buildableContainer.position.set(offsetX, offsetY)
    this.turretContainer.position.set(offsetX, offsetY)
    this.monsterContainer.position.set(offsetX, offsetY)
    this.bulletContainer.position.set(offsetX, offsetY)
  }

  loadLevel(level: Level) {
    this.currentLevel = level
    this.waveTimer = 0
    this.waveMonsterIndex = 0
    this.waveMonsterTimer = 0
    this.currentWaveData = null
    this.bullets = []
    
    this.clearContainers()
    this.renderMap(level)
    this.renderPath(level)
    this.renderBuildablePositions(level)
    this.centerMap()
  }

  private safeRemoveContainer(container: PIXI.Container) {
    for (let i = container.children.length - 1; i >= 0; i--) {
      const child = container.children[i]
      this.safeRemoveChild(child)
    }
    container.removeChildren()
  }

  private safeRemoveChild(child: PIXI.DisplayObject) {
    try {
      if (child instanceof PIXI.Container) {
        for (let i = child.children.length - 1; i >= 0; i--) {
          this.safeRemoveChild(child.children[i])
        }
      }
      
      if ('eventMode' in child) {
        (child as any).eventMode = 'none'
      }
      if ('interactive' in child) {
        (child as any).interactive = false
      }
      if ('removeAllListeners' in child) {
        (child as any).removeAllListeners()
      }
      if ('destroy' in child && typeof (child as any).destroy === 'function') {
        try {
          (child as any).destroy({ children: true, texture: false })
        } catch (e) {
          // 忽略销毁错误
        }
      }
    } catch (e) {
      // 忽略安全移除时的错误
    }
  }

  private clearContainers() {
    this.safeRemoveContainer(this.mapContainer)
    this.safeRemoveContainer(this.pathContainer)
    this.safeRemoveContainer(this.buildableContainer)
    this.safeRemoveContainer(this.turretContainer)
    this.safeRemoveContainer(this.monsterContainer)
    this.safeRemoveContainer(this.bulletContainer)
    this.safeRemoveContainer(this.uiContainer)
  }

  private renderMap(level: Level) {
    const { width, height } = level.gridSize
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const tile = new PIXI.Graphics()
        const isLight = (x + y) % 2 === 0
        
        if (level.theme === 'grassland') {
          tile.beginFill(isLight ? 0x90EE90 : 0x7CCD7C)
        } else if (level.theme === 'forest') {
          tile.beginFill(isLight ? 0x228B22 : 0x1C7A1C)
        } else if (level.theme === 'volcano') {
          tile.beginFill(isLight ? 0x8B4513 : 0x704214)
        }
        
        tile.drawRect(
          x * this.tileSize,
          y * this.tileSize,
          this.tileSize,
          this.tileSize
        )
        tile.endFill()
        
        tile.lineStyle(1, 0x000000, 0.1)
        tile.drawRect(
          x * this.tileSize,
          y * this.tileSize,
          this.tileSize,
          this.tileSize
        )
        
        this.mapContainer.addChild(tile)
      }
    }
  }

  private renderPath(level: Level) {
    const path = level.path
    const graphics = new PIXI.Graphics()
    
    graphics.lineStyle(this.tileSize * 0.8, 0xD2B48C, 1)
    graphics.moveTo(
      path[0].x * this.tileSize + this.tileSize / 2,
      path[0].y * this.tileSize + this.tileSize / 2
    )
    
    for (let i = 1; i < path.length; i++) {
      graphics.lineTo(
        path[i].x * this.tileSize + this.tileSize / 2,
        path[i].y * this.tileSize + this.tileSize / 2
      )
    }
    
    graphics.endFill()
    this.pathContainer.addChild(graphics)
    
    const endPoint = path[path.length - 1]
    const carrot = new PIXI.Graphics()
    carrot.beginFill(0xFF6B35)
    carrot.drawEllipse(
      endPoint.x * this.tileSize + this.tileSize / 2,
      endPoint.y * this.tileSize + this.tileSize / 2,
      this.tileSize * 0.3,
      this.tileSize * 0.4
    )
    carrot.endFill()
    
    carrot.beginFill(0x228B22)
    carrot.drawEllipse(
      endPoint.x * this.tileSize + this.tileSize / 2,
      endPoint.y * this.tileSize + this.tileSize / 2 - this.tileSize * 0.35,
      this.tileSize * 0.15,
      this.tileSize * 0.15
    )
    carrot.endFill()
    
    this.pathContainer.addChild(carrot)
  }

  private isDisplayObjectValid(obj: PIXI.DisplayObject): boolean {
    try {
      return !!(obj && obj.parent && !('destroyed' in obj && (obj as any).destroyed))
    } catch {
      return false
    }
  }

  private renderBuildablePositions(level: Level) {
    level.buildablePositions.forEach(pos => {
      const tile = new PIXI.Graphics()
      tile.beginFill(0xFFFFFF, 0.1)
      tile.lineStyle(2, 0xFFFFFF, 0.3)
      tile.drawRect(
        pos.x * this.tileSize + 4,
        pos.y * this.tileSize + 4,
        this.tileSize - 8,
        this.tileSize - 8
      )
      tile.endFill()
      
      ;(tile as any).eventMode = 'static'
      ;(tile as any).cursor = 'pointer'
      
      tile.on('pointerover', () => {
        try {
          if (!this.isDisplayObjectValid(tile)) return
          tile.clear()
          tile.beginFill(0x4CAF50, 0.3)
          tile.lineStyle(2, 0x4CAF50, 0.8)
          tile.drawRect(
            pos.x * this.tileSize + 4,
            pos.y * this.tileSize + 4,
            this.tileSize - 8,
            this.tileSize - 8
          )
          tile.endFill()
        } catch (e) {
          // 忽略事件回调中的错误
        }
      })
      
      tile.on('pointerout', () => {
        try {
          if (!this.isDisplayObjectValid(tile)) return
          tile.clear()
          tile.beginFill(0xFFFFFF, 0.1)
          tile.lineStyle(2, 0xFFFFFF, 0.3)
          tile.drawRect(
            pos.x * this.tileSize + 4,
            pos.y * this.tileSize + 4,
            this.tileSize - 8,
            this.tileSize - 8
          )
          tile.endFill()
        } catch (e) {
          // 忽略事件回调中的错误
        }
      })
      
      tile.on('pointerdown', () => {
        try {
          if (!this.isDisplayObjectValid(tile)) return
          if (this.onPlaceTurretCallback) {
            this.onPlaceTurretCallback(pos)
          }
        } catch (e) {
          // 忽略事件回调中的错误
        }
      })
      
      this.buildableContainer.addChild(tile)
    })
  }

  renderTurrets(turrets: Turret[]) {
    this.safeRemoveContainer(this.turretContainer)
    
    turrets.forEach(turret => {
      this.renderTurret(turret)
    })
  }

  private renderTurret(turret: Turret) {
    const turretType = getTurretType(turret.typeId)
    if (!turretType) return
    
    const stats = getTurretStats(turret.typeId, turret.level)
    const color = parseInt(turretType.color.replace('#', ''), 16)
    
    const container = new PIXI.Container()
    container.x = turret.position.x * this.tileSize + this.tileSize / 2
    container.y = turret.position.y * this.tileSize + this.tileSize / 2
    ;(container as any).eventMode = 'static'
    ;(container as any).cursor = 'pointer'
    
    const base = new PIXI.Graphics()
    base.beginFill(color)
    base.drawCircle(0, 0, this.tileSize * 0.35)
    base.endFill()
    
    for (let i = 0; i <= turret.level; i++) {
      const star = new PIXI.Graphics()
      star.beginFill(0xFFD700)
      star.drawStar(
        -this.tileSize * 0.2 + i * this.tileSize * 0.2,
        this.tileSize * 0.35,
        5,
        6,
        3
      )
      star.endFill()
      container.addChild(star)
    }
    
    const barrel = new PIXI.Graphics()
    barrel.beginFill(color * 0.8)
    barrel.drawRect(0, -4, this.tileSize * 0.3, 8)
    barrel.endFill()
    barrel.pivot.set(0, 4)
    barrel.rotation = turret.angle
    
    container.addChild(base)
    container.addChild(barrel)
    
    if (this.gameStore.state.selectedTurret?.id === turret.id) {
      const range = new PIXI.Graphics()
      range.lineStyle(2, 0xFFFFFF, 0.5)
      range.beginFill(0xFFFFFF, 0.1)
      range.drawCircle(0, 0, stats.range)
      range.endFill()
      container.addChild(range)
    }
    
    container.on('pointerdown', () => {
      try {
        if (!this.isDisplayObjectValid(container)) return
        if (this.onSelectTurretCallback) {
          this.onSelectTurretCallback(turret)
        }
      } catch (e) {
        // 忽略事件回调中的错误
      }
    })
    
    this.turretContainer.addChild(container)
  }

  renderMonsters(monsters: Monster[]) {
    this.safeRemoveContainer(this.monsterContainer)
    
    monsters.forEach(monster => {
      this.renderMonster(monster)
    })
  }

  private renderMonster(monster: Monster) {
    const monsterType = getMonsterType(monster.typeId)
    if (!monsterType) return
    
    const color = parseInt(monsterType.color.replace('#', ''), 16)
    const size = monsterType.size * this.tileSize * 0.4
    
    const container = new PIXI.Container()
    container.x = monster.position.x * this.tileSize + this.tileSize / 2
    container.y = monster.position.y * this.tileSize + this.tileSize / 2
    
    const body = new PIXI.Graphics()
    body.beginFill(color)
    
    if (monster.isBoss) {
      body.drawStar(0, 0, 8, size, size * 0.6)
    } else {
      body.drawCircle(0, 0, size)
    }
    
    body.endFill()
    
    const eye1 = new PIXI.Graphics()
    eye1.beginFill(0xFFFFFF)
    eye1.drawCircle(-size * 0.3, -size * 0.2, size * 0.2)
    eye1.endFill()
    eye1.beginFill(0x000000)
    eye1.drawCircle(-size * 0.3, -size * 0.15, size * 0.1)
    eye1.endFill()
    
    const eye2 = new PIXI.Graphics()
    eye2.beginFill(0xFFFFFF)
    eye2.drawCircle(size * 0.3, -size * 0.2, size * 0.2)
    eye2.endFill()
    eye2.beginFill(0x000000)
    eye2.drawCircle(size * 0.3, -size * 0.15, size * 0.1)
    eye2.endFill()
    
    const healthBarBg = new PIXI.Graphics()
    healthBarBg.beginFill(0x333333)
    healthBarBg.drawRect(-size, -size - 10, size * 2, 8)
    healthBarBg.endFill()
    
    const healthPercent = monster.health / monster.maxHealth
    const healthBar = new PIXI.Graphics()
    healthBar.beginFill(
      healthPercent > 0.5 ? 0x4CAF50 : healthPercent > 0.25 ? 0xFFC107 : 0xF44336
    )
    healthBar.drawRect(-size, -size - 10, size * 2 * healthPercent, 8)
    healthBar.endFill()
    
    container.addChild(body)
    container.addChild(eye1)
    container.addChild(eye2)
    container.addChild(healthBarBg)
    container.addChild(healthBar)
    
    this.monsterContainer.addChild(container)
  }

  createBullet(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    color: number,
    damage: number,
    targetMonster: Monster
  ) {
    const bullet: Bullet = {
      x: fromX,
      y: fromY,
      targetX: toX,
      targetY: toY,
      color: color,
      damage: damage,
      targetMonster: targetMonster,
      speed: 8,
      graphics: null
    }
    
    const graphics = new PIXI.Graphics()
    graphics.beginFill(color)
    graphics.drawCircle(0, 0, 5)
    graphics.endFill()
    graphics.x = bullet.x
    graphics.y = bullet.y
    
    bullet.graphics = graphics
    this.bullets.push(bullet)
    this.bulletContainer.addChild(graphics)
  }

  private updateBullets(deltaTime: number) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i]
      if (!bullet.graphics) continue
      
      const dx = bullet.targetX - bullet.x
      const dy = bullet.targetY - bullet.y
      const distance = Math.sqrt(dx * dx + dy * dy)
      
      if (distance < bullet.speed * deltaTime) {
        try {
          this.gameStore.damageMonster(bullet.targetMonster, bullet.damage)
        } catch (e) {
          // 忽略伤害计算中的错误
        }
        
        try {
          if (bullet.graphics.parent) {
            this.safeRemoveChild(bullet.graphics)
            this.bulletContainer.removeChild(bullet.graphics)
          }
        } catch (e) {
          // 忽略移除时的错误
        }
        
        this.bullets.splice(i, 1)
      } else {
        const vx = (dx / distance) * bullet.speed * deltaTime
        const vy = (dy / distance) * bullet.speed * deltaTime
        
        bullet.x += vx
        bullet.y += vy
        try {
          if (bullet.graphics) {
            bullet.graphics.x = bullet.x
            bullet.graphics.y = bullet.y
          }
        } catch (e) {
          // 忽略更新时的错误
        }
      }
    }
  }

  updateMonsterPositions(monsters: Monster[], deltaTime: number) {
    if (!this.currentLevel) return
    
    const path = this.currentLevel.path
    const gameSpeed = this.gameStore.state.gameSpeed
    
    monsters.forEach(monster => {
      if (monster.pathIndex >= path.length - 1) {
        this.gameStore.monsterReachedEnd(monster)
        return
      }
      
      const currentPoint = path[monster.pathIndex]
      const nextPoint = path[monster.pathIndex + 1]
      
      const dx = nextPoint.x - currentPoint.x
      const dy = nextPoint.y - currentPoint.y
      const segmentLength = Math.sqrt(dx * dx + dy * dy)
      
      const moveAmount = monster.speed * gameConfig.monsterBaseSpeed * gameSpeed * deltaTime
      monster.pathProgress += moveAmount / segmentLength
      
      while (monster.pathProgress >= 1 && monster.pathIndex < path.length - 1) {
        monster.pathProgress -= 1
        monster.pathIndex += 1
      }
      
      if (monster.pathIndex >= path.length - 1) {
        this.gameStore.monsterReachedEnd(monster)
        return
      }
      
      const currPoint = path[monster.pathIndex]
      const nxtPoint = path[monster.pathIndex + 1]
      
      monster.position.x = currPoint.x + (nxtPoint.x - currPoint.x) * monster.pathProgress
      monster.position.y = currPoint.y + (nxtPoint.y - currPoint.y) * monster.pathProgress
    })
  }

  updateTurretAttacks(turrets: Turret[], monsters: Monster[], currentTime: number) {
    turrets.forEach(turret => {
      const stats = getTurretStats(turret.typeId, turret.level)
      const turretType = getTurretType(turret.typeId)
      if (!turretType) return
      
      const turretX = turret.position.x * this.tileSize + this.tileSize / 2
      const turretY = turret.position.y * this.tileSize + this.tileSize / 2
      
      let closestMonster: Monster | null = null
      let closestDistance = Infinity
      
      monsters.forEach(monster => {
        const monsterX = monster.position.x * this.tileSize + this.tileSize / 2
        const monsterY = monster.position.y * this.tileSize + this.tileSize / 2
        
        const dx = monsterX - turretX
        const dy = monsterY - turretY
        const distance = Math.sqrt(dx * dx + dy * dy)
        
        if (distance <= stats.range && distance < closestDistance) {
          closestDistance = distance
          closestMonster = monster
        }
      })
      
      if (closestMonster) {
        const monsterX = closestMonster.position.x * this.tileSize + this.tileSize / 2
        const monsterY = closestMonster.position.y * this.tileSize + this.tileSize / 2
        
        turret.angle = Math.atan2(monsterY - turretY, monsterX - turretX)
        
        if (currentTime - turret.lastAttackTime >= stats.attackSpeed) {
          turret.lastAttackTime = currentTime
          
          const color = parseInt(turretType.color.replace('#', ''), 16)
          this.createBullet(
            turretX,
            turretY,
            monsterX,
            monsterY,
            color,
            stats.damage,
            closestMonster
          )
        }
      }
    })
  }

  updateWaveSpawning(deltaTime: number) {
    if (!this.currentLevel) return
    
    const { currentWave, totalWaves, monsters } = this.gameStore.state
    const gameSpeed = this.gameStore.state.gameSpeed
    
    if (currentWave >= totalWaves && monsters.length === 0) {
      this.gameStore.checkWaveComplete()
      return
    }
    
    if (!this.currentWaveData && currentWave < totalWaves) {
      if (monsters.length === 0 && currentWave === 0) {
        this.gameStore.startNextWave()
        this.currentWaveData = this.currentLevel.waves[0]
        this.waveMonsterIndex = 0
        this.waveMonsterTimer = 0
      } else if (monsters.length === 0 && currentWave > 0) {
        this.waveTimer += deltaTime * gameSpeed
        if (this.waveTimer >= 3000) {
          this.gameStore.startNextWave()
          if (currentWave < totalWaves) {
            this.currentWaveData = this.currentLevel.waves[currentWave]
            this.waveMonsterIndex = 0
            this.waveMonsterTimer = 0
            this.waveTimer = 0
          }
        }
      }
    }
    
    if (this.currentWaveData) {
      const waveMonsters = this.currentWaveData.monsters
      
      if (this.waveMonsterIndex < waveMonsters.length) {
        const waveMonster = waveMonsters[this.waveMonsterIndex]
        
        if (this.waveMonsterTimer >= waveMonster.delay) {
          for (let i = 0; i < waveMonster.count; i++) {
            setTimeout(() => {
              this.gameStore.spawnMonster(waveMonster.typeId)
            }, i * 500)
          }
          
          this.waveMonsterIndex++
          this.waveMonsterTimer = 0
        } else {
          this.waveMonsterTimer += deltaTime * gameSpeed
        }
      } else {
        if (monsters.length === 0) {
          this.currentWaveData = null
        }
      }
    }
  }

  private update(deltaTime: number) {
    if (this.gameStore.state.status !== 'playing') return
    
    const dt = deltaTime * 16.67
    this.gameStore.updateTime(dt)
    
    this.updateWaveSpawning(dt)
    this.updateMonsterPositions(this.gameStore.state.monsters, dt)
    this.updateTurretAttacks(
      this.gameStore.state.turrets,
      this.gameStore.state.monsters,
      this.gameStore.state.time
    )
    this.updateBullets(dt)
    
    this.renderMonsters(this.gameStore.state.monsters)
    this.renderTurrets(this.gameStore.state.turrets)
  }

  setOnPlaceTurretCallback(callback: (pos: Position) => void) {
    this.onPlaceTurretCallback = callback
  }

  setOnSelectTurretCallback(callback: (turret: Turret | null) => void) {
    this.onSelectTurretCallback = callback
  }

  destroy() {
    try {
      this.app.ticker.remove(this.update.bind(this))
    } catch (e) {
      // 忽略 ticker 移除错误
    }
    
    try {
      this.clearContainers()
    } catch (e) {
      // 忽略容器清除错误
    }
    
    try {
      window.removeEventListener('resize', this.onResize.bind(this))
    } catch (e) {
      // 忽略事件监听移除错误
    }
    
    try {
      this.app.destroy(true)
    } catch (e) {
      // 忽略应用销毁错误
    }
  }
}

interface Bullet {
  x: number
  y: number
  targetX: number
  targetY: number
  color: number
  damage: number
  targetMonster: Monster
  speed: number
  graphics: PIXI.Graphics | null
}
