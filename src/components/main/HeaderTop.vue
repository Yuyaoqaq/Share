<template>
  <div >
    <div class="header">
        <div class="header-list">
            <a href="" class="header-logo" @click.prevent>
                <img src="@/assets/logo.png" alt="" class="logo"/>
            </a>
            <div class="header-input">
                <input type="text" placeholder="搜索你感兴趣"/>
                <button class="iconfont icon-search-lg"></button>
            </div>
            <div class="header-right" @click="loginout">
                <a href="" class="header-item" @click.prevent>
                    <i class="iconfont icon-menu-01"/> 
                </a>
            </div>
        </div>
    </div>
        <!-- 圆角弹窗（底部） -->
    <van-popup v-model:show="loginOut" round position="bottom" :style="{ height: '15%' }" >
      <div class="pop-parent">
        <div class="pop-child" @click="overlogin" style="color: red;">
          退出登录
        </div>
        <div class="pop-child" @click="closePop">取消</div>
      </div>
    </van-popup>
  </div>
</template>

<script>
import { resetRouter } from '@/router'
export default {
    data() {
        return {
            loginOut: false,
        }
    },
    methods: {
        loginout() {
            this.loginOut = true;
        },
        closePop() {
            this.loginOut = false;
        },
        overlogin() {
            localStorage.removeItem('token');
            localStorage.removeItem('vuexState');
            this.$store.commit('clear')
            this.$router.push('/login')
        }
    }
}
</script>

<style lang="less">

</style>