import { useState, useCallback } from 'react';
import { db } from '@/db/db';
import type { Note } from '@/types';

/**
 * 笔记管理 hook
 * 封装 CRUD 操作和状态
 */
export function useNotes(notebookId: string | undefined) {
  const [notes, setNotes] = useState<Note[]>([]);

  /** 从 IndexedDB 加载笔记 */
  const loadNotes = useCallback(async () => {
    if (!notebookId) return;
    const result = await db.notes.where('notebookId').equals(notebookId).toArray();
    setNotes(result);
  }, [notebookId]);

  /** 保存新笔记 */
  const saveNote = useCallback(
    async (content: string) => {
      if (!notebookId) return;
      const now = new Date().toISOString();
      const note: Note = {
        id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        notebookId,
        content,
        createdAt: now,
        updatedAt: now,
      };
      await db.notes.add(note);
      setNotes((prev) => [...prev, note]);
    },
    [notebookId],
  );

  /** 编辑笔记 */
  const editNote = useCallback(async (noteId: string, content: string) => {
    const now = new Date().toISOString();
    await db.notes.update(noteId, { content, updatedAt: now });
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId ? { ...n, content, updatedAt: now } : n,
      ),
    );
  }, []);

  /** 删除笔记 */
  const deleteNote = useCallback(async (noteId: string) => {
    await db.notes.delete(noteId);
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  }, []);

  return { notes, setNotes, loadNotes, saveNote, editNote, deleteNote };
}
