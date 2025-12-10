<template>
  <div>
    <div class="footer">
      <div class="footer-list">
        <ul>
          <li>
            <router-link :to="'/home/index'" tag="span">
              <i class="iconfont icon-home"></i>
            </router-link>
          </li>
          <li @click="toRelease">
            <i class="iconfont icon-plus"></i>
          </li>
          <li>
            <router-link :to="'/my/index'" tag="span">
              <i class="iconfont icon-user-02"></i>
            </router-link>
          </li>
        </ul>
        <van-popup v-model:show="showBottom" round position="bottom" :style="{ height: '20%'}">
          <div class="pop-parent">
            <div class="pop-child">
              <single-upload
                v-model="picurl"
                @upload-success="handleUploadSuccess"
              />
            </div>
            <div class="pop-child" @click="$router.push('/release/letter')">写文字</div>
            <div class="pop-child" @click="closePop">取消</div>
          </div>
        </van-popup>
      </div>
    </div>
  </div>
</template>

<script>
import SingleUpload from "@/upload/singleUpload.vue";
export default {
  components: {
    SingleUpload
  },
  data() {
    return {
      showBottom: false,
      picurl: ""
    };
  },
  methods: {
    toRelease() {
      this.showBottom = true;
    },
    closePop() {
      this.showBottom = false;
    },
    handleUploadSuccess() {
      // 上传成功后跳转到 /release/pic，并携带 picurl 参数
      this.$router.push({
        path: "/release/pic",
        query: { picurl: this.picurl } // 通过 query 传参（地址栏可见），或用 params（需配置路由）
      });
      this.closePop(); // 关闭弹窗
    }
  }
};
</script>

<style lang="less">
</style>