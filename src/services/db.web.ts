import { DEFAULT_CATEGORIES, DEFAULT_TAGS, INITIAL_NOTES } from '@/constants/initialData';
import { Category, Note, NoteFilter, SyncQueueItem, Tag } from '@/types/note';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  NOTES: 'offline_notes_v1',
  CATEGORIES: 'offline_categories_v1',
  TAGS: 'offline_tags_v1',
  SYNC_QUEUE: 'offline_sync_queue_v1',
  IS_INITIALIZED: 'offline_db_initialized_v1',
};

export async function initDatabase(): Promise<void> {
  const isInit = await AsyncStorage.getItem(STORAGE_KEYS.IS_INITIALIZED);
  if (!isInit) {
    await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
    await AsyncStorage.setItem(STORAGE_KEYS.TAGS, JSON.stringify(DEFAULT_TAGS));
    await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(INITIAL_NOTES));
    await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify([]));
    await AsyncStorage.setItem(STORAGE_KEYS.IS_INITIALIZED, 'true');
  }
}

// ----------------------------------------------------
// NOTES CRUD (WEB)
// ----------------------------------------------------

export async function getNotes(filter?: Partial<NoteFilter>): Promise<Note[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.NOTES);
  let notes: Note[] = raw ? JSON.parse(raw) : INITIAL_NOTES;

  // Filter out soft deleted
  notes = notes.filter((n) => !n.deletedAt);

  if (filter?.isArchived !== undefined) {
    notes = notes.filter((n) => n.isArchived === filter.isArchived);
  } else {
    notes = notes.filter((n) => !n.isArchived);
  }

  if (filter?.isFavorite) {
    notes = notes.filter((n) => n.isFavorite);
  }

  if (filter?.categoryId) {
    notes = notes.filter((n) => n.categoryId === filter.categoryId);
  }

  if (filter?.tagId) {
    notes = notes.filter((n) => n.tags.includes(filter.tagId!));
  }

  if (filter?.searchQuery && filter.searchQuery.trim()) {
    const q = filter.searchQuery.toLowerCase().trim();
    notes = notes.filter(
      (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
  }

  // Sort
  notes.sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    const sortField = filter?.sortBy || 'updatedAt';
    const mult = filter?.sortOrder === 'asc' ? 1 : -1;
    if (sortField === 'title') {
      return a.title.localeCompare(b.title) * mult;
    }
    return ((a[sortField] || 0) - (b[sortField] || 0)) * mult;
  });

  return notes;
}

export async function getNoteById(id: string): Promise<Note | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.NOTES);
  const notes: Note[] = raw ? JSON.parse(raw) : [];
  return notes.find((n) => n.id === id) || null;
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

  const raw = await AsyncStorage.getItem(STORAGE_KEYS.NOTES);
  let notes: Note[] = raw ? JSON.parse(raw) : [];
  const index = notes.findIndex((n) => n.id === fullNote.id);
  if (index >= 0) {
    notes[index] = fullNote;
  } else {
    notes.unshift(fullNote);
  }
  await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));

  await addToSyncQueue({
    id: `sync-${now}-${Math.random().toString(36).substring(2, 6)}`,
    noteId: fullNote.id,
    action: existing ? 'UPDATE' : 'CREATE',
    payload: JSON.stringify(fullNote),
    createdAt: now,
  });

  return fullNote;
}

export async function deleteNote(id: string): Promise<void> {
  const now = Date.now();
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.NOTES);
  let notes: Note[] = raw ? JSON.parse(raw) : [];
  const note = notes.find((n) => n.id === id);
  if (note) {
    note.deletedAt = now;
    note.syncStatus = 'pending_delete';
    await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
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
// CATEGORIES & TAGS (WEB)
// ----------------------------------------------------

export async function getCategories(): Promise<Category[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES);
  return raw ? JSON.parse(raw) : DEFAULT_CATEGORIES;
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

  const raw = await AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES);
  let categories: Category[] = raw ? JSON.parse(raw) : DEFAULT_CATEGORIES;
  const idx = categories.findIndex((c) => c.id === cat.id);
  if (idx >= 0) categories[idx] = cat;
  else categories.push(cat);
  await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  return cat;
}

export async function getTags(): Promise<Tag[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.TAGS);
  return raw ? JSON.parse(raw) : DEFAULT_TAGS;
}

export async function saveTag(tag: Partial<Tag> & { name: string }): Promise<Tag> {
  const now = Date.now();
  const newTag: Tag = {
    id: tag.id || `tag-${now}`,
    name: tag.name.toLowerCase().replace(/\s+/g, '-'),
    createdAt: tag.createdAt || now,
  };

  const raw = await AsyncStorage.getItem(STORAGE_KEYS.TAGS);
  let tags: Tag[] = raw ? JSON.parse(raw) : DEFAULT_TAGS;
  const idx = tags.findIndex((t) => t.id === newTag.id || t.name === newTag.name);
  if (idx >= 0) {
    tags[idx] = newTag;
  } else {
    tags.push(newTag);
  }
  await AsyncStorage.setItem(STORAGE_KEYS.TAGS, JSON.stringify(tags));
  return newTag;
}

// ----------------------------------------------------
// SYNC QUEUE HELPERS (WEB)
// ----------------------------------------------------

export async function getSyncQueue(): Promise<SyncQueueItem[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
  return raw ? JSON.parse(raw) : [];
}

export async function addToSyncQueue(item: SyncQueueItem): Promise<void> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
  const queue: SyncQueueItem[] = raw ? JSON.parse(raw) : [];
  queue.push(item);
  await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue));
}

export async function clearSyncQueue(): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify([]));
}

export async function markNoteSynced(noteId: string, serverId: string): Promise<void> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.NOTES);
  let notes: Note[] = raw ? JSON.parse(raw) : [];
  const note = notes.find((n) => n.id === noteId);
  if (note) {
    note.syncStatus = 'synced';
    note.serverId = serverId;
    await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
  }
}
