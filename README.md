# 智能对话助手（极简对话版）

## 🛠 技术栈
- Frontend: Vue 3 + Vite + Element Plus + Axios
- Backend: Fastify (Node.js) + Prisma + Zod + Pino
- Database: PostgreSQL 15 (UTF-8)

## 🚀 启动指南 (How to Run)
1. 确保本机已安装并启动 Docker Desktop。
2. 在项目根目录执行：`docker compose up --build`
3. 等待 3 个容器启动完成（db / backend / frontend）。首次构建会下载依赖并自动迁移与 seed。
4. 打开浏览器访问前端：http://localhost:3239

## 🔗 服务地址 (Services)
- Frontend: http://localhost:3239
- Backend: http://localhost:8239
- Backend Health: http://localhost:8239/health
- Database: localhost:5439 (user: postgres / pass: postgres / db: ai_chat)

> 端口说明：遵循“3/8 + 目录尾三位”规则以减少冲突。本仓库为 2399，前端使用 3239，后端使用 8239，数据库使用 5439。

## 🔧 配置说明
- 后端环境变量示例见：`backend/.env.example`
- 生产请以 `docker-compose.override.yml` 或环境变量注入方式提供 `AI_API_KEY`，请勿将真实密钥提交到仓库。
- 前端通过 Nginx 将 `/api/*` 反向代理到后端容器 `backend:8000`，无需额外配置。

## 📦 数据库与种子
- ORM：Prisma
- 数据库字符集：UTF-8（PostgreSQL 默认 UTF8）
- 种子数据：容器启动时自动注入一个中文演示会话（见 `prisma/seed.ts`）

## 🧭 目录结构
- `frontend/` 前端应用（Vite 构建，Nginx 提供服务）
- `backend/` 后端服务（Fastify + Prisma）
- `docker-compose.yml` 一键启动编排
- `user_rule.md` 验收规则

## 🧪 测试账号
无需账号。本项目为聊天演示，直接进入页面即可使用。

## 🔐 外部 AI API
- 默认对接 `https://api.ywzxkj.com/v1/chat/completions`（OpenAI 兼容风格）
- 需要设置环境变量：
  - `AI_API_BASE=https://api.ywzxkj.com`
  - `AI_API_KEY=你的Key`
  - `AI_MODEL=gpt-3.5-turbo`（可按需调整）

## 🧩 功能概述（极简，仅对话）
- 单页面对话：显示消息列表与输入框
- 表单校验：Zod 非空与长度限制（中文提示）
- 发送提示：ElNotification 成功/失败提示
- 加载体验：骨架屏/Loading，ErrorBoundary 兜底

---

## 📋 常见问题
- Q: 构建很慢？  
  A: 已使用淘宝镜像源，首次构建下载依赖较多，属于正常现象。
- Q: 前端请求失败？  
  A: 确认后端端口是否为 8239、容器健康状态正常；或在“设置”页临时覆盖后端地址。
- Q: 中文乱码？  
  A: 数据库与应用均采用 UTF-8，若从外部导入数据，请确保源文件编码为 UTF-8。
