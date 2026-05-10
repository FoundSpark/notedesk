import { useState } from 'react';

/** 预设 emoji 选项 */
const PRESET_EMOJIS = [
  '📝', '📖', '🧠', '💡', '🎯',
  '⏳', '🚀', '🎨', '🔬', '🌍',
];

/** 新建笔记本弹窗属性 */
interface NewNotebookDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (title: string, emoji: string) => void;
}

/**
 * 新建笔记本弹窗
 * 输入标题 + 选择 emoji
 */
export default function NewNotebookDialog({
  open,
  onClose,
  onCreate,
}: NewNotebookDialogProps) {
  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState('📝');

  if (!open) return null;

  /** 提交创建 */
  const handleSubmit = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    onCreate(trimmed, emoji);
    setTitle('');
    setEmoji('📝');
    onClose();
  };

  /** 关闭时重置 */
  const handleClose = () => {
    setTitle('');
    setEmoji('📝');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl dark:bg-gray-900">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">新建笔记本</h2>

        {/* 标题输入 */}
        <div className="mt-4">
          <label
            htmlFor="notebook-title"
            className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-300"
          >
            标题
          </label>
          <input
            id="notebook-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit();
            }}
            placeholder="输入笔记本名称"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
            autoFocus
          />
        </div>

        {/* Emoji 选择 */}
        <div className="mt-4">
          <p className="block text-sm font-medium text-gray-700 mb-2 dark:text-gray-300">
            图标
          </p>
          <div className="flex flex-wrap gap-2">
            {PRESET_EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmoji(e)}
                className={`h-9 w-9 rounded-md text-xl flex items-center justify-center transition-colors ${
                  emoji === e
                    ? 'bg-blue-100 ring-2 ring-blue-500'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {e}
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs text-gray-400 dark:text-gray-500">或手动输入：</span>
            <input
              type="text"
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              maxLength={2}
              className="w-12 rounded border border-gray-300 px-2 py-1 text-center text-sm dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
            />
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={handleClose}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={!title.trim()}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
          >
            创建
          </button>
        </div>
      </div>
    </div>
  );
}
