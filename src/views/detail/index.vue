<template>
  <div class="detail">
    <div
      style="padding-top:10px;position: sticky; top: 0; display: flex; align-items: center;gap: 3.2vw; z-index: 100;background-color: white;"
    >
      <!-- 返回按钮 -->
      <van-icon name="arrow-left" size="24" @click="$router.back()" />

      <!-- 头像和昵称容器 -->
      <div style="display: flex; align-items: center; gap: 2.133vw;flex: 1;">
        <img
          :src="blogDetail.avatarurl"
          alt="头像"
          style="width: 13.333vw; height: 13.333vw; border-radius: 50%; object-fit: cover; border: 0.533vw solid #f0f0f0;"
        />
        <span
          style="width:200px;font-size: 4.267vw; font-weight: 500; color: #333; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"
        >{{blogDetail.author}}</span>
        <div class="aixin">
          <i class="iconfont icon-aixin"></i>
          <span class="like-count">{{ blogDetail.love }}</span>
        </div>
      </div>
    </div>
    <div class="detail-img">
      <img
        :src="blogDetail.picurl"
        @touchstart="handleTouchStart"
        @touchend="handleTouchEnd"
        @touchcancel="handleTouchEnd"
      />
    </div>
    <div class="detail-content">
      <div class="detail-title">{{blogDetail.title}}</div>
      <div class="detail-info">{{blogDetail.info}}</div>
    </div>
    <br />
    <div
      style="color:#717171;font-size:3.467vw;margin-left:10px;"
    >{{ showTimeInfo.label }}:{{ showTimeInfo.time }}</div>
    <br />
    <!-- 圆角弹窗（底部） -->
    <van-popup v-model:show="showBottom" round position="bottom" :style="{ height: '20%' }">
      <div class="pop-parent">
        <div class="pop-child" @click="$router.push({path:'/release/pic',query:{id:id}})">
          编辑
          <i style="font-size: 20px; margin-left: 10px;" class="iconfont icon-edit"></i>
        </div>
        <div class="pop-child" @click="closePop">取消</div>
      </div>
    </van-popup>
    <!-- 圆角弹窗（底部） -->
    <van-popup v-model:show="showBottom2" round position="bottom" :style="{ height: '20%' }">
      <!-- 父容器：100%高度 + flex垂直水平居中 + 间距 -->
      <div
        style="display: flex; align-items: center; justify-content: space-around; padding: 0 10px; height: 100%;"
      >
        <!-- 保存按钮：边框+阴影+加粗 -->
        <div
          style="
        flex: 1; 
        text-align: center; 
        height: 80px;
        padding: 2px 0; 
        margin: 0 5px;
        border-radius: 6px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column; /* 关键：改为纵向排列 */
    gap: 4px; /* 可选：图标和文字之间的间距 */
      "
          @click="play(1)"
        >
          <i class="iconfont icon-xiazai" style="font-size: 24px;"></i>
          保存
        </div>

        <!-- 不喜欢：边框+阴影+加粗+禁用样式 -->
        <div
          style="
               flex: 1; 
        text-align: center; 
        height: 80px;
        padding: 2px 0; 
        margin: 0 5px;
        border-radius: 6px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column; /* 关键：改为纵向排列 */
    gap: 4px; /* 可选：图标和文字之间的间距 */
        pointer-events: none;
      "
      @click="play(2)"
        >
          <i class="iconfont icon-buxihuan" style="font-size: 24px;"></i>
          不喜欢
        </div>

        <!-- 举报：边框+阴影+加粗+禁用样式 -->
        <div
          style="
                flex: 1; 
        text-align: center; 
        height: 80px;
        padding: 2px 0; 
        margin: 0 5px;
        border-radius: 6px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column; /* 关键：改为纵向排列 */
    gap: 4px; /* 可选：图标和文字之间的间距 */
        pointer-events: none;
      "
      @click="play(3)"
        >
          <i class="iconfont icon-jubao" style="font-size: 24px;"></i>
          举报
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script>
export default {
  props: {
    id: {
      type: Number,
      default: 0
    }
  },
  mounted() {
    // 过滤无效 ID（0/空/NaN），避免发起无意义请求
    if (this.id && this.id !== 0) {
      this.getBlogDetail(this.id);
    } else {
      this.$toast("无效的博客ID");
    }
  },
  watch: {
    id(newId) {
      if (newId && newId !== 0) {
        this.getBlogDetail(newId);
      }
    }
  },
  data() {
    return {
      presstimer: null,
      showBottom: false,
      showBottom2: false,
      blogDetail: {
        title: "",
        info: "",
        author: "",
        avatarurl: "",
        picurl: "",
        love: "",
        createTime: "",
        updateTime: ""
      }
    };
  },
  computed: {
    // 封装时间显示逻辑
    showTimeInfo() {
      const { createTime, updateTime } = this.blogDetail;
      console.log(createTime, updateTime);
      // 条件：有更新时间 且 更新时间≠创建时间 → 显示更新时间
      if (updateTime && updateTime !== createTime) {
        return {
          label: "上次更新",
          time: updateTime
        };
      }
      // 否则显示发布时间
      return {
        label: "发布于",
        time: createTime
      };
    }
  },
  methods: {
    handleTouchStart() {
      console.log("touchstart");
      if (this.presstimer) clearTimeout(this.presstimer);
      this.presstimer = setTimeout(() => {
        this.handleLongPress();
      }, 500);
    },
    handleTouchEnd() {
      console.log("touchend");
      clearTimeout(this.presstimer);
    },
    handleLongPress() {
      console.log(this.$store.state.name, this.blogDetail.author);
      if (this.$store.state.name !== this.blogDetail.author) {
        this.showBottom2 = true;
        return;
      }
      this.showBottom = true;
    },
    closePop() {
      this.showBottom = false;
    },
    async getBlogDetail(blogId) {
      try {
        // 显示加载中 toast（Vant 提供的方法）
        this.$toast.loading({
          message: "加载中...",
          forbidClick: true, // 禁止点击背景
          duration: 0 // 手动关闭，不自动消失
        });
        const res = await this.$http({
          url: `/log/detail/${blogId}`,
          method: "GET"
        });
        console.log(res.data.createTime);
        this.blogDetail = res.data;
      } catch (err) {
        this.$toast("加载失败，请重试");
        console.log(err);
      } finally {
        this.$toast.clear(); // 关闭加载 toast
      }
    },
    play(type) {
      switch (type) {
        case 1:
          this.$toast("点击了保存");
          break;
        case 2:
          this.$toast("点击了不喜欢");
          break;
        case 3:
          this.$toast("点击了举报");
          break;
      };
      this.showBottom2 = false;
    }
  }
};
</script>

<style lang="less">
</style>