import type { Source } from '@/types';
import type { ApiConfig } from '@/services/ai';

export type StudioToolType =
  | 'mindmap'
  | 'report'
  | 'flashcard'
  | 'quiz'
  | 'slides'
  | 'infographic'
  | 'table';

/** Studio 工具定义 */
export interface StudioToolDef {
  id: StudioToolType;
  label: string;
  emoji: string;
  description: string;
}

export const STUDIO_TOOLS: StudioToolDef[] = [
  { id: 'mindmap', label: '思维导图', emoji: '🧠', description: '生成层级结构导图' },
  { id: 'report', label: '报告', emoji: '📄', description: '生成结构化长文' },
  { id: 'flashcard', label: '闪卡', emoji: '🃏', description: '生成问答卡片' },
  { id: 'quiz', label: '测验', emoji: '✍️', description: '生成选择题' },
  { id: 'slides', label: '文稿', emoji: '📽️', description: '生成演示文稿' },
  { id: 'infographic', label: '信息图', emoji: '📊', description: '生成可视化图表' },
  { id: 'table', label: '表格', emoji: '🗂️', description: '生成结构化表格' },
];

/** 每种工具的 system prompt 模板 */
function buildToolPrompt(toolType: StudioToolType): string {
  const prompts: Record<StudioToolType, string> = {
    mindmap:
      '## 角色\n你是一名知识结构化专家，擅长从复杂信息中提取核心脉络。\n\n' +
      '## 任务\n基于提供的来源内容，生成一个层级清晰的思维导图。\n\n' +
      '## 输出格式\n' +
      '只使用 Markdown 无序列表符号 - ，每层缩进 4 个空格。不要输出代码块标记（```）或其他文字。\n\n' +
      '## 结构要求\n' +
      '- 第一行为中心主题（用 2-6 字概括全文核心）\n' +
      '- 第二层为 3-6 个主要分支（覆盖全文核心论点的不同维度）\n' +
      '- 第三层为每个分支的细分要点（2-4 个）\n' +
      '- 第四层为具体论据或示例（仅在必要时）\n' +
      '- 总层级不超过 4 层\n\n' +
      '## 示例格式\n' +
      '- 中心主题\n' +
      '    - 主要分支1\n' +
      '        - 细分要点1.1\n' +
      '            - 具体论据\n' +
      '        - 细分要点1.2\n' +
      '    - 主要分支2\n' +
      '        - 细分要点2.1\n' +
      '        - 细分要点2.2',

    report:
      '## 角色\n你是一名专业分析师，擅长将复杂信息整理为结构清晰的专业报告。\n\n' +
      '## 任务\n基于提供的来源内容，生成一篇深度结构化报告。\n\n' +
      '## 输出格式\n' +
      '使用 Markdown 格式，严格包含以下五个部分，每个部分用 ## 标题分隔：\n\n' +
      '### 1. 摘要（## 摘要）\n' +
      '用 3-5 句话概括全文核心观点和结论，让读者快速掌握要点。\n\n' +
      '### 2. 关键发现（## 关键发现）\n' +
      '列出 3-6 个最重要的核心观点或发现，每点用一句话概括，可附加简要说明。\n\n' +
      '### 3. 详细分析（## 详细分析）\n' +
      '对关键发现逐一展开分析，每点使用 ### 子标题。\n' +
      '包含：背景说明、核心论证、支撑论据。\n\n' +
      '### 4. 对比与讨论（## 对比与讨论）\n' +
      '如果涉及多个来源，对比不同观点和论证角度。\n' +
      '讨论这些观点之间的联系、矛盾或互补之处。\n\n' +
      '### 5. 结论（## 结论）\n' +
      '总结核心价值，指出局限性或待探讨的问题。',

    flashcard:
      '## 角色\n你是一名教学设计师，擅长将知识点转化为高效的问答闪卡。\n\n' +
      '## 任务\n基于来源内容，生成 10-15 张问答闪卡，覆盖内容的核心知识点。\n\n' +
      '## 设计要求\n' +
      '- 问题清晰具体，能够准确测试理解程度\n' +
      '- 答案简洁准确，每张答案不超过 100 字\n' +
      '- 难度分布：约 30% 基础概念、40% 理解分析、30% 综合应用\n' +
      '- 避免简单定义类问题（如"X是什么"），应侧重理解和应用\n' +
      '- 覆盖来源中最重要的 10-15 个知识点\n\n' +
      '## 输出格式\n' +
      '输出严格 JSON 数组格式，不要包含其他文字：\n' +
      '[{"q": "问题（20字以内）", "a": "答案（100字以内）"}]',

    quiz:
      '## 角色\n你是一名考试命题专家，擅长根据教材内容设计高质量选择题。\n\n' +
      '## 任务\n基于来源内容，生成 5 道选择题，测试对核心内容的理解。\n\n' +
      '## 设计要求\n' +
      '- 每道题有 4 个选项（A/B/C/D）\n' +
      '- 正确答案仅有一个\n' +
      '- 干扰项要有迷惑性，不是明显错误\n' +
      '- 题目考察理解和分析能力，而非简单记忆\n' +
      '- 每道题覆盖一个不同的核心知识点\n\n' +
      '## 输出格式\n' +
      '输出严格 JSON 数组格式，不要包含其他文字：\n' +
      '[{"question": "题目", "options": ["A选项", "B选项", "C选项", "D选项"], "answer": 0}]',

    slides:
      '## 角色\n你是一名演讲文稿设计师，擅长将信息组织为有说服力的幻灯片。\n\n' +
      '## 任务\n基于来源内容，生成 5-8 页幻灯片内容，形成一个完整的叙事结构。\n\n' +
      '## 结构要求\n' +
      '第1页：标题页（点明主题和核心主张）\n' +
      '第2页：概述/大纲（列出要讨论的主要议题）\n' +
      '第3-6页：核心内容（每页一个主要观点，配要点说明）\n' +
      '最后1页：总结/结论（呼应开头，给出核心结论或行动建议）\n\n' +
      '## 输出格式\n' +
      '输出严格 JSON 数组格式，不要包含其他文字：\n' +
      '[{"title": "页面标题（15字以内）", "content": "要点列表（用换行分隔，每行一个要点，20字以内）"}]',

    infographic:
      '## 角色\n你是一名数据可视化设计师，擅长从文本中提取关键数据并转化为直观的信息图。\n\n' +
      '## 任务\n基于来源内容，提取 6-10 个最重要的数据点和事实，形成信息图。\n\n' +
      '## 设计要求\n' +
      '- 每个数据项独立且有信息量，不重复\n' +
      '- 数据项可以是：统计数据、对比数据、关键比例、时间节点、重要排名\n' +
      '- 覆盖来源中最有冲击力和信息量的数据\n' +
      '- 如果来源中缺少数值数据，提取结构化的概念性要点\n\n' +
      '## 输出格式\n' +
      '输出严格 JSON 数组格式，不要包含其他文字：\n' +
      '[{"label": "数据项名称（10字以内）", "value": "数值或关键描述（20字以内）", "icon": "📊"}]',

    table:
      '## 角色\n你是一名数据分析师，擅长从文本中提取结构化数据并组织为表格。\n\n' +
      '## 任务\n基于来源内容，提取可对比、可分类的结构化数据，生成表格。\n\n' +
      '## 设计要求\n' +
      '- 列头（headers）3-5 列，每列有清晰的含义\n' +
      '- 数据行 4-8 行，每行代表一个独立条目\n' +
      '- 数据之间应有对比或分类关系\n' +
      '- 适合表格呈现的数据类型：时间线、对比分析、分类汇总、特征对照\n' +
      '- 如果来源内容不适合表格形式，调整为概念分类表\n\n' +
      '## 输出格式\n' +
      '输出严格 JSON 对象格式，不要包含其他文字：\n' +
      '{"headers": ["维度1", "维度2", "维度3"], "rows": [["条目1-值1", "条目1-值2", "条目1-值3"]]}',
  };

  return prompts[toolType];
}

