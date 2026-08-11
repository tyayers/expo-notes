import { saveNote } from '@/services/db';
import { Note, SharedContentPayload } from '@/types/note';
import * as Linking from 'expo-linking';

export function parseShareUrl(url: string): SharedContentPayload | null {
  try {
    const parsed = Linking.parse(url);
    const query = parsed.queryParams || {};

    if (query.text || query.url || query.title) {
      return {
        title: (query.title as string) || (query.url ? extractTitleFromUrl(query.url as string) : 'Shared Content'),
        text: (query.text as string) || '',
        url: (query.url as string) || (isValidUrl(query.text as string) ? (query.text as string) : undefined),
        type: query.url || isValidUrl(query.text as string) ? 'url' : 'text',
        timestamp: Date.now(),
      };
    }
  } catch (e) {
    console.warn('Failed to parse share URL:', e);
  }
  return null;
}

export function isValidUrl(str?: string): boolean {
  if (!str) return false;
  return str.startsWith('http://') || str.startsWith('https://');
}

export function extractTitleFromUrl(url: string): string {
  try {
    const hostname = new URL(url).hostname.replace('www.', '');
    return `Shared from ${hostname}`;
  } catch {
    return 'Shared Web Link';
  }
}

export async function createNoteFromSharedContent(payload: SharedContentPayload): Promise<Note> {
  const isUrl = payload.type === 'url' || isValidUrl(payload.url) || isValidUrl(payload.text);
  const targetUrl = payload.url || (isValidUrl(payload.text) ? payload.text : '');

  const title = payload.title || (isUrl && targetUrl ? extractTitleFromUrl(targetUrl) : 'New Shared Note');

  let contentMarkdown = '';

  if (isUrl && targetUrl) {
    contentMarkdown = `# 🔗 ${title}\n\n*Imported via Mobile Share Extension*\n\n**Source Link**: [${targetUrl}](${targetUrl})\n\n`;
    if (payload.text && payload.text !== targetUrl) {
      contentMarkdown += `## Notes / Excerpt\n> ${payload.text}\n\n`;
    }
    contentMarkdown += `### Tasks\n- [ ] Review shared link content\n- [ ] Add summary notes\n`;
  } else {
    contentMarkdown = `# 📝 ${title}\n\n${payload.text || 'No content provided.'}\n\n---\n*Shared content imported on ${new Date().toLocaleDateString()}*\n`;
  }

  const categoryId = isUrl ? 'cat-4' : 'cat-3'; // 'Research & Links' or 'Ideas & Drafts'
  const tags = isUrl ? ['tag-4', 'tag-1'] : ['tag-1']; // 'web-link', 'important'

  const newNote = await saveNote({
    title,
    content: contentMarkdown,
    categoryId,
    tags,
    isPinned: true,
    isFavorite: false,
    sourceUrl: targetUrl || undefined,
  });

  return newNote;
}
