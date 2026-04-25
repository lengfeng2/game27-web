<template>
  <div class="game-page">
    <canvas ref="gameCanvas" class="game-canvas"></canvas>
    
    <div class="top-bar">
      <div class="left-info">
        <div class="info-item gold">
          <span class="info-icon">💰</span>
          <span class="info-value">{{ gameStore.state.gold }}</span>
        </div>
        <div class="info-item lives">
          <span class="info-icon">❤️</span>
          <span class="info-value">{{ gameStore.state.lives }}</span>
        </div>
        <div class="info-item wave">
          <span class="info-icon">🌊</span>
          <span class="info-value">{{ gameStore.state.currentWave }} / {{ gameStore.state.totalWaves }}</span>
        </div>
      </div>
      
      <div class="center-info">
        <span class="level-name">{{ gameStore.state.currentLevel?.name }}</span>
      </div>
      
      <div class="right-controls">
        <button class="control-btn" @click="gameStore.togglePause" :title="gameStore.isPaused ? '继续' : '暂停'">
          {{ gameStore.isPaused ? '▶️' : '⏸️' }}
        </button>
        <button class="control-btn" @click="gameStore.toggleSpeed" :title="`游戏速度: ${gameStore.state.gameSpeed}x`">
          {{ gameStore.state.gameSpeed }}x
        </button>
        <button class="control-btn danger" @click="confirmExit" title="退出">
          🏠
        </button>
      </div>
    </div>
    
    <div class="left-panel">
      <div class="panel-header">
        <span class="panel-title">🏰 炮塔商店</span>
      </div>
      
      <div class="turret-list">
        <div 
          v-for="turret in gameStore.turretTypes" 
          :key="turret.id"
          class="turret-item"
          :class="{ 
            'selected': gameStore.state.selectedTurretType === turret.id,
            'disabled': gameStore.state.gold < turret.cost
          }"
          @click="selectTurretType(turret.id)"
        >
          <div class="turret-icon" :style="{ background: turret.color }"></div>
          <div class="turret-details">
            <div class="turret-name">{{ turret.name }}</div>
            <div class="turret-cost">
              <span class="cost-icon">💰</span>
              {{ turret.cost }}
            </div>
          </div>
        </div>
      </div>
      
      <div class="panel-hint" v-if="gameStore.state.selectedTurretType">
        点击地图上的空位放置炮塔
      </div>
    </div>
    
    <div class="right-panel" v-if="selectedTurretInfo">
      <div class="panel-header">
        <span class="panel-title">🔧 炮塔信息</span>
        <button class="close-btn" @click="deselectTurret">✕</button>
      </div>
      
      <div class="turret-detail">
        <div class="turret-preview" :style="{ background: selectedTurretInfo.type?.color }">
          <span class="turret-level">Lv.{{ selectedTurretInfo.turret.level + 1 }}</span>
        </div>
        
        <div class="turret-stats">
          <div class="stat-row">
            <span class="stat-label">伤害</span>
            <span class="stat-value">{{ selectedTurretInfo.stats.damage }}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">射程</span>
            <span class="stat-value">{{ selectedTurretInfo.stats.range }}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">攻速</span>
            <span class="stat-value">{{ (1000 / selectedTurretInfo.stats.attackSpeed).toFixed(1) }}/秒</span>
          </div>
        </div>
        
        <div class="turret-actions">
          <button 
            class="action-btn upgrade"
            :class="{ 'disabled': !selectedTurretInfo.canUpgrade }"
            @click="upgradeSelectedTurret"
            :disabled="!selectedTurretInfo.canUpgrade"
          >
            <span class="btn-text">⬆️ 升级</span>
            <span class="btn-cost" v-if="selectedTurretInfo.upgradeCost">
              💰 {{ selectedTurretInfo.upgradeCost }}
            </span>
          </button>
          
          <button class="action-btn sell" @click="sellSelectedTurret">
            <span class="btn-text">💸 出售</span>
            <span class="btn-refund">+{{ selectedTurretInfo.sellValue }}</span>
          </button>
        </div>
      </div>
    </div>
    
    <div class="pause-overlay" v-if="gameStore.isPaused && !showExitConfirm">
      <div class="pause-menu">
        <h2 class="pause-title">⏸️ 游戏暂停</h2>
        <div class="pause-buttons">
          <button class="pause-btn primary" @click="gameStore.resumeGame">
            ▶️ 继续游戏
          </button>
          <button class="pause-btn secondary" @click="confirmExit">
            🏠 返回主菜单
          </button>
        </div>
      </div>
    </div>
    
    <div class="confirm-overlay" v-if="showExitConfirm">
      <div class="confirm-dialog">
        <h2 class="confirm-title">⚠️ 确认退出？</h2>
        <p class="confirm-message">当前游戏进度将不会保存</p>
        <div class="confirm-buttons">
          <button class="confirm-btn cancel" @click="showExitConfirm = false">
            取消
          </button>
          <button class="confirm-btn confirm" @click="exitGame">
            确认退出
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
import { GameEngine } from '@/engine/GameEngine'
import type { Turret } from '@/types'

