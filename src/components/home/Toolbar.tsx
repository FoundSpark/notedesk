import { useNotebookStore } from '@/stores/useNotebookStore';

/**
 * 首页顶部工具栏：搜索框 + 排序切换
 */
export default function Toolbar() {
  const { searchQuery, sortBy, setSearchQuery, setSortBy } =
    useNotebookStore();

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* 搜索框 */}
      <div className="relative flex-1 min-w-[200px]">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="搜索笔记本…"
          className="w-full rounded-md border border-gray-300 pl-9 pr-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
        />
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500"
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

      {/* 排序切换 */}
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value as 'updatedAt' | 'title')}
        className="rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
      >
        <option value="updatedAt">按更新时间</option>
        <option value="title">按名称</option>
      </select>
    </div>
  );
}
