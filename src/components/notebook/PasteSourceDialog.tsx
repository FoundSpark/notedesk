import { useState } from 'react';

/** 粘贴来源弹窗属性 */
interface PasteSourceDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (content: string) => void;
}

/**
 * 粘贴微信笔记弹窗
 */
export default function PasteSourceDialog({
  open,
  onClose,
  onConfirm,
}: PasteSourceDialogProps) {
  const [content, setContent] = useState('');

  if (!open) return null;

  const handleSubmit = () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    onConfirm(trimmed);
    setContent('');
    onClose();
  };

  const handleClose = () => {
    setContent('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 dark:bg-black/60">
      <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl dark:bg-gray-900">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">粘贴来源</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          从微信笔记或其他地方复制内容，粘贴到下方文本框
        </p>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="在此粘贴内容…"
          rows={10}
          className="mt-4 w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-y dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
        />

        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
          已输入 {content.length} 字
        </p>

        <div className="mt-4 flex justify-end gap-3">
          <button
            onClick={handleClose}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={!content.trim()}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
          >
            添加
          </button>
        </div>
      </div>
    </div>
  );
}
