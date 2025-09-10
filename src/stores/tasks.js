import { defineStore } from 'pinia'

export const useTasksStore = defineStore('tasks', {
  state: () => ({
    tasks: [],
    currentTimer: null,
    timerStartTime: null,
    elapsedTime: 0
  }),
  
  getters: {
    getTaskById: (state) => (id) => {
      return state.tasks.find(task => task.id === id)
    },
    
    getTotalHours: (state) => (taskId) => {
      const task = state.tasks.find(task => task.id === taskId)
      if (!task) return 0
      return task.totalTime / 3600000 // 转换为小时
    },
    
    isTaskCompleted: (state) => (taskId) => {
      const task = state.tasks.find(task => task.id === taskId)
      if (!task) return false
      return task.totalTime >= 360000000 // 100小时 = 360000000毫秒
    },
    
    getTaskStats: (state) => (taskId) => {
      const task = state.tasks.find(task => task.id === taskId)
      if (!task || !task.sessions) return null
      
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
      const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
      
      let todayTime = 0, yesterdayTime = 0, weekTime = 0, monthTime = 0
      let todayCount = 0, yesterdayCount = 0, weekCount = 0, monthCount = 0
      
      const dailyData = {}
      const weeklyData = {}
      
      task.sessions.forEach(session => {
        const sessionDate = new Date(session.date)
        const sessionDay = new Date(sessionDate.getFullYear(), sessionDate.getMonth(), sessionDate.getDate())
        const dayKey = sessionDay.toISOString().split('T')[0]
        
        // 按天统计
        if (!dailyData[dayKey]) {
          dailyData[dayKey] = { duration: 0, count: 0 }
        }
        dailyData[dayKey].duration += session.duration
        dailyData[dayKey].count += 1
        
        // 各时间段统计 - 简化日期比较
        const todayStr = today.toISOString().split('T')[0]
        const yesterdayStr = yesterday.toISOString().split('T')[0]
        const sessionDayStr = sessionDay.toISOString().split('T')[0]
        
        if (sessionDayStr === todayStr) {
          todayTime += session.duration
          todayCount += 1
        } else if (sessionDayStr === yesterdayStr) {
          yesterdayTime += session.duration
          yesterdayCount += 1
        }
        
        // 本周统计 - 使用天级别比较
        if (sessionDay >= weekAgo) {
          weekTime += session.duration
          weekCount += 1
        }
        
        // 本月统计 - 使用天级别比较
        if (sessionDay >= monthAgo) {
          monthTime += session.duration
          monthCount += 1
        }
      })
      
      // 计算平均值
      const avgSessionDuration = task.sessions.length > 0 
        ? task.totalTime / task.sessions.length 
        : 0
      
      const activeDays = Object.keys(dailyData).length
      const avgDailyTime = activeDays > 0 ? task.totalTime / activeDays : 0
      
      return {
        totalSessions: task.sessions.length,
        totalTime: task.totalTime,
        avgSessionDuration,
        avgDailyTime,
        activeDays,
        today: { time: todayTime, count: todayCount },
        yesterday: { time: yesterdayTime, count: yesterdayCount },
        week: { time: weekTime, count: weekCount },
        month: { time: monthTime, count: monthCount },
        dailyData,
        sessions: task.sessions
      }
    },
    
    getAllTasksStats: (state) => {
      const totalTasks = state.tasks.length
      const completedTasks = state.tasks.filter(task => task.totalTime >= 360000000).length
      const activeTasks = state.tasks.filter(task => task.sessions && task.sessions.length > 0).length
      
      const totalTime = state.tasks.reduce((sum, task) => sum + task.totalTime, 0)
      const totalSessions = state.tasks.reduce((sum, task) => sum + (task.sessions?.length || 0), 0)
      
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      
      let todayTime = 0, todayCount = 0
      
      state.tasks.forEach(task => {
        if (!task.sessions) return
        task.sessions.forEach(session => {
          const sessionDate = new Date(session.date)
          const sessionDay = new Date(sessionDate.getFullYear(), sessionDate.getMonth(), sessionDate.getDate())
          
          // 使用字符串日期比较，避免时间戳精度问题
          const todayStr = today.toISOString().split('T')[0]
          const sessionDayStr = sessionDay.toISOString().split('T')[0]
          
          if (sessionDayStr === todayStr) {
            todayTime += session.duration
            todayCount += 1
          }
        })
      })
      
      return {
        totalTasks,
        completedTasks,
        activeTasks,
        totalTime,
        totalSessions,
        today: { time: todayTime, count: todayCount },
        avgTaskProgress: totalTasks > 0 ? (totalTime / totalTasks) / 360000000 : 0
      }
    }
  },
  
  actions: {
    addTask(task) {
      const newTask = {
        id: Date.now().toString(),
        name: task.name,
        description: task.description || '',
        totalTime: 0,
        sessions: [],
        createdAt: new Date().toISOString(),
        isActive: false,
        backgroundColor: task.backgroundColor || '#3880ff'
      }
      this.tasks.push(newTask)
      this.saveToStorage()
    },
    
    updateTask(taskId, updates) {
      const taskIndex = this.tasks.findIndex(task => task.id === taskId)
      if (taskIndex !== -1) {
        this.tasks[taskIndex] = { ...this.tasks[taskIndex], ...updates }
        this.saveToStorage()
      }
    },
    
    deleteTask(taskId) {
      this.tasks = this.tasks.filter(task => task.id !== taskId)
      this.saveToStorage()
    },
    
    startTimer(taskId) {
      const task = this.tasks.find(task => task.id === taskId)
      if (task) {
        this.currentTimer = taskId
        this.timerStartTime = Date.now()
        this.elapsedTime = 0
        task.isActive = true
        this.saveToStorage()
      }
    },
    
    stopTimer() {
      if (this.currentTimer && this.timerStartTime) {
        const sessionTime = Date.now() - this.timerStartTime
        const task = this.tasks.find(task => task.id === this.currentTimer)
        
        if (task) {
          task.totalTime += sessionTime
          task.sessions.push({
            date: new Date().toISOString(),
            duration: sessionTime,
            startTime: new Date(this.timerStartTime).toISOString(),
            endTime: new Date().toISOString()
          })
          task.isActive = false
          
          // 检查是否达到100小时
          if (task.totalTime >= 360000000 && !task.completed) {
            task.completed = true
            // 这里可以触发成功弹框
          }
        }
        
        this.currentTimer = null
        this.timerStartTime = null
        this.elapsedTime = 0
        this.saveToStorage()
      }
    },
    
    updateElapsedTime() {
      if (this.timerStartTime) {
        this.elapsedTime = Date.now() - this.timerStartTime
      }
    },
    
    saveToStorage() {
      localStorage.setItem('hundo-tasks', JSON.stringify({
        tasks: this.tasks,
        currentTimer: this.currentTimer,
        timerStartTime: this.timerStartTime
      }))
    },
    
    loadFromStorage() {
      const saved = localStorage.getItem('hundo-tasks')
      if (saved) {
        const data = JSON.parse(saved)
        this.tasks = data.tasks || []
        this.currentTimer = data.currentTimer || null
        this.timerStartTime = data.timerStartTime || null
        
        // 如果有进行中的计时器，恢复状态
        if (this.currentTimer && this.timerStartTime) {
          const task = this.tasks.find(task => task.id === this.currentTimer)
          if (task) {
            task.isActive = true
          }
        }
      }
    }
  }
})