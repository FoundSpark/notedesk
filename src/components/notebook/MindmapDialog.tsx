import { useState, useEffect } from 'react';
import { chatCompletion } from '@/services/ai';
import type { ApiConfig } from '@/services/ai';
import type { Source } from '@/types';

/** 思维导图分支分析弹窗属性 */
interface MindmapDialogProps {
  /** 从根到当前节点的路径 */
  path: string[];
  sources: Source[];
  apiConfig: ApiConfig;
  onClose: () => void;
  onSave: (content: string) => void;
}

/**
 * 思维导图分支分析弹窗
 * 打开时自动调用 AI，在父节点背景下分析当前分支
 */
export default function MindmapDialog({
  path,
  sources,
  apiConfig,
  onClose,
  onSave,
}: MindmapDialogProps) {
  const [content, setContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sources.length === 0) {
      setError('请先在来源面板勾选至少一个来源，以便 AI 进行分析');
      return;
    }

    const fetchAnalysis = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const currentNode = path[path.length - 1];
        const parentNode = path.length > 1 ? path[path.length - 2] : null;

        const prompt = parentNode
          ? `请基于提供的来源内容，在「${parentNode}」这个上级主题的背景下，分析「${currentNode}」这个子主题/分支。\n\n请从以下几个方面展开：\n1. 「${currentNode}」的核心观点是什么？\n2. 它与上级主题「${parentNode}」之间有什么关系？\n3. 有哪些关键见解或值得注意的细节？`
          : `请基于提供的来源内容，分析「${currentNode}」这个主题。\n\n请从以下几个方面展开：\n1. 这个主题的核心观点是什么？\n2. 有哪些关键见解或值得注意的细节？`;

        const message = {
          role: 'user' as const,
          content: prompt,
          timestamp: new Date().toISOString(),
        };

        const reply = await chatCompletion(apiConfig, [message], sources);
        setContent(reply);
      } catch (err) {
        const msg = err instanceof Error ? err.message : '分析失败';
        setError(msg);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalysis();
  }, [path, sources, apiConfig]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 dark:bg-black/60">
      <div className="flex max-h-[80vh] w-full max-w-2xl flex-col rounded-lg bg-white shadow-xl dark:bg-gray-900">
        {/* 标题栏 */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xl shrink-0">🔍</span>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                分支分析
              </h2>
              <p className="truncate text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                路径：{path.join(' › ')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 text-gray-400 hover:text-gray-600 transition-colors dark:text-gray-500 dark:hover:text-gray-400"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 内容区 */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {/* 加载中 */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                AI 正在分析「{path[path.length - 1]}」…
              </div>
            </div>
          )}

          {/* 错误提示 */}
          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
              {error}
            </div>
          )}

          {/* AI 回复 */}
          {content && (
            <div className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed dark:text-gray-300">
              {content}
            </div>
          )}
        </div>

        {/* 底部操作栏 */}
        <div className="flex items-center justify-end gap-2 border-t border-gray-200 px-6 py-4 dark:border-gray-800">
          {content && (
            <button
              onClick={() => onSave(content)}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              保存到笔记
            </button>
          )}
          <button
            onClick={onClose}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
