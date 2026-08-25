import { createApp } from 'vue'

// Bootstrap 提供响应式栅格与布局工具类。
import 'bootstrap/dist/css/bootstrap.min.css'

import './assets/design.css'

import App from './App.vue'
import router from './router'

createApp(App).use(router).mount('#app')