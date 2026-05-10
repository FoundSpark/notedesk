import { useState } from 'react';
import type { StudioToolType } from '@/services/studioService';
import MindmapView from './MindmapView';

/** Studio 内容渲染属性 */
interface StudioResultViewProps {
  content: string;
  toolType: StudioToolType;
}

/**
 * Studio 工具生成结果的渲染组件
 * 每种工具类型有专用渲染器
 */
export default function StudioResultView({
  content,
  toolType,
}: StudioResultViewProps) {
  if (toolType === 'mindmap') {
    return <MindmapView content={content} />;
  }

  if (toolType === 'report') {
    return <ReportView content={content} />;
  }

  const parsed = tryParseJson(content);

  if (toolType === 'flashcard' && Array.isArray(parsed)) {
    return <FlashcardView cards={parsed as FlashCard[]} />;
  }

  if (toolType === 'quiz' && Array.isArray(parsed)) {
    return <QuizView questions={parsed as QuizQuestion[]} />;
  }

  if (toolType === 'slides' && Array.isArray(parsed)) {
    return <SlidesView slides={parsed as Slide[]} />;
  }

  if (toolType === 'infographic' && Array.isArray(parsed)) {
    return <InfographicView items={parsed as InfoItem[]} />;
  }

  if (toolType === 'table' && isTableData(parsed)) {
    return <TableView data={parsed} />;
  }

  if (parsed) {
    return (
      <pre className="whitespace-pre-wrap text-xs text-gray-700 font-mono leading-relaxed dark:text-gray-300">
        {JSON.stringify(parsed, null, 2)}
      </pre>
    );
  }

  return (
    <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans leading-relaxed dark:text-gray-300">
      {content}
    </pre>
  );
}

/* ========== 报告渲染（简单 Markdown 预览） ========== */

function ReportView({ content }: { content: string }) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inList = false;

  lines.forEach((line, i) => {
    if (line.startsWith('## ')) {
      inList = false;
      elements.push(
        <h2 key={i} className="mt-6 mb-2 text-base font-bold text-gray-900 dark:text-gray-100 first:mt-0">
          {line.slice(3)}
        </h2>,
      );
    } else if (line.startsWith('### ')) {
      inList = false;
      elements.push(
        <h3 key={i} className="mt-4 mb-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
          {line.slice(4)}
        </h3>,
      );
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      inList = true;
      elements.push(
        <li key={i} className="ml-4 text-sm text-gray-700 leading-relaxed list-disc dark:text-gray-300">
          {renderInline(line.slice(2))}
        </li>,
      );
    } else if (line.trim() === '') {
      inList = false;
      elements.push(<div key={i} className="h-2" />);
    } else if (/^\d+\.\s/.test(line)) {
      inList = false;
      elements.push(
        <li key={i} className="ml-4 text-sm text-gray-700 leading-relaxed list-decimal dark:text-gray-300">
          {renderInline(line.replace(/^\d+\.\s+/, ''))}
        </li>,
      );
    } else {
      if (inList) {
        elements.push(<div key={i} className="h-1" />);
        inList = false;
      }
      elements.push(
        <p key={i} className="text-sm text-gray-700 leading-relaxed dark:text-gray-300">
          {renderInline(line)}
        </p>,
      );
    }
  });

  return <div className="space-y-1">{elements}</div>;
}

/** 渲染行内标记（粗体、引用） */
function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*.+?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
    }
    return <span key={i}>{part}</span>;
  });
}

/* ========== 闪卡渲染 ========== */

interface FlashCard {
  q: string;
  a: string;
}

