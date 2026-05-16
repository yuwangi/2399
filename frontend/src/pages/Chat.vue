<template>
  <div class="chat-container">
    <header class="chat-header">
      <div class="header-content">
        <div class="brand">
          <div class="logo">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" fill="linear-gradient(135deg, #6366f1 0%, #a855f7 100%)" fill-opacity="0.1"/>
              <path d="M12 8V12L15 15" stroke="#6366f1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="12" cy="12" r="9" stroke="#6366f1" stroke-width="2"/>
            </svg>
          </div>
          <div class="title-group">
            <h1>智能对话助手</h1>
            <p class="subtitle">Next-gen AI Interaction</p>
          </div>
        </div>
        <div class="header-actions">
          <el-button link @click="load" :loading="loading">
            <template #icon>
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 16px;">
                <path d="M4 4V9H9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M20 20V15H15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M20 4.99998C18.1821 3.12851 15.7237 2.00083 13.1223 1.8405C10.521 1.68018 7.96266 2.49911 6.00002 4.13998L4.00002 8.99998M20 15L18 19.86C16.0374 21.5009 13.479 22.3198 10.8777 22.1595C8.27634 21.9991 5.81792 20.8715 4.00002 19C4.00002 19 4.00002 19 4.00002 19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </template>
            刷新
          </el-button>
        </div>
      </div>
    </header>

    <main class="chat-main">
      <el-scrollbar ref="scrollRef" v-loading="loading && messages.length === 0">
        <div class="message-list">
          <template v-if="!messages.length && !loading">
            <div class="empty-state">
              <div class="empty-icon">✨</div>
              <h2>欢迎回来</h2>
              <p>有什么我可以帮你的吗？</p>
              <div class="suggestions">
                <button @click="send('帮我写一个工作周报模板')">写个周报模板</button>
                <button @click="send('如何学习 Vue3 组合式 API？')">学习 Vue3</button>
              </div>
            </div>
          </template>
          
          <ChatMessage
            v-for="m in messages"
            :key="m.id"
            :role="m.role"
            :content="m.content"
            :status="m.status"
            @retry="send(m.content)"
            @delete="deleteMsg(m.id)"
          />
          
          <div v-if="sending" class="message-status">
            <span class="dot-typing">AI 正在思考中</span>
          </div>
        </div>
      </el-scrollbar>
    </main>

    <footer class="chat-footer">
      <div class="input-wrapper">
        <ChatInput @send="send" :loading="sending" />
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, nextTick } from 'vue';
import ChatMessage from '../components/ChatMessage.vue';
import ChatInput from '../components/ChatInput.vue';
import { api } from '../services/api';
import { ElMessage } from 'element-plus';

const messages = ref([] as any[]);
const loading = ref(true);
const sending = ref(false);
const scrollRef = ref();

function scrollToBottom() {
  nextTick(() => {
    if (scrollRef.value) {
      const inner = scrollRef.value.wrapRef;
      if (inner) {
        inner.scrollTo({
          top: inner.scrollHeight,
          behavior: 'smooth'
        });
      }
    }
  });
}

async function load() {
  loading.value = true;
  try {
    messages.value = await api.listMessages();
    scrollToBottom();
  } catch {
    ElMessage.error('加载消息失败');
  } finally {
    loading.value = false;
  }
}

function deleteMsg(id: string) {
  messages.value = messages.value.filter(m => m.id !== id);
}

onMounted(load);

async function send(content: string) {
  if (!content.trim()) return;

  // Optimistic UI: Add user message immediately
  const tempId = 'temp-' + Date.now();
  const userMsg = {
    id: tempId,
    role: 'user',
    content: content,
    createdAt: new Date().toISOString(),
    status: 'sending'
  };
  
  messages.value.push(userMsg);
  scrollToBottom();

  sending.value = true;
  try {
    await api.sendMessage(content);
    // Mark as success or just wait for refresh
    const target = messages.value.find(m => m.id === tempId);
    if (target) target.status = 'success';
    
    // Refresh to get actual assistant response
    const newList = await api.listMessages();
    // Merge: keep local errors, but update others
    const localErrors = messages.value.filter(m => m.status === 'error');
    messages.value = [...newList, ...localErrors];
    scrollToBottom();
  } catch (error) {
    // Update status to error instead of removing
    const target = messages.value.find(m => m.id === tempId);
    if (target) target.status = 'error';
    ElMessage.error('发送错误，请重试');
  } finally {
    sending.value = false;
  }
}
</script>

<style scoped>
.chat-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f9fafb;
}

.chat-header {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #e5e7eb;
  padding: 12px 20px;
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-content {
  max-width: 900px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo svg {
  width: 32px;
  height: 32px;
}

.title-group h1 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.subtitle {
  font-size: 11px;
  color: #6b7280;
  margin: 0;
}

.chat-main {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.message-list {
  max-width: 800px;
  margin: 0 auto;
  padding: 32px 20px 100px;
  display: flex;
  flex-direction: column;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #6b7280;
}

.empty-icon {
  font-size: 40px;
  margin-bottom: 16px;
}

.empty-state h2 {
  font-size: 20px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 8px;
}

.suggestions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 24px;
}

.suggestions button {
  padding: 8px 16px;
  border-radius: 20px;
  border: 1px solid #e5e7eb;
  background: #fff;
  font-size: 13px;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s;
}

.suggestions button:hover {
  background: #f3f4f6;
  border-color: #d1d5db;
}

.chat-footer {
  position: relative;
}

.input-wrapper {
  max-width: 840px;
  margin: 0 auto;
  width: 100%;
}

.message-status {
  padding: 12px 0;
  display: flex;
  justify-content: flex-start;
}

.dot-typing {
  font-size: 13px;
  color: #9ca3af;
  display: flex;
  align-items: center;
}

.dot-typing::after {
  content: '...';
  display: inline-block;
  width: 12px;
  animation: dots 1.5s steps(4, end) infinite;
}

@keyframes dots {
  0%, 20% { content: ''; }
  40% { content: '.'; }
  60% { content: '..'; }
  80%, 100% { content: '...'; }
}
</style>
