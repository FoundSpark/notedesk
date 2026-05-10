import { useEffect } from 'react';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { testConnection } from '@/services/ai';

/**
 * API 配置表单
 * 包括 API 地址、Key、模型名，测试连接和保存功能
 */
export default function ApiConfigForm() {
  const {
    apiConfig,
    isTesting,
    testResult,
    testResultType,
    isSaved,
    setConfigField,
    loadConfig,
    saveConfig,
    setTesting,
    setTestResult,
    clearTestResult,
  } = useSettingsStore();

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  /** 处理保存 */
  const handleSave = () => {
    saveConfig();
  };

  /** 处理测试连接 */
  const handleTest = async () => {
    clearTestResult();
    setTesting(true);

    try {
      const reply = await testConnection(apiConfig);
      setTestResult(`连接成功！AI 回复：${reply}`, 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : '未知错误';
      setTestResult(`连接失败：${message}`, 'error');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* API 地址 */}
      <div>
        <label
          htmlFor="baseUrl"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        >
          API 地址
        </label>
        <input
          id="baseUrl"
          type="text"
          value={apiConfig.baseUrl}
          onChange={(e) => setConfigField('baseUrl', e.target.value)}
          placeholder="https://api.deepseek.com"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
        />
      </div>

      {/* API Key */}
      <div>
        <label
          htmlFor="apiKey"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        >
          API Key
        </label>
        <input
          id="apiKey"
          type="password"
          value={apiConfig.apiKey}
          onChange={(e) => setConfigField('apiKey', e.target.value)}
          placeholder="sk-xxxxxxxxxxxxxxxx"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
        />
      </div>

      {/* 模型名 */}
      <div>
        <label
          htmlFor="model"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        >
          模型名
        </label>
        <input
          id="model"
          type="text"
          value={apiConfig.model}
          onChange={(e) => setConfigField('model', e.target.value)}
          placeholder="deepseek-chat"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
        />
        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
          如 deepseek-chat、gpt-4o-mini 等
        </p>
      </div>

      {/* 操作按钮 */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleTest}
          disabled={isTesting || !apiConfig.baseUrl || !apiConfig.apiKey}
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          {isTesting ? '测试中…' : '测试连接'}
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={!apiConfig.baseUrl || !apiConfig.apiKey}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
        >
          保存配置
        </button>
      </div>

      {/* 保存状态提示 */}
      {isSaved && (
        <p className="text-sm text-green-600 dark:text-green-400">✓ 配置已保存到本地</p>
      )}

      {/* 测试结果 */}
      {testResult && (
        <div
          className={`rounded-md border px-4 py-3 text-sm ${
            testResultType === 'success'
              ? 'border-green-200 bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-300'
              : 'border-red-200 bg-red-50 text-red-800 dark:text-red-300'
          }`}
        >
          {testResult}
        </div>
      )}
    </div>
  );
}
