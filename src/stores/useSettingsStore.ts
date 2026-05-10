import { create } from 'zustand';
import type { ApiConfig } from '@/services/ai';
import { STORAGE_KEY_API_CONFIG } from '@/utils/constants';

/** 设置页面的状态 */
interface SettingsState {
  /** 当前表单中的 API 配置 */
  apiConfig: ApiConfig;
  /** 是否正在测试连接 */
  isTesting: boolean;
  /** 测试连接的结果文本（成功或错误） */
  testResult: string | null;
  /** 测试结果类型 */
  testResultType: 'success' | 'error' | null;
  /** 是否已保存 */
  isSaved: boolean;

  /** 更新表单中的某个字段 */
  setConfigField: <K extends keyof ApiConfig>(
    field: K,
    value: ApiConfig[K],
  ) => void;
  /** 从 localStorage 加载配置 */
  loadConfig: () => void;
  /** 保存配置到 localStorage */
  saveConfig: () => void;
  /** 设置测试状态 */
  setTesting: (v: boolean) => void;
  /** 设置测试结果 */
  setTestResult: (result: string | null, type: 'success' | 'error' | null) => void;
  /** 重置测试结果 */
  clearTestResult: () => void;
}

/** 默认 API 配置 */
const DEFAULT_CONFIG: ApiConfig = {
  baseUrl: 'https://api.deepseek.com',
  apiKey: '',
  model: 'deepseek-chat',
};

export const useSettingsStore = create<SettingsState>((set, get) => ({
  apiConfig: { ...DEFAULT_CONFIG },
  isTesting: false,
  testResult: null,
  testResultType: null,
  isSaved: false,

  setConfigField: (field, value) => {
    set((state) => ({
      apiConfig: { ...state.apiConfig, [field]: value },
      isSaved: false,
    }));
  },

  loadConfig: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_API_CONFIG);
      if (raw) {
        const parsed = JSON.parse(raw) as ApiConfig;
        set({ apiConfig: parsed, isSaved: true });
      }
    } catch {
      // 解析失败时忽略，保持默认值
    }
  },

  saveConfig: () => {
    const { apiConfig } = get();
    localStorage.setItem(STORAGE_KEY_API_CONFIG, JSON.stringify(apiConfig));
    set({ isSaved: true });
  },

  setTesting: (v) => set({ isTesting: v }),

  setTestResult: (result, type) => set({ testResult: result, testResultType: type }),

  clearTestResult: () => set({ testResult: null, testResultType: null }),
}));
