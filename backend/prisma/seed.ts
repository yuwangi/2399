import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const session = await prisma.chatSession.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      title: '默认会话',
      messages: {
        create: [
          { role: 'assistant', content: '你好，我是智能对话助手。请直接输入你的问题。' }
        ]
      }
    }
  });
  console.log('Seed 完成：', session.title);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
