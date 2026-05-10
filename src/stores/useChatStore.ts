import { create } from 'zustand';
import { db } from '@/db/db';
import { chatCompletion } from '@/services/ai';
import type { ApiConfig } from '@/services/ai';
import type { Message, Source } from '@/types';

/** 对话状态 */
interface ChatState {
  messages: Message[];
  isSending: boolean;
  error: string | null;
  currentNotebookId: string | null;

  /** 从 IndexedDB 加载某个笔记本的对话历史 */
  loadChat: (notebookId: string) => Promise<void>;
  /** 将当前对话保存到 IndexedDB */
  saveChat: () => Promise<void>;
  /** 发送消息（自动保存到 IndexedDB） */
  sendMessage: (
    content: string,
    sources: Source[],
    apiConfig: ApiConfig,
  ) => Promise<void>;
  /** 清空对话（同时清除 IndexedDB 中的数据） */
  clearMessages: () => Promise<void>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isSending: false,
  error: null,
  currentNotebookId: null,

  loadChat: async (notebookId) => {
    set({ currentNotebookId: notebookId, error: null });
    try {
      const chat = await db.chats.get(notebookId);
      set({ messages: chat?.messages ?? [] });
    } catch (err) {
      const message = err instanceof Error ? err.message : '加载对话失败';
      set({ error: message });
    }
  },

  saveChat: async () => {
    const { currentNotebookId, messages } = get();
    if (!currentNotebookId || messages.length === 0) return;

    await db.chats.put({
      id: currentNotebookId,
      notebookId: currentNotebookId,
      messages,
    });
  },

  sendMessage: async (content, sources, apiConfig) => {
    if (!content.trim() || sources.length === 0) return;

    const userMessage: Message = {
      role: 'user',
      content: content.trim(),
      timestamp: new Date().toISOString(),
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      isSending: true,
      error: null,
    }));

    // 用户消息也立即保存
    await get().saveChat();

    try {
      const currentMessages = get().messages;
      const reply = await chatCompletion(apiConfig, currentMessages, sources);

      const assistantMessage: Message = {
        role: 'assistant',
        content: reply,
        timestamp: new Date().toISOString(),
      };

      set((state) => ({
        messages: [...state.messages, assistantMessage],
        isSending: false,
      }));

      // 收到回复后自动保存
      await get().saveChat();
    } catch (err) {
      const message = err instanceof Error ? err.message : '发送失败';
      set({ error: message, isSending: false });
    }
  },

  clearMessages: async () => {
    const { currentNotebookId } = get();
    set({ messages: [], error: null });
    if (currentNotebookId) {
      await db.chats.delete(currentNotebookId);
    }
  },
}));
