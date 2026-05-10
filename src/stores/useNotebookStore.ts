import { create } from 'zustand';
import { db } from '@/db/db';
import type { Notebook } from '@/types';

/** 首页笔记本列表的状态 */
interface NotebookListState {
  /** 所有笔记本 */
  notebooks: Notebook[];
  /** 是否正在加载 */
  isLoading: boolean;
  /** 搜索关键词 */
  searchQuery: string;
  /** 排序方式 */
  sortBy: 'updatedAt' | 'title';
  /** 错误信息 */
  error: string | null;

  /** 从 IndexedDB 加载所有笔记本 */
  fetchNotebooks: () => Promise<void>;
  /** 创建笔记本 */
  createNotebook: (title: string, emoji: string) => Promise<void>;
  /** 重命名笔记本 */
  renameNotebook: (id: string, title: string) => Promise<void>;
  /** 删除笔记本 */
  deleteNotebook: (id: string) => Promise<void>;
  /** 设置搜索关键词 */
  setSearchQuery: (query: string) => void;
  /** 设置排序方式 */
  setSortBy: (sort: 'updatedAt' | 'title') => void;
}

/** 生成唯一 ID */
function generateId(): string {
  return `nb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useNotebookStore = create<NotebookListState>((set, get) => ({
  notebooks: [],
  isLoading: false,
  searchQuery: '',
  sortBy: 'updatedAt',
  error: null,

  fetchNotebooks: async () => {
    set({ isLoading: true, error: null });
    try {
      const notebooks = await db.notebooks.toArray();
      set({ notebooks, isLoading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : '加载笔记本失败';
      set({ error: message, isLoading: false });
    }
  },

  createNotebook: async (title, emoji) => {
    try {
      const now = new Date().toISOString();
      const notebook: Notebook = {
        id: generateId(),
        title,
        emoji,
        createdAt: now,
        updatedAt: now,
      };
      await db.notebooks.add(notebook);
      await get().fetchNotebooks();
    } catch (err) {
      const message = err instanceof Error ? err.message : '创建笔记本失败';
      set({ error: message });
    }
  },

  renameNotebook: async (id, title) => {
    try {
      const now = new Date().toISOString();
      await db.notebooks.update(id, { title, updatedAt: now });
      await get().fetchNotebooks();
    } catch (err) {
      const message = err instanceof Error ? err.message : '重命名失败';
      set({ error: message });
    }
  },

  deleteNotebook: async (id) => {
    try {
      await db.notebooks.delete(id);
      await get().fetchNotebooks();
    } catch (err) {
      const message = err instanceof Error ? err.message : '删除失败';
      set({ error: message });
    }
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  setSortBy: (sort) => set({ sortBy: sort }),
}));
