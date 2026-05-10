import { useState } from 'react';
import type { Source } from '@/types';
import type { ParsedResult } from '@/services/fileParser';
import FileUploadButton from './FileUploadButton';

/** 来源面板属性 */
interface SourcePanelProps {
  sources: Source[];
  selectedIds: Set<string>;
  searchQuery: string;
  notebookId: string;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onSearchChange: (query: string) => void;
  onPasteClick: () => void;
  onFileParsed: (result: ParsedResult, notebookId: string) => void;
  /** 高亮的来源 ID（从引用标签点击跳转） */
  highlightedSourceId?: string | null;
}

/**
 * 左栏 — 来源列表
 * 显示来源文件、勾选管理、搜索、上传文件、粘贴添加
 */
export default function SourcePanel({
  sources,
  selectedIds,
  searchQuery,
  notebookId,
  onToggle,
  onRemove,
  onSearchChange,
  onPasteClick,
  onFileParsed,
  highlightedSourceId,
}: SourcePanelProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  /** 过滤后的来源 */
  const filtered = sources.filter((s) =>
    s.filename.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const selectedCount = selectedIds.size;

  /** 来源类型的中文标签 */
  const typeLabel = (type: Source['type']): string => {
    switch (type) {
      case 'paste': return '粘贴';
      case 'epub': return 'EPUB';
      case 'pdf': return 'PDF';
      case 'txt': return 'TXT';
      case 'md': return 'Markdown';
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* 标题 + 添加按钮 */}
      <div className="shrink-0 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">来源</h3>
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {selectedCount}/{sources.length}
          </span>
        </div>

        {/* 上传文件按钮 */}
        <FileUploadButton
          notebookId={notebookId}
          onParsed={onFileParsed}
        />

        {/* 粘贴来源按钮 */}
        <button
          onClick={onPasteClick}
          className="w-full rounded-md border border-dashed border-gray-300 py-2 text-sm text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-colors dark:border-gray-600 dark:text-gray-400 dark:hover:text-blue-400"
        >
          + 粘贴来源
        </button>

        {/* 搜索 */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="搜索来源…"
            className="w-full rounded-md border border-gray-200 pl-7 pr-2 py-1.5 text-xs focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />
          <svg
            className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400 dark:text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* 列表 */}
      <div className="mt-3 flex-1 space-y-1 overflow-y-auto">
        {filtered.length === 0 && (
          <p className="py-8 text-center text-xs text-gray-400 dark:text-gray-500">
            {searchQuery
              ? '没有匹配的来源'
              : '暂无来源，上传文件或粘贴内容'}
          </p>
        )}
        {filtered.map((source) => (
          <div
            key={source.id}
            className={`group flex items-start gap-2 rounded-md px-2 py-2 transition-colors ${
              highlightedSourceId === source.id
                ? 'bg-yellow-100 dark:bg-yellow-900/30 ring-2 ring-yellow-400 dark:ring-yellow-600'
                : 'hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {/* 勾选框 */}
            <input
              type="checkbox"
              checked={selectedIds.has(source.id)}
              onChange={() => onToggle(source.id)}
              className="mt-0.5 h-3.5 w-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            {/* 来源信息 */}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                {source.filename}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                {typeLabel(source.type)}
                {' · '}
                {source.textLength} 字
                {' · '}
                {source.chunks.length} 块
                {' · '}
                {new Date(source.addedAt).toLocaleDateString('zh-CN')}
              </p>
            </div>
            {/* 删除按钮 */}
            <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              {confirmDeleteId === source.id ? (
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      onRemove(source.id);
                      setConfirmDeleteId(null);
                    }}
                    className="text-xs text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                  >
                    确认
                  </button>
                  <button
                    onClick={() => setConfirmDeleteId(null)}
                    className="text-xs text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400"
                  >
                    取消
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDeleteId(source.id)}
                  className="text-xs text-gray-400 dark:text-gray-500 hover:text-red-500"
                >
                  删除
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
