import { useEffect, useState } from 'react';
import { useNotebookStore } from '@/stores/useNotebookStore';
import Toolbar from '@/components/home/Toolbar';
import NotebookGrid from '@/components/home/NotebookGrid';
import NewNotebookDialog from '@/components/home/NewNotebookDialog';

/**
 * 首页 — 笔记本列表
 * 包含搜索、排序、卡片网格、新建/重命名/删除
 */
export default function HomePage() {
  const {
    notebooks,
    isLoading,
    searchQuery,
    sortBy,
    error,
    fetchNotebooks,
    createNotebook,
    renameNotebook,
    deleteNotebook,
  } = useNotebookStore();

  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchNotebooks();
  }, [fetchNotebooks]);

  /** 根据搜索和排序过滤数据 */
  const filtered = notebooks
    .filter((nb) =>
      nb.title.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    .sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return b.updatedAt.localeCompare(a.updatedAt);
    });

  return (
    <div className="space-y-6">
      {/* 标题行 */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">我的笔记本</h1>
        <button
          onClick={() => setDialogOpen(true)}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          + 新建
        </button>
      </div>

      {/* 工具栏 */}
      <Toolbar />

      {/* 错误提示 */}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
          {error}
          <button
            onClick={fetchNotebooks}
            className="ml-3 underline hover:no-underline"
          >
            重试
          </button>
        </div>
      )}

      {/* 加载态 */}
      {isLoading && (
        <p className="text-sm text-gray-400 dark:text-gray-500">加载中…</p>
      )}

      {/* 空状态 */}
      {!isLoading && filtered.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-gray-400 dark:text-gray-500">
            {searchQuery
              ? '没有匹配的笔记本'
              : '还没有笔记本，点击上方「+ 新建笔记本」创建第一个'}
          </p>
        </div>
      )}

      {/* 卡片网格 */}
      {filtered.length > 0 && (
        <NotebookGrid
          notebooks={filtered}
          onRename={renameNotebook}
          onDelete={deleteNotebook}
          onNewClick={() => setDialogOpen(true)}
        />
      )}

      {/* 新建弹窗 */}
      <NewNotebookDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreate={createNotebook}
      />
    </div>
  );
}
