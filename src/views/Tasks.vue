<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>任务管理</ion-title>
      </ion-toolbar>
    </ion-header>
    
    <ion-content>
      <div v-if="tasksStore.tasks.length === 0" class="empty-state">
        <ion-icon :icon="addOutline" size="large" color="medium"></ion-icon>
        <h2>还没有任务</h2>
        <p>创建你的第一个100小时专精任务</p>
        <ion-button @click="openAddModal" color="primary">
          创建任务
        </ion-button>
      </div>
      
      <div v-else class="tasks-container">
        <ion-card v-for="task in tasksStore.tasks" :key="task.id" class="task-card">
          <ion-item-sliding>
            <ion-item lines="none" class="task-item">
              <div class="task-content" :style="{ borderLeft: `6px solid ${task.backgroundColor}` }">
                <div class="task-main">
                  <div class="task-info">
                    <div class="task-details">
                      <div class="task-title">{{ task.name }}</div>
                      <div v-if="task.description" class="task-description">{{ task.description }}</div>
                    </div>
                    <div class="task-meta">
                      <span class="time-info">{{ formatTime(task.totalTime) }} / 100h</span>
                      <div class="task-status">
                        <span v-if="task.completed" class="completed-badge">已完成</span>
                        <span v-if="task.isActive" class="active-badge">进行中</span>
                      </div>
                    </div>
                  </div>
                  <ion-button 
                    fill="clear" 
                    @click="startTimer(task.id)"
                    :disabled="task.isActive"
                    class="play-button"
                  >
                    <ion-icon :icon="playOutline" size="large"></ion-icon>
                  </ion-button>
                </div>
                <ion-progress-bar 
                  :value="getProgress(task.totalTime)"
                  :color="task.completed ? 'success' : 'primary'"
                  class="task-progress"
                ></ion-progress-bar>
              </div>
            </ion-item>
            
            <ion-item-options>
              <ion-item-option @click="openEditModal(task)" color="primary">
                <ion-icon :icon="createOutline"></ion-icon>
                编辑
              </ion-item-option>
              <ion-item-option @click="confirmDelete(task)" color="danger">
                <ion-icon :icon="trashOutline"></ion-icon>
                删除
              </ion-item-option>
            </ion-item-options>
          </ion-item-sliding>
        </ion-card>
      </div>
      
      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button @click="openAddModal">
          <ion-icon :icon="addOutline"></ion-icon>
        </ion-fab-button>
      </ion-fab>
      
      <!-- 添加/编辑任务模态框 -->
      <ion-modal :is-open="isModalOpen" @did-dismiss="closeModal">
        <ion-header>
          <ion-toolbar>
            <ion-title>{{ isEditMode ? '编辑任务' : '创建任务' }}</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="closeModal">取消</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>
        
        <ion-content class="ion-padding">
          <ion-item>
            <ion-input 
              v-model="taskForm.name" 
              label="任务名称" 
              label-placement="stacked"
              placeholder="输入任务名称"
              required
            ></ion-input>
          </ion-item>
          
          <ion-item>
            <ion-textarea 
              v-model="taskForm.description" 
              label="任务描述" 
              label-placement="stacked"
              placeholder="输入任务描述（可选）"
              :auto-grow="true"
              :rows="3"
            ></ion-textarea>
          </ion-item>
          
          <div class="color-picker">
            <ion-label>选择颜色</ion-label>
            <div class="color-options">
              <div 
                v-for="color in backgroundColors" 
                :key="color"
                class="color-option"
                :class="{ active: taskForm.backgroundColor === color }"
                :style="{ backgroundColor: color }"
                @click="taskForm.backgroundColor = color"
              ></div>
            </div>
          </div>
          
          <ion-button 
            @click="saveTask" 
            expand="block" 
            class="save-button"
            :disabled="!taskForm.name.trim()"
          >
            {{ isEditMode ? '保存' : '创建' }}
          </ion-button>
        </ion-content>
      </ion-modal>
      
      <!-- 删除确认弹框 -->
      <ion-alert
        :is-open="isDeleteAlertOpen"
        @did-dismiss="isDeleteAlertOpen = false"
        header="确认删除"
        :message="`确定要删除任务 「${taskToDelete?.name}」 吗？此操作不可恢复。`"
        :buttons="[
          {
            text: '取消',
            role: 'cancel'
          },
          {
            text: '删除',
            role: 'confirm',
            handler: deleteTask
          }
        ]"
      ></ion-alert>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { 
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonFab, IonFabButton, 
  IonIcon, IonList, IonItem, IonLabel, IonButton, IonProgressBar, IonModal, 
  IonInput, IonTextarea, IonButtons, IonCheckbox, IonItemSliding, IonItemOptions, 
  IonItemOption, IonAlert 
} from '@ionic/vue'
import { addOutline, playOutline, createOutline, trashOutline, colorPaletteOutline } from 'ionicons/icons'
import { ref, computed, onMounted } from 'vue'
import { useTasksStore } from '../stores/tasks'
import { useRouter } from 'vue-router'

