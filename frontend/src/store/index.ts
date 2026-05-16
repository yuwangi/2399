import { defineStore } from 'pinia';

export interface Message {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: string;
}

export interface Session {
  id: string;
  title: string;
  createdAt: string;
}

export const useChatStore = defineStore('chat', {
  state: () => ({
    currentSessionId: '' as string,
    sessions: [] as Session[],
    messages: [] as Message[],
    loading: false as boolean
  }),
  actions: {
    setSession(id: string) {
      this.currentSessionId = id;
    }
  }
});

