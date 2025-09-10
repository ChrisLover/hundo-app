<template>
  <ion-app>
    <ion-tabs>
      <ion-router-outlet></ion-router-outlet>
      <ion-tab-bar slot="bottom" v-show="!hideTabBar">
        <ion-tab-button tab="home" href="/home">
          <ion-icon :icon="homeOutline"></ion-icon>
          <ion-label>首页</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="tasks" href="/tasks">
          <ion-icon :icon="listOutline"></ion-icon>
          <ion-label>任务</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="stats" href="/global-stats">
          <ion-icon :icon="statsChartOutline"></ion-icon>
          <ion-label>统计</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-app>
</template>

<script setup>
import { IonApp, IonRouterOutlet, IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/vue'
import { homeOutline, listOutline, statsChartOutline } from 'ionicons/icons'
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const hideTabBar = ref(false)

// 监听路由变化，决定是否隐藏底部导航栏
watch(() => route.path, (newPath) => {
  hideTabBar.value = newPath.startsWith('/timer/') || newPath.startsWith('/stats/')
}, { immediate: true })
</script>