const tasksStore = useTasksStore()
const router = useRouter()

const isModalOpen = ref(false)
const isEditMode = ref(false)
const currentTaskId = ref(null)
const isDeleteAlertOpen = ref(false)
const taskToDelete = ref(null)

const taskForm = ref({
  name: '',
  description: '',
  backgroundColor: '#3880ff'
})

const backgroundColors = [
  '#3880ff', '#3dc2ff', '#2fdf75', '#ffc409', 
  '#eb445a', '#ed576b', '#a97bff', '#92949c'
]

onMounted(() => {
  tasksStore.loadFromStorage()
})

const formatTime = (milliseconds) => {
  const hours = Math.floor(milliseconds / 3600000)
  const minutes = Math.floor((milliseconds % 3600000) / 60000)
  return `${hours}h ${minutes}m`
}

const getProgress = (totalTime) => {
  return Math.min(totalTime / 360000000, 1)
}

const openAddModal = () => {
  isEditMode.value = false
  currentTaskId.value = null
  taskForm.value = {
    name: '',
    description: '',
    backgroundColor: '#3880ff'
  }
  isModalOpen.value = true
}

const openEditModal = (task) => {
  isEditMode.value = true
  currentTaskId.value = task.id
  taskForm.value = {
    name: task.name,
    description: task.description,
    backgroundColor: task.backgroundColor
  }
  isModalOpen.value = true
}

const closeModal = () => {
  isModalOpen.value = false
}

const saveTask = () => {
  if (!taskForm.value.name.trim()) return
  
  if (isEditMode.value) {
    tasksStore.updateTask(currentTaskId.value, taskForm.value)
  } else {
    tasksStore.addTask(taskForm.value)
  }
  
  closeModal()
}

const confirmDelete = (task) => {
  taskToDelete.value = task
  isDeleteAlertOpen.value = true
}

const deleteTask = () => {
  if (taskToDelete.value) {
    tasksStore.deleteTask(taskToDelete.value.id)
    taskToDelete.value = null
  }
}

const startTimer = (taskId) => {
  router.push(`/timer/${taskId}`)
}
</script>

<style scoped>
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--ion-color-medium);
}

.empty-state h2 {
  margin: 20px 0 10px 0;
}

.tasks-container {
  padding: 8px;
}

.task-card {
  margin: 8px 0;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.task-card ion-card-content {
  padding: 0;
}

.task-item {
  --padding-start: 0;
  --padding-end: 0;
  --inner-padding-start: 0;
  --inner-padding-end: 0;
  --inner-padding-top: 0;
  --inner-padding-bottom: 0;
}

.task-content {
  width: 95%;  
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.task-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 20px 12px 16px;
  gap: 16px;
}

.task-info {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.task-details {
  flex: 1;
  min-width: 0;
  margin-right: 12px;
}

.task-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--ion-color-dark);
  margin-bottom: 6px;
  line-height: 1.3;
}

.task-description {
  font-size: 0.85rem;
  color: var(--ion-color-medium);
  margin-bottom: 0;
  line-height: 1.4;
}

.task-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  flex-shrink: 0;
  text-align: right;
  min-width: 80px;
}

.time-info {
  font-size: 0.85rem;
  color: var(--ion-color-medium);
  font-weight: 500;
}

.task-status {
  display: flex;
  gap: 6px;
}

.completed-badge {
  background: var(--ion-color-success);
  color: white;
  padding: 3px 8px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 500;
}

.active-badge {
  background: var(--ion-color-warning);
  color: white;
  padding: 3px 8px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 500;
}

.play-button {
  --color: var(--ion-color-primary);
  --background: rgba(var(--ion-color-primary-rgb), 0.1);
  --border-radius: 50%;
  width: 44px;
  height: 44px;
  margin: 0;
  flex-shrink: 0;
}

.play-button ion-icon {
  font-size: 1.4rem;
}

.task-progress {
  margin: 0 20px 20px 16px;
  height: 4px;
  overflow: hidden;
  border-radius: 2px;
}

.task-progress .progress-buffer-bar {
  max-width: 100% !important;
  overflow: hidden;
  box-sizing: border-box;
}

.task-content .progress-buffer-bar {
  contain: layout style !important;
}

.color-picker {
  margin: 20px 0;
}

.color-options {
  display: flex;
  gap: 12px;
  margin-top: 12px;
  flex-wrap: wrap;
}

.color-option {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s;
}

.color-option.active {
  border-color: var(--ion-color-dark);
  transform: scale(1.1);
}

.save-button {
  margin-top: 20px;
}
</style>