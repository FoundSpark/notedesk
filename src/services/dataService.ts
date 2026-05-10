import { db } from '@/db/db';
import { STORAGE_KEY_API_CONFIG } from '@/utils/constants';
import type { Notebook, Source, Chat, Note } from '@/types';

/** 导出数据包的版本号 */
const EXPORT_VERSION = 1;

/** 导出数据包结构 */
export interface ExportPackage {
  version: number;
  exportedAt: string;
  summary: {
    notebooks: number;
    sources: number;
    chats: number;
    notes: number;
  };
  data: {
    notebooks: Notebook[];
    sources: Source[];
    chats: Chat[];
    notes: Note[];
    settings: Record<string, unknown>;
  };
}

/** 导入操作结果 */
export interface ImportResult {
  success: boolean;
  message: string;
}

/**
 * 从 IndexedDB 和 localStorage 导出全部数据
 */
export async function exportData(): Promise<ExportPackage> {
  const [notebooks, sources, chats, notes] = await Promise.all([
    db.notebooks.toArray(),
    db.sources.toArray(),
    db.chats.toArray(),
    db.notes.toArray(),
  ]);

  let settings: Record<string, unknown> = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY_API_CONFIG);
    if (raw) {
      settings = JSON.parse(raw) as Record<string, unknown>;
    }
  } catch {
    // localStorage 解析失败时保持空对象
  }

  return {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    summary: {
      notebooks: notebooks.length,
      sources: sources.length,
      chats: chats.length,
      notes: notes.length,
    },
    data: { notebooks, sources, chats, notes, settings },
  };
}

/**
 * 验证导入数据包的结构是否正确
 */
function isValidExport(obj: unknown): obj is ExportPackage {
  if (typeof obj !== 'object' || obj === null) return false;
  const pkg = obj as Record<string, unknown>;
  if (pkg.version !== EXPORT_VERSION) return false;
  if (typeof pkg.data !== 'object' || pkg.data === null) return false;
  const d = pkg.data as Record<string, unknown>;
  return (
    Array.isArray(d.notebooks) &&
    Array.isArray(d.sources) &&
    Array.isArray(d.chats) &&
    Array.isArray(d.notes)
  );
}

/**
 * 从 JSON 字符串导入数据恢复
 * 先清空现有数据，再写入备份数据
 */
export async function importData(jsonStr: string): Promise<ImportResult> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    return { success: false, message: '文件格式无效，无法解析 JSON' };
  }

  if (!isValidExport(parsed)) {
    return {
      success: false,
      message: `数据包格式不兼容（版本号: ${EXPORT_VERSION}），请确认选择了正确的备份文件`,
    };
  }

  const { data } = parsed;

  try {
    // 先清空所有旧数据，再写入备份
    await Promise.all([
      db.notebooks.clear(),
      db.sources.clear(),
      db.chats.clear(),
      db.notes.clear(),
    ]);

    const writes: Promise<unknown>[] = [];
    if (data.notebooks.length > 0) writes.push(db.notebooks.bulkAdd(data.notebooks));
    if (data.sources.length > 0) writes.push(db.sources.bulkAdd(data.sources));
    if (data.chats.length > 0) writes.push(db.chats.bulkAdd(data.chats));
    if (data.notes.length > 0) writes.push(db.notes.bulkAdd(data.notes));
    await Promise.all(writes);

    // 恢复 API 配置
    if (data.settings && Object.keys(data.settings).length > 0) {
      localStorage.setItem(STORAGE_KEY_API_CONFIG, JSON.stringify(data.settings));
    }

    return { success: true, message: '数据恢复成功' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '写入数据库时出错';
    return { success: false, message: `导入失败：${msg}` };
  }
}
