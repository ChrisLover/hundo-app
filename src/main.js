import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { IonicVue } from '@ionic/vue'
import { createRouter, createWebHistory } from '@ionic/vue-router'

import App from './App.vue'
import './style.css'
import '@ionic/vue/css/core.css'
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'
import '@ionic/vue/css/padding.css'
import '@ionic/vue/css/float-elements.css'
import '@ionic/vue/css/text-alignment.css'
import '@ionic/vue/css/text-transformation.css'
import '@ionic/vue/css/flex-utils.css'
import '@ionic/vue/css/display.css'

import Home from './views/Home.vue'
import Tasks from './views/Tasks.vue'
import Timer from './views/Timer.vue'
import TaskStats from './views/TaskStats.vue'
import GlobalStats from './views/GlobalStats.vue'

const routes = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/home',
    name: 'Home',
    component: Home
  },
  {
    path: '/tasks',
    name: 'Tasks', 
    component: Tasks
  },
  {
    path: '/timer/:id',
    name: 'Timer',
    component: Timer,
    props: true
  },
  {
    path: '/stats/:id',
    name: 'TaskStats',
    component: TaskStats,
    props: true
  },
  {
    path: '/global-stats',
    name: 'GlobalStats',
    component: GlobalStats
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

const pinia = createPinia()

createApp(App)
  .use(IonicVue)
  .use(router)
  .use(pinia)
  .mount('#app')
