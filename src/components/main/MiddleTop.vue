<template>
  <div class="middle-top" :style="{'margin-top':marginTop}">
    <div class="middle-container">
      <div class="channel-container">
        <ul>
          <li
            v-for="(item,index) in channelList"
            :key="index"
            :class="{'selected':index==selectedIndex}"
            @click="selectedIndex=index"
          >
            <router-link :to="item.path" tag="span">{{item.name}}</router-link>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    marginTop: "",
    channelList: {
      type: Array, // 明确类型为数组
      required: true, // 若必须传参，可设为true；否则设默认值
      default: () => [
        // 默认值（当父组件未传参时使用）
        { name: "推荐", path: "/home/index/command" },
        { name: "直播", path: "/home/index/live" }
      ]
    },
  },
  data() {
    return {
      selectedIndex: 0
    };
  }
};
</script>

<style lang="less">
</style>