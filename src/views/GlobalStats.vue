<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>学习统计</ion-title>
      </ion-toolbar>
    </ion-header>
    
    <ion-content>
      <div v-if="!globalStats || !tasksList || tasksList.length === 0" class="empty-state">
        <ion-icon :icon="statsChartOutline" size="large" color="medium"></ion-icon>
        <h2>还没有学习数据</h2>
        <p>开始学习后，这里将显示详细的统计信息</p>
      </div>
      
      <div v-else>
        <!-- 总览卡片 -->
        <ion-card class="overview-card">
          <ion-card-content>
            <div class="overview-stats">
              <div class="stat-item">
                <div class="stat-number">{{ globalStats?.totalTasks || 0 }}</div>
                <div class="stat-label">总任务</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">{{ globalStats?.completedTasks || 0 }}</div>
                <div class="stat-label">已完成</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">{{ formatTime(globalStats?.totalTime || 0) }}</div>
                <div class="stat-label">总时长</div>
              </div>
            </div>
          </ion-card-content>
        </ion-card>

        <!-- 今日统计 -->
        <ion-card>
          <ion-card-header>
            <ion-card-title>今日学习</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <div class="daily-stats">
              <div class="time-display">
                <span class="time-value">{{ formatTime(globalStats?.today?.time || 0) }}</span>
                <span class="time-label">学习时长</span>
              </div>
              <div class="session-count">
                <span class="count-value">{{ globalStats?.today?.count || 0 }}</span>
                <span class="count-label">次学习会话</span>
              </div>
            </div>
          </ion-card-content>
        </ion-card>

        <!-- 任务列表统计 -->
        <ion-card>
          <ion-card-header>
            <ion-card-title>各任务进度</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <div v-if="tasksList.length === 0" class="no-tasks">
              <p>暂无任务数据</p>
            </div>
            <ion-list v-else>
              <ion-item v-for="task in tasksList" :key="task.id">
                <div class="task-stats">
                  <div class="task-header">
                    <ion-label>
                      <h3>{{ task.name }}</h3>
                      <p>{{ formatTime(task.totalTime) }} / 100小时</p>
                    </ion-label>
                    <div class="progress-percentage">
                      {{ Math.round(getProgress(task.totalTime)) }}%
                    </div>
                  </div>
                  <ion-progress-bar 
                    :value="getProgress(task.totalTime) / 100"
                    :color="task.totalTime >= 360000000 ? 'success' : 'primary'"
                  ></ion-progress-bar>
                </div>
              </ion-item>
            </ion-list>
          </ion-card-content>
        </ion-card>

        <!-- 周统计摘要 -->
        <ion-card>
          <ion-card-header>
            <ion-card-title>本周概览</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <div class="weekly-summary">
              <div class="week-stat">
                <div class="week-day">周一</div>
                <div class="week-time">{{ formatTime(weeklyData.monday || 0) }}</div>
              </div>
              <div class="week-stat">
                <div class="week-day">周二</div>
                <div class="week-time">{{ formatTime(weeklyData.tuesday || 0) }}</div>
              </div>
              <div class="week-stat">
                <div class="week-day">周三</div>
                <div class="week-time">{{ formatTime(weeklyData.wednesday || 0) }}</div>
              </div>
              <div class="week-stat">
                <div class="week-day">周四</div>
                <div class="week-time">{{ formatTime(weeklyData.thursday || 0) }}</div>
              </div>
              <div class="week-stat">
                <div class="week-day">周五</div>
                <div class="week-time">{{ formatTime(weeklyData.friday || 0) }}</div>
              </div>
              <div class="week-stat">
                <div class="week-day">周六</div>
                <div class="week-time">{{ formatTime(weeklyData.saturday || 0) }}</div>
              </div>
              <div class="week-stat">
                <div class="week-day">周日</div>
                <div class="week-time">{{ formatTime(weeklyData.sunday || 0) }}</div>
              </div>
            </div>
            <div class="week-total">
              本周总计：{{ formatTime(weeklyTotal) }}
            </div>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import {
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar,
  IonCard, IonCardContent, IonCardHeader, IonCardTitle,
  IonList, IonItem, IonLabel, IonProgressBar, IonIcon
} from '@ionic/vue'
import { statsChartOutline } from 'ionicons/icons'
import { ref, computed, onMounted } from 'vue'
import { useTasksStore } from '../stores/tasks'

