<template>
  <div class="level-select-page">
    <div class="background">
      <div class="gradient-bg"></div>
    </div>
    
    <div class="content">
      <div class="header">
        <button class="back-btn" @click="goBack">
          <span class="back-icon">←</span>
          返回
        </button>
        <h1 class="page-title">🗺️ 选择关卡</h1>
        <div class="header-spacer"></div>
      </div>
      
      <div class="levels-grid">
        <div 
          v-for="level in gameStore.unlockedLevels" 
          :key="level.id"
          class="level-card"
          :class="{ 
            'locked': !level.unlocked,
            'completed': level.completed
          }"
          @click="selectLevel(level)"
        >
          <div class="level-badge">
            <span class="level-number">{{ level.id }}</span>
          </div>
          
          <div class="level-info">
            <h3 class="level-name">{{ level.name }}</h3>
            
            <div class="level-stats">
              <span class="stat">
                <span class="stat-icon">👹</span>
                {{ level.waves.length }} 波
              </span>
              <span class="stat">
                <span class="stat-icon">💰</span>
                {{ level.startGold }}
              </span>
            </div>
            
            <div class="stars-container">
              <span 
                v-for="i in 3" 
                :key="i"
                class="star"
                :class="{ 'filled': i <= level.stars }"
              >
                ⭐
              </span>
            </div>
          </div>
          
          <div class="level-lock" v-if="!level.unlocked">
            <span class="lock-icon">🔒</span>
          </div>
          
          <div class="level-theme" :style="{ background: level.themeColor }"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
import type { Level } from '@/types'

const router = useRouter()
const gameStore = useGameStore()

function goBack() {
  router.push('/')
}

function selectLevel(level: Level) {
  if (!level.unlocked) return
  router.push(`/game/${level.id}`)
}
</script>

<style scoped>
.level-select-page {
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
}

.gradient-bg {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
}

.content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30px;
  padding: 0 20px;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 30px;
  color: white;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translateX(-5px);
}

.back-icon {
  font-size: 1.2rem;
}

.page-title {
  font-size: 2rem;
  color: white;
  margin: 0;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.header-spacer {
  width: 100px;
}

.levels-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 25px;
  padding: 20px;
  overflow-y: auto;
  max-height: calc(100vh - 120px);
}

.level-card {
  position: relative;
  background: white;
  border-radius: 20px;
  padding: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.level-card:hover:not(.locked) {
  transform: translateY(-5px) scale(1.02);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
}

.level-card.locked {
  cursor: not-allowed;
  opacity: 0.7;
}

.level-card.completed {
  border: 3px solid #4CAF50;
}

.level-theme {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 6px;
  opacity: 0.6;
}

.level-badge {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.level-number {
  color: white;
  font-size: 1.5rem;
  font-weight: bold;
}

.level-info {
  padding-right: 50px;
}

.level-name {
  font-size: 1.3rem;
  color: #333;
  margin: 0 0 15px 0;
}

.level-stats {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #666;
  font-size: 0.95rem;
}

.stat-icon {
  font-size: 1rem;
}

.stars-container {
  display: flex;
  gap: 5px;
}

.star {
  font-size: 1.2rem;
  opacity: 0.3;
  filter: grayscale(1);
}

.star.filled {
  opacity: 1;
  filter: grayscale(0);
}

.level-lock {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 20px;
}

.lock-icon {
  font-size: 3rem;
  opacity: 0.8;
}

.levels-grid::-webkit-scrollbar {
  width: 8px;
}

.levels-grid::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}

.levels-grid::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
}

.levels-grid::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}
</style>
