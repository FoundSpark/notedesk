import NotebookCard from './NotebookCard';
import type { Notebook } from '@/types';

/** 卡片网格属性 */
interface NotebookGridProps {
  notebooks: Notebook[];
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  onNewClick: () => void;
}

/**
 * 笔记本卡片网格
 * 包含"新建笔记本"卡片 + 已有笔记本卡片
 */
export default function NotebookGrid({
  notebooks,
  onRename,
  onDelete,
  onNewClick,
}: NotebookGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {/* 新建笔记本卡片 */}
      <button
        onClick={onNewClick}
        className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white p-4 transition-colors hover:border-blue-400 hover:bg-blue-50 dark:border-gray-700 dark:bg-gray-900"
      >
        <span className="text-2xl text-gray-400 dark:text-gray-500">+</span>
        <span className="mt-2 text-sm text-gray-500 dark:text-gray-400">新建笔记本</span>
      </button>

      {/* 已有笔记本 */}
      {notebooks.map((notebook) => (
        <NotebookCard
          key={notebook.id}
          notebook={notebook}
          onRename={onRename}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
