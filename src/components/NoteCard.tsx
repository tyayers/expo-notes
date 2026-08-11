import { useNotes } from '@/context/NotesContext';
import { Note } from '@/types/note';
import { Cloud, CloudOff, Globe, Heart, Pin, Trash2 } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface NoteCardProps {
  note: Note;
  onPress: () => void;
  isDark?: boolean;
}

export const NoteCard: React.FC<NoteCardProps> = ({ note, onPress, isDark = false }) => {
  const { categories, tags, togglePinNote, toggleFavoriteNote, deleteNoteItem } = useNotes();

  const category = categories.find((c) => c.id === note.categoryId);
  const noteTags = tags.filter((t) => note.tags.includes(t.id));

  // Strip markdown formatting for clean snippet
  const snippet = note.content
    .replace(/^#+\s+/gm, '')
    .replace(/```[\s\S]*?```/g, '[Code Snippet]')
    .replace(/\|.*\|/g, '[Table]')
    .replace(/!\[.*?\]\(.*?\)/g, '[Image]')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/(\*\*|\*|~~)/g, '')
    .trim()
    .substring(0, 110);

  const formattedDate = new Date(note.updatedAt).toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
          borderColor: isDark ? '#334155' : '#E2E8F0',
        },
        note.isPinned && styles.pinnedBorder,
      ]}
      onPress={onPress}
      activeOpacity={0.85}>
      {/* Top Metadata Header */}
      <View style={styles.cardHeader}>
        <View style={styles.categoryRow}>
          {category ? (
            <View style={[styles.categoryBadge, { backgroundColor: `${category.color}20` }]}>
              <View style={[styles.categoryDot, { backgroundColor: category.color }]} />
              <Text style={[styles.categoryText, { color: category.color }]}>{category.name}</Text>
            </View>
          ) : (
            <View style={[styles.categoryBadge, { backgroundColor: isDark ? '#334155' : '#F1F5F9' }]}>
              <Text style={[styles.categoryText, { color: '#64748B' }]}>General</Text>
            </View>
          )}

          {note.sourceUrl ? (
            <View style={styles.webBadge}>
              <Globe size={11} color="#3B82F6" />
              <Text style={styles.webBadgeText}>Shared Link</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => togglePinNote(note.id)} style={styles.iconBtn}>
            <Pin
              size={16}
              color={note.isPinned ? '#6366F1' : isDark ? '#64748B' : '#94A3B8'}
              fill={note.isPinned ? '#6366F1' : 'transparent'}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => toggleFavoriteNote(note.id)} style={styles.iconBtn}>
            <Heart
              size={16}
              color={note.isFavorite ? '#EC4899' : isDark ? '#64748B' : '#94A3B8'}
              fill={note.isFavorite ? '#EC4899' : 'transparent'}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Note Title */}
      <Text
        style={[styles.title, { color: isDark ? '#F8FAFC' : '#0F172A' }]}
        numberOfLines={2}>
        {note.title || 'Untitled Note'}
      </Text>

      {/* Note Content Snippet */}
      <Text
        style={[styles.snippet, { color: isDark ? '#94A3B8' : '#475569' }]}
        numberOfLines={3}>
        {snippet || 'No content...'}
      </Text>

      {/* Tags Row */}
      {noteTags.length > 0 && (
        <View style={styles.tagsRow}>
          {noteTags.map((tag) => (
            <View
              key={tag.id}
              style={[
                styles.tagPill,
                { backgroundColor: isDark ? '#0F172A' : '#F1F5F9' },
              ]}>
              <Text style={[styles.tagText, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                #{tag.name}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Footer Date & Delete */}
      <View style={styles.footer}>
        <View style={styles.dateGroup}>
          <Text style={styles.dateText}>{formattedDate}</Text>
          {note.syncStatus === 'synced' ? (
            <Cloud size={12} color="#10B981" />
          ) : (
            <CloudOff size={12} color="#F59E0B" />
          )}
        </View>

        <TouchableOpacity onPress={() => deleteNoteItem(note.id)} style={styles.deleteBtn}>
          <Trash2 size={14} color="#94A3B8" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  pinnedBorder: {
    borderLeftWidth: 4,
    borderLeftColor: '#6366F1',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
  webBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  webBadgeText: {
    fontSize: 11,
    color: '#3B82F6',
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    padding: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  snippet: {
    fontSize: 13,
    lineHeight: 18,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  tagPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(226, 232, 240, 0.5)',
  },
  dateGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  deleteBtn: {
    padding: 4,
  },
});