const route = useRoute()
const router = useRouter()
const gameStore = useGameStore()

const gameCanvas = ref<HTMLCanvasElement | null>(null)
const gameEngine = ref<GameEngine | null>(null)
const showExitConfirm = ref(false)

const selectedTurretInfo = computed(() => {
  const turret = gameStore.state.selectedTurret
  if (!turret) return null
  
  const type = gameStore.getTurretType(turret.typeId)
  const stats = gameStore.getTurretStats(turret.typeId, turret.level)
  const canUpgrade = gameStore.canUpgradeTurret(turret)
  const sellValue = gameStore.canSellTurret(turret)
  
  let upgradeCost = 0
  if (type && turret.level < type.upgrades.length) {
    upgradeCost = type.upgrades[turret.level].cost
  }
  
  return {
    turret,
    type,
    stats,
    canUpgrade,
    sellValue,
    upgradeCost
  }
})

watch(() => gameStore.isVictory.value, (isVictory) => {
  if (isVictory) {
    setTimeout(() => {
      router.push({
        path: '/gameover',
        query: { victory: 'true' }
      })
    }, 1500)
  }
})

watch(() => gameStore.isDefeat.value, (isDefeat) => {
  if (isDefeat) {
    setTimeout(() => {
      router.push({
        path: '/gameover',
        query: { victory: 'false' }
      })
    }, 1500)
  }
})

function selectTurretType(typeId: string) {
  if (gameStore.state.gold < (gameStore.getTurretType(typeId)?.cost || 0)) return
  gameStore.selectTurretType(typeId === gameStore.state.selectedTurretType ? null : typeId)
}

function deselectTurret() {
  gameStore.selectTurret(null)
}

function upgradeSelectedTurret() {
  const turret = gameStore.state.selectedTurret
  if (turret) {
    gameStore.upgradeTurret(turret)
  }
}

function sellSelectedTurret() {
  const turret = gameStore.state.selectedTurret
  if (turret) {
    gameStore.sellTurret(turret)
  }
}

function confirmExit() {
  gameStore.pauseGame()
  showExitConfirm.value = true
}

function exitGame() {
  gameStore.resetGame()
  router.push('/levels')
}

onMounted(() => {
  const levelId = parseInt(route.params.levelId as string)
  const level = gameStore.unlockedLevels.find(l => l.id === levelId)
  
  if (!level || !level.unlocked) {
    router.push('/levels')
    return
  }
  
  gameStore.startGame(levelId)
  
  if (gameCanvas.value && gameStore.state.currentLevel) {
    gameEngine.value = new GameEngine(gameCanvas.value, gameStore)
    gameEngine.value.loadLevel(gameStore.state.currentLevel)
    
    gameEngine.value.setOnPlaceTurretCallback((pos) => {
      if (gameStore.state.selectedTurretType) {
        gameStore.placeTurret(pos)
      }
    })
    
    gameEngine.value.setOnSelectTurretCallback((turret) => {
      gameStore.selectTurret(turret)
    })
  }
})

onUnmounted(() => {
  if (gameEngine.value) {
    gameEngine.value.destroy()
  }
  gameStore.resetGame()
})
</script>

<style scoped>
.game-page {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  background: #1a1a2e;
}

.game-canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.top-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: linear-gradient(180deg, rgba(26, 26, 46, 0.95), rgba(26, 26, 46, 0.8));
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 100;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.left-info {
  display: flex;
  gap: 25px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
}

.info-icon {
  font-size: 1.2rem;
}

.info-value {
  color: white;
  font-weight: 600;
  font-size: 1rem;
}

.info-item.gold .info-value {
  color: #FFD700;
}

