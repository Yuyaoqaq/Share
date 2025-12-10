<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script>
export default {
  name: "App",
  created() {
    // 页面加载时，从sessionStorage恢复Vuex的state
    const savedState = localStorage.getItem("vuexState");
    if (savedState) {
      try {
        const parsedState = JSON.parse(savedState);
        // 提交到Vuex的mutation来重置state（需确保store中有对应的mutation）
        this.$store.commit("RESET_STATE_FROM_STORAGE", parsedState);
      } catch (e) {
        console.error("解析sessionStorage中的state失败:", e);
      }
    }

    // 监听页面刷新事件，保存Vuex的state到sessionStorage
    window.addEventListener("beforeunload", this.saveStateToStorage);
  },
  destroyed() {
    //页面刷新/关闭 组件销毁时移除监听，防止内存泄漏
    window.removeEventListener("beforeunload", this.saveStateToStorage);
  },
  methods: {
    saveStateToStorage() {
      // 将Vuex的state转换为字符串并存入localStorage
      const state = JSON.stringify(this.$store.state);
      localStorage.setItem("vuexState", state);
    }
  }
};
</script>

<style lang="less" scoped>
body {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  background-color: #f4f4f4;
}
</style>