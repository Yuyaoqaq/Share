import Vue from 'vue'
import VueRouter from 'vue-router'
import Home from '../views/home/index.vue'
import Register from '../views/Register.vue'
import Login from '../views/Login.vue'
import ReleasePic from '@/views/release/pic.vue'
import Releaseletter from '@/views/release/letter.vue'
import My from '@/views/my/index.vue'
import { Toast } from 'vant'; // 导入Toast插件

Vue.use(VueRouter)

// 抽离路由配置
const createRoutes = () => [
  {
    path: '/',
    redirect: '/login'
  },
  {
    // 无需登录的页面：注册
    path: '/register',
    name: 'register',
    component: Register
  },
  {
    // 无需登录的页面：登录
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    // 需要登录的页面：首页（含子路由）
    path: '/home/index',
    redirect: '/home/index/command',
    name: 'home',
    component: Home,
    meta: { requiresAuth: true }, // 标记：需要登录才能访问
    children: [
      {
        path: '/home/index/command',
        name: 'command',
        component: () => import('@/views/home/Command.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: '/home/index/live',
        name: 'live',
        component: () => import('@/views/home/Live.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: '/home/index/video',
        name: 'video',
        component: () => import('@/views/home/Video.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: '/home/index/dress',
        name: 'dress',
        component: () => import('@/views/home/Dress.vue'),
        meta: { requiresAuth: true }
      },
    ]
  },
  {
    // 需要登录的页面：发布图片
    path: '/release/pic',
    name: 'releasepic',
    component: ReleasePic,
    meta: { requiresAuth: true }
  },
  {
    // 需要登录的页面：发布文字
    path: '/release/letter',
    name: 'releaseletter',
    component: Releaseletter,
    meta: { requiresAuth: true }
  },
  {
    // 需要登录的页面：我的页面
    path: '/my/index',
    name: 'my',
    component: My,
    meta: { requiresAuth: true }
  },
  {
    // 需要登录的页面：详情页
    path: '/detail/index/:id',
    name: 'detail',
    component: () => (import('@/views/detail/index.vue')),
    props: true,
    meta: { requiresAuth: true }
  },
  {
    // 无需登录的页面：备用登录页（按需调整）
    path: '/login2',
    name: 'login2',
    component: () => (import('@/views/Login2.vue'))
  }
]

// 初始化路由实例
const router = new VueRouter({
  routes: createRoutes(),
  linkActiveClass: 'active',
})

// 核心：添加全局路由守卫（前置守卫）
router.beforeEach((to, from, next) => {
  // 1. 判断目标页面是否需要登录（看meta.requiresAuth）
  const needLogin = to.meta.requiresAuth;
  
  // 2. 判断用户是否已登录（从localStorage取token，你登录后要存token！）
  // 登录成功后，记得执行：localStorage.setItem('token', '你的登录令牌');
  const hasToken = localStorage.getItem('token');

  // 3. 逻辑判断
  if (needLogin) {
    // 目标页面需要登录 → 检查token
    if (hasToken) {
      // 有token → 放行
      next();
    } else {
      // 无token → 跳回登录页
      next('/login');
      // 可选：加提示
      Toast('请先登录再访问！');
    }
  } else {
    // 目标页面不需要登录 → 直接放行
    next();
  }
})

export default router