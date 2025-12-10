import axios from 'axios';
import { Toast } from 'vant'; // 导入vant的Toast（如果用其他UI库，替换成对应提示组件）
import router from '@/router'; // 导入路由实例，用于跳登录页
import store from '@/store'; 

// 1. 创建自定义 axios 实例
const http = axios.create({
  baseURL: process.env.VUE_APP_BASEURL,
  timeout: 10000,
});

// 2. 请求拦截器（原有逻辑保留，优化报错提示）
http.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['token'] = encodeURIComponent(token);
    }
    return config;
  },
  error => {
    // 替换this.$toast → 直接用导入的Toast（请求拦截器无this上下文）
    Toast.error('请求发送出错，请检查网络');
    return Promise.reject(error);
  }
);

// 响应拦截器（核心修正）
http.interceptors.response.use(
  // 成功分支：只处理 HTTP 2xx 且业务码正确的情况
  response => {
    // OSS接口特殊处理
    if (response.config.url.includes('oss-cn-beijing.aliyuncs.com')) {
      return response;
    }
    // 后端正常返回的Result对象（HTTP 200 + 业务码200）
    return response.data; // 正常返回业务数据
  },
  // 错误分支：处理 HTTP 非2xx（如401）
  error => {
    console.error('响应错误：', error);
    // 1. 无响应（网络/超时）
    if (!error.response) {
      Toast.error('网络异常，请检查网络连接');
      return Promise.reject(error);
    }

    // 2. 解析后端返回的Result对象（核心：error.response.data 就是后端的Result）
    const response = error.response;
    const result = response.data || {}; // 后端的Result对象
    const httpStatus = response.status; // HTTP状态码（401）
    const { code: bizCode, msg: bizMsg } = result; // 业务码+提示语
    const errMsg = bizMsg || `请求失败（${httpStatus}）`;

    // 3. 处理401（token相关）
    if (httpStatus === 401) {
      // 根据后端返回的msg区分提示
      if (errMsg.includes('过期')) {
        Toast.fail('登录已过期，请重新登录');
      } else if (errMsg.includes('无权限')) {
        Toast.fail('请先登录再操作');
      } else if (errMsg.includes('校验不通过')) {
        Toast.fail('登录验证失败，请重新登录');
      } else {
        Toast.fail('登录状态失效，请重新登录');
      }

      // 清除token和vuex
      localStorage.removeItem("token");
      localStorage.removeItem("vuexState");
      store.commit("clear");

      // 跳转登录页（避免循环）
      const currentPath = router.currentRoute.fullPath;
      console.log('当前路由:', currentPath);
      const ignorePaths = ['/login', '/register', '/login2'];
      if (!ignorePaths.includes(currentPath)) {
        router.replace({
          path: '/login',
          query: { redirect: currentPath }
        });
      }
    } 
    // 4. 其他HTTP错误（如404/500）
    else {
      Toast.error(errMsg || `请求失败（${httpStatus}）`);
    }

    return Promise.reject(error);
  }
);

export default http;