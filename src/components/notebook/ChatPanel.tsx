import { useState, useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import type { Message, Source } from '@/types';

/** 对话面板属性 */
interface ChatPanelProps {
  messages: Message[];
  isSending: boolean;
  error: string | null;
  selectedSources: Source[];
  onSend: (content: string) => void;
  onClear: () => void;
  onSaveToNote: (content: string) => void;
  onCitationClick?: (citation: string) => void;
}

/**
 * 中栏 — AI 对话面板
 * 消息列表、输入框、来源数量提示
 */
export default function ChatPanel({
  messages,
  isSending,
  error,
  selectedSources,
  onSend,
  onClear,
  onSaveToNote,
  onCitationClick,
}: ChatPanelProps) {
  const [input, setInput] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  /** 新消息时自动滚到底部 */
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  /** 发送消息 */
  const handleSend = () => {
    if (!input.trim() || isSending) return;
    onSend(input.trim());
    setInput('');
  };

  /** Enter 发送（Shift+Enter 换行） */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* 顶栏：来源数量提示 + 清空对话 */}
      <div className="shrink-0 flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {selectedSources.length > 0
            ? `${selectedSources.length} 个来源参与对话`
            : '请先在左栏勾选至少一个来源'}
        </p>
        {messages.length > 0 && (
          <button
            onClick={onClear}
            className="text-xs text-gray-400 dark:text-gray-500 hover:text-red-500 transition-colors"
          >
            清空对话
          </button>
        )}
      </div>

      {/* 消息列表 */}
      <div
        ref={listRef}
        className="flex-1 space-y-4 overflow-y-auto py-4"
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-sm text-gray-400 dark:text-gray-500">
              在左栏勾选来源后，输入问题开始对话
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <MessageBubble
            key={i}
            message={msg}
            selectedSources={selectedSources}
            onSaveToNote={
              msg.role === 'assistant' ? onSaveToNote : undefined
            }
            onCitationClick={msg.role === 'assistant' ? onCitationClick : undefined}
          />
        ))}

        {/* 发送中提示 */}
        {isSending && (
          <div className="flex justify-start">
            <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-500">
              思考中…
            </div>
          </div>
        )}

        {/* 错误提示 */}
        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
            {error}
          </div>
        )}
      </div>

      {/* 输入区 */}
      <div className="shrink-0 border-t border-gray-100 dark:border-gray-800 pt-3">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              selectedSources.length > 0
                ? '输入问题… (Enter 发送，Shift+Enter 换行)'
                : '请先选择来源'
            }
            disabled={selectedSources.length === 0}
            rows={2}
            className="flex-1 resize-none rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:disabled:bg-gray-800"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isSending || selectedSources.length === 0}
            className="self-end rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
          >
            发送
          </button>
        </div>
      </div>
    </div>
  );
}
