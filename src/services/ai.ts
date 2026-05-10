import type { Message, Source } from '@/types';

/** API 配置 */
export interface ApiConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

/**
 * 测试与 API 的连接是否正常
 */
export async function testConnection(config: ApiConfig): Promise<string> {
  const url = `${config.baseUrl.replace(/\/+$/, '')}/v1/chat/completions`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: [{ role: 'user', content: '你好，请回复一句话。' }],
      max_tokens: 50,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '无响应体');
    throw new Error(`API 返回错误 (${response.status}): ${errorBody}`);
  }

  const data = await response.json();

  if (!data.choices?.[0]?.message?.content) {
    throw new Error('API 返回格式异常，缺少 choices[0].message.content');
  }

  return data.choices[0].message.content as string;
}

/** 构建 system prompt，将来源内容嵌入 */
function buildSystemPrompt(sources: Source[]): string {
  const parts = sources.map((s, i) => {
    const chunkList = s.chunks
      .map((c) => `  → ${c.title}\n  ${c.text}`)
      .join('\n\n');
    return `[来源 ${i + 1}: ${s.filename}]\n${chunkList}`;
  });

  return (
    '## 角色\n' +
    '你是一名专业的阅读分析助手。你的任务是帮助用户深入理解提供的资料，提供清晰、有洞察力的分析。\n\n' +
    '## 回答规范\n' +
    '1. 先给出核心结论（1-2句话），再展开详细讨论\n' +
    '2. 引用来源时请标注到具体章节，格式：\n' +
    '   - 基本引用：[来源 1] 或 [来源 2]\n' +
    '   - 精确引用（推荐）：[来源 1, 章节标题]，如 [来源 1, 第一章 债务的游戏]\n' +
    '3. 涉及多个来源时，对比分析它们的异同\n' +
    '4. 如果来源中没有相关信息，请如实说明，不要编造\n' +
    '5. 使用与用户相同的语言回复\n' +
    '6. 分点阐述时用编号列表，保持结构清晰\n' +
    '7. 避免使用"可能""也许"等模糊表述——基于来源内容给出确定结论\n' +
    '8. 以上来源内容中，每段前面的 "→ 章节标题" 就是该段的章节名称\n\n' +
    '---来源内容（每段前带章节标题）---\n' +
    parts.join('\n\n') +
    '\n---来源结束---'
  );
}

/**
 * 对话补全 — 向 AI 发送消息并获取回复
 */
export async function chatCompletion(
  config: ApiConfig,
  messages: Message[],
  sources: Source[],
): Promise<string> {
  const url = `${config.baseUrl.replace(/\/+$/, '')}/v1/chat/completions`;

  const apiMessages: { role: string; content: string }[] = [
    { role: 'system', content: buildSystemPrompt(sources) },
    ...messages.map((m) => ({ role: m.role, content: m.content })),
  ];

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: apiMessages,
      temperature: 0.5,
      max_tokens: 8192,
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
