import { Category, Note, Tag } from '@/types/note';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Personal', color: '#6366F1', icon: 'user', createdAt: Date.now() },
  { id: 'cat-2', name: 'Work', color: '#0EA5E9', icon: 'briefcase', createdAt: Date.now() },
  { id: 'cat-3', name: 'Ideas & Drafts', color: '#10B981', icon: 'lightbulb', createdAt: Date.now() },
  { id: 'cat-4', name: 'Research & Links', color: '#F59E0B', icon: 'globe', createdAt: Date.now() },
  { id: 'cat-5', name: 'Code Snippets', color: '#EC4899', icon: 'code', createdAt: Date.now() },
];

export const DEFAULT_TAGS: Tag[] = [
  { id: 'tag-1', name: 'important', createdAt: Date.now() },
  { id: 'tag-2', name: 'todo', createdAt: Date.now() },
  { id: 'tag-3', name: 'react-native', createdAt: Date.now() },
  { id: 'tag-4', name: 'web-link', createdAt: Date.now() },
  { id: 'tag-5', name: 'table-example', createdAt: Date.now() },
];

export const INITIAL_NOTES: Note[] = [
  {
    id: 'note-welcome-1',
    title: '🚀 Welcome to Offline Notes',
    content: `# Welcome to Your Offline Notes App!

This app is built with **React Native** and **Expo**. It works **100% offline** and is ready to sync with server APIs when available.

## Key Features:
- 📱 **Offline-First Storage**: All notes, categories, and tags are saved locally.
- 🔗 **Accept Shared Content**: Share links, media, or text directly from other apps into new notes.
- 📊 **Rich Markdown Formatting**: Complete support for markdown tables, code blocks, lists, and checklists.
- 🏷️ **Metadata Management**: Organize with categories and multi-tag filtering.
- 🔄 **Sync-Ready**: Built-in queue management for future backend server synchronization.

### Checklist:
- [x] Create first offline note
- [x] Try editing categories and tags
- [ ] Test sharing a web link into the app
- [ ] Check out code block syntax highlighting below

---
> "Simplicity is prerequisite for reliability." – Edsger W. Dijkstra
`,
    categoryId: 'cat-1',
    tags: ['tag-1', 'tag-2'],
    isPinned: true,
    isFavorite: true,
    isArchived: false,
    createdAt: Date.now() - 3600000 * 24 * 2,
    updatedAt: Date.now() - 3600000 * 2,
    syncStatus: 'synced',
  },
  {
    id: 'note-table-code-2',
    title: '📊 Project Sprint & Code Snippets',
    content: `# Sprint Performance Overview

Here is a summary of our component performance benchmarks across platforms:

| Component | Platform | Render Time | Status |
| :--- | :---: | :---: | :---: |
| Notes List | iOS / Android | 12ms | ⚡ Optimal |
| Markdown Engine | Native & Web | 18ms | ⚡ Optimal |
| SQLite Storage | Local DB | 4ms | ⚡ Fast |
| Sync Engine | REST / Sync | Queue | 🔄 Ready |

## React Native Code Example

\`\`\`typescript
import { openDatabaseSync } from 'expo-sqlite';

export async function initStorage() {
  const db = openDatabaseSync('notes.db');
  await db.execAsync(\`
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
  \`);
  console.log('Database initialized offline');
}
\`\`\`

### Tasks
- [x] Benchmark database queries
- [x] Build rich text table renderer
- [ ] Deploy mock sync endpoint
`,
    categoryId: 'cat-5',
    tags: ['tag-3', 'tag-5'],
    isPinned: true,
    isFavorite: false,
    isArchived: false,
    createdAt: Date.now() - 3600000 * 12,
    updatedAt: Date.now() - 3600000,
    syncStatus: 'synced',
  },
  {
    id: 'note-shared-link-3',
    title: '🔗 Shared Article: Modern Mobile Architecture',
    content: `# Modern Mobile Architecture Patterns

*Imported via Mobile Share Extension*

Source: [https://expo.dev/blog/expo-sdk-57](https://expo.dev/blog/expo-sdk-57)

## Summary & Key Takeaways
Expo SDK 57 brings enhanced native performance, improved Router navigation, and seamless local SQLite sync primitives.

### Action Items
- [ ] Review SDK 57 updates for offline persistence
- [ ] Add auto-sync trigger on reconnect
- [ ] Verify share intent filter setup
`,
    categoryId: 'cat-4',
    tags: ['tag-4', 'tag-1'],
    isPinned: false,
    isFavorite: true,
    isArchived: false,
    createdAt: Date.now() - 3600000 * 4,
    updatedAt: Date.now() - 3600000 * 4,
    syncStatus: 'synced',
    sourceUrl: 'https://expo.dev/blog/expo-sdk-57',
  },
];