.info-item.lives .info-value {
  color: #FF6B6B;
}

.info-item.wave .info-value {
  color: #4ECDC4;
}

.center-info {
  display: flex;
  align-items: center;
}

.level-name {
  color: white;
  font-size: 1.1rem;
  font-weight: 600;
}

.right-controls {
  display: flex;
  gap: 10px;
}

.control-btn {
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.15);
  color: white;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: scale(1.05);
}

.control-btn.danger:hover {
  background: rgba(255, 107, 107, 0.3);
}

.left-panel {
  position: fixed;
  top: 70px;
  left: 15px;
  width: 240px;
  background: rgba(26, 26, 46, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
  z-index: 100;
}

.right-panel {
  position: fixed;
  top: 70px;
  right: 15px;
  width: 240px;
  background: rgba(26, 26, 46, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
  z-index: 100;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.panel-title {
  color: white;
  font-weight: 600;
  font-size: 1rem;
}

.close-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border-radius: 50%;
  cursor: pointer;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: rgba(255, 107, 107, 0.3);
}

.turret-list {
  max-height: calc(100vh - 150px);
  overflow-y: auto;
  padding: 10px;
}

.turret-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;
}

.turret-item:hover:not(.disabled) {
  background: rgba(255, 255, 255, 0.1);
}

.turret-item.selected {
  background: rgba(78, 205, 196, 0.2);
  border-color: #4ECDC4;
}

.turret-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.turret-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.turret-details {
  flex: 1;
}

.turret-name {
  color: white;
  font-weight: 500;
  font-size: 0.95rem;
  margin-bottom: 4px;
}

.turret-cost {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #FFD700;
  font-size: 0.85rem;
}

.cost-icon {
  font-size: 0.85rem;
}

.panel-hint {
  padding: 12px;
  background: rgba(78, 205, 196, 0.1);
  color: #4ECDC4;
  font-size: 0.85rem;
  text-align: center;
  border-top: 1px solid rgba(78, 205, 196, 0.3);
}

.turret-detail {
  padding: 15px;
}

.turret-preview {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  margin: 0 auto 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.turret-level {
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 255, 255, 0.15);
  padding: 4px 12px;
  border-radius: 10px;
  color: white;
  font-size: 0.85rem;
  font-weight: 600;
}

.turret-stats {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  padding: 10px;
  margin-bottom: 15px;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.stat-row:last-child {
  border-bottom: none;
}

.stat-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.85rem;
}

.stat-value {
  color: white;
  font-weight: 600;
  font-size: 0.85rem;
}

.turret-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.action-btn {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.2s ease;
}

.action-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-btn.upgrade {
  background: linear-gradient(135deg, #4ECDC4, #44A08D);
  color: white;
}

.action-btn.upgrade:hover:not(.disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(78, 205, 196, 0.4);
}

.action-btn.sell {
  background: linear-gradient(135deg, #FF6B6B, #FF8E53);
  color: white;
}

.action-btn.sell:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(255, 107, 107, 0.4);
}

.btn-text {
  font-weight: 600;
}

.btn-cost, .btn-refund {
  font-size: 0.85rem;
  opacity: 0.9;
}

.pause-overlay, .confirm-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.pause-menu, .confirm-dialog {
  background: linear-gradient(135deg, #1e3c72, #2a5298);
  border-radius: 20px;
  padding: 40px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.pause-title, .confirm-title {
  color: white;
  font-size: 1.8rem;
  margin: 0 0 10px 0;
}

.confirm-message {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 30px;
}

.pause-buttons, .confirm-buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.confirm-buttons {
  flex-direction: row;
  gap: 15px;
}

.pause-btn, .confirm-btn {
  padding: 15px 40px;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.pause-btn.primary {
  background: linear-gradient(135deg, #4ECDC4, #44A08D);
  color: white;
}

.pause-btn.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(78, 205, 196, 0.4);
}

.pause-btn.secondary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.pause-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.3);
}

.confirm-btn.cancel {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.confirm-btn.cancel:hover {
  background: rgba(255, 255, 255, 0.3);
}

.confirm-btn.confirm {
  background: linear-gradient(135deg, #FF6B6B, #FF8E53);
  color: white;
}

.confirm-btn.confirm:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4);
}

.turret-list::-webkit-scrollbar {
  width: 5px;
}

.turret-list::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 3px;
}

.turret-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}
</style>
