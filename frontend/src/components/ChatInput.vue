<template>
  <div class="input-container">
    <div class="input-card">
      <el-form :model="form" :rules="rules" ref="formRef" @submit.prevent="onSubmit">
        <div class="textarea-wrapper">
          <el-input
            v-model="form.content"
            type="textarea"
            :autosize="{ minRows: 1, maxRows: 6 }"
            placeholder="问我任何问题..."
            resize="none"
            class="custom-input"
            @keydown.enter.prevent="keydown"
          />
        </div>
        <div class="toolbar">
          <span class="hint">Shift + Enter 换行</span>
          <div class="actions">
            <el-button 
              type="primary" 
              class="send-btn"
              :loading="loading" 
              @click="onSubmit"
              :disabled="!form.content.trim()"
            >
              <template #icon>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="send-icon">
                  <path d="M22 2L11 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </template>
              发送
            </el-button>
          </div>
        </div>
      </el-form>
    </div>
    <div class="policy-hint">内容由 AI 生成，请审慎参考</div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { z } from 'zod';
import { ElMessage } from 'element-plus';

const emit = defineEmits<{ (e: 'send', content: string): void }>();
const formRef = ref();
const form = reactive({ content: '' });
const loading = ref(false);

const schema = z.object({
  content: z.string().min(1, '内容不能为空').max(4000, '内容过长')
});

const rules = {
  content: [
    { validator: (_: any, v: string, cb: any) => {
      const r = schema.safeParse({ content: v });
      if (!r.success) cb(new Error(r.error.issues[0].message));
      else cb();
    }, trigger: 'blur' }
  ]
};

function keydown(e: KeyboardEvent) {
  if (e.shiftKey) {
    form.content += '\n';
  } else {
    onSubmit();
  }
}

async function onSubmit() {
  if (!form.content.trim() || loading.value) return;
  
  const r = schema.safeParse({ content: form.content.trim() });
  if (!r.success) {
    ElMessage.error(r.error.issues[0].message);
    return;
  }

  const content = r.data.content;
  form.content = ''; // 立即清空输入框
  emit('send', content);
}

// 暴露 loading 状态供父组件控制（如果需要的话，目前简化处理）
defineExpose({ loading });
</script>

<style scoped>
.input-container {
  padding: 16px 20px 24px;
  background: linear-gradient(to top, rgba(255, 255, 255, 1) 80%, rgba(255, 255, 255, 0));
  position: relative;
}

.input-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 8px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.input-card:focus-within {
  border-color: #6366f1;
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
}

.textarea-wrapper {
  padding: 4px 8px;
}

.custom-input :deep(.el-textarea__inner) {
  border: none;
  box-shadow: none;
  padding: 8px;
  font-size: 15px;
  color: #1f2937;
  background: transparent;
}

.custom-input :deep(.el-textarea__inner::placeholder) {
  color: #9ca3af;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 8px;
  border-top: 1px solid #f3f4f6;
  margin-top: 4px;
}

.hint {
  font-size: 12px;
  color: #9ca3af;
}

.send-btn {
  border-radius: 10px;
  padding: 8px 16px;
  height: 36px;
  font-weight: 500;
  background: #6366f1;
  border: none;
  transition: transform 0.1s;
}

.send-btn:not(:disabled):active {
  transform: scale(0.96);
}

.send-btn:disabled {
  background: #e5e7eb;
  color: #9ca3af;
}

.send-icon {
  width: 14px;
  height: 14px;
  margin-right: 4px;
}

.policy-hint {
  text-align: center;
  font-size: 11px;
  color: #9ca3af;
  margin-top: 12px;
}
</style>
