import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '@/db/db';
import type { Notebook, Note, Source } from '@/types';
import type { StudioToolType } from '@/services/studioService';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useSourceStore } from '@/stores/useSourceStore';
import { useChatStore } from '@/stores/useChatStore';
import { useMindmapStore } from '@/stores/useMindmapStore';
import { useNotes } from '@/hooks/useNotes';
import SourcePanel from '@/components/notebook/SourcePanel';
import ChatPanel from '@/components/notebook/ChatPanel';
import StudioPanel from '@/components/notebook/StudioPanel';
import MobileTabBar from '@/components/notebook/MobileTabBar';
import type { MobileTab } from '@/components/notebook/MobileTabBar';
import PasteSourceDialog from '@/components/notebook/PasteSourceDialog';
import StudioDialog from '@/components/notebook/StudioDialog';
import NoteEditDialog from '@/components/notebook/NoteEditDialog';
import MindmapView from '@/components/notebook/MindmapView';

/**
 * 笔记本详情页 — 三栏布局
 * 桌面端（>= lg）三栏并排；移动端底部 Tab 切换单栏
 */
export default function NotebookPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [notebook, setNotebook] = useState<Notebook | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [studioTool, setStudioTool] = useState<StudioToolType | null>(null);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  /** 是否全屏查看思维导图 */
  const [mindmapFullscreen, setMindmapFullscreen] = useState(false);
  /** 移动端当前 Tab */
  const [mobileTab, setMobileTab] = useState<MobileTab>('chat');
  /** 当前高亮的来源 ID（点击引用标签时设置） */
  const [highlightedSourceId, setHighlightedSourceId] = useState<string | null>(null);

  /** 面板宽度拖拽 */
  const [panelWidths, setPanelWidths] = useState({ left: 256, right: 256 });
  const [dragging, setDragging] = useState<'left' | 'right' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  /** 拖拽开始 */
  const handleDragStart = useCallback((side: 'left' | 'right') => (e: React.MouseEvent) => {
    e.preventDefault();
    setDragging(side);
  }, []);

  /** 拖拽过程中更新宽度 */
  useEffect(() => {
    if (!dragging) return;

    const handleMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const containerWidth = rect.width;

      if (dragging === 'left') {
        const newWidth = Math.max(160, Math.min(containerWidth * 0.4, e.clientX - rect.left));
        setPanelWidths((prev) => ({ ...prev, left: Math.round(newWidth) }));
      } else {
        const newWidth = Math.max(160, Math.min(containerWidth * 0.4, rect.right - e.clientX));
        setPanelWidths((prev) => ({ ...prev, right: Math.round(newWidth) }));
      }
    };

    const handleUp = () => setDragging(null);

    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    return () => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [dragging]);

  const { notes, loadNotes, saveNote, editNote, deleteNote } = useNotes(id);
  const { apiConfig } = useSettingsStore();
  const { content: mindmapContent, isGenerating: generatingMindmap, error: mindmapError, load: loadMindmap, generate: generateMindmap } = useMindmapStore();

  const {
    sources,
    selectedIds,
    searchQuery,
    fetchSources,
    addPasteSource,
    addFileSource,
    removeSource,
    toggleSource,
    setSearchQuery: setSourceSearch,
  } = useSourceStore();

  const { messages, isSending, error, sendMessage, clearMessages, loadChat } =
    useChatStore();

  /** 加载笔记本、来源、笔记和对话历史 */
  useEffect(() => {
    if (!id) {
      navigate('/', { replace: true });
      return;
    }
    db.notebooks.get(id).then((nb) => {
      if (!nb) {
        navigate('/', { replace: true });
        return;
      }
      setNotebook(nb);
    });
    fetchSources(id);
    loadChat(id);
    loadNotes();
    loadMindmap(id);
  }, [id, navigate, fetchSources, loadChat, loadNotes, loadMindmap]);

  /** 全屏模式下按浏览器返回 → 关闭全屏而不是离开页面 */
  useEffect(() => {
    const handlePop = () => {
      if (mindmapFullscreen) {
        window.history.pushState({ fullscreen: true }, '');
        setMindmapFullscreen(false);
      }
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [mindmapFullscreen]);

  /** 当前选中的来源列表 */
  const selectedSources: Source[] = sources.filter((s) =>
    selectedIds.has(s.id),
  );

  /** 发送消息 */
  const handleSend = useCallback(
    (content: string) => {
      if (!apiConfig.apiKey) {
        alert('请先在设置页配置 API');
        return;
      }
      sendMessage(content, selectedSources, apiConfig);
    },
    [sendMessage, selectedSources, apiConfig],
  );

  /** 点击思维导图节点 → 在聊天中提问分析该分支 */
  const handleMindmapNodeClick = (path: string[]) => {
    if (!apiConfig.apiKey) {
      alert('请先在设置页配置 API');
      return;
    }
    const currentNode = path[path.length - 1];
    const parentNode = path.length > 1 ? path[path.length - 2] : null;
    const prompt = parentNode
      ? `在「${parentNode}」的背景下，详细分析「${currentNode}」这个分支。请引用来源中的具体内容来支撑你的分析。`
      : `请详细分析「${currentNode}」这个主题。请引用来源中的具体内容来支撑你的分析。`;
    sendMessage(prompt, selectedSources, apiConfig);
  };

  /** 点击来源引用标签 → 高亮对应的来源 */
  const handleCitationClick = useCallback((citation: string) => {
    const match = citation.match(/来源\s*(\d+)/);
    if (match) {
      const index = parseInt(match[1], 10) - 1;
      const selected = sources.filter((s) => selectedIds.has(s.id));
      const source = selected[index];
      if (source) {
        setHighlightedSourceId(source.id);
        setMobileTab('sources');
        setTimeout(() => setHighlightedSourceId(null), 3000);
        return;
      }
    }
    const text = citation.slice(1, -1);
    const byName = sources.find((s) => s.filename.includes(text));
    if (byName) {
      setHighlightedSourceId(byName.id);
      setMobileTab('sources');
      setTimeout(() => setHighlightedSourceId(null), 3000);
    }
  }, [sources, selectedIds]);

  /** 处理 Studio 工具点击：思维导图 inline 生成，其他工具走弹窗 */
  const handleToolClick = (toolType: StudioToolType) => {
    if (toolType === 'mindmap') {
      if (!apiConfig.apiKey) {
        alert('请先在设置页配置 API');
        return;
      }
      generateMindmap(id!, selectedSources, apiConfig);
    } else {
      setStudioTool(toolType);
    }
  };

  if (!notebook) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-gray-400 dark:text-gray-500">加载中…</p>
      </div>
    );
  }

  return (
    <>
      <div ref={containerRef} className="flex h-[calc(100vh-3.5rem)] gap-0 pb-14 lg:pb-0">
        {/* 左栏 — 来源 */}
        <div
          className={`${mobileTab === 'sources' ? 'flex' : 'hidden'} lg:flex shrink-0 bg-white dark:bg-gray-900 flex-col overflow-hidden`}
          style={{ width: mobileTab === 'sources' ? '100%' : panelWidths.left }}
        >
          <div className="flex-1 p-4 flex flex-col min-h-0 overflow-hidden">
            <SourcePanel
              sources={sources}
              selectedIds={selectedIds}
              searchQuery={searchQuery}
              notebookId={id!}
              onToggle={toggleSource}
              onRemove={removeSource}
              onSearchChange={setSourceSearch}
              onPasteClick={() => setPasteOpen(true)}
              onFileParsed={(result, nid) => addFileSource(nid, result)}
              highlightedSourceId={highlightedSourceId}
            />
          </div>
        </div>

        {/* 左-中 分割手柄 */}
        <div
          onMouseDown={handleDragStart('left')}
          className="hidden lg:flex w-1.5 shrink-0 cursor-col-resize items-center justify-center bg-transparent hover:bg-blue-200 dark:hover:bg-blue-800 active:bg-blue-300 dark:active:bg-blue-700 transition-colors group"
        >
          <div className="h-8 w-0.5 rounded-full bg-gray-300 dark:bg-gray-600 group-hover:bg-blue-400 dark:group-hover:bg-blue-500 transition-colors" />
        </div>

        {/* 中栏 — 对话 */}
        <div
          className={`${mobileTab === 'chat' ? 'flex' : 'hidden'} lg:flex flex-1 flex-col bg-white dark:bg-gray-900 min-w-0 overflow-hidden`}
        >
          <div className="shrink-0 border-b border-gray-100 dark:border-gray-800 py-3 px-4 lg:px-6">
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/')}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <span className="text-lg">{notebook.emoji}</span>
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 truncate">
                {notebook.title}
              </h2>
            </div>
          </div>
          <div className="flex-1 flex flex-col px-4 lg:px-6 min-h-0">
            <ChatPanel
              messages={messages}
              isSending={isSending}
              error={error}
              selectedSources={selectedSources}
              onSend={handleSend}
              onClear={clearMessages}
              onSaveToNote={saveNote}
              onCitationClick={handleCitationClick}
            />
          </div>
        </div>

        {/* 中-右 分割手柄 */}
        <div
          onMouseDown={handleDragStart('right')}
          className="hidden lg:flex w-1.5 shrink-0 cursor-col-resize items-center justify-center bg-transparent hover:bg-blue-200 dark:hover:bg-blue-800 active:bg-blue-300 dark:active:bg-blue-700 transition-colors group"
        >
          <div className="h-8 w-0.5 rounded-full bg-gray-300 dark:bg-gray-600 group-hover:bg-blue-400 dark:group-hover:bg-blue-500 transition-colors" />
        </div>

        {/* 右栏 — Studio + 笔记 */}
        <div
          className={`${mobileTab === 'studio' ? 'flex' : 'hidden'} lg:flex shrink-0 bg-white dark:bg-gray-900 flex-col overflow-hidden`}
          style={{ width: mobileTab === 'studio' ? '100%' : panelWidths.right }}
        >
          <div className="flex-1 p-4 flex flex-col min-h-0 overflow-hidden">
            <StudioPanel
              notes={notes}
              onToolClick={handleToolClick}
              onNoteClick={setEditingNote}
              onDeleteNote={deleteNote}
              mindmapContent={mindmapContent}
              generatingMindmap={generatingMindmap}
              mindmapError={mindmapError}
              onMindmapNodeClick={handleMindmapNodeClick}
              onMindmapFullscreen={() => {
              setMindmapFullscreen(true);
              window.history.pushState({ fullscreen: true }, '');
            }}
            />
          </div>
        </div>
      </div>

      {/* 移动端底部 Tab 栏 */}
      <MobileTabBar activeTab={mobileTab} onTabChange={setMobileTab} />

      {/* Studio 生成弹窗（思维导图除外，直接 inline 生成） */}
      <StudioDialog
        key={studioTool ?? 'none'}
        toolType={studioTool}
        sources={selectedSources}
        apiConfig={apiConfig}
        notes={notes}
        onClose={() => setStudioTool(null)}
        onSave={saveNote}
      />

      {/* 笔记编辑弹窗 */}
      <NoteEditDialog
        key={editingNote?.id ?? 'none'}
        note={editingNote}
        onClose={() => setEditingNote(null)}
        onSave={editNote}
      />

      {/* 思维导图全屏预览 */}
      {mindmapFullscreen && mindmapContent && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white dark:bg-gray-900">
          {/* 顶栏 */}
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 px-6 py-3 shrink-0">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              {notebook.emoji} {notebook.title} — 思维导图
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400 dark:text-gray-500">点击分支可进行深度分析</span>
              <button
                onClick={() => {
                  const blob = new Blob([mindmapContent], { type: 'text/markdown;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${notebook.title}-思维导图.md`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="rounded-md bg-gray-100 dark:bg-gray-800 px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                title="导出为 Markdown"
              >
                导出
              </button>
              <button
                onClick={() => setMindmapFullscreen(false)}
                className="rounded-md bg-gray-100 dark:bg-gray-800 px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                关闭全屏
              </button>
            </div>
          </div>
          {/* 内容区 — 全屏展示思维导图 */}
          <div className="flex-1 overflow-auto p-8">
            <div className="max-w-4xl mx-auto">
              <MindmapView
                content={mindmapContent}
                onNodeClick={handleMindmapNodeClick}
              />
            </div>
          </div>
        </div>
      )}

      {/* 粘贴来源弹窗 */}
      <PasteSourceDialog
        open={pasteOpen}
        onClose={() => setPasteOpen(false)}
        onConfirm={(content) => {
          if (id) addPasteSource(id, content);
        }}
      />
    </>
  );
}
