<template>
  <div class="content-container">
    <!-- 去掉多余的<ul>和<li>示例，只保留Vant列表 -->
    <van-pull-refresh v-model="refreshing" @refresh="handleRefresh">
      <van-list
        v-model="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="handleLoad"
        class="waterfall-list"
      >
        <!-- 骨架屏：当列表为空且不是加载更多时显示 -->
        <div v-if="itemList.length === 0" class="skeleton-container">
          <div class="waterfall-columns">
            <!-- 骨架屏左列 -->
            <div class="waterfall-column">
              <div class="waterfall-item skeleton-item" v-for="i in 4" :key="`skeleton-left-${i}`">
                <div class="custom-content">
                  <div class="content-img skeleton-img"></div>
                  <div class="content-title skeleton-text"></div>
                  <div class="content-info">
                    <div class="info-avatar skeleton-avatar"></div>
                    <div class="info-name skeleton-text-small"></div>
                    <div class="aixin">
                      <div class="skeleton-text-small"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 骨架屏右列 -->
            <div class="waterfall-column">
              <div class="waterfall-item skeleton-item" v-for="i in 4" :key="`skeleton-right-${i}`">
                <div class="custom-content">
                  <div class="content-img skeleton-img"></div>
                  <div class="content-title skeleton-text"></div>
                  <div class="content-info">
                    <div class="info-avatar skeleton-avatar"></div>
                    <div class="info-name skeleton-text-small"></div>
                    <div class="aixin">
                      <div class="skeleton-text-small"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 真实内容：双列容器 -->
        <div v-else class="waterfall-columns">
          <!-- 左列 -->
          <div class="waterfall-column">
            <div
              class="waterfall-item"
              v-for="(item, index) in leftColumn"
              :key="`left-${index}`"
              @click="toDetail(item.id)"
            >
              <div class="custom-content">
                <div class="content-img">
                  <img :src="item.picurl" alt />
                </div>
                <div class="content-title">{{ item.title }}</div>
                <div class="content-info">
                  <img :src="item.authorAvatar" alt class="info-avatar" />
                  <div class="info-name">{{ item.author }}</div>
                  <div class="aixin">
                    <i class="iconfont icon-aixin"></i>
                    <span class="like-count">{{ item.love }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 右列 -->
          <div class="waterfall-column">
            <div
              class="waterfall-item"
              v-for="(item, index) in rightColumn"
              :key="`right-${index}`"
              @click="toDetail(item.id)"
            >
              <div class="custom-content">
                <div class="content-img">
                  <img :src="item.picurl" alt />
                </div>
                <div class="content-title">{{ item.title }}</div>
                <div class="content-info">
                  <img :src="item.authorAvatar" alt class="info-avatar" />
                  <div class="info-name">{{ item.author }}</div>
                  <div class="aixin">
                    <i class="iconfont icon-aixin"></i>
                    <span class="like-count">{{ item.love }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </van-list>
    </van-pull-refresh>
  </div>
</template>

<script>
export default {
  props: {
    itemList: {
      type: Array,
      required: true,
      default: () => []
    },
    // 父组件传递加载状态（可选，也可子组件自己维护）
    loading: {
      type: Boolean,
      default: false
    },
    finished: {
      type: Boolean,
      default: false
    },
    refreshing: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      leftColumn: [], // 左列数据
      rightColumn: [] // 右列数据
    };
  },
  watch: {
    itemList: {
      handler(newList, oldList) {
        this.handleItemListChange(newList, oldList);
      },
      immediate: true // 首次加载时立即执行
    }
  },
  emits: ["refresh", "load"], // 声明触发的事件
  methods: {
    // 下拉刷新时通知父组件
    handleRefresh() {
      this.$emit("refresh");
    },
    // 上拉加载时通知父组件
    handleLoad() {
      this.$emit("load");
    },
    toDetail(id) {
      this.$router.push({ path: `/detail/index/${id}` });
    },
    // 按顺序分配数据到左/右列（偶数索引→左列，奇数索引→右列）
    // 初始化分配（下拉刷新/首次加载时用）
    initColumns(list) {
      console.log("initColumns...");
      this.leftColumn = [];
      this.rightColumn = [];
      this.appendColumns(list); // 调用追加逻辑
    },

    // 追加数据到对应列（加载更多时用）
    appendColumns(list) {
      list.forEach(item => {
        const index = this.leftColumn.length + this.rightColumn.length;
        if (index % 2 === 0) {
          this.leftColumn.push(item); // 偶数位→左列
        } else {
          this.rightColumn.push(item); // 奇数位→右列
        }
      });
    },

    // 监听itemList变化，区分“初始化”和“追加”
    handleItemListChange(newList, oldList) {
      // 如果是下拉刷新（新数据长度 < 旧数据长度 或 页码重置为1），则初始化
      if (!oldList || newList.length <= oldList.length) {
        this.initColumns(newList);
      } else {
        // 加载更多：仅追加新增数据（newList.slice(oldList.length)）
        const newItems = newList.slice(oldList.length);
        this.appendColumns(newItems);
      }
    }
  }
};
</script>

<style scoped>
/* 固定瀑布流项的高度 */
.waterfall-item {
  margin-bottom: 16px;
}

/* 骨架屏样式 */
.skeleton-container {
  padding: 16px;
}
.skeleton-img {
  height: 180px; /* 固定图片高度 */
  background-color: #f0f0f0;
  border-radius: 8px;
  margin-bottom: 12px;
}

.skeleton-text {
  height: 18px;
  background-color: #f0f0f0;
  border-radius: 4px;
  margin-bottom: 12px;
  width: 80%;
}

.skeleton-avatar {
  width: 30px;
  height: 30px;
  background-color: #f0f0f0;
  border-radius: 50%;
  margin-right: 8px;
}

.skeleton-text-small {
  height: 14px;
  background-color: #f0f0f0;
  border-radius: 4px;
  width: 60px;
}

/* 优化后的骨架屏动画 */
@keyframes skeleton-loading {
  0% {
    background-position: -200px 0;
  }
  100% {
    background-position: calc(200px + 100%) 0;
  }
}

.skeleton-item {
  opacity: 0.7;
  /* 使用线性渐变实现流动效果 */
  background: linear-gradient(
    90deg,
    rgba(240, 240, 240, 0.8) 25%,
    rgba(200, 200, 200, 0.6) 50%,
    rgba(240, 240, 240, 0.8) 75%
  );
  background-size: 200px 100%;
  animation: skeleton-loading 1.5s infinite;
}

/* 真实内容固定高度 */
.content-img {
  height: 180px;
  overflow: hidden;
  border-radius: 8px;
  margin-bottom: 12px;
}

.content-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>