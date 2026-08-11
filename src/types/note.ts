export type SyncStatus = 'synced' | 'pending_create' | 'pending_update' | 'pending_delete';

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  createdAt: number;
}

export interface Tag {
  id: string;
  name: string;
  createdAt: number;
}

export interface Attachment {
  id: string;
  type: 'image' | 'link' | 'file';
  url: string;
  title?: string;
  previewUrl?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  categoryId?: string | null;
  tags: string[]; // Tag IDs or Tag names
  isPinned: boolean;
  isFavorite: boolean;
  isArchived: boolean;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number | null;
  syncStatus: SyncStatus;
  serverId?: string | null;
  attachments?: Attachment[];
  sourceUrl?: string | null; // For notes created via shared links
}

export interface NoteFilter {
  searchQuery: string;
  categoryId: string | null; // null = all
  tagId: string | null; // null = all
  isFavorite?: boolean;
  isArchived?: boolean;
  isPinned?: boolean;
  sortBy: 'updatedAt' | 'createdAt' | 'title';
  sortOrder: 'asc' | 'desc';
}

export interface SyncQueueItem {
  id: string;
  noteId: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  payload: string; // JSON string of note data
  createdAt: number;
}

export interface SharedContentPayload {
  title?: string;
  text?: string;
  url?: string;
  mediaUrl?: string;
  type?: 'text' | 'url' | 'image' | 'file';
  timestamp?: number;
}