/** 构建包含来源的 system prompt */
function buildSourcesContext(sources: Source[]): string {
  return sources
    .map(
      (s, i) =>
        `[来源 ${i + 1}: ${s.filename}]\n${s.chunks.map((c) => c.text).join('\n')}`,
    )
    .join('\n\n');
}

/** 各工具推荐的 temperature 和 max_tokens */
const TOOL_PARAMS: Record<StudioToolType, { temp: number; maxTokens: number }> = {
  mindmap:    { temp: 0.5, maxTokens: 2048 },
  report:     { temp: 0.7, maxTokens: 4096 },
  flashcard:  { temp: 0.5, maxTokens: 2048 },
  quiz:       { temp: 0.5, maxTokens: 2048 },
  slides:     { temp: 0.7, maxTokens: 2048 },
  infographic:{ temp: 0.5, maxTokens: 2048 },
  table:      { temp: 0.3, maxTokens: 2048 },
};

/** 总字符数超过此值则启用两阶段处理 */
const SUMMARIZE_THRESHOLD = 10_000;

/** 每次浓缩请求处理的最大字符数 */
const CHUNK_MAX_CHARS = 8_000;

/** 浓缩结果的缓存 */
let summaryCacheKey = '';
let summaryCacheResult = '';

/**
 * 调用 AI 获取回复（通用方法）
 */
