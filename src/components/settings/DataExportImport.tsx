import { useRef, useState, useEffect } from 'react';
import { exportData, importData } from '@/services/dataService';
import type { ImportResult } from '@/services/dataService';

/** 消息提示状态 */
type MessageType = 'success' | 'error' | null;

/** localStorage 中最后备份日期的键名 */
const LAST_BACKUP_KEY = 'notedesk_last_backup';

/**
 * 数据导出/导入组件
 * 支持 JSON 完整备份、Markdown 笔记导出、导入恢复
 */
export default function DataExportImport() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<MessageType>(null);
  const [lastBackup, setLastBackup] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(LAST_BACKUP_KEY);
    if (saved) {
      const days = Math.floor((Date.now() - new Date(saved).getTime()) / 86400000);
      setLastBackup(days === 0 ? '今天' : `${days} 天前`);
    }
  }, []);

  /** 触发浏览器下载 */
  const triggerDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  /** 导出全部数据 */
  const handleExport = async () => {
    setExporting(true);
    setMessage(null);
    setMessageType(null);

    try {
      const pkg = await exportData();
      const dateStr = new Date().toISOString().slice(0, 10);
      triggerDownload(JSON.stringify(pkg, null, 2), `notedesk-${dateStr}.json`);

      localStorage.setItem(LAST_BACKUP_KEY, new Date().toISOString());
      setLastBackup('刚刚');

      const { summary } = pkg;
      setMessage(`已导出 ${summary.notebooks} 个笔记本、${summary.sources} 个来源、${summary.chats} 条对话、${summary.notes} 条笔记`);
      setMessageType('success');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : '导出失败');
      setMessageType('error');
    } finally {
      setExporting(false);
    }
  };

  /** 导出所有笔记为 Markdown */
  const handleExportMarkdown = async () => {
    setMessage(null);
    setMessageType(null);

    try {
      const pkg = await exportData();
      if (pkg.data.notes.length === 0) {
        setMessage('暂无笔记可导出');
        setMessageType('error');
        return;
      }

      const md = pkg.data.notes.map((n, i) => {
        const date = new Date(n.createdAt).toISOString().slice(0, 10);
        return `# 笔记 ${i + 1}（${date}）\n\n${n.content}\n\n---\n`;
      }).join('\n');

      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `notedesk-笔记-${new Date().toISOString().slice(0, 10)}.md`;
      a.click();
      URL.revokeObjectURL(url);

      setMessage(`已导出 ${pkg.data.notes.length} 条笔记为 Markdown`);
      setMessageType('success');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : '导出失败');
      setMessageType('error');
    }
  };

  /** 点击导入（先确认） */
  const handleImportClick = () => {
    const ok = window.confirm(
      '导入备份将覆盖当前所有数据（笔记本、来源、对话、笔记），此操作不可撤销。\n\n建议先导出当前数据再做导入。是否继续？',
    );
    if (ok) {
      fileRef.current?.click();
    }
  };

  /** 选择文件后执行导入 */
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setMessage(null);
    setMessageType(null);

    try {
      const text = await file.text();
      const result: ImportResult = await importData(text);

      setMessage(result.message);
      setMessageType(result.success ? 'success' : 'error');

      if (result.success) {
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : '读取文件失败');
      setMessageType('error');
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-5">
      {/* 备份状态提示 */}
      <div className="rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span>
              {lastBackup
                ? `上次备份：${lastBackup}`
                : '尚未备份过数据'}
            </span>
          </div>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50"
          >
            {exporting ? '导出中…' : '立即备份'}
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
        完整备份导出为 JSON 文件，包含所有笔记本、来源、对话和笔记。
        将导出的文件保存到 <strong>iCloud / 坚果云 / OneDrive</strong> 等云盘文件夹即可实现多端同步。
        需要恢复时，点击"导入数据"选择备份文件。
      </p>

      {/* 操作按钮 */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleExport}
          disabled={exporting}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
        >
          {exporting ? '导出中…' : '导出数据'}
        </button>
        <button
          type="button"
          onClick={handleExportMarkdown}
          className="rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          导出笔记为 Markdown
        </button>
        <button
          type="button"
          onClick={handleImportClick}
          disabled={importing}
          className="rounded-md border border-orange-300 dark:border-orange-700 px-4 py-2 text-sm font-medium text-orange-700 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/20 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
        >
          {importing ? '导入中…' : '导入数据'}
        </button>
      </div>

      {/* 提示消息 */}
      {message && (
        <div
          className={`rounded-md border px-4 py-3 text-sm ${
            messageType === 'success'
              ? 'border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-900/20 dark:text-green-300'
              : 'border-red-200 bg-red-50 text-red-700 dark:text-red-300'
          }`}
        >
          {message}
        </div>
      )}

      {/* 隐藏的文件选择器 */}
      <input
        ref={fileRef}
        type="file"
        accept=".json"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
