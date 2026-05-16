<template>
  <ErrorBoundary>
    <div class="app">
      <Chat />
    </div>
  </ErrorBoundary>
</template>

<script setup lang="ts">
import Chat from './pages/Chat.vue';
import ErrorBoundary from './components/ErrorBoundary.vue';
</script>

<style scoped>
.app {
  height: 100dvh;
  background: radial-gradient(1200px 800px at 80% -20%, #f1f5ff 0%, #ffffff 40%, #ffffff 100%);
}
</style>
