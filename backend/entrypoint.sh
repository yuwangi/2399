#!/usr/bin/env sh
set -e
echo "🗄️  等待数据库就绪..."
sleep 2
echo "📚 执行数据库迁移..."
npx prisma migrate deploy
echo "🌱 执行种子数据..."
node dist/prisma/seed.js || echo "跳过 seed（可能已存在）"
echo "🚀 启动服务..."
node dist/src/index.js
