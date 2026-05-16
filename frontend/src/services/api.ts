import axios from 'axios';

const persisted = typeof localStorage !== 'undefined' ? localStorage.getItem('backend_origin') : null;
const base = persisted && persisted.trim().length > 0 ? persisted : (import.meta.env.VITE_API_BASE || '/api');
const client = axios.create({ baseURL: base, timeout: 30000 });

export interface SessionDTO {
  id: string;
  title: string;
  createdAt: string;
}

export interface MessageDTO {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  status?: 'sending' | 'success' | 'error';
}

export const api = {
  // 消息（简化为单会话）
  async listMessages() {
    const { data } = await client.get<MessageDTO[]>('/messages');
    return data;
  },
  async sendMessage(content: string) {
    const { data } = await client.post<MessageDTO>('/messages', { role: 'user', content });
    return data;
  }
};

export default client;
