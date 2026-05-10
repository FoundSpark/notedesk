import { create } from 'zustand';
import { db } from '@/db/db';
import type { Source } from '@/types';
import type { ParsedResult } from '@/services/fileParser';

/** 来源管理状态 */
interface SourceState {
  sources: Source[];
  selectedIds: Set<string>;
  searchQuery: string;
  isLoading: boolean;
  error: string | null;

  /** 加载某个笔记本的所有来源 */
  fetchSources: (notebookId: string) => Promise<void>;
  /** 添加粘贴来源 */
  addPasteSource: (notebookId: string, content: string) => Promise<void>;
  /** 添加上传文件来源 */
  addFileSource: (notebookId: string, result: ParsedResult) => Promise<void>;
  /** 删除来源 */
  removeSource: (id: string) => Promise<void>;
  /** 勾选/取消来源 */
  toggleSource: (id: string) => void;
  /** 全选/取消全选 */
  selectAll: () => void;
  /** 取消全选 */
  deselectAll: () => void;
  /** 设置搜索 */
  setSearchQuery: (query: string) => void;
}

/** 生成来源 ID */
function generateSourceId(): string {
  return `src_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useSourceStore = create<SourceState>((set, get) => ({
  sources: [],
  selectedIds: new Set<string>(),
  searchQuery: '',
  isLoading: false,
  error: null,

  fetchSources: async (notebookId) => {
    set({ isLoading: true, error: null });
    try {
      const sources = await db.sources
        .where('notebookId')
        .equals(notebookId)
        .toArray();
      const selectedIds = new Set(sources.map((s) => s.id));
      set({ sources, selectedIds, isLoading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : '加载来源失败';
      set({ error: message, isLoading: false });
    }
  },

  addPasteSource: async (notebookId, content) => {
    try {
      const now = new Date().toISOString();
      const label = `微信笔记 ${new Date().toLocaleDateString('zh-CN')}`;
      const source: Source = {
        id: generateSourceId(),
        notebookId,
        filename: label,
        type: 'paste',
        addedAt: now,
        textLength: content.length,
        chunks: [{ index: 0, title: '全文', text: content }],
      };
      await db.sources.add(source);
      // 重新加载
      await get().fetchSources(notebookId);
    } catch (err) {
      const message = err instanceof Error ? err.message : '添加来源失败';
      set({ error: message });
    }
  },

  addFileSource: async (notebookId, result) => {
    try {
      const now = new Date().toISOString();
      const source: Source = {
        id: generateSourceId(),
        notebookId,
        filename: result.filename,
        type: result.type,
        addedAt: now,
        textLength: result.textLength,
        chunks: result.chunks,
      };
      await db.sources.add(source);
      await get().fetchSources(notebookId);
    } catch (err) {
      const message = err instanceof Error ? err.message : '添加来源失败';
      set({ error: message });
    }
  },

  removeSource: async (id) => {
    try {
      await db.sources.delete(id);
      set((state) => {
        const next = new Set(state.selectedIds);
        next.delete(id);
        return {
          sources: state.sources.filter((s) => s.id !== id),
          selectedIds: next,
        };
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : '删除来源失败';
      set({ error: message });
    }
  },

  toggleSource: (id) => {
    set((state) => {
      const next = new Set(state.selectedIds);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return { selectedIds: next };
    });
  },

  selectAll: () => {
    set((state) => ({
      selectedIds: new Set(state.sources.map((s) => s.id)),
    }));
  },

  deselectAll: () => {
    set({ selectedIds: new Set<string>() });
  },

  setSearchQuery: (query) => set({ searchQuery: query }),
}));
