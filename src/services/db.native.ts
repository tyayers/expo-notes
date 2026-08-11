import { DEFAULT_CATEGORIES, DEFAULT_TAGS, INITIAL_NOTES } from '@/constants/initialData';
import { Category, Note, NoteFilter, SyncQueueItem, Tag } from '@/types/note';
import * as SQLite from 'expo-sqlite';

let sqliteDb: SQLite.SQLiteDatabase | null = null;

export async function initDatabase(): Promise<void> {
  try {
    sqliteDb = SQLite.openDatabaseSync('notes_app.db');

    await sqliteDb.execAsync(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        color TEXT NOT NULL,
        icon TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS tags (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        category_id TEXT,
        tags_json TEXT NOT NULL DEFAULT '[]',
        is_pinned INTEGER NOT NULL DEFAULT 0,
        is_favorite INTEGER NOT NULL DEFAULT 0,
        is_archived INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        deleted_at INTEGER,
        sync_status TEXT NOT NULL DEFAULT 'synced',
        server_id TEXT,
        source_url TEXT,
        attachments_json TEXT DEFAULT '[]'
      );

      CREATE TABLE IF NOT EXISTS sync_queue (
        id TEXT PRIMARY KEY,
        note_id TEXT NOT NULL,
        action TEXT NOT NULL,
        payload TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );
    `);

    const noteCountResult = await sqliteDb.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM notes');
    if (!noteCountResult || noteCountResult.count === 0) {
      await seedInitialDataNative();
    }
  } catch (error) {
    console.warn('SQLite init failed:', error);
  }
}

async function seedInitialDataNative() {
  if (!sqliteDb) return;

  for (const cat of DEFAULT_CATEGORIES) {
    await sqliteDb.runAsync(
      `INSERT OR REPLACE INTO categories (id, name, color, icon, created_at) VALUES (?, ?, ?, ?, ?)`,
      [cat.id, cat.name, cat.color, cat.icon, cat.createdAt]
    );
  }

  for (const tag of DEFAULT_TAGS) {
    await sqliteDb.runAsync(
      `INSERT OR REPLACE INTO tags (id, name, created_at) VALUES (?, ?, ?)`,
      [tag.id, tag.name, tag.createdAt]
    );
  }

  for (const note of INITIAL_NOTES) {
    await sqliteDb.runAsync(
      `INSERT OR REPLACE INTO notes (
        id, title, content, category_id, tags_json, is_pinned, is_favorite, is_archived,
        created_at, updated_at, sync_status, source_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        note.id,
        note.title,
        note.content,
        note.categoryId || null,
        JSON.stringify(note.tags),
        note.isPinned ? 1 : 0,
        note.isFavorite ? 1 : 0,
        note.isArchived ? 1 : 0,
        note.createdAt,
        note.updatedAt,
        note.syncStatus,
        note.sourceUrl || null,
      ]
    );
  }
}

// ----------------------------------------------------
// NOTES CRUD (NATIVE)
// ----------------------------------------------------

export async function getNotes(filter?: Partial<NoteFilter>): Promise<Note[]> {
  if (!sqliteDb) return [];
  try {
    let query = `SELECT * FROM notes WHERE deleted_at IS NULL`;
    const params: any[] = [];

    if (filter?.isArchived !== undefined) {
      query += ` AND is_archived = ?`;
      params.push(filter.isArchived ? 1 : 0);
    } else {
      query += ` AND is_archived = 0`;
    }

    if (filter?.isFavorite) {
      query += ` AND is_favorite = 1`;
    }

    if (filter?.categoryId) {
      query += ` AND category_id = ?`;
      params.push(filter.categoryId);
    }

    if (filter?.searchQuery && filter.searchQuery.trim().length > 0) {
      query += ` AND (title LIKE ? OR content LIKE ?)`;
      const q = `%${filter.searchQuery.trim()}%`;
      params.push(q, q);
    }

    const sortCol = filter?.sortBy === 'createdAt' ? 'created_at' : filter?.sortBy === 'title' ? 'title' : 'updated_at';
    const sortDir = filter?.sortOrder === 'asc' ? 'ASC' : 'DESC';
    query += ` ORDER BY is_pinned DESC, ${sortCol} ${sortDir}`;

    const rows = await sqliteDb.getAllAsync<any>(query, params);

    let resultNotes: Note[] = rows.map((row) => ({
      id: row.id,
      title: row.title,
      content: row.content,
      categoryId: row.category_id,
      tags: JSON.parse(row.tags_json || '[]'),
      isPinned: Boolean(row.is_pinned),
      isFavorite: Boolean(row.is_favorite),
      isArchived: Boolean(row.is_archived),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deletedAt: row.deleted_at,
      syncStatus: row.sync_status,
      serverId: row.server_id,
      sourceUrl: row.source_url,
      attachments: JSON.parse(row.attachments_json || '[]'),
    }));

    if (filter?.tagId) {
      resultNotes = resultNotes.filter((n) => n.tags.includes(filter.tagId!));
    }

    return resultNotes;
  } catch (e) {
    console.warn('Native getNotes error:', e);
    return [];
  }
}

