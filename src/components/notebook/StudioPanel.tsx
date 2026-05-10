import { useState } from 'react';
import { STUDIO_TOOLS } from '@/services/studioService';
import type { StudioToolType } from '@/services/studioService';
import type { Note } from '@/types';
import MindmapView from './MindmapView';

/** Studio 面板属性 */
interface StudioPanelProps {
  notes: Note[];
  onToolClick: (toolType: StudioToolType) => void;
  onNoteClick: (note: Note) => void;
  onDeleteNote: (id: string) => void;
  /** 思维导图内容（为空时不显示） */
  mindmapContent: string | null;
  /** 是否正在生成思维导图 */
  generatingMindmap: boolean;
  /** 思维导图错误信息 */
  mindmapError: string | null;
  /** 点击思维导图分支 */
  onMindmapNodeClick: (path: string[]) => void;
  /** 全屏查看思维导图 */
  onMindmapFullscreen?: () => void;
}

/**
 * 右栏 — Studio 工具网格 + 思维导图（inline）+ 笔记列表
 */
export default function StudioPanel({
  notes,
  onToolClick,
  onNoteClick,
  onDeleteNote,
  mindmapContent,
  generatingMindmap,
  mindmapError,
  onMindmapNodeClick,
  onMindmapFullscreen,
}: StudioPanelProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const downloadAsFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Studio 工具网格（固定不动） */}
      <div className="shrink-0">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Studio</h3>
        <div className="grid grid-cols-3 gap-2">
          {STUDIO_TOOLS.map((tool) => (
            <button
              key={tool.id}
              title={tool.description}
              onClick={() => onToolClick(tool.id)}
              className="flex flex-col items-center justify-center rounded-lg border border-gray-200 bg-white p-3 transition-colors hover:border-blue-300 hover:bg-blue-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-blue-900/20"
            >
              <span className="text-xl">{tool.emoji}</span>
              <span className="mt-1 text-xs text-gray-600 dark:text-gray-400">{tool.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 可滚动内容区：思维导图 + 笔记 */}
      <div className="flex-1 overflow-y-auto min-h-0 space-y-5 mt-5">
        {generatingMindmap && (
          <div className="flex items-center justify-center py-6">
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              正在生成思维导图…
            </div>
          </div>
        )}

        {mindmapError && (
          <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
            {mindmapError}
          </div>
        )}

        {mindmapContent && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">思维导图</h3>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 dark:text-gray-500">点击分支分析</span>
                {onMindmapFullscreen && (
                  <button
                    onClick={onMindmapFullscreen}
                    className="text-gray-400 hover:text-blue-600 transition-colors dark:text-gray-500 dark:hover:text-blue-400"
                    title="全屏查看"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
            <div className="rounded-md border border-gray-200 bg-gray-50 p-2 overflow-x-auto text-xs dark:border-gray-700 dark:bg-gray-950">
              <MindmapView
                content={mindmapContent}
                onNodeClick={onMindmapNodeClick}
              />
            </div>
          </div>
        )}

        {/* 笔记列表 */}
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">笔记</h3>
          {notes.length === 0 ? (
            <p className="text-xs text-gray-400 dark:text-gray-500 text-center py-8">
              暂无笔记<br />
              在对话或 Studio 中点击"保存到笔记"添加
            </p>
          ) : (
            <div className="space-y-2">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="group relative rounded-md border border-gray-200 bg-white transition-colors hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600"
                >
                  <button
                    onClick={() => onNoteClick(note)}
                    className="w-full p-3 text-left"
                  >
                    <p className="line-clamp-3 text-xs text-gray-700 leading-relaxed dark:text-gray-300">
                      {note.content}
                    </p>
                    <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                      {new Date(note.createdAt).toLocaleDateString('zh-CN')}
                    </p>
                  </button>

                  <div className="absolute right-1 top-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadAsFile(note.content, `笔记-${new Date(note.createdAt).toISOString().slice(0, 10)}.md`);
                      }}
                      className="rounded p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:text-gray-500 dark:hover:text-blue-400 dark:hover:bg-blue-900/20"
                      title="导出为 Markdown"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    </button>
                    {confirmDeleteId === note.id ? (
                      <div className="flex gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteNote(note.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded bg-red-500 px-1.5 py-0.5 text-xs text-white hover:bg-red-600"
                        >
                          确认
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteId(null);
                          }}
                          className="rounded bg-gray-200 px-1.5 py-0.5 text-xs text-gray-600 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600"
                        >
                          取消
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteId(note.id);
                        }}
                        className="rounded p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:text-gray-500 dark:hover:text-red-400 dark:hover:bg-red-900/20"
                        title="删除笔记"
                      >
                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
