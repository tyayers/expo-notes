import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { MarkdownToolbar } from '@/components/MarkdownToolbar';
import { useNotes } from '@/context/NotesContext';
import { Note } from '@/types/note';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Eye,
  Globe,
  Heart,
  PenSquare,
  Pin,
  Split,
  Tag as TagIcon,
  Trash2,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const {
    notes,
    categories,
    tags,
    saveNoteItem,
    deleteNoteItem,
    togglePinNote,
    toggleFavoriteNote,
    addNewTag,
  } = useNotes();

  const currentNote = notes.find((n) => n.id === id);

  const [title, setTitle] = useState(currentNote?.title || '');
  const [content, setContent] = useState(currentNote?.content || '');
  const [categoryId, setCategoryId] = useState(currentNote?.categoryId || 'cat-1');
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(currentNote?.tags || []);
  const [viewMode, setMode] = useState<'preview' | 'edit' | 'split'>('preview');
  const [newTagInput, setNewTagInput] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);

  useEffect(() => {
    if (currentNote) {
      setTitle(currentNote.title);
      setContent(currentNote.content);
      setCategoryId(currentNote.categoryId || 'cat-1');
      setSelectedTagIds(currentNote.tags || []);
    }
  }, [currentNote?.id]);

  // Debounced Auto-Save
  useEffect(() => {
    if (!id || !currentNote) return;

    const timer = setTimeout(() => {
      if (
        title !== currentNote.title ||
        content !== currentNote.content ||
        categoryId !== currentNote.categoryId ||
        JSON.stringify(selectedTagIds) !== JSON.stringify(currentNote.tags)
      ) {
        saveNoteItem({
          id,
          title: title || 'Untitled Note',
          content,
          categoryId,
          tags: selectedTagIds,
        });
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [title, content, categoryId, selectedTagIds]);

  const handleInsertSnippet = (snippet: string) => {
    setContent((prev) => `${prev}${snippet}`);
  };

  const handleToggleTag = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
  };

  const handleCreateTag = async () => {
    if (!newTagInput.trim()) return;
    const tag = await addNewTag(newTagInput.trim());
    setSelectedTagIds((prev) => [...prev, tag.id]);
    setNewTagInput('');
    setShowTagInput(false);
  };

  const handleDelete = async () => {
    if (id) {
      await deleteNoteItem(id);
      router.back();
    }
  };

  if (!currentNote) {
    return (
      <View style={[styles.center, { backgroundColor: isDark ? '#0F172A' : '#F8FAFC' }]}>
        <Text style={{ color: isDark ? '#F8FAFC' : '#0F172A' }}>Note not found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0F172A' : '#FFFFFF' }]}>
      {/* Action Bar Header */}
      <View style={[styles.actionBar, { borderBottomColor: isDark ? '#334155' : '#E2E8F0' }]}>
        <View style={styles.viewModeGroup}>
          <TouchableOpacity
            style={[styles.modeBtn, viewMode === 'preview' && styles.modeBtnActive]}
            onPress={() => setMode('preview')}>
            <Eye size={16} color={viewMode === 'preview' ? '#6366F1' : '#64748B'} />
            <Text style={[styles.modeText, viewMode === 'preview' && styles.modeTextActive]}>
              Preview
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeBtn, viewMode === 'edit' && styles.modeBtnActive]}
            onPress={() => setMode('edit')}>
            <PenSquare size={16} color={viewMode === 'edit' ? '#6366F1' : '#64748B'} />
            <Text style={[styles.modeText, viewMode === 'edit' && styles.modeTextActive]}>
              Edit
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeBtn, viewMode === 'split' && styles.modeBtnActive]}
            onPress={() => setMode('split')}>
            <Split size={16} color={viewMode === 'split' ? '#6366F1' : '#64748B'} />
            <Text style={[styles.modeText, viewMode === 'split' && styles.modeTextActive]}>
              Split
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.rightActions}>
          <TouchableOpacity onPress={() => togglePinNote(id)} style={styles.actionIcon}>
            <Pin
              size={18}
              color={currentNote.isPinned ? '#6366F1' : '#94A3B8'}
              fill={currentNote.isPinned ? '#6366F1' : 'transparent'}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => toggleFavoriteNote(id)} style={styles.actionIcon}>
            <Heart
              size={18}
              color={currentNote.isFavorite ? '#EC4899' : '#94A3B8'}
              fill={currentNote.isFavorite ? '#EC4899' : 'transparent'}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleDelete} style={styles.actionIcon}>
            <Trash2 size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Metadata Bar (Categories & Tags) */}
      <View style={[styles.metaBar, { borderBottomColor: isDark ? '#334155' : '#F1F5F9' }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.metaScroll}>
          {/* Categories Picker Pills */}
          {categories.map((cat) => {
            const isSelected = categoryId === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.catPill,
                  isSelected && { backgroundColor: cat.color },
                  !isSelected && { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' },
                ]}
                onPress={() => setCategoryId(cat.id)}>
                <Text style={[styles.catText, { color: isSelected ? '#FFFFFF' : isDark ? '#CBD5E1' : '#475569' }]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            );
          })}

          {/* Tags Pills */}
          {tags.map((tag) => {
            const isSelected = selectedTagIds.includes(tag.id);
            return (
              <TouchableOpacity
                key={tag.id}
                style={[
                  styles.tagPill,
                  isSelected && styles.tagPillActive,
                  { backgroundColor: isSelected ? '#3B82F6' : isDark ? '#0F172A' : '#E2E8F0' },
                ]}
                onPress={() => handleToggleTag(tag.id)}>
                <TagIcon size={11} color={isSelected ? '#FFFFFF' : '#64748B'} />
                <Text style={[styles.tagText, { color: isSelected ? '#FFFFFF' : isDark ? '#CBD5E1' : '#475569' }]}>
                  #{tag.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {currentNote.sourceUrl ? (
          <TouchableOpacity
            style={styles.sourceUrlBanner}
            onPress={() => Linking.openURL(currentNote.sourceUrl!)}>
            <Globe size={12} color="#3B82F6" />
            <Text style={styles.sourceUrlText} numberOfLines={1}>
              {currentNote.sourceUrl}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Formatting Toolbar in Edit or Split mode */}
      {(viewMode === 'edit' || viewMode === 'split') && (
        <MarkdownToolbar onInsertSnippet={handleInsertSnippet} isDark={isDark} />
      )}

      {/* Main Content View (Editor or Preview or Split) */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        {/* Title Input */}
        <TextInput
          style={[styles.titleInput, { color: isDark ? '#F8FAFC' : '#0F172A' }]}
          placeholder="Note Title"
          placeholderTextColor="#94A3B8"
          value={title}
          onChangeText={setTitle}
        />

        {/* View Mode: PREVIEW */}
        {viewMode === 'preview' && (
          <MarkdownRenderer
            content={content}
            onContentChange={setContent}
            textColor={isDark ? '#E2E8F0' : '#1E293B'}
            isDark={isDark}
          />
        )}

        {/* View Mode: EDIT */}
        {viewMode === 'edit' && (
          <TextInput
            style={[
              styles.contentInput,
              { color: isDark ? '#E2E8F0' : '#1E293B', backgroundColor: isDark ? '#0F172A' : '#F8FAFC' },
            ]}
            placeholder="Type notes in markdown..."
            placeholderTextColor="#94A3B8"
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />
        )}

        {/* View Mode: SPLIT */}
        {viewMode === 'split' && (
          <View style={styles.splitContainer}>
            <View style={styles.splitBox}>
              <Text style={styles.splitLabel}>MARKDOWN EDITOR</Text>
              <TextInput
                style={[
                  styles.contentInput,
                  { color: isDark ? '#E2E8F0' : '#1E293B', backgroundColor: isDark ? '#0F172A' : '#F8FAFC' },
                ]}
                value={content}
                onChangeText={setContent}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.splitBox}>
              <Text style={styles.splitLabel}>LIVE RENDERED</Text>
              <MarkdownRenderer
                content={content}
                onContentChange={setContent}
                textColor={isDark ? '#E2E8F0' : '#1E293B'}
                isDark={isDark}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  viewModeGroup: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 3,
  },
  modeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  modeBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  modeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  modeTextActive: {
    color: '#6366F1',
  },
  rightActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionIcon: {
    padding: 4,
  },
  metaBar: {
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  metaScroll: {
    paddingHorizontal: 16,
    gap: 6,
    alignItems: 'center',
  },
  catPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  catText: {
    fontSize: 12,
    fontWeight: '600',
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  tagPillActive: {},
  tagText: {
    fontSize: 11,
    fontWeight: '500',
  },
  sourceUrlBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 16,
    marginTop: 6,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  sourceUrlText: {
    fontSize: 11,
    color: '#3B82F6',
    fontWeight: '500',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 12,
  },
  titleInput: {
    fontSize: 22,
    fontWeight: '800',
    paddingVertical: 4,
    marginBottom: 8,
  },
  contentInput: {
    fontSize: 15,
    lineHeight: 24,
    minHeight: 250,
    borderRadius: 12,
    padding: 14,
  },
  splitContainer: {
    gap: 20,
  },
  splitBox: {
    gap: 8,
  },
  splitLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 1,
  },
});
