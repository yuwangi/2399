<template>
  <div v-if="error" class="error-holder">
    <el-result icon="warning" title="页面发生错误" sub-title="请刷新页面或返回重试">
      <template #extra>
        <el-button type="primary" @click="reload">刷新页面</el-button>
      </template>
    </el-result>
  </div>
  <slot v-else />
</template>

<script setup lang="ts">
import { ref, onErrorCaptured } from 'vue';
import { ElNotification } from 'element-plus';
const error = ref<unknown | null>(null);
onErrorCaptured((err) => {
  error.value = err;
  ElNotification({
    title: '系统提示',
    message: '我们遇到一些小问题，已做兼容处理。',
    type: 'error',
    duration: 0
  });
  return false;
});
function reload() {
  window.location.reload();
}
</script>

<style scoped>
.error-holder {
  display: grid;
  place-items: center;
  height: 100dvh;
  background: #fff;
}
</style>
