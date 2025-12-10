<template>
  <div class="release" :style="{height: height}">
    <div class="release-title" :style="{flex: clicktitle ? '2' : '1'}">
      <van-field v-model="innerTitle" clearable placeholder="添加标题" 
      maxlength="22"
      :show-word-limit="showlimit"
      style="height: 40px;margin-left:10px; margin-top:50px;letter-spacing: 12px;"
      :style="{fontSize: clicktitle ? '24px' : '16px'}"
       @focus="titlefocus"
       @blur="titleblur"
       @input="$emit('update:title', innerTitle)"
       />
    </div>
    <div class="release-info" :style="{flex : clicktitle ? '6' : '7'}" >
      <van-field v-model="innerInfo" placeholder="添加正文" type="textarea"  autosize maxlength="300"
      style="height: 400px;margin-left:10px; margin-right:20px; margin-top:10px; font-size:16px; letter-spacing:1px;" 
       @input="$emit('update:info', innerInfo)"
      />
    </div>
    <div class="release-btn">
      <van-button type="default" round @click="$router.go(-1);">取消</van-button>
      <van-button type="danger" round @click="release">一键发布</van-button>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    height: {
      type: String,
      default: "calc(100vh - 46px)"
    },
    title: {
      type: String,
      default: ""
    },
    info: {
      type: String,
      default: ""
    },
  },
  data() {
    return {
      clicktitle: false,
      showlimit: false,
      innerTitle: this.title,
      innerInfo: this.info,
    }
  },
  watch: {
    title(newVal) { this.innerTitle = newVal; },
    info(newVal) { this.innerInfo = newVal; }
  },
  methods: {
    titlefocus(){
      this.clicktitle = true;
      this.showlimit = true;
    },
    titleblur(){
      this.clicktitle = false;
      this.showlimit = false;
    },
    release(){
      this.$emit('release');
    },
  }
};
</script>

<style lang="less" >
</style>