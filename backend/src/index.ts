import Fastify from 'fastify';
import fastifyPlugin from 'fastify-plugin';
import { PrismaClient } from '@prisma/client';
import { logger } from './lib/logger.js';
import { z } from 'zod';
import { CreateMessageSchema } from './lib/validation.js';
import { chatComplete } from './lib/aiClient.js';
import 'dotenv/config';

const app = Fastify({
  logger
});

// CORS
app.register(fastifyPlugin(async (instance) => {
  instance.addHook('onRequest', async (req, reply) => {
    reply.header('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
    reply.header('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
    reply.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      reply.status(204).send();
    }
  });
}));

// Prisma
const prisma = new PrismaClient();

app.get('/health', async () => ({ status: 'ok' }));

// 保证默认会话存在
async function ensureDefaultSession() {
  const id = 'default';
  const found = await prisma.chatSession.findUnique({ where: { id } });
  if (found) return found.id;
  const created = await prisma.chatSession.create({ data: { id, title: '默认会话' } });
  return created.id;
}

// 简化接口：仅保留单会话消息读写
app.get('/api/messages', async () => {
  const id = await ensureDefaultSession();
  const messages = await prisma.chatMessage.findMany({
    where: { sessionId: id },
    orderBy: { createdAt: 'asc' }
  });
  return messages;
});

app.post('/api/messages', async (req, reply) => {
  const id = await ensureDefaultSession();
  const parse = CreateMessageSchema.safeParse(req.body);
  if (!parse.success) {
    return reply.code(400).send({ message: parse.error.issues[0].message });
  }
  const { content } = parse.data;
  // 保存用户消息
  await prisma.chatMessage.create({
    data: { sessionId: id, role: 'user', content }
  });
  // 上下文
  const history = await prisma.chatMessage.findMany({
    where: { sessionId: id },
    orderBy: { createdAt: 'asc' }
  });
  const historyMsgs = history.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));
  // 调用 AI
  let aiContent = '';
  try {
    aiContent = await chatComplete(historyMsgs);
  } catch (e: any) {
    app.log.error({ err: e }, 'AI 调用失败');
    return reply.code(502).send({ message: 'AI 服务暂时不可用，请稍后重试' });
  }
  const saved = await prisma.chatMessage.create({
    data: { sessionId: id, role: 'assistant', content: aiContent }
  });
  return saved;
});

const PORT = Number(process.env.PORT || 8000);

app.listen({ host: '0.0.0.0', port: PORT }).then(() => {
  logger.info(`后端服务已启动：http://0.0.0.0:${PORT}`);
}).catch((err) => {
  logger.error(err, '后端启动失败');
  process.exit(1);
});
