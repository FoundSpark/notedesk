import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Notebook } from '@/types';

/** 卡片上的操作类型 */
type CardAction = 'rename' | 'delete' | null;

/** 单张笔记本卡片属性 */
interface NotebookCardProps {
  notebook: Notebook;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

/**
 * 笔记本卡片
 * 点击进入详情，右键菜单支持重命名和删除
 */
export default function NotebookCard({
  notebook,
  onRename,
  onDelete,
}: NotebookCardProps) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [action, setAction] = useState<CardAction>(null);
  const [renameValue, setRenameValue] = useState(notebook.title);

  /** 进入笔记本详情 */
  const handleOpen = () => {
    navigate(`/notebook/${notebook.id}`);
  };

  /** 提交重命名 */
  const handleRenameSubmit = () => {
    const trimmed = renameValue.trim();
    if (trimmed && trimmed !== notebook.title) {
      onRename(notebook.id, trimmed);
    }
    setAction(null);
  };

  /** 确认删除 */
  const handleDeleteConfirm = () => {
    onDelete(notebook.id);
    setAction(null);
  };

  /** 格式化日期 */
  const formattedDate = new Date(notebook.updatedAt).toLocaleDateString(
    'zh-CN',
    { month: 'short', day: 'numeric' },
  );

  // 重命名模式
  if (action === 'rename') {
    return (
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 shadow-sm dark:bg-blue-900/20">
        <input
          type="text"
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleRenameSubmit();
            if (e.key === 'Escape') setAction(null);
          }}
          className="w-full rounded border border-blue-300 px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
          autoFocus
        />
        <div className="mt-2 flex gap-2">
          <button
            onClick={handleRenameSubmit}
            className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-700"
          >
            确定
          </button>
          <button
            onClick={() => setAction(null)}
            className="rounded bg-gray-200 px-2 py-1 text-xs text-gray-600 hover:bg-gray-300 dark:text-gray-400"
          >
            取消
          </button>
        </div>
      </div>
    );
  }

  // 删除确认模式
  if (action === 'delete') {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 shadow-sm">
        <p className="text-sm text-red-800">
          删除「{notebook.title}」？此操作不可撤销。
        </p>
        <div className="mt-2 flex gap-2">
          <button
            onClick={handleDeleteConfirm}
            className="rounded bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700"
          >
            删除
          </button>
          <button
            onClick={() => setAction(null)}
            className="rounded bg-gray-200 px-2 py-1 text-xs text-gray-600 hover:bg-gray-300 dark:text-gray-400"
          >
            取消
          </button>
        </div>
      </div>
    );
  }

  // 普通展示模式
  return (
    <div
      className="group relative rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md cursor-pointer dark:border-gray-800 dark:bg-gray-900"
      onClick={handleOpen}
    >
      {/* 右键菜单按钮 */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setMenuOpen(!menuOpen);
        }}
        className="absolute right-2 top-2 rounded p-1 text-gray-400 opacity-0 group-hover:opacity-100 hover:bg-gray-100 hover:text-gray-600 transition-opacity dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-400"
      >
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
        </svg>
      </button>

      {/* 下拉菜单 */}
      {menuOpen && (
        <div
          className="absolute right-2 top-8 z-10 w-28 rounded border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => {
              setRenameValue(notebook.title);
              setAction('rename');
              setMenuOpen(false);
            }}
            className="w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            重命名
          </button>
          <button
            onClick={() => {
              setAction('delete');
              setMenuOpen(false);
            }}
            className="w-full px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50"
          >
            删除
          </button>
        </div>
      )}

      {/* 卡片内容 */}
      <div className="text-3xl mb-2">{notebook.emoji}</div>
      <h3 className="text-sm font-medium text-gray-900 truncate dark:text-gray-100">
        {notebook.title}
      </h3>
      <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">{formattedDate}</p>
    </div>
  );
}