export async function getNoteById(id: string): Promise<Note | null> {
  if (!sqliteDb) return null;
  try {
    const row = await sqliteDb.getFirstAsync<any>('SELECT * FROM notes WHERE id = ?', [id]);
    if (!row) return null;
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      categoryId: row.category_id,
      tags: JSON.parse(row.tags_json || '[]'),
      isPinned: Boolean(row.is_pinned),
      isFavorite: Boolean(row.is_favorite),
      isArchived: Boolean(row.is_archived),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deletedAt: row.deleted_at,
      syncStatus: row.sync_status,
      serverId: row.server_id,
      sourceUrl: row.source_url,
      attachments: JSON.parse(row.attachments_json || '[]'),
    };
  } catch (e) {
    console.warn('getNoteById SQLite error:', e);
    return null;
  }
}

export async function saveNote(note: Partial<Note> & { title: string; content: string }): Promise<Note> {
  const now = Date.now();
  const existing = note.id ? await getNoteById(note.id) : null;

  const fullNote: Note = {
    id: note.id || `note-${now}-${Math.random().toString(36).substring(2, 7)}`,
    title: note.title,
    content: note.content,
    categoryId: note.categoryId !== undefined ? note.categoryId : existing?.categoryId || null,
    tags: note.tags || existing?.tags || [],
    isPinned: note.isPinned !== undefined ? note.isPinned : existing?.isPinned || false,
    isFavorite: note.isFavorite !== undefined ? note.isFavorite : existing?.isFavorite || false,
    isArchived: note.isArchived !== undefined ? note.isArchived : existing?.isArchived || false,
    createdAt: existing?.createdAt || note.createdAt || now,
    updatedAt: now,
    deletedAt: null,
    syncStatus: existing ? 'pending_update' : 'pending_create',
    serverId: existing?.serverId || note.serverId || null,
    sourceUrl: note.sourceUrl !== undefined ? note.sourceUrl : existing?.sourceUrl || null,
    attachments: note.attachments || existing?.attachments || [],
  };

  if (sqliteDb) {
    await sqliteDb.runAsync(
      `INSERT OR REPLACE INTO notes (
        id, title, content, category_id, tags_json, is_pinned, is_favorite, is_archived,
        created_at, updated_at, sync_status, server_id, source_url, attachments_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        fullNote.id,
        fullNote.title,
        fullNote.content,
        fullNote.categoryId || null,
        JSON.stringify(fullNote.tags),
        fullNote.isPinned ? 1 : 0,
        fullNote.isFavorite ? 1 : 0,
        fullNote.isArchived ? 1 : 0,
        fullNote.createdAt,
        fullNote.updatedAt,
        fullNote.syncStatus,
        fullNote.serverId || null,
        fullNote.sourceUrl || null,
        JSON.stringify(fullNote.attachments || []),
      ]
    );

    await addToSyncQueue({
      id: `sync-${now}-${Math.random().toString(36).substring(2, 6)}`,
      noteId: fullNote.id,
      action: existing ? 'UPDATE' : 'CREATE',
      payload: JSON.stringify(fullNote),
      createdAt: now,
    });
  }

  return fullNote;
}

export async function deleteNote(id: string): Promise<void> {
  const now = Date.now();
  if (sqliteDb) {
    await sqliteDb.runAsync('UPDATE notes SET deleted_at = ?, sync_status = ? WHERE id = ?', [
      now,
      'pending_delete',
      id,
    ]);
    await addToSyncQueue({
      id: `sync-${now}-${Math.random().toString(36).substring(2, 6)}`,
      noteId: id,
      action: 'DELETE',
      payload: JSON.stringify({ id, deletedAt: now }),
      createdAt: now,
    });
  }
}

// ----------------------------------------------------
// CATEGORIES & TAGS (NATIVE)
// ----------------------------------------------------

export async function getCategories(): Promise<Category[]> {
  if (!sqliteDb) return DEFAULT_CATEGORIES;
  try {
    const rows = await sqliteDb.getAllAsync<any>('SELECT * FROM categories ORDER BY name ASC');
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      color: r.color,
      icon: r.icon,
      createdAt: r.created_at,
    }));
  } catch (e) {
    console.warn('getCategories SQLite error:', e);
    return DEFAULT_CATEGORIES;
  }
}

export async function saveCategory(category: Partial<Category> & { name: string; color: string; icon: string }): Promise<Category> {
  const now = Date.now();
  const cat: Category = {
    id: category.id || `cat-${now}`,
    name: category.name,
    color: category.color,
    icon: category.icon,
    createdAt: category.createdAt || now,
  };

  if (sqliteDb) {
    await sqliteDb.runAsync(
      'INSERT OR REPLACE INTO categories (id, name, color, icon, created_at) VALUES (?, ?, ?, ?, ?)',
      [cat.id, cat.name, cat.color, cat.icon, cat.createdAt]
    );
  }

  return cat;
}

export async function getTags(): Promise<Tag[]> {
  if (!sqliteDb) return DEFAULT_TAGS;
  try {
    const rows = await sqliteDb.getAllAsync<any>('SELECT * FROM tags ORDER BY name ASC');
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      createdAt: r.created_at,
    }));
  } catch (e) {
    console.warn('getTags SQLite error:', e);
    return DEFAULT_TAGS;
  }
}

export async function saveTag(tag: Partial<Tag> & { name: string }): Promise<Tag> {
  const now = Date.now();
  const newTag: Tag = {
    id: tag.id || `tag-${now}`,
    name: tag.name.toLowerCase().replace(/\s+/g, '-'),
    createdAt: tag.createdAt || now,
  };

  if (sqliteDb) {
    await sqliteDb.runAsync(
      'INSERT OR REPLACE INTO tags (id, name, created_at) VALUES (?, ?, ?)',
      [newTag.id, newTag.name, newTag.createdAt]
    );
  }

  return newTag;
}

// ----------------------------------------------------
// SYNC QUEUE HELPERS (NATIVE)
// ----------------------------------------------------

export async function getSyncQueue(): Promise<SyncQueueItem[]> {
  if (!sqliteDb) return [];
  try {
    const rows = await sqliteDb.getAllAsync<any>('SELECT * FROM sync_queue ORDER BY created_at ASC');
    return rows.map((r) => ({
      id: r.id,
      noteId: r.note_id,
      action: r.action,
      payload: r.payload,
      createdAt: r.created_at,
    }));
  } catch (e) {
    console.warn('getSyncQueue SQLite error:', e);
    return [];
  }
}

export async function addToSyncQueue(item: SyncQueueItem): Promise<void> {
  if (sqliteDb) {
    await sqliteDb.runAsync(
      'INSERT INTO sync_queue (id, note_id, action, payload, created_at) VALUES (?, ?, ?, ?, ?)',
      [item.id, item.noteId, item.action, item.payload, item.createdAt]
    );
  }
}

export async function clearSyncQueue(): Promise<void> {
  if (sqliteDb) {
    await sqliteDb.runAsync('DELETE FROM sync_queue');
  }
}

export async function markNoteSynced(noteId: string, serverId: string): Promise<void> {
  if (sqliteDb) {
    await sqliteDb.runAsync(
      'UPDATE notes SET sync_status = ?, server_id = ? WHERE id = ?',
      ['synced', serverId, noteId]
    );
  }
}
