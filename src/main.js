import Vue from 'vue'
import http from '../http'
import App from './App.vue'
import router from './router'
import store from './store'
import Vant from 'vant'; // 导入所有 Vant 组件
import { Toast } from 'vant'; // 导入 Toast 组件
import 'vant/lib/index.css'; // 导入 Vant 全局样式
import './assets/css/global.css'
import './assets/font/iconfont.css'

Vue.use(Vant);

Vue.prototype.$http = http;
Vue.prototype.$toast = Toast;
Vue.prototype.$baseURL = process.env.VUE_APP_BASEURL;

Vue.config.productionTip = false

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app')