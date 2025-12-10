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
    <single-upload
      v-model="rlsdata.picurl"
      @upload-success="handleUploadSuccess"
      :showText="false"
    />
    <TitleInfo
      :height="height"
      @release="handleRelease"
      :title="rlsdata.title"
      :info="rlsdata.info"
      @update:title="val => rlsdata.title = val"
      @update:info="val => rlsdata.info = val"
    />
  </div>
</template>

<script>
import Bottom from "@/components/main/Bottom.vue";
import TitleInfo from "@/components/release/TitleInfo.vue";
import singleUpload from "@/upload/singleUpload.vue";

export default {
  components: {
    Bottom,
    TitleInfo,
    singleUpload
  },
  data() {
    return {
      editId: null,
      rlsdata: {
        //这里是文字默认配图。可以改为自己喜欢
        picurl: "",
        title: "",
        info: "",
        author: this.$store.state.name,
        love: Math.floor(Math.random() * 9000) + 1000
      },
      height: "calc(100vh - 140px)"
    };
  },
  created() {
    // 获取路由 query 参数里的 picurl
    const picurl = this.$route.query.picurl;
    // 检查是否有 id 参数（编辑模式）
    const id = this.$route.query.id;
    this.editId = id ? Number(id) : null;
    if (this.editId) {
      this.handleEdit(this.editId); // 编辑模式：拉取数据
    }
    if (picurl) {
      this.rlsdata.picurl = picurl; // 保存到 rlsdata（提交后端用）
    }
    // 如果用 params 传参（需路由配置 /release/pic/:picurl），则用 this.$route.params.picurl
  },
  methods: {
    async handleRelease() {
      if (!this.rlsdata.picurl) {
        this.$toast("请上传配图");
        return;
      }
      // 用 trim() 去除首尾空白后再判断是否为空
      const title = this.rlsdata.title.trim();
      const info = this.rlsdata.info.trim();
      if (title === "" || info === "") {
        this.$toast("请填写标题和正文（不可为空白）");
        return;
      }
      // 发布数据到服务器
      try {
        let res;
        // 3. 区分新增/编辑模式，调用不同接口
        if (this.editId) {
          // 编辑模式：调用编辑接口（推荐PUT，也可按后端要求用POST）
          res = await this.$http.put(
            `/log/update/${this.editId}`,
            this.rlsdata
          );
        } else {
          // 新增模式：调用发布接口
          res = await this.$http.post("/log/release", this.rlsdata);
        }
        // 4. 统一处理返回结果
        if (res.code === 200) {
          this.$store.commit("SET_REFRESH_CHILDREN", true);
          this.$toast("发布成功");
          this.$router.push("/home/index");
        } else {
          this.$toast(res.msg || (this.editId ? "编辑失败" : "发布失败"));
        }
      } catch (error) {
        console.error("操作失败：", error);
        this.$toast(this.editId ? "编辑失败，请重试" : "发布失败，请重试");
      }
    },
    handleUploadSuccess() {
      this.$toast.success("上传成功");
    },
    async handleEdit(id) {
      // 从服务器获取要编辑的发布数据
      try {
        let res = await this.$http.get(`/log/edit/${id}`);
        if (res.code === 200) {
          // 或后端约定的成功码（如201）
          this.rlsdata = res.data; // 填充到 rlsdata
        } else {
          // 处理非200的成功请求（如204无内容等）
          this.$toast(res.msg);
        }
      } catch (error) {
        this.$toast("获取发布数据失败");
      }
    }
  }
};
</script>

<style lang="less" scoped>
/* 关键：覆盖全局的van-uploader__input样式，仅作用于当前组件 */
::v-deep .van-uploader__input {
  width: 100% !important; /* 铺满当前组件的触发容器 */
  height: 100% !important; /* 铺满当前组件的触发容器 */
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  transform: none !important; /* 取消全局的translate变形 */
  opacity: 0; /* 保持input透明，不影响图案显示 */
}
::v-deep .release-title {
  margin-top: 0;
  margin-left: 10px;
  margin-right: 10px;
}
</style>