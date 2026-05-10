import { useState, useRef } from 'react';
import type { Message, Source } from '@/types';
import type { Chunk } from '@/types';

interface MessageBubbleProps {
  message: Message;
  onSaveToNote?: (content: string) => void;
  onCitationClick?: (citation: string) => void;
  selectedSources: Source[];
}

interface SourceMatch {
  source: Source;
  chunk?: Chunk;
}

export default function MessageBubble({
  message,
  onSaveToNote,
  onCitationClick,
  selectedSources,
}: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const [hoverCitation, setHoverCitation] = useState<string | null>(null);
  const hideTimer = useRef<number>(null);

  const findMatch = (citation: string): SourceMatch | null => {
    let source: Source | null = null;
    let chapterRef: string | null = null;

    const fullMatch = citation.match(/来源\s*(\d+)\s*[,，]\s*(.+?)\s*\]/);
    if (fullMatch) {
      const index = parseInt(fullMatch[1], 10) - 1;
      source = selectedSources[index] ?? null;
      chapterRef = fullMatch[2].trim();
    } else {
      const simpleMatch = citation.match(/来源\s*(\d+)/);
      if (simpleMatch) {
        const index = parseInt(simpleMatch[1], 10) - 1;
        source = selectedSources[index] ?? null;
      } else {
        const text = citation.slice(1, -1);
        source = selectedSources.find((s) => s.filename.includes(text)) ?? null;
      }
    }

    if (!source) return null;
    if (!source.chunks || source.chunks.length === 0) return { source, chunk: undefined };

    if (chapterRef) {
      const matched = source.chunks.find(
        (c) => c.title.includes(chapterRef) || chapterRef.includes(c.title),
      );
      return { source, chunk: matched ?? source.chunks[0] };
    }

    return { source, chunk: source.chunks[0] };
  };

  const hoverMatch = hoverCitation ? findMatch(hoverCitation) : null;
  const previewSource = hoverMatch?.source;
  const previewChunk = hoverMatch?.chunk;

  const renderContent = (text: string) => {
    const parts = text.split(/(\[.+?\])/g);
    return parts.map((part, i) => {
      if (part.startsWith('[') && part.endsWith(']')) {
        return (
          <button
            key={i}
            onClick={() => onCitationClick?.(part)}
            onMouseEnter={() => {
              if (hideTimer.current) clearTimeout(hideTimer.current);
              setHoverCitation(part);
            }}
            onMouseLeave={() => {
              hideTimer.current = window.setTimeout(() => setHoverCitation(null), 400);
            }}
            className="inline-block rounded bg-blue-100 dark:bg-blue-900/30 px-1.5 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
          >
            {part}
          </button>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-lg px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? 'bg-blue-600 text-white'
            : 'border border-gray-200 bg-white text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200'
        }`}
      >
        <p className="whitespace-pre-wrap">{renderContent(message.content)}</p>

        {/* 简约来源预览卡片 */}
        {hoverCitation && (
          <div
            onMouseEnter={() => {
              if (hideTimer.current) clearTimeout(hideTimer.current);
              setHoverCitation(hoverCitation);
            }}
            onMouseLeave={() => setHoverCitation(null)}
            className="fixed bottom-4 left-4 z-50 w-80 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-xl"
          >
            <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-700">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 truncate">
                {previewSource?.filename ?? '来源'}
                {previewChunk?.title ? ` · ${previewChunk.title}` : ''}
              </p>
            </div>
            <div className="px-3 py-2 max-h-32 overflow-y-auto">
              {previewChunk?.text?.trim() ? (
                <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed line-clamp-4">
                  {previewChunk.text}
                </p>
              ) : (
                <p className="text-xs text-gray-400 dark:text-gray-500 italic">
                  {previewSource ? '该章节内容为空' : '未找到来源'}
                </p>
              )}
            </div>
          </div>
        )}

        {!isUser && onSaveToNote && (
          <div className="mt-2 flex gap-2 border-t border-gray-100 dark:border-gray-800 pt-2">
            <button
              onClick={() => onSaveToNote(message.content)}
              className="text-xs text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              保存到笔记
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
