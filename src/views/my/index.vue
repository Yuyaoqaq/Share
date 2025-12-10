<template>
  <div class="my">
    <div class="my-top">
      <div class="my-icon" @click="loginOut = true;">
        <a href class="header-item" @click.prevent>
          <i class="iconfont icon-menu-01" />
        </a>
      </div>
      <div class="myinfo-container">
        <div class="top-avator">
          <img :src="$store.state.avatorurl" alt />
        </div>
        <div class="myinfo2">
          <div class="top-name">{{$store.state.name}}</div>
          <div class="top-info">
            Share账号：1234567890
            <br />
            IP属地：{{$store.state.ip}}
          </div>
        </div>
      </div>
      <div class="my-sign">{{$store.state.sign}}</div>
    </div>
    <div class="my-bottom">
      <middle-top :channelList="channelList"></middle-top>
      <main-ul
        :item-list="itemList"
        :loading="loading"
        :finished="finished"
        :refreshing="refreshing"
        @refresh="onRefresh"
        @load="onLoad"
      ></main-ul>
      <bottom></bottom>
      <!-- 圆角弹窗（底部） -->
      <van-popup v-model:show="loginOut" round position="bottom" :style="{ height: '15%' }">
        <div class="pop-parent">
          <div class="pop-child" @click="loginover" style="color: red;">退出登录</div>
          <div class="pop-child" @click="closePop">取消</div>
        </div>
      </van-popup>
    </div>
  </div>
</template>

<script>
import Bottom from "@/components/main/Bottom.vue";
import MainUl from "@/components/main/MainUl.vue";
import MiddleTop from "@/components/main/MiddleTop.vue";

export default {
  components: {
    Bottom,
    MainUl,
    MiddleTop
  },
  data() {
    return {
      channelList: [
        { name: "笔记", path: "" },
        { name: "收藏", path: "" },
        { name: "赞过", path: "" }
      ],
      loginOut: false,
      itemList: [],
      loading: false,
      finished: false,
      refreshing: false,
      page: 1, // 分页页码
      pageSize: 6 // 每页展示5条
    };
  },
  mounted() {
    // 初始化加载第一页
    this.onLoad();
  },
  methods: {
    closePop() {
      this.loginOut = false;
    },
    loginover() {
      localStorage.removeItem("token");
      localStorage.removeItem("vuexState");
      this.$store.commit("clear");
      this.$router.push("/login");
    },
    // 加载更多：页码+1，加载下一页数据
    async onLoad() {
      if (this.finished || this.loading) return; // 已完成或加载中，阻止重复请求
      this.loading = true; // 显示加载状态
      try {
        const res = await this.$http.get("/log/list", {
          params: {
            page: this.page,
            pageSize: this.pageSize,
            author: this.$store.state.name
          }
        });
        if (res.data.length == 0) {
          this.finished = true; // 没有更多数据
          return;
        }
        this.itemList.push(...res.data); // 追加新数据
        this.page += 6; // 页码+1
        this.loading = false; // 隐藏加载状态
      } catch (err) {
        console.error("加载更多失败：", err);
        this.loading = false; // 隐藏加载状态
      }
    },
    // 下拉刷新：重置页码，重新加载第一页
    async onRefresh() {
      console.log("刷新le...");
      this.page = 1;
      this.finished = false;
      this.refreshing = true; // 显示刷新状态
      try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const res = await this.$http.get("/log/list", {
          params: {
            page: this.page,
            pageSize: this.pageSize,
            author: this.$store.state.name
          }
        });
        this.itemList = res.data; // 替换为新数据
        this.page += 6; // 页码+1
        this.refreshing = false; // 隐藏刷新状态
      } catch (err) {
        console.error("刷新失败：", err);
        this.refreshing = false; // 隐藏刷新状态
      }
    }
  }
};
</script>

<style lang="less">
</style>