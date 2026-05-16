import { z } from 'zod';

export const CreateSessionSchema = z.object({
  title: z.string().min(1, '标题不能为空').max(50, '标题过长')
});

export const CreateMessageSchema = z.object({
  role: z.enum(['user', 'assistant']).default('user'),
  content: z.string().min(1, '消息不能为空').max(4000, '消息过长')
});

export type CreateSessionInput = z.infer<typeof CreateSessionSchema>;
export type CreateMessageInput = z.infer<typeof CreateMessageSchema>;

