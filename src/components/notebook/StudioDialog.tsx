import { useState } from 'react';
import { generateStudioContent, STUDIO_TOOLS } from '@/services/studioService';
import type { StudioToolType } from '@/services/studioService';
import type { ApiConfig } from '@/services/ai';
import type { Source, Note } from '@/types';
import StudioResultView from './StudioResultView';

/** Studio 生成弹窗属性 */
interface StudioDialogProps {
  toolType: StudioToolType | null;
  sources: Source[];
  apiConfig: ApiConfig;
  notes: Note[];
  onClose: () => void;
  onSave: (content: string) => void;
}

/**
 * Studio 工具生成弹窗
 * 生成后隐藏生成按钮，保存后自动关闭，重复内容提示
 */
export default function StudioDialog({
  toolType,
  sources,
  apiConfig,
  notes,
  onClose,
  onSave,
}: StudioDialogProps) {
  const [content, setContent] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  if (!toolType) return null;

  const tool = STUDIO_TOOLS.find((t) => t.id === toolType)!;

  /** 调用 AI 生成 */
  const handleGenerate = async () => {
    setIsGenerating(true);
    setHasGenerated(true);
    setError(null);
    setContent(null);
    setSaveMsg(null);

    try {
      const result = await generateStudioContent(toolType, sources, apiConfig);
      setContent(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : '生成失败';
      setError(message);
    } finally {
      setIsGenerating(false);
    }
  };

  /** 保存到笔记（检查重复，自动关闭） */
  const handleSave = () => {
    if (!content) return;

    // 检查内容是否与已有笔记重复
    const isDuplicate = notes.some((n) => n.content.trim() === content.trim());
    if (isDuplicate) {
      setSaveMsg('这篇内容已保存过，无需重复保存');
      return;
    }

    onSave(content);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 dark:bg-black/60">
      <div className="flex max-h-[80vh] w-full max-w-2xl flex-col rounded-lg bg-white shadow-xl dark:bg-gray-900">
        {/* 标题栏 */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <span className="text-xl">{tool.emoji}</span>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {tool.label}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors dark:text-gray-500 dark:hover:text-gray-400"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 内容区 */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
            基于 {sources.length} 个来源生成
          </p>

          {error && (
            <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
              {error}
            </div>
          )}

          {saveMsg && (
            <div className="mb-4 rounded-md border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800 dark:border-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300">
              {saveMsg}
            </div>
          )}

          {content && (
            <div className="rounded-md border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-950">
              <StudioResultView content={content} toolType={toolType} />
            </div>
          )}

          {!hasGenerated && !error && (
            <div className="py-12 text-center text-sm text-gray-400 dark:text-gray-500">
              点击下方"生成"按钮，AI 将基于选中的来源生成内容
            </div>
          )}

          {isGenerating && (
            <div className="flex items-center justify-center py-12">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                正在生成…
              </div>
            </div>
          )}
        </div>

        {/* 底部操作栏 */}
        <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4 dark:border-gray-800">
          <button
            onClick={handleGenerate}
            disabled={sources.length === 0 || isGenerating}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
          >
            {isGenerating ? '生成中…' : hasGenerated ? '重新生成' : '生成'}
          </button>
          <div className="flex gap-2">
            {content && !saveMsg && (
              <button
                onClick={handleSave}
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
    </div>
  );
}
