<template>
  <main-ul 
    :item-list="itemList" 
    :loading="loading" 
    :finished="finished" 
    :refreshing="refreshing"
    @refresh="onRefresh" 
    @load="onLoad"
  ></main-ul>
</template>

<script>
import MainUl from '@/components/main/MainUl.vue'
export default {
  components: { MainUl },
  data() {
    return {
      itemList: [],
      loading: false,
      finished: false,
      refreshing: false,
      page: 1, // 分页页码
      pageSize: 8 // 每页展示5条
    };
  },
  mounted() {
    // 初始化加载第一页
    this.onLoad();
  },
  watch: {
    // 直接监听Vuex里的refreshChildren状态
    "$store.state.refreshChildren"(newVal) {
      if (newVal) {
        this.onRefresh(); // 执行刷新
        this.$store.commit("SET_REFRESH_CHILDREN", false); // 重置开关
      }
    }
  },
  methods: {
    // 下拉刷新：重置页码，重新加载第一页
    async onRefresh() {
        console.log("刷新le...");
      this.page = 1;
      this.finished = false;
      this.refreshing = true; // 显示刷新状态
      try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const res = await this.$http.get("/log/list", { params: { page: this.page, pageSize: this.pageSize } });
        this.itemList = res.data; // 替换为新数据
        this.page+=8; // 页码+1
      } catch (err) {
        console.error("刷新失败：", err);
      } finally {
        this.refreshing = false; // 关闭刷新状态
      }
    },
    // 上拉加载更多：加载下一页
    async onLoad() {
        console.log("上拉加载更多...");
      if (this.finished) return;
      this.loading = true; // 显示加载中
      try {
        const res = await this.$http.get("/log/list", { params: { page: this.page, pageSize: this.pageSize } });
        if (res.data.length == 0) {
          this.finished = true; // 没有更多数据
          return;
        }
        // 拼接新数据
        this.itemList = [...this.itemList, ...res.data];
        this.page+=8; // 页码+1
      } catch (err) {
        console.error("加载失败：", err);
      } finally {
        this.loading = false; // 关闭加载状态
      }
    }
  }
};
</script>