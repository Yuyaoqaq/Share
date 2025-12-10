<template>
  <div class>
    <login-top middle-top="Share"></login-top>
    <van-form :model="form" ref="formRef" @submit="onSubmit">
      <van-cell-group inset style="margin-top: 4.267vw;margin-bottom: 2.667vw;">
        <van-field name="uploader" label="上传头像">
          <template #input>
            <single-upload
              v-model="form.avatorurl"
              @upload-success="handleUploadSuccess"
              :showText="false"
              :size="80"
            />
          </template>
        </van-field>
      </van-cell-group>
      <van-cell-group inset style="margin-top: 4.267vw;margin-bottom: 2.667vw;">
        <van-field v-model="form.name" name="用户名" label="用户名" placeholder="请输入用户名" />
      </van-cell-group>
      <van-cell-group inset>
        <van-field v-model="form.pwd" type="password" name="密码" label="密码" placeholder="请输入密码" />
      </van-cell-group>
      <van-cell-group inset>
        <van-field
          readonly
          clickable
          name="picker"
          :value="form.ip"
          label="选择器"
          placeholder="点击选择您的城市"
          @click="showPicker = true"
        />
        <van-popup v-model="showPicker" position="bottom" :style="{ height: '30%' }">
          <van-picker
            :default-index="2"
            show-toolbar
            :columns="columns"
            @confirm="onConfirm"
            @cancel="showPicker = false"
          />
        </van-popup>
      </van-cell-group>
      <van-cell-group inset>
        <van-field
          v-model="form.sign"
          class="sign-field"
          rows="1"
          autosize
          label="签名"
          type="textarea"
          maxlength="20"
          placeholder="请输入个签"
          show-word-limit
        />
      </van-cell-group>
      <div id="btn-1">
        <div>
          <van-button round block type="default" @click.stop="$router.back()">上一步</van-button>
        </div>
        <div>
          <van-button
            round
            block
            type="primary"
            color="#7FD6F5"
            native-type="submit"
            :disabled="!canSubmit"
          >注册</van-button>
        </div>
      </div>
    </van-form>
  </div>
</template>

<script>
import LoginTop from "../components/login/LoginTop.vue";
import singleUpload from "@/upload/singleUpload.vue";
export default {
  components: {
    LoginTop,
    singleUpload
  },
  data() {
    return {
      form: {
        name: "",
        pwd: "",
        avatorurl:"",
        ip: "",
        sign: "",
        phone: ""
      },
      columns: ["杭州", "江苏", "山东", "北京", "重庆"],
      showPicker: false
    };
  },
  computed: {
    canSubmit() {
      return (
        this.form.avatorurl.trim() !== "" && // 头像已上传
        this.form.name.trim() !== "" && // 用户名已填写
        this.form.pwd.trim() !== "" && // 密码已填写
        this.form.sign.trim() !== "" // 签名已填写
      );
    }
  },
  mounted() {
    if (this.$route.query.phone) {
      this.form.phone = this.$route.query.phone;
    }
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
        let res = await this.$http.post("/registerover", this.form);
        if (res.code === 200) {
          this.$toast.success("注册成功");
          this.$store.dispatch("setUser", res.data);
          localStorage.setItem("token", res.data.token);
          this.$router.push("/home/index");
        } else {
          this.$toast(res.msg);
        }
      } catch (err) {
        this.$toast("表单校验失败");
      }
    },
    onConfirm(value) {
      this.form.ip = value;
      this.showPicker = false;
    },
    handleUploadSuccess(res) {
      this.$toast.success("上传成功");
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
</style>