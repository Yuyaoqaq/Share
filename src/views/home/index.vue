<template>
  <div class="layout">
    <header-top></header-top>
    <bottom></bottom>
    <middle-top marginTop="16vw" :channelList="channelList"></middle-top>
    <router-view/>
  </div>
</template>

<script>
import Bottom from '@/components/main/Bottom.vue'
import HeaderTop from '@/components/main/HeaderTop.vue' 
import MiddleTop from '@/components/main/MiddleTop.vue'
export default {
    components:{
        Bottom,
        HeaderTop,
        MiddleTop,
    },
    data(){
        return{
            channelList:[
                {name:'推荐',path:'/home/index/command'},
                {name:'直播',path:'/home/index/live'},
                {name:'视频',path:'/home/index/video'},
                {name:'穿搭',path:'/home/index/dress'},
                {name:'短剧',path:''},
                {name:'动漫',path:''},
                {name:'更多',path:''},
                {name:'更多',path:''},
                {name:'更多',path:''},
                {name:'更多',path:''},
            ],
        }
    }
}
</script>

<style lang="less" scoped>

</style>