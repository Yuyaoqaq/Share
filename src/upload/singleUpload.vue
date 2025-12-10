<template>
  <div>
    <van-uploader
      :file-list="fileList"
      :multiple="false"
      :before-read="handleBeforeRead"
      :after-read="handleAfterRead"
      :before-delete="handleRemove"
      :preview-size="size"
      accept="image/jpeg, image/png"
    >
      <div v-if="showText">图片上传</div>
    </van-uploader>
  </div>
</template>

<script>
import { policy } from "./policy";
import { getUUID } from "@/utils";

export default {
  name: "singleUpload",
  components: {},
  props: {
    value: String,
    size: {
      type: Number,
      default: 100
    },
    showText: {
      type: Boolean,
      default: true
    }
  },
  computed: {
    imageUrl() {
      return this.value;
    },
    imageName() {
      if (this.value) {
        return this.value.substr(this.value.lastIndexOf("/") + 1);
      } else {
        return null;
      }
    },
    fileList() {
      if (this.value) {
        return [
          {
            name: this.imageName,
            url: this.imageUrl
          }
        ];
      }
      return [];
    }
  },
  data() {
    return {
      dataObj: {
        policy: "",
        signature: "",
        key: "",
        OSSAccessKeyId: "",
        dir: "",
        host: ""
      }
    };
  },
  methods: {
    emitInput(val) {
      this.$emit("input", val);
    },
    // 删除图片
    handleRemove(item) {
      this.emitInput("");
      return true; // 返回true允许删除
    },
    // 校验文件类型和大小（原before-read逻辑）
    handleBeforeRead(file) {
      if(this.value) {
        this.$toast("只能上传单个文件，请删除已存在文件后再上传");
        return false; // 阻止上传
      }
      return true; // 校验通过
    },
    // Base64转Blob（关键：解决OSS只认二进制的问题）
    base64ToBlob(base64Data) {
      const arr = base64Data.split(",");
      const mime = arr[0].match(/:(.*?);/)[1]; // 提取MIME类型（image/jpeg等）
      const bstr = atob(arr[1]); // 解码Base64
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      return new Blob([u8arr], { type: mime }); // 转成Blob（二进制）
    },
    // 核心：所有逻辑收敛到after-read
    async handleAfterRead(file) {
      try {
        // ========== 1. 先做文件校验（原before-read逻辑） ==========
        const rawFile = file.file || file; // 兼容组件返回的文件对象结构
        const isJPG =
          rawFile.type === "image/jpeg" || rawFile.type === "image/png";
        const isLt20M = rawFile.size / 1024 / 1024 < 20;

        if (!isJPG) {
          this.$toast("只能上传jpg/png格式的图片");
          return; // 终止执行
        }
        if (!isLt20M) {
          this.$toast("图片大小不能超过20MB");
          return; // 终止执行
        }
        // ========== 2. 获取OSS上传凭证（原before-read逻辑） ==========
        const response = await policy(this);
        this.dataObj.policy = response.data.policy;
        this.dataObj.signature = response.data.signature;
        this.dataObj.OSSAccessKeyId = response.data.accessid;
        // 拼接OSS存储key（替换${filename}为实际文件名）
        const fileName = rawFile.name || `image_${getUUID()}.png`;
        this.dataObj.key = `${response.data.dir}${getUUID()}_${fileName}`;
        this.dataObj.dir = response.data.dir;
        this.dataObj.host = response.data.host;

        // ========== 3. 处理文件为Blob（确保OSS能识别） ==========
        let blob;
        // 优先用原生File对象，兜底转Blob
        if (rawFile instanceof File || rawFile instanceof Blob) {
          blob = rawFile;
        } else if (file.content && file.content.startsWith("data:")) {
          blob = this.base64ToBlob(file.content);
        } else {
          throw new Error("未获取到合法的图片文件");
        }

        // ========== 4. 构建FormData并上传 ==========
        const formData = new FormData();
        formData.append("OSSAccessKeyId", this.dataObj.OSSAccessKeyId);
        formData.append("policy", this.dataObj.policy);
        formData.append("signature", this.dataObj.signature);
        formData.append("key", this.dataObj.key);
        formData.append("success_action_status", "200");
        formData.append("file", blob, fileName);

        // 优先用axios（Vue2更兼容，注释掉的fetch可备选）
        const uploadRes = await this.$http({
          url: this.dataObj.host,
          method: "POST",
          data: formData,
          headers: {
            "Content-Type": "multipart/form-data"
          }
        });
        console.log("上传响应:", uploadRes);
        // ========== 5. 处理上传结果 ==========
        if (uploadRes.status === 200) {
          const finalUrl = `${this.dataObj.host}/${this.dataObj.key}`;
          this.emitInput(finalUrl);
          this.$emit("upload-success");
        } else {
          throw new Error(`上传失败，状态码：${uploadRes.status}`);
        }
      } catch (err) {
        console.error("上传失败详情：", err);
        this.$toast("上传失败，请重试");
      }
    },
  }
};
</script>

<style scoped>
.van-uploader__preview-image {
  border-radius: 4px;
}
</style>