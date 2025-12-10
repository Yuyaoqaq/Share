<template>
  <div class>
    <login-top middle-top="Share"></login-top>
    <van-form :model="form" ref="formRef" @submit="onSubmit">
      <van-cell-group inset style="margin-top: 4.267vw;margin-bottom: 2.667vw;">
        <van-field v-model="form.name" name="用户名" label="用户名" placeholder="请输入用户名" />
      </van-cell-group>
      <van-cell-group inset>
        <van-field v-model="form.pwd" type="password" name="密码" label="密码" placeholder="请输入密码" />
      </van-cell-group>
      <div id="btn-1">
        <div>
          <van-button round block type="default" @click.prevent="$router.push('/register')">注册</van-button>
        </div>
        <div>
          <van-button round block type="primary" color="#7FD6F5" native-type="submit">登陆</van-button>
        </div>
      </div>
    </van-form>
  </div>
</template>

<script>
import LoginTop from "../components/login/LoginTop.vue";
export default {
  components: {
    LoginTop
  },
  data() {
    return {
      form: {
        name: "",
        pwd: ""
      }
    };
  },
  methods: {
    async onSubmit() {
      console.log(222);
      const formRef = this.$refs.formRef;
      if (!formRef) {
        console.warn("formRef不存在");
        return;
      }
      try {
        // 用户名：仅校验长度2-8位（任意字符）
        let reg = /^.{2,8}$/;
        if (!reg.test(this.form.name)) {
          this.$toast("用户名格式错误(2-8位)");
          return;
        }
        reg = /^[0-9a-zA-Z_]{6,16}$/;
        if (!reg.test(this.form.pwd)) {
          this.$toast("密码格式错误");
          return;
        }
        console.log("表单提交成功", this.form);
        let res = await this.$http.post("/login", this.form);
        if (res.code === 200) {
          this.$store.dispatch("setUser", res.data);
          localStorage.setItem("token", res.data.token);
          // ========== 核心改造：判断回跳参数 ==========
          // 1. 获取路由上的redirect参数（用户原本要访问的页面）
          const redirectPath = this.$route.query.redirect;
          // 2. 有redirect则跳回原页面，无则跳首页
          const targetPath = redirectPath || "/home/index";
          // 3. 跳转（用replace避免登录页留在路由栈）
          this.$router.replace(targetPath);
        } else {
          this.$toast(res.msg);
        }
      } catch (err) {
        this.$toast("表单校验失败");
      }
    }
  }
};
</script>

<style lang="less" scoped>
#btn-1 {
  display: flex;
  margin: 4.267vw 0;
  div {
    flex: 1;
    margin: 0 2.667vw;
    text-align: center;
  }
}
</style>