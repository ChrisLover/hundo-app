<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tasks" text=""></ion-back-button>
        </ion-buttons>
        <ion-title>{{ task?.name }} - 统计</ion-title>
      </ion-toolbar>
    </ion-header>
    
    <ion-content>
      <div v-if="!stats" class="no-data">
        <p>暂无学习数据</p>
      </div>
      
      <div v-else>
        <!-- 分段选择器 -->
        <ion-segment v-model="selectedSegment" class="segment-tabs">
          <ion-segment-button value="overview">
            <ion-label>概览</ion-label>
          </ion-segment-button>
          <ion-segment-button value="charts">
            <ion-label>图表</ion-label>
          </ion-segment-button>
          <ion-segment-button value="sessions">
            <ion-label>会话</ion-label>
          </ion-segment-button>
        </ion-segment>
        
        <!-- 概览页面 -->
        <div v-show="selectedSegment === 'overview'" class="tab-content">
          <!-- 总体统计卡片 -->
          <ion-card>
            <ion-card-header>
              <ion-card-title>总体进度</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <div class="progress-overview">
                <div class="progress-circle">
                  <div class="progress-text">
                    <div class="progress-number">{{ Math.round((stats.totalTime / 360000000) * 100) }}%</div>
                    <div class="progress-label">完成度</div>
                  </div>
                </div>
                <ion-progress-bar 
                  :value="stats.totalTime / 360000000"
                  color="primary"
                ></ion-progress-bar>
                <p class="progress-detail">
                  {{ formatDuration(stats.totalTime) }} / 100小时
                </p>
              </div>
            </ion-card-content>
          </ion-card>
          
          <!-- 统计数据网格 -->
          <ion-grid>
            <ion-row>
              <ion-col size="6">
                <ion-card>
                  <ion-card-content>
                    <div class="stat-item">
                      <div class="stat-number">{{ stats.totalSessions }}</div>
                      <div class="stat-label">总会话数</div>
                    </div>
                  </ion-card-content>
                </ion-card>
              </ion-col>
              <ion-col size="6">
                <ion-card>
                  <ion-card-content>
                    <div class="stat-item">
                      <div class="stat-number">{{ stats.activeDays }}</div>
                      <div class="stat-label">学习天数</div>
                    </div>
                  </ion-card-content>
                </ion-card>
              </ion-col>
            </ion-row>
            
            <ion-row>
              <ion-col size="6">
                <ion-card>
                  <ion-card-content>
                    <div class="stat-item">
                      <div class="stat-number">{{ formatDuration(stats.avgSessionDuration) }}</div>
                      <div class="stat-label">平均会话</div>
                    </div>
                  </ion-card-content>
                </ion-card>
              </ion-col>
              <ion-col size="6">
                <ion-card>
                  <ion-card-content>
                    <div class="stat-item">
                      <div class="stat-number">{{ formatDuration(stats.avgDailyTime) }}</div>
                      <div class="stat-label">日均时长</div>
                    </div>
                  </ion-card-content>
                </ion-card>
              </ion-col>
            </ion-row>
          </ion-grid>
          
          <!-- 时间段统计 -->
          <ion-card>
            <ion-card-header>
              <ion-card-title>时间段统计</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <div class="time-stats">
                <div class="time-stat">
                  <span class="period">今天</span>
                  <span class="time">{{ formatDuration(stats.today.time) }}</span>
                  <span class="count">{{ stats.today.count }}次</span>
                </div>
                <div class="time-stat">
                  <span class="period">昨天</span>
                  <span class="time">{{ formatDuration(stats.yesterday.time) }}</span>
                  <span class="count">{{ stats.yesterday.count }}次</span>
                </div>
                <div class="time-stat">
                  <span class="period">本周</span>
                  <span class="time">{{ formatDuration(stats.week.time) }}</span>
                  <span class="count">{{ stats.week.count }}次</span>
                </div>
                <div class="time-stat">
                  <span class="period">本月</span>
                  <span class="time">{{ formatDuration(stats.month.time) }}</span>
                  <span class="count">{{ stats.month.count }}次</span>
                </div>
              </div>
            </ion-card-content>
          </ion-card>
        </div>
        
        <!-- 图表页面 -->
        <div v-show="selectedSegment === 'charts'" class="tab-content">
          <!-- 每日学习时长趋势 -->
          <ion-card v-if="dailyChartData">
            <ion-card-header>
              <ion-card-title>最近30天学习趋势</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <div class="chart-container">
                <Line :data="dailyChartData" :options="trendChartOptions" />
              </div>
            </ion-card-content>
          </ion-card>
          
          <!-- 一周学习模式 -->
          <ion-card v-if="weeklyPatternData">
            <ion-card-header>
              <ion-card-title>一周学习模式</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <div class="chart-container">
                <Bar :data="weeklyPatternData" :options="weeklyChartOptions" />
              </div>
            </ion-card-content>
          </ion-card>
          
          <!-- 会话时长分布 -->
          <ion-card v-if="sessionDistributionData">
            <ion-card-header>
              <ion-card-title>会话时长分布</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <div class="chart-container-small">
                <Doughnut :data="sessionDistributionData" :options="doughnutOptions" />
              </div>
            </ion-card-content>
          </ion-card>
        </div>
        
        <!-- 学习会话页面 -->
        <div v-show="selectedSegment === 'sessions'" class="tab-content">
          <ion-card>
            <ion-card-header>
              <ion-card-title>最近学习会话</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <ion-list v-if="recentSessions.length > 0">
                <ion-item v-for="session in recentSessions" :key="session.date + session.startTime">
                  <ion-label>
                    <h3>{{ session.date }}</h3>
                    <p>{{ session.startTime }} - {{ session.endTime }}</p>
                    <p>时长: {{ session.duration }}</p>
                  </ion-label>
                  <ion-chip color="primary" slot="end">
                    {{ session.duration }}
                  </ion-chip>
                </ion-item>
              </ion-list>
              <div v-else class="no-sessions">
                <p>暂无学习会话记录</p>
              </div>
            </ion-card-content>
          </ion-card>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import {
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonButtons, IonBackButton,
  IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonSegment, IonSegmentButton,
  IonLabel, IonList, IonItem, IonChip, IonProgressBar, IonGrid, IonRow, IonCol
} from '@ionic/vue'
import { Line, Bar, Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js'
import { ref, computed, onMounted } from 'vue'
import { useTasksStore } from '../stores/tasks'
import { useRoute } from 'vue-router'
import dayjs from 'dayjs'

// 注册Chart.js组件
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

const props = defineProps(['id'])
const route = useRoute()
const tasksStore = useTasksStore()

const selectedSegment = ref('overview')
const task = computed(() => tasksStore.getTaskById(props.id))
const stats = computed(() => tasksStore.getTaskStats(props.id))

onMounted(() => {
  tasksStore.loadFromStorage()
})

// 格式化时间
const formatDuration = (milliseconds) => {
  const hours = Math.floor(milliseconds / 3600000)
  const minutes = Math.floor((milliseconds % 3600000) / 60000)
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

// 格式化日期
const formatDate = (dateStr) => {
  return dayjs(dateStr).format('MM/DD')
}

// 获取最近30天的学习数据
const dailyChartData = computed(() => {
  if (!stats.value) return null
  
  const last30Days = []
  const labels = []
  const durations = []
  const sessions = []
  
  // 生成最近30天的日期
  for (let i = 29; i >= 0; i--) {
    const date = dayjs().subtract(i, 'day')
    const dateKey = date.format('YYYY-MM-DD')
    
    labels.push(date.format('MM/DD'))
    
    const dayData = stats.value.dailyData[dateKey]
    durations.push(dayData ? Math.round(dayData.duration / 3600000 * 10) / 10 : 0) // 转为小时，保留1位小数
    sessions.push(dayData ? dayData.count : 0)
  }
  
  return {
    labels,
    datasets: [
      {
        label: '学习时长(小时)',
        data: durations,
        borderColor: 'rgb(56, 128, 255)',
        backgroundColor: 'rgba(56, 128, 255, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  }
})

// 学习会话时长分布
const sessionDistributionData = computed(() => {
  if (!stats.value?.sessions) return null
  
  const ranges = {
    '< 15分钟': 0,
    '15-30分钟': 0,
    '30-60分钟': 0,
    '1-2小时': 0,
    '> 2小时': 0
  }
  
  stats.value.sessions.forEach(session => {
    const minutes = session.duration / 60000
    if (minutes < 15) ranges['< 15分钟']++
    else if (minutes < 30) ranges['15-30分钟']++
    else if (minutes < 60) ranges['30-60分钟']++
    else if (minutes < 120) ranges['1-2小时']++
    else ranges['> 2小时']++
  })
  
  return {
    labels: Object.keys(ranges),
    datasets: [
      {
        data: Object.values(ranges),
        backgroundColor: [
          '#ff6b6b',
          '#feca57', 
          '#48dbfb',
          '#0abde3',
          '#006ba6'
        ]
      }
    ]
  }
})

// 一周各天学习情况
const weeklyPatternData = computed(() => {
  if (!stats.value?.sessions) return null
  
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const weeklyStats = new Array(7).fill(0)
  
  stats.value.sessions.forEach(session => {
    const weekday = new Date(session.date).getDay()
    weeklyStats[weekday] += session.duration / 3600000 // 转为小时
  })
  
  return {
    labels: weekdays,
    datasets: [
      {
        label: '平均学习时长(小时)',
        data: weeklyStats.map(time => Math.round(time * 10) / 10),
        backgroundColor: 'rgba(56, 128, 255, 0.8)'
      }
    ]
  }
})

// 最近学习会话列表
const recentSessions = computed(() => {
  if (!stats.value?.sessions) return []
  
  return stats.value.sessions
    .slice(-20) // 最近20次
    .reverse()
    .map(session => ({
      ...session,
      date: dayjs(session.startTime).format('MM/DD HH:mm'),
      duration: formatDuration(session.duration),
      startTime: dayjs(session.startTime).format('HH:mm'),
      endTime: dayjs(session.endTime).format('HH:mm')
    }))
})

// 学习趋势图表配置（小时单位）
const trendChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    }
  },
  scales: {
    x: {
      grid: {
        display: false
      }
    },
    y: {
      beginAtZero: true,
      grid: {
        color: 'rgba(0,0,0,0.1)'
      },
      title: {
        display: true,
        text: '学习时长（小时）',
        font: {
          size: 12,
          weight: 'bold'
        }
      },
      ticks: {
        callback: function(value) {
          return value + 'h'
        }
      }
    }
  }
}

// 一周学习模式图表配置（小时单位）
const weeklyChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    }
  },
  scales: {
    x: {
      grid: {
        display: false
      }
    },
    y: {
      beginAtZero: true,
      grid: {
        color: 'rgba(0,0,0,0.1)'
      },
      title: {
        display: true,
        text: '学习时长（小时）',
        font: {
          size: 12,
          weight: 'bold'
        }
      },
      ticks: {
        callback: function(value) {
          return value + 'h'
        }
      }
    }
  }
}

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom'
    },
    tooltip: {
      callbacks: {
        label: function(context) {
          return context.label + ': ' + context.parsed + '次'
        }
      }
    }
  }
}
</script>

