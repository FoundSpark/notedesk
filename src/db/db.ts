import Dexie, { type Table } from 'dexie';
import type { Notebook, Source, Chat, Note } from '@/types';

/**
 * NoteDesk 的 IndexedDB 数据库
 * 使用 Dexie.js 封装，每个实体一张表
 */
class NoteDeskDB extends Dexie {
  notebooks!: Table<Notebook, string>;
  sources!: Table<Source, string>;
  chats!: Table<Chat, string>;
  notes!: Table<Note, string>;

  constructor() {
    super('NoteDeskDB');

    this.version(1).stores({
      notebooks: 'id, title, createdAt, updatedAt',
      sources: 'id, notebookId, filename, type, addedAt',
      chats: 'id, notebookId',
      notes: 'id, notebookId, createdAt, updatedAt',
    });
  }
}

export const db = new NoteDeskDB();