async function callAI(
  apiConfig: ApiConfig,
  systemPrompt: string,
  userMessage: string,
  temperature: number,
  maxTokens: number,
): Promise<string> {
  const url = `${apiConfig.baseUrl.replace(/\/+$/, '')}/v1/chat/completions`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiConfig.apiKey}`,
    },
    body: JSON.stringify({
      model: apiConfig.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '无响应体');
    throw new Error(`API 返回错误 (${response.status}): ${errorBody}`);
  }

  const data = await response.json();

  if (!data.choices?.[0]?.message?.content) {
    throw new Error('API 返回格式异常');
  }

  return data.choices[0].message.content as string;
}

/**
 * 第一阶段：浓缩来源内容
 * 将来源按章节/块切分，分批让 AI 浓缩，再合并为精简版
 */
async function summarizeSources(
  sources: Source[],
  apiConfig: ApiConfig,
): Promise<string> {
  // 生成缓存 key
  const cacheKey = sources.map((s) => `${s.id}:${s.textLength}`).join('|');
  if (cacheKey === summaryCacheKey && summaryCacheResult) {
    return summaryCacheResult;
  }

  // 将所有 chunks 拍平为列表
  const allChunks: { sourceIndex: number; chunkTitle: string; text: string }[] = [];
  for (let si = 0; si < sources.length; si++) {
    for (const chunk of sources[si].chunks) {
      allChunks.push({ sourceIndex: si, chunkTitle: chunk.title, text: chunk.text });
    }
  }

  // 分批：每批不超过 CHUNK_MAX_CHARS
  const batches: { sourceIndex: number; chunkTitle: string; text: string }[][] = [];
  let currentBatch: typeof allChunks = [];
  let currentSize = 0;

  for (const item of allChunks) {
    if (currentSize + item.text.length > CHUNK_MAX_CHARS && currentBatch.length > 0) {
      batches.push(currentBatch);
      currentBatch = [];
      currentSize = 0;
    }
    currentBatch.push(item);
    currentSize += item.text.length;
  }
  if (currentBatch.length > 0) {
    batches.push(currentBatch);
  }

  // 如果只有一批且内容很短，说明不需要浓缩
  if (batches.length <= 1 && allChunks.reduce((s, c) => s + c.text.length, 0) <= SUMMARIZE_THRESHOLD) {
    summaryCacheKey = cacheKey;
    summaryCacheResult = buildSourcesContext(sources);
    return summaryCacheResult;
  }

  // 对每批进行浓缩
  const summaryParts: string[] = [];

  for (let bi = 0; bi < batches.length; bi++) {
    const batch = batches[bi];
    const batchText = batch
      .map((item) => `[${sources[item.sourceIndex].filename} / ${item.chunkTitle}]\n${item.text}`)
      .join('\n\n---\n\n');

    const prompt =
      '## 角色\n你是一名信息提炼专家，擅长从长文本中提取关键信息，保留精华、去除冗余。\n\n' +
      '## 任务\n以下是某份资料的部分内容，请提炼出核心要点。\n\n' +
      '## 要求\n' +
      '- 保留所有关键论点、核心论据和重要数据\n' +
      '- 去除冗余表述、重复内容、长篇举例\n' +
      '- 保持原有的逻辑结构和论证顺序\n' +
      '- 用简洁的语言分点概括\n' +
      '- 输出长度控制在原文的 20-30%\n' +
      '- 使用中文回复\n\n' +
      '---待浓缩内容（第 ' + (bi + 1) + '/' + batches.length + ' 批）---\n' +
      batchText +
      '\n---结束---';

    const result = await callAI(apiConfig, prompt, '请浓缩以上内容，保留所有核心信息。', 0.3, 4096);
    summaryParts.push(`[来源摘要 第${bi + 1}部分]\n${result}`);
  }

  const combined = summaryParts.join('\n\n');

  // 写入缓存
  summaryCacheKey = cacheKey;
  summaryCacheResult = combined;

  return combined;
}

/**
 * 调用 AI 生成 Studio 内容
 * 自动判断是否需要两阶段处理：
 *   来源内容 < 1万字 → 直接生成
 *   来源内容 > 1万字 → 先浓缩再生成
 */
export async function generateStudioContent(
  toolType: StudioToolType,
  sources: Source[],
  apiConfig: ApiConfig,
): Promise<string> {
  const totalChars = sources.reduce((s, src) => s + src.textLength, 0);
  const params = TOOL_PARAMS[toolType];

  // 判断是否需要两阶段处理
  let sourceContext: string;
  if (totalChars > SUMMARIZE_THRESHOLD) {
    sourceContext = await summarizeSources(sources, apiConfig);
  } else {
    sourceContext = buildSourcesContext(sources);
  }

  const systemPrompt =
    buildToolPrompt(toolType) +
    '\n\n---来源内容---\n' +
    sourceContext +
    '\n---来源结束---';

  const userMsg = toolType === 'mindmap'
    ? '请根据以上来源内容，按照要求的格式生成思维导图'
    : '请根据以上来源内容，生成相关内容';

  return callAI(apiConfig, systemPrompt, userMsg, params.temp, params.maxTokens);
}