const tasksStore = useTasksStore()

onMounted(() => {
  tasksStore.loadFromStorage()
})

// 全局统计数据
const globalStats = computed(() => tasksStore.getAllTasksStats)

// 任务列表
const tasksList = computed(() => tasksStore.tasks)

// 格式化时间 - 安全处理
const formatTime = (milliseconds) => {
  if (!milliseconds || milliseconds === 0) return '0m'
  const hours = Math.floor(milliseconds / 3600000)
  const minutes = Math.floor((milliseconds % 3600000) / 60000)
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

// 获取进度百分比
const getProgress = (totalTime) => {
  return Math.min(totalTime / 360000000 * 100, 100)
}

// 获取本周每天的学习时长 - 修复潜在问题
const weeklyData = computed(() => {
  if (!tasksStore.tasks || tasksStore.tasks.length === 0) {
    return {
      sunday: 0,
      monday: 0,
      tuesday: 0,
      wednesday: 0,
      thursday: 0,
      friday: 0,
      saturday: 0
    }
  }

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const weekData = {
    sunday: 0,
    monday: 0,
    tuesday: 0,
    wednesday: 0,
    thursday: 0,
    friday: 0,
    saturday: 0
  }
  
  // 获取本周开始日期（周日为一周的开始）
  const currentDay = today.getDay()
  const weekStart = new Date(today.getTime() - currentDay * 24 * 60 * 60 * 1000)
  
  tasksStore.tasks.forEach(task => {
    if (!task.sessions) return
    
    task.sessions.forEach(session => {
      if (!session.date || !session.duration) return
      
      try {
        const sessionDate = new Date(session.date)
        const sessionDay = new Date(sessionDate.getFullYear(), sessionDate.getMonth(), sessionDate.getDate())
        
        // 检查是否在本周内
        if (sessionDay >= weekStart && sessionDay <= today) {
          const dayOfWeek = sessionDay.getDay()
          const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
          weekData[dayNames[dayOfWeek]] += session.duration
        }
      } catch (error) {
        console.warn('Invalid session date:', session.date)
      }
    })
  })
  
  return weekData
})

// 本周总时长
const weeklyTotal = computed(() => {
  return Object.values(weeklyData.value).reduce((sum, time) => sum + time, 0)
})
</script>

<style scoped>
.empty-state {
  text-align: center;
  padding: 80px 20px;
  color: var(--ion-color-medium);
}

.empty-state h2 {
  margin: 20px 0 10px 0;
  font-size: 1.5rem;
}

.overview-card {
  margin: 16px;
}

.overview-stats {
  display: flex;
  justify-content: space-around;
  text-align: center;
}

.stat-item {
  flex: 1;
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

.daily-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.time-display, .session-count {
  text-align: center;
  flex: 1;
}

.time-value, .count-value {
  display: block;
  font-size: 1.8rem;
  font-weight: bold;
  color: var(--ion-color-primary);
}

.time-label, .count-label {
  font-size: 0.9rem;
  color: var(--ion-color-medium);
  margin-top: 4px;
}

.no-tasks {
  text-align: center;
  padding: 20px;
  color: var(--ion-color-medium);
}

.task-stats {
  width: 100%;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.progress-percentage {
  font-size: 1.2rem;
  font-weight: bold;
  color: var(--ion-color-primary);
  min-width: 50px;
  text-align: right;
}

.weekly-summary {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  margin-bottom: 20px;
}

.week-stat {
  text-align: center;
  padding: 12px 8px;
  background: var(--ion-color-light);
  border-radius: 8px;
}

.week-day {
  font-size: 0.8rem;
  color: var(--ion-color-medium);
  margin-bottom: 4px;
}

.week-time {
  font-size: 0.9rem;
  font-weight: bold;
  color: var(--ion-color-primary);
}

.week-total {
  text-align: center;
  padding: 16px;
  background: var(--ion-color-primary-tint);
  border-radius: 8px;
  color: white;
  font-weight: 600;
  font-size: 1rem;
  line-height: 1.2;
}
</style>