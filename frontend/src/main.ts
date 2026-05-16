import { createApp } from 'vue';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import App from './App.vue';

const app = createApp(App);

// 全局错误兜底（Error Boundary 之外）
app.config.errorHandler = (err) => {
  // 这里不打印到控制台，交给 UI 提示
  console.error(err);
};

app.use(ElementPlus);
app.mount('#app');
