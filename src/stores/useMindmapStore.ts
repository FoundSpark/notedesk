import { create } from 'zustand';
import { generateStudioContent } from '@/services/studioService';
import type { Source } from '@/types';
import type { ApiConfig } from '@/services/ai';

/** localStorage 键名前缀 */
const STORAGE_PREFIX = 'notedesk_mindmap_';

/** 思维导图全局状态（跨页面不丢失） */
interface MindmapState {
  content: string | null;
  isGenerating: boolean;
  error: string | null;
  currentNotebookId: string | null;

  /** 从 localStorage 恢复 */
  load: (notebookId: string) => void;
  /** 生成并持久化 */
  generate: (notebookId: string, sources: Source[], apiConfig: ApiConfig) => Promise<void>;
  /** 清除 */
  clear: (notebookId: string) => void;
}

export const useMindmapStore = create<MindmapState>((set) => ({
  content: null,
  isGenerating: false,
  error: null,
  currentNotebookId: null,

  load: (notebookId) => {
    try {
      const saved = localStorage.getItem(STORAGE_PREFIX + notebookId);
      if (saved) {
        set({ content: saved, error: null, currentNotebookId: notebookId });
      }
    } catch {
      // 忽略读取错误
    }
  },

  generate: async (notebookId, sources, apiConfig) => {
    if (sources.length === 0) {
      set({ error: '请先勾选至少一个来源' });
      return;
    }
    set({ isGenerating: true, error: null, currentNotebookId: notebookId });

    try {
      const result = await generateStudioContent('mindmap', sources, apiConfig);
      localStorage.setItem(STORAGE_PREFIX + notebookId, result);
      set({ content: result, isGenerating: false });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '生成失败';
      set({ error: msg, isGenerating: false });
    }
  },

  clear: (notebookId) => {
    localStorage.removeItem(STORAGE_PREFIX + notebookId);
    set({ content: null, error: null, isGenerating: false, currentNotebookId: null });
  },
}));
