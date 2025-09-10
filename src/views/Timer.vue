<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button @click="goBack" default-href="/tasks" text=""></ion-back-button>
        </ion-buttons>
        <ion-title>{{ task?.name || '计时器' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="isBackgroundModalOpen = true">
            <ion-icon :icon="colorPaletteOutline"></ion-icon>
          </ion-button>
          <ion-button @click="viewStats">
            <ion-icon :icon="statsChartOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    
    <ion-content>
      <div class="timer-container" :style="{ background: selectedBackground }">
        <div class="timer-content">
          <div class="task-info">
            <h1>{{ task?.name }}</h1>
            <p v-if="task?.description">{{ task.description }}</p>
          </div>
          
          <div class="progress-section">
            <div class="progress-circle">
              <div class="progress-text">
                <div class="time-display">
                  <span class="hours">{{ currentTimeFormatted.hours }}</span>
                  <span class="separator">:</span>
                  <span class="minutes">{{ currentTimeFormatted.minutes }}</span>
                  <span class="separator">:</span>
                  <span class="seconds">{{ currentTimeFormatted.seconds }}</span>
                </div>
                <div class="progress-label">
                  {{ Math.round(totalProgress) }}% / 100小时
                </div>
              </div>
            </div>
            
            <ion-progress-bar 
              :value="totalProgress / 100"
              :color="totalProgress >= 100 ? 'success' : 'light'"
              class="main-progress"
            ></ion-progress-bar>
          </div>
          
          <div class="timer-controls">
            <div class="main-button-wrapper">
              <ion-button 
                v-if="!isTimerRunning" 
                @click="startTimer" 
                color="success" 
                size="large"
                shape="round"
                class="main-action-button start-button"
              >
                <ion-icon :icon="playOutline" slot="start" class="button-icon"></ion-icon>
                开始专注
              </ion-button>
              
              <ion-button 
                v-else
                @click="showPauseConfirm" 
                color="warning" 
                size="large"
                shape="round"
                class="main-action-button pause-button"
              >
                <ion-icon :icon="pauseOutline" slot="start" class="button-icon"></ion-icon>
                暂停休息
              </ion-button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 背景选择模态框 -->
      <ion-modal :is-open="isBackgroundModalOpen" @did-dismiss="isBackgroundModalOpen = false">
        <ion-header>
          <ion-toolbar>
            <ion-title>选择背景</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="isBackgroundModalOpen = false">关闭</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>
        
        <ion-content>
          <ion-list>
            <ion-item 
              v-for="bg in backgroundImages" 
              :key="bg.value"
              button 
              @click="changeBackground(bg.value)"
            >
              <div 
                class="background-preview" 
                :style="{ background: bg.value }"
              ></div>
              <ion-label>{{ bg.name }}</ion-label>
            </ion-item>
          </ion-list>
        </ion-content>
      </ion-modal>
      
      <!-- 暂停确认对话框 -->
      <ion-alert
        :is-open="isPauseAlertOpen"
        @did-dismiss="isPauseAlertOpen = false"
        header="提示"
        :message="`本次专注时间：${currentSessionTime}，确认暂停休息吗？`"
        css-class="pause-alert"
        :buttons="[
          {
            text: '继续专注',
            role: 'cancel',
            cssClass: 'continue-button'
          },
          {
            text: '确认暂停',
            role: 'confirm',
            cssClass: 'pause-button',
            handler: confirmPause
          }
        ]"
      ></ion-alert>
      
      <!-- 时长不足确认对话框 -->
      <ion-alert
        :is-open="isMinTimeAlertOpen"
        @did-dismiss="isMinTimeAlertOpen = false"
        header="专注时长不足"
        :message="`专注时长仅${currentSessionTime}，不足5分钟。要将此次时长计入总进度吗？`"
        css-class="min-time-alert"
        :buttons="[
          {
            text: '不计入',
            role: 'cancel',
            cssClass: 'discard-button',
            handler: discardSession
          },
          {
            text: '仍计入',
            role: 'confirm',
            cssClass: 'keep-button',
            handler: keepSession
          }
        ]"
      ></ion-alert>
      
      <!-- 成功弹框 -->
      <ion-alert
        :is-open="isSuccessAlertOpen"
        @did-dismiss="isSuccessAlertOpen = false"
        header="🎉 恭喜！"
        message="你已经完成了100小时的专精训练！你现在已经掌握了这个技能的60%-80%水平。"
        :buttons="['太棒了！']"
      ></ion-alert>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { 
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonButton, 
  IonIcon, IonButtons, IonBackButton, IonCard, IonCardContent, 
  IonProgressBar, IonModal, IonList, IonItem, IonLabel, IonAlert 
} from '@ionic/vue'
import { 
  playOutline, pauseOutline, arrowBackOutline, 
  colorPaletteOutline, statsChartOutline 
} from 'ionicons/icons'
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useTasksStore } from '../stores/tasks'
import { useRouter, useRoute } from 'vue-router'

