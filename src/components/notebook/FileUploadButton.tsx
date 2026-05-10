import { useRef, useState } from 'react';
import { parseFile } from '@/services/fileParser';
import type { ParsedResult } from '@/services/fileParser';

/** 文件上传按钮属性 */
interface FileUploadButtonProps {
  notebookId: string;
  onParsed: (result: ParsedResult, notebookId: string) => void;
}

/**
 * 文件上传按钮
 * 点击打开文件选择器，解析后回调
 */
export default function FileUploadButton({
  notebookId,
  onParsed,
}: FileUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** 选择文件后解析 */
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    setError(null);

    try {
      const result = await parseFile(file);
      onParsed(result, notebookId);
    } catch (err) {
      const message = err instanceof Error ? err.message : '解析失败';
      setError(message);
    } finally {
      setIsParsing(false);
      // 重置 input 以便重复选择同一文件
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".epub,.pdf,.txt,.md"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={isParsing}
        className="w-full rounded-md border border-dashed border-gray-300 py-2 text-sm text-gray-500 hover:border-blue-400 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50 transition-colors dark:border-gray-600 dark:text-gray-400 dark:hover:text-blue-400"
      >
        {isParsing ? '解析中…' : '上传文件'}
      </button>
      {error && (
        <p className="mt-1 text-xs text-red-500 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
