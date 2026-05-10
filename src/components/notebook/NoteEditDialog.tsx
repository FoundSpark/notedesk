import { useState } from 'react';
import type { Note } from '@/types';

/** 笔记编辑弹窗属性 */
interface NoteEditDialogProps {
  note: Note | null;
  onClose: () => void;
  onSave: (id: string, content: string) => void;
}

/**
 * 笔记编辑弹窗
 * 编辑笔记内容并保存
 */
export default function NoteEditDialog({
  note,
  onClose,
  onSave,
}: NoteEditDialogProps) {
  const [content, setContent] = useState(note?.content ?? '');

  if (!note) return null;

  const handleSave = () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    onSave(note.id, trimmed);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 dark:bg-black/60">
      <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl dark:bg-gray-900">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">编辑笔记</h2>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={12}
          className="mt-4 w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-y dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
        />

        <div className="mt-4 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={!content.trim()}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}
