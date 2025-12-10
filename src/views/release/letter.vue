<template>
  <div>
    <van-nav-bar
      title
      left-text="返回"
      right-text="发布"
      left-arrow
      @click-left="$router.back()"
      @click-right="handleRelease"
    />
    <TitleInfo @release="handleRelease" :title="rlsdata.title" :info="rlsdata.info" 
      @update:title="val => rlsdata.title = val"
      @update:info="val => rlsdata.info = val"
    />
  </div>
</template>

<script>
import TitleInfo from "@/components/release/TitleInfo.vue";

export default {
  components: {
    TitleInfo
  },
  data() {
    return {
      rlsdata: {
        //这里是文字默认配图。可以改为自己喜欢
        picurl:
          "https://health-plat.oss-cn-beijing.aliyuncs.com/2025-11-02/19e06be9-bc81-40b0-85e1-a78a6fc01348pexels-minan1398-751229.jpg",
        title: "",
        info: "",
        author: this.$store.state.name,
        love: Math.floor(Math.random() * 9000) + 1000
      }
    };
  },
  methods: {
    async handleRelease() {
            // 用 trim() 去除首尾空白后再判断是否为空
      const title = this.rlsdata.title.trim();
      const info = this.rlsdata.info.trim();
      if (title === "" || info === "") {
        this.$toast("请填写标题和正文（不可为空白）");
        return;
      }
      // 发布数据到服务器
      try {
        let res = await this.$http.post("/log/release", this.rlsdata);
        if (res.code === 200) {
          // 或后端约定的成功码（如201）
          this.$store.commit("SET_REFRESH_CHILDREN", true);
          this.$router.push("/home/index");
        } else {
          // 处理非200的成功请求（如204无内容等）
          this.$toast(res.msg);
        }
      } catch (error) {
        this.$toast("发布失败");
      }
    }
  }
};
</script>

<style lang="less" >
</style>