import fetch from 'node-fetch';
import { logger } from './logger.js';

const AI_BASE = process.env.AI_API_BASE || 'https://api.ywzxkj.com';
const AI_KEY = process.env.AI_API_KEY || '';
const AI_MODEL = process.env.AI_MODEL || 'gpt-3.5-turbo';

export async function chatComplete(messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>) {
  if (!AI_KEY) {
    throw new Error('缺少 AI_API_KEY 环境变量');
  }

  const url = `${AI_BASE.replace(/\/+$/, '')}/v1/chat/completions`;
  const body = {
    model: AI_MODEL,
    messages,
    temperature: 0.7,
    stream: false
  };

  logger.info({ url, model: AI_MODEL }, '调用外部 AI 接口');

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${AI_KEY}`
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const text = await res.text();
    logger.error({ status: res.status, text }, 'AI 接口返回错误');
    throw new Error(`AI 接口错误: ${res.status}`);
  }

  const data = (await res.json()) as any;
  const content = data?.choices?.[0]?.message?.content ?? '';
  return content;
}

