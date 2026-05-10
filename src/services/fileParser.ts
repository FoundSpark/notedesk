import * as pdfjs from 'pdfjs-dist';

/** 解析结果 */
export interface ParsedResult {
  filename: string;
  type: 'epub' | 'pdf' | 'txt' | 'md';
  chunks: { index: number; title: string; text: string }[];
  textLength: number;
}

/** 配置 PDF.js 的 worker（使用本地打包版本，无需 CDN） */
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

/**
 * 根据文件扩展名调用对应的解析器
 */
export async function parseFile(file: File): Promise<ParsedResult> {
  const name = file.name.toLowerCase();

  if (name.endsWith('.epub')) {
    return parseEpub(file);
  }
  if (name.endsWith('.pdf')) {
    return parsePdf(file);
  }
  if (name.endsWith('.txt') || name.endsWith('.md')) {
    return parseText(file);
  }

  throw new Error(`不支持的文件格式：${file.name}（仅支持 epub/pdf/txt/md）`);
}

/**
 * 解析 EPUB 文件，按章节分块
 * 使用 epub.js 的 loaded.spine API
 */
async function parseEpub(file: File): Promise<ParsedResult> {
  const ePub = (await import('epubjs')).default;
  const arrayBuffer = await file.arrayBuffer();

  const book = ePub(arrayBuffer);
  await book.ready;

  const spineItems = await book.loaded.spine;

  const chunks: { index: number; title: string; text: string }[] = [];
  let totalLength = 0;

  for (const item of spineItems) {
    const section = book.section(item.index);
    const html = section.render();
    const text = extractTextFromHtml(html);

    if (!text.trim()) continue;

    const title = item.href?.replace(/\.[^.]+$/, '') || `章节 ${chunks.length + 1}`;
    chunks.push({ index: chunks.length, title, text: text.trim() });
    totalLength += text.length;
  }

  book.destroy();

  return {
    filename: file.name,
    type: 'epub',
    chunks,
    textLength: totalLength,
  };
}

/**
 * 解析 PDF 文件，按页分块
 */
async function parsePdf(file: File): Promise<ParsedResult> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;

  const chunks: { index: number; title: string; text: string }[] = [];
  let totalLength = 0;

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .filter((item) => 'str' in item)
      .map((item) => (item as { str: string }).str)
      .join(' ');

    if (!text.trim()) continue;

    chunks.push({
      index: i - 1,
      title: `第 ${i} 页`,
      text: text.trim(),
    });
    totalLength += text.length;
  }

  return {
    filename: file.name,
    type: 'pdf',
    chunks,
    textLength: totalLength,
  };
}

/**
 * 解析 TXT/MD 文件，按段落分块
 */
async function parseText(file: File): Promise<ParsedResult> {
  const text = await file.text();

  // 按双换行分块，每块不超过 5000 字
  const paragraphs = text.split(/\n\s*\n/);
  const MAX_CHUNK_SIZE = 5000;

  const chunks: { index: number; title: string; text: string }[] = [];
  let totalLength = 0;
  let buffer = '';

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;

    if (buffer.length + trimmed.length > MAX_CHUNK_SIZE && buffer.length > 0) {
      chunks.push({
        index: chunks.length,
        title: `段落 ${chunks.length + 1}`,
        text: buffer.trim(),
      });
      totalLength += buffer.length;
      buffer = trimmed;
    } else {
      buffer += (buffer ? '\n\n' : '') + trimmed;
    }
  }

  if (buffer.trim()) {
    chunks.push({
      index: chunks.length,
      title: `段落 ${chunks.length + 1}`,
      text: buffer.trim(),
    });
    totalLength += buffer.length;
  }

  // 如果全文本不分块（很短），也作为一块
  if (chunks.length === 0 && text.trim()) {
    chunks.push({
      index: 0,
      title: '全文',
      text: text.trim(),
    });
    totalLength = text.trim().length;
  }

  const ext = file.name.toLowerCase().endsWith('.md') ? 'md' : 'txt';

  return {
    filename: file.name,
    type: ext,
    chunks,
    textLength: totalLength,
  };
}

/** 从 HTML 片段中提取纯文本 */
function extractTextFromHtml(html: string): string {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
}