const props = defineProps(['id'])
const tasksStore = useTasksStore()
const router = useRouter()
const route = useRoute()

const task = computed(() => tasksStore.getTaskById(props.id))
const isTimerRunning = ref(false)
const currentTime = ref(0)
const timerInterval = ref(null)
const isBackgroundModalOpen = ref(false)
const isSuccessAlertOpen = ref(false)
const isPauseAlertOpen = ref(false)
const isMinTimeAlertOpen = ref(false)
const isFromGoBack = ref(false)

const backgroundImages = [
  { name: '默认', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { name: '森林', value: 'linear-gradient(135deg, #2E8B57 0%, #90EE90 100%)' },
  { name: '海洋', value: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)' },
  { name: '夕阳', value: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%)' },
  { name: '夜空', value: 'linear-gradient(135deg, #000428 0%, #004e92 100%)' },
  { name: '春日', value: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)' }
]

const selectedBackground = ref(backgroundImages[0].value)

onMounted(() => {
  tasksStore.loadFromStorage()
  
  // 如果任务正在运行，启动计时器
  if (task.value?.isActive) {
    isTimerRunning.value = true
    startTimer()
  }
})

onUnmounted(() => {
  clearInterval(timerInterval.value)
})

watch(() => task.value?.isActive, (newVal) => {
  if (newVal && !isTimerRunning.value) {
    isTimerRunning.value = true
    startTimer()
  }
})

const formatTime = (milliseconds) => {
  const hours = Math.floor(milliseconds / 3600000)
  const minutes = Math.floor((milliseconds % 3600000) / 60000)
  const seconds = Math.floor((milliseconds % 60000) / 1000)
  
  return {
    hours: hours.toString().padStart(2, '0'),
    minutes: minutes.toString().padStart(2, '0'),
    seconds: seconds.toString().padStart(2, '0')
  }
}

const formatTimeString = (milliseconds) => {
  const time = formatTime(milliseconds)
  return `${time.hours}:${time.minutes}:${time.seconds}`
}

const currentTimeFormatted = computed(() => {
  const totalTime = (task.value?.totalTime || 0) + currentTime.value
  return formatTime(totalTime)
})

const totalProgress = computed(() => {
  const totalTime = (task.value?.totalTime || 0) + currentTime.value
  return Math.min(totalTime / 360000000, 1) * 100
})

const currentSessionTime = computed(() => {
  return formatTimeString(currentTime.value)
})

const startTimer = () => {
  if (!task.value) return
  
  if (!isTimerRunning.value) {
    tasksStore.startTimer(task.value.id)
    isTimerRunning.value = true
  }
  
  timerInterval.value = setInterval(() => {
    tasksStore.updateElapsedTime()
    currentTime.value = tasksStore.elapsedTime
  }, 1000)
}

const pauseTimer = () => {
  isTimerRunning.value = false
  clearInterval(timerInterval.value)
  tasksStore.stopTimer()
  currentTime.value = 0  // 重置当前时间，避免时间跳动
  
  // 检查是否达到100小时
  if (task.value && task.value.totalTime >= 360000000 && !task.value.completed) {
    isSuccessAlertOpen.value = true
  }
}

const showPauseConfirm = () => {
  isFromGoBack.value = false
  isPauseAlertOpen.value = true
}

const confirmPause = () => {
  isPauseAlertOpen.value = false
  
  // 检查是否专注时长不足5分钟 (5分钟 = 300000毫秒)
  if (currentTime.value < 300000) {
    isMinTimeAlertOpen.value = true
  } else {
    pauseTimer()
    if (isFromGoBack.value) {
      router.back()
    }
  }
}

const discardSession = () => {
  // 不计入进度，直接重置计时器
  isTimerRunning.value = false
  clearInterval(timerInterval.value)
  currentTime.value = 0
  isMinTimeAlertOpen.value = false
  
  // 重置任务状态但不保存时间
  if (task.value) {
    task.value.isActive = false
    tasksStore.saveToStorage()
  }
  
  if (isFromGoBack.value) {
    router.back()
  }
}

const keepSession = () => {
  // 仍然计入进度
  isMinTimeAlertOpen.value = false
  pauseTimer()
  if (isFromGoBack.value) {
    router.back()
  }
}

const goBack = () => {
  if (isTimerRunning.value) {
    isFromGoBack.value = true
    isPauseAlertOpen.value = true
  } else {
    router.back()
  }
}

const changeBackground = (background) => {
  selectedBackground.value = background
  isBackgroundModalOpen.value = false
}

const viewStats = () => {
  router.push(`/stats/${props.id}`)
}

const getSessionStats = () => {
  if (!task.value?.sessions) return { today: 0, thisWeek: 0, total: task.value?.sessions?.length || 0 }
  
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
  
  let todayCount = 0
  let weekCount = 0
  
  task.value.sessions.forEach(session => {
    const sessionDate = new Date(session.date)
    if (sessionDate >= today) todayCount++
    if (sessionDate >= weekAgo) weekCount++
  })
  
  return {
    today: todayCount,
    thisWeek: weekCount,
    total: task.value.sessions.length
  }
}

const stats = computed(() => getSessionStats())
</script>

<style scoped>
.timer-container {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.timer-content {
  text-align: center;
  width: 100%;
  max-width: 400px;
  padding: 20px;
}

.task-info h1 {
  font-size: 2rem;
  margin: 0 0 10px 0;
  font-weight: bold;
}

.task-info p {
  opacity: 0.9;
  margin: 0 0 40px 0;
}

.progress-section {
  margin: 40px 0;
}

.progress-circle {
  width: 280px;
  height: 280px;
  border: 8px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 30px auto;
  position: relative;
}

.time-display {
  font-size: 2.5rem;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 2px;
}

.separator {
  opacity: 0.7;
}

.progress-label {
  font-size: 1rem;
  opacity: 0.9;
  margin-top: 10px;
}

.main-progress {
  --progress-background: rgba(255, 255, 255, 0.3);
  --background: rgba(255, 255, 255, 0.1);
  height: 8px;
  border-radius: 4px;
}

.timer-controls {
  display: flex;
  justify-content: center;
  margin-top: 40px;
}

.main-button-wrapper {
  display: flex;
  justify-content: center;
}

.main-action-button {
  --color: white;
  font-weight: bold;
  min-width: 180px;
  height: 60px;
  font-size: 1.1rem;
}

.start-button {
  --background: linear-gradient(135deg, #2dd36f 0%, #2fdf75 100%);
}

.pause-button {
  --background: linear-gradient(135deg, #ffc409 0%, #ffcd2e 100%);
}

.button-icon {
  font-size: 1.2rem;
  margin-right: 8px;
}

.background-preview {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  margin-right: 16px;
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
  color: var(--ion-color-primary);
  margin: 10px 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-top: 16px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 2rem;
  font-weight: bold;
  color: var(--ion-color-primary);
}

.stat-label {
  font-size: 0.9rem;
  color: var(--ion-color-medium);
  margin-top: 4px;
}

/* 暂停对话框按钮颜色 */
:deep(.pause-alert .alert-button.continue-button) {
  color: var(--ion-color-success) !important;
}

:deep(.pause-alert .alert-button.pause-button) {
  color: var(--ion-color-danger) !important;
}

:deep(.alert-button.continue-button) {
  color: var(--ion-color-success) !important;
}

:deep(.alert-button.pause-button) {
  color: var(--ion-color-danger) !important;
}

/* 时长不足对话框按钮颜色 */
:deep(.min-time-alert .alert-button.discard-button) {
  color: var(--ion-color-dark) !important;
}

:deep(.min-time-alert .alert-button.keep-button) {
  color: var(--ion-color-dark) !important;
}

:deep(.alert-button.discard-button) {
  color: var(--ion-color-dark) !important;
}

:deep(.alert-button.keep-button) {
  color: var(--ion-color-dark) !important;
}
</style>