function FlashcardView({ cards }: { cards: FlashCard[] }) {
  const [flippedIndex, setFlippedIndex] = useState<number | null>(null);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {cards.map((card, i) => {
        const isFlipped = flippedIndex === i;
        return (
          <button
            key={i}
            onClick={() => setFlippedIndex(isFlipped ? null : i)}
            className="min-h-[120px] rounded-lg border border-gray-200 bg-white p-4 text-left shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
          >
            {isFlipped ? (
              <div>
                <span className="inline-block rounded bg-green-100 px-2 py-0.5 text-xs text-green-700 mb-2 dark:bg-green-900/20 dark:text-green-300">答案</span>
                <p className="text-sm text-gray-800 leading-relaxed dark:text-gray-200">{card.a}</p>
              </div>
            ) : (
              <div>
                <span className="inline-block rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-700 mb-2 dark:bg-blue-900/30 dark:text-blue-300">问题</span>
                <p className="text-sm text-gray-800 font-medium leading-relaxed dark:text-gray-200">{card.q}</p>
                <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">点击翻转查看答案</p>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ========== 测验渲染 ========== */

interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
}

function QuizView({ questions }: { questions: QuizQuestion[] }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
  };

  const correctCount = submitted
    ? questions.filter((q, i) => answers[i] === q.answer).length
    : 0;

  return (
    <div className="space-y-6">
      {questions.map((q, qi) => {
        const selected = answers[qi];
        const optionLabels = ['A', 'B', 'C', 'D'];

        return (
          <div key={qi} className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-3">
              {qi + 1}. {q.question}
            </p>
            <div className="space-y-2">
              {q.options.map((opt, oi) => {
                let optionClass = 'border-gray-200 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800';
                if (submitted) {
                  if (oi === q.answer) {
                    optionClass = 'border-green-400 bg-green-50 dark:bg-green-900/20';
                  } else if (oi === selected && oi !== q.answer) {
                    optionClass = 'border-red-400 bg-red-50 dark:bg-red-900/20';
                  } else {
                    optionClass = 'border-gray-100 opacity-60 dark:border-gray-800';
                  }
                } else if (selected === oi) {
                  optionClass = 'border-blue-400 bg-blue-50 dark:bg-blue-900/20';
                }

                return (
                  <button
                    key={oi}
                    disabled={submitted}
                    onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                    className={`w-full flex items-center gap-3 rounded-md border px-3 py-2 text-left text-sm transition-colors ${optionClass}`}
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs font-medium">
                      {optionLabels[oi]}
                    </span>
                    <span className="text-gray-700 dark:text-gray-300">{opt}</span>
                    {submitted && oi === q.answer && (
                      <svg className="ml-auto h-4 w-4 shrink-0 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                    {submitted && oi === selected && oi !== q.answer && (
                      <svg className="ml-auto h-4 w-4 shrink-0 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {!submitted ? (
        <button
          onClick={handleSubmit}
          disabled={Object.keys(answers).length < questions.length}
          className="w-full rounded-md bg-blue-600 py-2 text-sm text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
        >
          {Object.keys(answers).length < questions.length
            ? `请回答全部 ${questions.length} 题`
            : '提交答案'}
        </button>
      ) : (
        <div className="rounded-md bg-blue-50 border border-blue-200 px-4 py-3 text-sm text-blue-800 text-center dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-300">
          答对 {correctCount}/{questions.length} 题
        </div>
      )}
    </div>
  );
}

/* ========== 文稿渲染 ========== */

interface Slide {
  title: string;
  content: string;
}

function SlidesView({ slides }: { slides: Slide[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const slide = slides[currentIndex];

  if (!slide) return null;

  const contentLines = slide.content.split('\n').filter((l) => l.trim());

  return (
    <div>
      {/* 页码 */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {currentIndex + 1} / {slides.length}
        </p>
        <div className="flex gap-1">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === currentIndex ? 'w-4 bg-blue-500' : 'w-1.5 bg-gray-300 dark:bg-gray-600'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 幻灯片内容 */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 min-h-[200px] flex flex-col justify-center dark:border-gray-700 dark:bg-gray-800">
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 text-center">
          {slide.title}
        </h3>
        <ul className="space-y-2">
          {contentLines.map((line, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-gray-700 leading-relaxed dark:text-gray-300">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
              {line.replace(/^[-*]\s*/, '')}
            </li>
          ))}
        </ul>
      </div>

      {/* 翻页按钮 */}
      <div className="flex justify-between mt-3">
        <button
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 transition-colors dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-800"
        >
          上一页
        </button>
        <button
          onClick={() => setCurrentIndex((i) => Math.min(slides.length - 1, i + 1))}
          disabled={currentIndex === slides.length - 1}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 transition-colors dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-800"
        >
          下一页
        </button>
      </div>
    </div>
  );
}

/* ========== 信息图渲染 ========== */

interface InfoItem {
  label: string;
  value: string;
  icon?: string;
}

function InfographicView({ items }: { items: InfoItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map((item, i) => (
        <div key={i} className="rounded-lg border border-gray-200 bg-white p-4 text-center dark:border-gray-700 dark:bg-gray-800">
          {item.icon && <span className="text-2xl block mb-1">{item.icon}</span>}
          <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{item.value}</p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

/* ========== 表格渲染 ========== */

interface TableData {
  headers: string[];
  rows: string[][];
}

function TableView({ data }: { data: TableData }) {
  if (!data.headers || !data.rows || data.rows.length === 0) {
    return <p className="text-sm text-gray-400 dark:text-gray-500">表格数据为空</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr>
            {data.headers.map((h, i) => (
              <th key={i} className="border border-gray-300 bg-gray-50 px-3 py-2 text-left font-medium text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row, ri) => (
            <tr key={ri} className="even:bg-gray-50 dark:even:bg-gray-800">
              {row.map((cell, ci) => (
                <td key={ci} className="border border-gray-200 px-3 py-2 text-gray-600 dark:border-gray-700 dark:text-gray-400">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ========== 工具函数 ========== */

function tryParseJson(text: string): unknown {
  const cleaned = text.replace(/^```(?:json)?\s*|\s*```$/g, '').trim();
  try { return JSON.parse(cleaned); }
  catch { return null; }
}

function isTableData(data: unknown): data is TableData {
  return (
    typeof data === 'object' && data !== null && !Array.isArray(data) &&
    'headers' in data && 'rows' in data
  );
}
