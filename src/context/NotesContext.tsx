import {
  deleteNote,
  getCategories,
  getNotes,
  getSyncQueue,
  getTags,
  initDatabase,
  saveCategory,
  saveNote,
  saveTag,
} from '@/services/db';
import { createNoteFromSharedContent } from '@/services/shareReceiver';
import { getLastSyncTime, processSync } from '@/services/syncService';
import { Category, Note, NoteFilter, SharedContentPayload, Tag } from '@/types/note';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

interface NotesContextType {
  notes: Note[];
  categories: Category[];
  tags: Tag[];
  filter: NoteFilter;
  activeNote: Note | null;
  syncQueueCount: number;
  isSyncing: boolean;
  lastSyncedAt: number | null;
  isLoading: boolean;
  setActiveNote: (note: Note | null) => void;
  updateFilter: (newFilter: Partial<NoteFilter>) => void;
  resetFilter: () => void;
  saveNoteItem: (note: Partial<Note> & { title: string; content: string }) => Promise<Note>;
  deleteNoteItem: (id: string) => Promise<void>;
  togglePinNote: (id: string) => Promise<void>;
  toggleFavoriteNote: (id: string) => Promise<void>;
  toggleArchiveNote: (id: string) => Promise<void>;
  addNewCategory: (name: string, color: string, icon: string) => Promise<Category>;
  addNewTag: (name: string) => Promise<Tag>;
  triggerManualSync: () => Promise<void>;
  importSharePayload: (payload: SharedContentPayload) => Promise<Note>;
  reloadAll: () => Promise<void>;
}

const defaultFilter: NoteFilter = {
  searchQuery: '',
  categoryId: null,
  tagId: null,
  isFavorite: undefined,
  isArchived: false,
  sortBy: 'updatedAt',
  sortOrder: 'desc',
};

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export const NotesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [filter, setFilter] = useState<NoteFilter>(defaultFilter);
  const [activeNote, setActiveNote] = useState<Note | null>(null);
  const [syncQueueCount, setSyncQueueCount] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadData = useCallback(async () => {
    try {
      const [fetchedNotes, fetchedCategories, fetchedTags, queue] = await Promise.all([
        getNotes(filter),
        getCategories(),
        getTags(),
        getSyncQueue(),
      ]);
      setNotes(fetchedNotes);
      setCategories(fetchedCategories);
      setTags(fetchedTags);
      setSyncQueueCount(queue.length);
      setLastSyncedAt(getLastSyncTime());
    } catch (e) {
      console.error('Failed to load notes data:', e);
    } finally {
      setIsLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    async function init() {
      await initDatabase();
      await loadData();
    }
    init();
  }, []);

  useEffect(() => {
    loadData();
  }, [filter, loadData]);

  const updateFilter = (newFilter: Partial<NoteFilter>) => {
    setFilter((prev) => ({ ...prev, ...newFilter }));
  };

  const resetFilter = () => {
    setFilter(defaultFilter);
  };

  const saveNoteItem = async (noteData: Partial<Note> & { title: string; content: string }): Promise<Note> => {
    const saved = await saveNote(noteData);
    await loadData();
    if (activeNote?.id === saved.id) {
      setActiveNote(saved);
    }
    return saved;
  };

  const deleteNoteItem = async (id: string) => {
    await deleteNote(id);
    if (activeNote?.id === id) {
      setActiveNote(null);
    }
    await loadData();
  };

  const togglePinNote = async (id: string) => {
    const note = notes.find((n) => n.id === id);
    if (note) {
      await saveNoteItem({ ...note, isPinned: !note.isPinned });
    }
  };

  const toggleFavoriteNote = async (id: string) => {
    const note = notes.find((n) => n.id === id);
    if (note) {
      await saveNoteItem({ ...note, isFavorite: !note.isFavorite });
    }
  };

  const toggleArchiveNote = async (id: string) => {
    const note = notes.find((n) => n.id === id);
    if (note) {
      await saveNoteItem({ ...note, isArchived: !note.isArchived });
    }
  };

  const addNewCategory = async (name: string, color: string, icon: string): Promise<Category> => {
    const cat = await saveCategory({ name, color, icon });
    const updatedCats = await getCategories();
    setCategories(updatedCats);
    return cat;
  };

  const addNewTag = async (name: string): Promise<Tag> => {
    const newTag = await saveTag({ name });
    const updatedTags = await getTags();
    setTags(updatedTags);
    return newTag;
  };

  const triggerManualSync = async () => {
    setIsSyncing(true);
    try {
      await processSync();
      await loadData();
    } finally {
      setIsSyncing(false);
    }
  };

  const importSharePayload = async (payload: SharedContentPayload): Promise<Note> => {
    const newNote = await createNoteFromSharedContent(payload);
    await loadData();
    setActiveNote(newNote);
    return newNote;
  };

  return (
    <NotesContext.Provider
      value={{
        notes,
        categories,
        tags,
        filter,
        activeNote,
        syncQueueCount,
        isSyncing,
        lastSyncedAt,
        isLoading,
        setActiveNote,
        updateFilter,
        resetFilter,
        saveNoteItem,
        deleteNoteItem,
        togglePinNote,
        toggleFavoriteNote,
        toggleArchiveNote,
        addNewCategory,
        addNewTag,
        triggerManualSync,
        importSharePayload,
        reloadAll: loadData,
      }}>
      {children}
    </NotesContext.Provider>
  );
};

export const useNotes = () => {
  const context = useContext(NotesContext);
  if (!context) {
    throw new Error('useNotes must be used within a NotesProvider');
  }
  return context;
};
