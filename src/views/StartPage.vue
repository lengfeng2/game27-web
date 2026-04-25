<template>
  <div class="start-page">
    <div class="background">
      <div class="decoration">
        <span class="star" v-for="i in 20" :key="i" :style="getStarStyle(i)">✦</span>
      </div>
    </div>
    
    <div class="content">
      <div class="title-container">
        <h1 class="game-title">🎮 萌系塔防</h1>
        <p class="game-subtitle">保护你的萝卜不被怪物吃掉！</p>
      </div>
      
      <div class="menu-buttons">
        <button class="menu-btn primary" @click="startGame">
          <span class="btn-icon">🚀</span>
          开始游戏
        </button>
        
        <button class="menu-btn secondary" @click="showHowToPlay = true">
          <span class="btn-icon">📖</span>
          游戏说明
        </button>
      </div>
      
      <div class="footer">
        <p>使用 Vue3 + TypeScript + PixiJS 开发</p>
      </div>
    </div>
    
    <div class="modal-overlay" v-if="showHowToPlay" @click="showHowToPlay = false">
      <div class="modal" @click.stop>
        <h2 class="modal-title">🎯 游戏说明</h2>
        
        <div class="how-to-play">
          <div class="instruction-item">
            <span class="instruction-icon">🏰</span>
            <div class="instruction-content">
              <h3>放置炮塔</h3>
              <p>选择左侧的炮塔类型，然后点击地图上的绿色方框放置炮塔</p>
            </div>
          </div>
          
          <div class="instruction-item">
            <span class="instruction-icon">⬆️</span>
            <div class="instruction-content">
              <h3>升级炮塔</h3>
              <p>点击已放置的炮塔，在右侧面板选择升级按钮</p>
            </div>
          </div>
          
          <div class="instruction-item">
            <span class="instruction-icon">💰</span>
            <div class="instruction-content">
              <h3>金币系统</h3>
              <p>消灭怪物获得金币，用于建造和升级炮塔</p>
            </div>
          </div>
          
          <div class="instruction-item">
            <span class="instruction-icon">❤️</span>
            <div class="instruction-content">
              <h3>保护萝卜</h3>
              <p>怪物到达终点会减少生命值，生命值为0游戏结束</p>
            </div>
          </div>
          
          <div class="instruction-item">
            <span class="instruction-icon">👑</span>
            <div class="instruction-content">
              <h3>Boss关卡</h3>
              <p>特定波次会出现Boss，击败它们获得更多奖励</p>
            </div>
          </div>
        </div>
        
        <button class="modal-close-btn" @click="showHowToPlay = false">
          知道了！
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const showHowToPlay = ref(false)

function startGame() {
  router.push('/levels')
}

function getStarStyle(index: number) {
  const left = Math.random() * 100
  const top = Math.random() * 100
  const delay = Math.random() * 5
  const size = 10 + Math.random() * 20
  
  return {
    left: `${left}%`,
    top: `${top}%`,
    animationDelay: `${delay}s`,
    fontSize: `${size}px`
  }
}
</script>

<style scoped>
.start-page {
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.star {
  position: absolute;
  color: rgba(255, 255, 255, 0.6);
  animation: twinkle 2s ease-in-out infinite;
}

@keyframes twinkle {
  0%, 100% {
    opacity: 0.3;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.2);
  }
}

.content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 20px;
}

.title-container {
  text-align: center;
  margin-bottom: 60px;
}

.game-title {
  font-size: 4rem;
  color: white;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  margin: 0 0 20px 0;
  animation: bounce 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.game-subtitle {
  font-size: 1.3rem;
  color: rgba(255, 255, 255, 0.9);
  margin: 0;
}

.menu-buttons {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.menu-btn {
  padding: 18px 60px;
  font-size: 1.2rem;
  font-weight: 600;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-width: 280px;
}

.menu-btn.primary {
  background: linear-gradient(135deg, #FF6B6B, #FF8E53);
  color: white;
  box-shadow: 0 4px 20px rgba(255, 107, 107, 0.4);
}

.menu-btn.primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(255, 107, 107, 0.5);
}

.menu-btn.secondary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.menu-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.btn-icon {
  font-size: 1.4rem;
}

.footer {
  position: absolute;
  bottom: 30px;
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.9rem;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal {
  background: white;
  border-radius: 20px;
  padding: 40px;
  max-width: 500px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-title {
  font-size: 1.8rem;
  color: #333;
  margin: 0 0 30px 0;
  text-align: center;
}

.how-to-play {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 30px;
}

.instruction-item {
  display: flex;
  gap: 15px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 12px;
}

.instruction-icon {
  font-size: 2rem;
}

.instruction-content h3 {
  margin: 0 0 5px 0;
  color: #333;
  font-size: 1.1rem;
}

.instruction-content p {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
  line-height: 1.5;
}

.modal-close-btn {
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.modal-close-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
}
</style>
