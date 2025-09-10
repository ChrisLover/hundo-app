<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Hundo - 100小时专精</ion-title>
      </ion-toolbar>
    </ion-header>
    
    <ion-content class="ion-padding">
      <ion-card>
        <ion-card-header>
          <ion-card-title>欢迎使用 Hundo</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          在任何领域认真投入100小时，你就能达到60%-80%的水平。开始你的专精之旅吧！
        </ion-card-content>
      </ion-card>
      
      <div class="section-header">
        <h2>最近任务</h2>
        <ion-button fill="clear" @click="goToTasks">
          <ion-icon :icon="addOutline"></ion-icon>
          管理任务
        </ion-button>
      </div>
      
      <div v-if="recentTasks.length === 0" class="empty-state">
        <p>还没有任务，去创建你的第一个任务吧！</p>
        <ion-button @click="goToTasks" color="primary">
          <ion-icon :icon="addOutline"></ion-icon>
          创建任务
        </ion-button>
      </div>
      
      <ion-list v-else>
        <ion-item v-for="task in recentTasks" :key="task.id" lines="none">
          <div class="task-item">
            <div class="task-info">
              <ion-label>
                <h2>{{ task.name }}</h2>
                <p>{{ formatTime(task.totalTime) }} / 100h</p>
              </ion-label>
              <ion-progress-bar 
                :value="getProgress(task.totalTime)"
                :color="task.completed ? 'success' : 'primary'"
              ></ion-progress-bar>
            </div>
            <ion-button 
              fill="clear" 
              @click.stop="startTimer(task.id)"
              :disabled="task.isActive"
            >
              <ion-icon :icon="playOutline"></ion-icon>
            </ion-button>
          </div>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonProgressBar, IonButton, IonIcon, IonList, IonItem, IonLabel } from '@ionic/vue'
import { playOutline, addOutline } from 'ionicons/icons'
import { computed, onMounted } from 'vue'
import { useTasksStore } from '../stores/tasks'
import { useRouter } from 'vue-router'

const tasksStore = useTasksStore()
const router = useRouter()

onMounted(() => {
  tasksStore.loadFromStorage()
})

const recentTasks = computed(() => {
  return tasksStore.tasks.slice(0, 5)
})

const formatTime = (milliseconds) => {
  const hours = Math.floor(milliseconds / 3600000)
  const minutes = Math.floor((milliseconds % 3600000) / 60000)
  return `${hours}h ${minutes}m`
}

const getProgress = (totalTime) => {
  return Math.min(totalTime / 360000000, 1) // 100小时为满进度
}

const startTimer = (taskId) => {
  router.push(`/timer/${taskId}`)
}

const goToTasks = () => {
  router.push('/tasks')
}
</script>

<style scoped>
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 20px 0 10px 0;
}

.section-header h2 {
  margin: 0;
  color: var(--ion-color-dark);
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: var(--ion-color-medium);
}

.task-item {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 16px;
  padding: 12px 0;
}

.task-info {
  flex: 1;
}

.task-info ion-progress-bar {
  margin-top: 8px;
}

ion-list ion-item {
  margin-bottom: 8px;
  border-radius: 8px;
  --background: var(--ion-color-light);
  --padding-start: 16px;
  --padding-end: 16px;
  --inner-padding-start: 0;
  --inner-padding-end: 0;
}
</style>