<style scoped>
.no-data {
  text-align: center;
  padding: 60px 20px;
  color: var(--ion-color-medium);
}

.segment-tabs {
  margin: 16px 20px;
  width: calc(100% - 40px);
  max-width: 400px;
  box-sizing: border-box;
}

.tab-content {
  padding: 0 16px 16px 16px;
}

.progress-overview {
  text-align: center;
}

.progress-circle {
  width: 120px;
  height: 120px;
  border: 8px solid var(--ion-color-primary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px auto;
  position: relative;
  background: linear-gradient(135deg, var(--ion-color-primary-tint), var(--ion-color-primary));
}

.progress-text {
  color: white;
  text-align: center;
}

.progress-number {
  font-size: 1.8rem;
  font-weight: bold;
}

.progress-label {
  font-size: 0.9rem;
  opacity: 0.9;
}

.progress-detail {
  margin-top: 12px;
  color: var(--ion-color-medium);
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--ion-color-primary);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 0.9rem;
  color: var(--ion-color-medium);
}

.time-stats {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.time-stat {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid var(--ion-color-light);
}

.time-stat:last-child {
  border-bottom: none;
}

.period {
  font-weight: 500;
  min-width: 60px;
}

.time {
  flex: 1;
  text-align: center;
  font-weight: bold;
  color: var(--ion-color-primary);
}

.count {
  font-size: 0.9rem;
  color: var(--ion-color-medium);
  min-width: 50px;
  text-align: right;
}

.chart-container {
  height: 250px;
  position: relative;
}

.chart-container-small {
  height: 200px;
  position: relative;
}

.no-sessions {
  text-align: center;
  padding: 40px 20px;
  color: var(--ion-color-medium);
}
</style>