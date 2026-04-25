<template>
  <div class="gameover-page">
    <div class="background">
      <div class="particles">
        <span v-for="i in 30" :key="i" class="particle" :style="getParticleStyle(i)"></span>
      </div>
    </div>
    
    <div class="content">
      <div class="result-card" :class="{ victory: isVictory, defeat: !isVictory }">
        <div class="result-icon">
          <span v-if="isVictory">🎉</span>
          <span v-else>💔</span>
        </div>
        
        <h1 class="result-title">
          {{ isVictory ? '恭喜通关！' : '游戏结束' }}
        </h1>
        
        <p class="result-subtitle">
          {{ isVictory ? '你成功保护了萝卜！' : '萝卜被怪物吃掉了...' }}
        </p>
        
        <div class="stats-container">
          <div class="stat-item">
            <span class="stat-icon">❤️</span>
            <span class="stat-label">剩余生命</span>
            <span class="stat-value">{{ finalStats.lives }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">🌊</span>
            <span class="stat-label">完成波次</span>
            <span class="stat-value">{{ finalStats.waves }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">💰</span>
            <span class="stat-label">剩余金币</span>
            <span class="stat-value">{{ finalStats.gold }}</span>
          </div>
        </div>
        
        <div class="stars-display" v-if="isVictory">
          <span 
            v-for="i in 3" 
            :key="i"
            class="star"
            :class="{ 'filled': i <= earnedStars, 'empty': i > earnedStars }"
          >
            ⭐
          </span>
          <p class="stars-text">{{ getStarsText() }}</p>
        </div>
        
        <div class="action-buttons">
          <button class="action-btn retry" @click="retryGame">
            <span class="btn-icon">🔄</span>
            再玩一次
          </button>
          <button class="action-btn levels" @click="goToLevels">
            <span class="btn-icon">🗺️</span>
            选择关卡
          </button>
          <button class="action-btn home" @click="goToHome">
            <span class="btn-icon">🏠</span>
            返回主页
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'

const route = useRoute()
const router = useRouter()
const gameStore = useGameStore()

const isVictory = ref(route.query.victory === 'true')

const finalStats = computed(() => ({
  lives: gameStore.state.lives,
  waves: gameStore.state.currentWave,
  gold: gameStore.state.gold
}))

const earnedStars = computed(() => {
  if (!isVictory.value) return 0
  
  const lives = gameStore.state.lives
  const maxLives = gameStore.state.currentLevel?.lives || 10
  
  if (lives >= maxLives) return 3
  if (lives >= maxLives * 0.5) return 2
  return 1
})

function getStarsText() {
  switch (earnedStars.value) {
    case 3:
      return '完美通关！'
    case 2:
      return '表现不错！'
    case 1:
      return '险胜！'
    default:
      return ''
  }
}

function getParticleStyle(index: number) {
  const left = Math.random() * 100
  const delay = Math.random() * 5
  const size = 5 + Math.random() * 10
  const duration = 3 + Math.random() * 4
  
  return {
    left: `${left}%`,
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`,
    width: `${size}px`,
    height: `${size}px`,
    background: isVictory.value 
      ? `hsl(${Math.random() * 120}, 70%, 60%)`
      : `hsl(${Math.random() * 60}, 70%, 50%)`
  }
}

function retryGame() {
  const levelId = gameStore.state.currentLevel?.id
  if (levelId) {
    router.push(`/game/${levelId}`)
  } else {
    router.push('/levels')
  }
}

function goToLevels() {
  router.push('/levels')
}

function goToHome() {
  router.push('/')
}

onMounted(() => {
})
</script>

<style scoped>
.gameover-page {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
}

.particles {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  pointer-events: none;
}

.particle {
  position: absolute;
  bottom: -10px;
  border-radius: 50%;
  opacity: 0.6;
  animation: float-up 4s ease-in infinite;
}

@keyframes float-up {
  0% {
    transform: translateY(0) rotate(0deg);
    opacity: 0.6;
  }
  50% {
    opacity: 0.8;
  }
  100% {
    transform: translateY(-100vh) rotate(360deg);
    opacity: 0;
  }
}

.content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 20px;
}

.result-card {
  background: white;
  border-radius: 30px;
  padding: 50px;
  max-width: 500px;
  width: 100%;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  position: relative;
  overflow: hidden;
}

.result-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 6px;
}

.result-card.victory::before {
  background: linear-gradient(90deg, #4CAF50, #8BC34A, #CDDC39);
}

.result-card.defeat::before {
  background: linear-gradient(90deg, #F44336, #FF5722, #FF9800);
}

.result-icon {
  font-size: 5rem;
  margin-bottom: 20px;
  animation: bounce 1s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-15px);
  }
}

.result-title {
  font-size: 2.2rem;
  margin: 0 0 10px 0;
  color: #333;
}

.result-subtitle {
  font-size: 1.1rem;
  color: #666;
  margin: 0 0 30px 0;
}

.stats-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 15px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.stat-icon {
  font-size: 1.8rem;
}

.stat-label {
  color: #666;
  font-size: 0.85rem;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #333;
}

.stars-display {
  margin-bottom: 30px;
  padding: 20px;
  background: linear-gradient(135deg, #FFF8E1, #FFECB3);
  border-radius: 15px;
}

.star {
  font-size: 2.5rem;
  margin: 0 5px;
  transition: all 0.3s ease;
  display: inline-block;
}

.star.filled {
  animation: star-pop 0.5s ease-out forwards;
  filter: none;
  opacity: 1;
}

.star.empty {
  opacity: 0.3;
  filter: grayscale(1);
}

@keyframes star-pop {
  0% {
    transform: scale(0);
  }
  50% {
    transform: scale(1.3);
  }
  100% {
    transform: scale(1);
  }
}

.stars-text {
  margin: 10px 0 0 0;
  color: #F57F17;
  font-weight: 600;
  font-size: 1rem;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-btn {
  padding: 16px 30px;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.btn-icon {
  font-size: 1.2rem;
}

.action-btn.retry {
  background: linear-gradient(135deg, #4CAF50, #8BC34A);
  color: white;
}

.action-btn.retry:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(76, 175, 80, 0.4);
}

.action-btn.levels {
  background: linear-gradient(135deg, #2196F3, #03A9F4);
  color: white;
}

.action-btn.levels:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(33, 150, 243, 0.4);
}

.action-btn.home {
  background: rgba(0, 0, 0, 0.1);
  color: #333;
  border: 2px solid rgba(0, 0, 0, 0.1);
}

.action-btn.home:hover {
  background: rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}
</style>
