import { useState } from 'react';

/** 思维导图节点 */
interface MindmapNode {
  text: string;
  children: MindmapNode[];
}

/** 解析后的树线 */
interface TreeLine {
  level: number;
  text: string;
}

/** 思维导图属性 */
interface MindmapViewProps {
  content: string;
  /** 点击某个分支时触发，path 为从根到该节点的路径 */
  onNodeClick?: (path: string[]) => void;
}

/**
 * 交互式思维导图
 * 点击 ▶/● 切换展开/折叠，点击节点文本触发分支分析
 * 第一层默认展开，更深层默认折叠
 */
export default function MindmapView({ content, onNodeClick }: MindmapViewProps) {
  const lines = parseMarkdownList(content);
  const tree = buildTree(lines);

  if (tree.length === 0) {
    return (
      <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans dark:text-gray-300">
        {content}
      </pre>
    );
  }

  return (
    <div className="font-sans text-sm leading-relaxed select-none">
      {tree.map((node, i) => (
        <TreeNode key={i} node={node} depth={0} path={[node.text]} onNodeClick={onNodeClick} />
      ))}
    </div>
  );
}

/* ========== 树节点组件 ========== */

/** 单节点组件属性 */
interface TreeNodeProps {
  node: MindmapNode;
  depth: number;
  path: string[];
  onNodeClick?: (path: string[]) => void;
}

/**
 * 单个树节点
 * ▶/● 区域切换展开/折叠，文本区域触发分支分析
 */
function TreeNode({ node, depth, path, onNodeClick }: TreeNodeProps) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children.length > 0;

  return (
    <div>
      <div
        className="flex items-center"
        style={{ paddingLeft: `${depth * 20 + 4}px` }}
      >
        {/* 展开/折叠按钮 */}
        <button
          onClick={() => hasChildren && setExpanded((v) => !v)}
          className="flex shrink-0 items-center justify-center w-5 h-5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title={hasChildren ? (expanded ? '折叠' : '展开') : undefined}
        >
          {hasChildren ? (
            <svg
              className={`h-3 w-3 text-blue-400 transition-transform ${
                expanded ? 'rotate-90' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          ) : (
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-gray-300" />
          )}
        </button>

        {/* 分支分析按钮（点击文本区域） */}
        <button
          onClick={() => onNodeClick?.(path)}
          className="flex-1 min-w-0 text-left py-0.5 px-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
          title="分析此分支"
        >
          <span
            className={
              depth === 0
                ? 'font-semibold text-gray-900 dark:text-gray-100'
                : 'text-gray-700 dark:text-gray-300'
            }
          >
            {node.text}
          </span>
        </button>
      </div>

      {/* 子节点 */}
      {expanded && hasChildren && (
        <div className="ml-2 border-l border-gray-200 pl-[18px] dark:border-gray-700">
          {node.children.map((child, i) => (
            <TreeNode
              key={i}
              node={child}
              depth={depth + 1}
              path={[...path, child.text]}
              onNodeClick={onNodeClick}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ========== 解析函数 ========== */

/**
 * 将 Markdown 列表文本解析为带层级的行
 * 支持：
 * - 代码块标记自动剥离
 * - Tab / 空格混合缩进
 * - 自动检测缩进单位
 */
function parseMarkdownList(text: string): TreeLine[] {
  // 剥离 markdown 代码块标记
  const cleaned = text.replace(/^```[\w-]*\s*$/gm, '').replace(/```$/, '');

  const rawLines = cleaned.split('\n');
  // 将 Tab 转为 4 空格
  const expandedLines = rawLines.map((l) => l.replace(/\t/g, '    '));

  const result: TreeLine[] = [];

  for (const raw of expandedLines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    const indent = raw.length - raw.trimStart().length;

    // 只有当行以列表符号开头时才纳入
    if (!trimmed.match(/^[-*]\s/)) continue;

    const clean = trimmed.replace(/^[-*]\s+/, '').replace(/\*\*/g, '');

    result.push({ level: indent, text: clean });
  }

  if (result.length === 0) return result;

  // 自动检测缩进单位：取所有非零缩进的最小公约风格
  const indents = result
    .map((r) => r.level)
    .filter((v) => v > 0)
    .sort((a, b) => a - b);

  const unit = indents.length > 0 ? gcd(indents[0], ...indents) : 4;
  const base = result[0].level;

  result.forEach((r) => {
    r.level = Math.max(0, Math.round((r.level - base) / unit));
  });

  return result;
}

/** 计算最大公约数 */
function gcd(a: number, ...rest: number[]): number {
  return rest.reduce((acc, v) => {
    while (v) { const t = v; v = acc % v; acc = t; }
    return acc;
  }, a);
}

/**
 * 将扁平的行列表构建为嵌套树
 */
function buildTree(lines: TreeLine[]): MindmapNode[] {
  /** 递归构建子树 */
  function build(
    startIdx: number,
    parentLevel: number,
  ): [MindmapNode[], number] {
    const nodes: MindmapNode[] = [];
    let i = startIdx;

    while (i < lines.length) {
      const line = lines[i];
      if (line.level <= parentLevel) break;

      const node: MindmapNode = { text: line.text, children: [] };
      i++;

      const [children, nextI] = build(i, line.level);
      node.children = children;
      i = nextI;

      nodes.push(node);
    }

    return [nodes, i];
  }

  const [nodes] = build(0, -1);
  return nodes;
}
