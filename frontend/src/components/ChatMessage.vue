<template>
  <div class="msg-container" :class="role">
    <div class="avatar" :class="role">
      <div v-if="role === 'assistant'" class="icon-bot">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z" fill="currentColor" fill-opacity="0.1"/>
          <path d="M8 13C8.55228 13 9 12.5523 9 12C9 11.4477 8.55228 11 8 11C7.44772 11 7 11.4477 7 12C7 12.5523 7.44772 13 8 13Z" fill="currentColor"/>
          <path d="M16 13C16.5523 13 17 12.5523 17 12C17 11.4477 16.5523 11 16 11C15.4477 11 15 11.4477 15 12C15 12.5523 15.4477 13 16 13Z" fill="currentColor"/>
          <path d="M12 18C14.2091 18 16 16.2091 16 14H8C8 16.2091 9.79086 18 12 18Z" fill="currentColor"/>
        </svg>
      </div>
      <div v-else class="icon-user">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor" fill-opacity="0.1"/>
          <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M19.14 21C19.14 17.13 15.94 14 12.14 14C8.34 14 5.14 17.13 5.14 21" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>
    <div class="bubble-wrap">
      <div class="bubble">
        <div class="content" v-text="content" />
        <div v-if="status === 'error'" class="error-indicator" title="发送失败">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 8V12M12 16H12.01M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>
      <div class="meta">
        <el-button v-if="status === 'error'" link size="small" type="primary" @click="$emit('retry')">重试</el-button>
        <el-button link size="small" @click="copy">复制</el-button>
        <el-button link size="small" class="del-btn" @click="$emit('delete')">删除</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
const props = defineProps<{ 
  role: 'user' | 'assistant'; 
  content: string;
  status?: 'sending' | 'success' | 'error';
}>();
defineEmits(['delete', 'retry']);
function copy() {
  navigator.clipboard.writeText(props.content || '')
    .then(() => ElMessage.success('已复制到剪贴板'))
    .catch(() => ElMessage.error('复制失败'));
}
</script>

<style scoped>
.msg-container {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  max-width: 85%;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.msg-container.user {
  flex-direction: row-reverse;
  align-self: flex-end;
  margin-left: auto;
}

.avatar {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 10px;
  display: grid;
  place-items: center;
  overflow: hidden;
}

.avatar.assistant {
  background: linear-gradient(135deg, #6366f1, #4f46e5);
  color: white;
}

.avatar.user {
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  color: white;
}

.avatar svg {
  width: 20px;
  height: 20px;
}

.bubble-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user .bubble-wrap {
  align-items: flex-end;
}

.bubble {
  padding: 12px 16px;
  border-radius: 18px;
  font-size: 14.5px;
  line-height: 1.6;
  position: relative;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.03);
}

.assistant .bubble {
  background: #f3f4f6;
  color: #1f2937;
  border-bottom-left-radius: 4px;
}

.user .bubble {
  background: linear-gradient(135deg, #0ea5e9, #2563eb);
  color: white;
  border-bottom-right-radius: 4px;
}

.content {
  white-space: pre-wrap;
  word-break: break-word;
}

.meta {
  display: flex;
  gap: 12px;
  opacity: 0;
  transition: opacity 0.2s;
  padding: 0 4px;
}

.msg-container:hover .meta {
  opacity: 1;
}

.meta :deep(.el-button) {
  padding: 0;
  height: auto;
  font-size: 11px;
  color: #9ca3af;
}

.meta :deep(.el-button:hover) {
  color: #6366f1;
}

.error-indicator {
  position: absolute;
  right: -24px;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user .error-indicator {
  right: auto;
  left: -24px;
}

.error-indicator svg {
  width: 100%;
  height: 100%;
}

.meta :deep(.del-btn:hover) {
  color: #ef4444;
}
</style>
