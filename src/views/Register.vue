<template>
  <div class>
    <login-top middle-top="Share"></login-top>
    <van-form :model="form" ref="formRef">
      <van-cell-group inset style="margin-top: 4.267vw;">
        <van-field
          v-model="form.phone"
          name="phone"
          label="手机号"
          placeholder="请输入手机号"
          :rules="Rules.phone"
          @input="onPhoneInput"
        />
      </van-cell-group>

      <van-cell-group inset style="margin-top: 2.267vw;">
        <van-field
          v-model="form.code"
          name="code"
          center
          clearable
          :rules="Rules.code"
          label="短信验证码"
          placeholder="请输入短信验证码"
        >
          <template #button>
            <van-button
              size="small"
              type="primary"
              native-type="button"
              :disabled="sending || countdown > 0"
              @click="sendCode"
              :color="canSend ? '#7FD6F5' : '#CED1D5'"
            >{{ countdown > 0 ? '重新发送'+countdown + 's' : '发送验证码' }}</van-button>
          </template>
        </van-field>
      </van-cell-group>

      <div style="margin: 4.267vw 2.667vw">
        <van-button round block type="primary" color="#7FD6F5" @click="onSubmit">注册 / 登陆</van-button>
      </div>
    </van-form>
  </div>
</template>

<script>
import LoginTop from "../components/login/LoginTop.vue";
import { set } from 'vue';
export default {
  components: { LoginTop },
  data() {
    return {
      Rules: {
        phone: [{ required: true, pattern: /^\d{11}$/, trigger: "blur" }],
        code: [{ required: true, pattern: /^\d{6}$/, trigger: "blur" }]
        /*
          // 异步校验示例（等待后端接口）：返回 Promise
          {
            validator: (rule, value) => {
              if (!value) return Promise.reject('请输入验证码');
              return axios.post('/api/verify-code', { phone: this.form.phone, code: value })
                .then(resp => {
                  if (resp.data.valid) return Promise.resolve();
                  return Promise.reject('验证码错误');
                });
            }
          }
          */
      },
      form: { phone: "", code: "" },
      sending: false,
      countdown: 0,
      timer: null,
      canSend: false,
      phoneCheckTimer: null
    };
  },
  methods: {
    async sendCode() {
      if (this.countdown > 0 || this.sending) return;
      // 简单前端校验手机号再发请求
      if (!/^\d{11}$/.test(this.form.phone)) {
        return alert("请输入正确手机号");
      }
      this.sending = true;
      try {
        // 换成你的后端接口
        let res = await this.$http.post("/register/send-code", {
          phone: this.form.phone
        });
        if (res.code !== 200) {
          return this.$toast(res.msg);
        }
        setTimeout(() => {
          this.$toast({
          message: "验证码为:" + res.data, // 提示文本
          duration: 3000, // 停留时长：3秒（3000毫秒）
          // 可选：添加其他样式（如位置、类型）
          position: "middle", // 居中显示（默认top）
          type: "success", // 可选：success/loading/error等
          className: "custom-code-toast" // 自定义类名
        });
        }, 3000);
        // 成功后启动倒计时（示例 60 秒）
        this.countdown = 60;
        this.timer = setInterval(() => {
          this.countdown--;
          if (this.countdown <= 0) {
            clearInterval(this.timer);
            this.timer = null;
          }
        }, 1000);
      } catch (err) {
        this.$toast("发送失败");
      } finally {
        this.sending = false;
      }
    },
    onSubmit() {
      console.log(111);
      const validate = this.$refs.formRef && this.$refs.formRef.validate;
      if (!validate) return;
      const res = validate();
      if (res && typeof res.then === "function") {
        res
          .then(() => {
            console.log("表单提交成功", this.form);
            // 换成你的后端接口
            this.$http.post("/register", this.form).then(res => {
              if (res.code !== 200) {
                return this.$toast(res.msg);
              }
              this.$router.push({
                path: "/login2",
                query: {
                  phone: this.form.phone
                }
              });
            });
          })
          .catch(err => {
            console.warn("表单提交失败", err);
          });
        return;
      }
    },
    onPhoneInput() {
      // 防抖，避免每次输入都触发正则
      if (this.phoneCheckTimer) clearTimeout(this.phoneCheckTimer);
      this.phoneCheckTimer = setTimeout(() => {
        this.canSend = /^\d{11}$/.test(this.form.phone);
      }, 250);
    }
  },
  beforeDestroy() {
    if (this.timer) clearInterval(this.timer);
  }
};
</script>

<style lang="less" scoped>
</style>