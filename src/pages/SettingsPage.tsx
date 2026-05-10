import ApiConfigForm from '@/components/settings/ApiConfigForm';
import DataExportImport from '@/components/settings/DataExportImport';

/**
 * 设置页面
 * 包含 API 配置表单和数据导入导出
 */
export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-10">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">设置</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">配置 AI 接口和数据管理</p>
      </div>

      {/* API 配置 */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800 dark:text-gray-200">API 配置</h2>
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <ApiConfigForm />
        </div>
      </section>

      {/* 数据导入导出 */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800 dark:text-gray-200">数据管理</h2>
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <DataExportImport />
        </div>
      </section>
    </div>
  );
}
