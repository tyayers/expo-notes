import { CategoryTagFilter } from '@/components/CategoryTagFilter';
import { NoteCard } from '@/components/NoteCard';
import { SearchBar } from '@/components/SearchBar';
import { ShareReceiverModal } from '@/components/ShareReceiverModal';
import { SyncStatusBanner } from '@/components/SyncStatusBanner';
import { useNotes } from '@/context/NotesContext';
import { useRouter } from 'expo-router';
import {
  FolderKanban,
  Plus,
  Settings,
  Share2,
  Sparkles,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';

export default function NotesHomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { notes, isLoading, setActiveNote, saveNoteItem } = useNotes();
  const [shareModalVisible, setShareModalVisible] = useState(false);

  const pinnedNotes = notes.filter((n) => n.isPinned);
  const otherNotes = notes.filter((n) => !n.isPinned);

  const handleCreateNewNote = async () => {
    const newNote = await saveNoteItem({
      title: 'Untitled Note',
      content: '# New Note\n\nStart writing your thoughts...\n\n- [ ] Task item\n',
      categoryId: 'cat-1',
      tags: [],
    });
    setActiveNote(newNote);
    router.push(`/note/${newNote.id}`);
  };

  const handleOpenNote = (note: any) => {
    setActiveNote(note);
    router.push(`/note/${note.id}`);
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: isDark ? '#0F172A' : '#F8FAFC' },
      ]}>
      {/* Top Main App Header */}
      <View style={styles.appHeader}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Sparkles size={20} color="#FFFFFF" />
          </View>
          <View>
            <Text style={[styles.brandTitle, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
              Notes
            </Text>
            <Text style={styles.brandSub}>Offline Local Storage</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.headerIconBtn, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}
            onPress={() => setShareModalVisible(true)}>
            <Share2 size={18} color="#6366F1" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.headerIconBtn, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}
            onPress={() => router.push('/categories')}>
            <FolderKanban size={18} color={isDark ? '#CBD5E1' : '#475569'} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.headerIconBtn, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}
            onPress={() => router.push('/sync')}>
            <Settings size={18} color={isDark ? '#CBD5E1' : '#475569'} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Sync Status Banner */}
      <SyncStatusBanner isDark={isDark} />

      {/* Search & Category Tag Filters */}
      <SearchBar isDark={isDark} />
      <CategoryTagFilter isDark={isDark} />

      {/* Notes List */}
      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          pinnedNotes.length > 0 ? (
            <View style={styles.sectionContainer}>
              <Text style={[styles.sectionTitle, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                📌 PINNED NOTES
              </Text>
              <View style={styles.notesGrid}>
                {pinnedNotes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onPress={() => handleOpenNote(note)}
                    isDark={isDark}
                  />
                ))}
              </View>
              {otherNotes.length > 0 && (
                <Text style={[styles.sectionTitle, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                  ALL NOTES
                </Text>
              )}
            </View>
          ) : null
        }
        renderItem={({ item }) => {
          if (pinnedNotes.length > 0 && item.isPinned) return null; // Already rendered in pinned section
          return (
            <View style={styles.cardWrapper}>
              <NoteCard
                note={item}
                onPress={() => handleOpenNote(item)}
                isDark={isDark}
              />
            </View>
          );
        }}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyTitle, { color: isDark ? '#CBD5E1' : '#334155' }]}>
                No notes found
              </Text>
              <Text style={styles.emptySub}>
                Tap the + button below or import shared content to get started!
              </Text>
            </View>
          ) : null
        }
      />

      {/* Floating Action Button (FAB) */}
      <TouchableOpacity
        style={styles.fab}
        onPress={handleCreateNewNote}
        activeOpacity={0.85}>
        <Plus size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Share Content Importer Modal */}
      <ShareReceiverModal
        visible={shareModalVisible}
        onClose={() => setShareModalVisible(false)}
        isDark={isDark}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  appHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  brandSub: {
    fontSize: 11,
    color: '#64748B',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 90,
  },
  sectionContainer: {
    gap: 10,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 10,
    marginBottom: 4,
  },
  notesGrid: {
    gap: 12,
  },
  cardWrapper: {
    marginBottom: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    maxWidth: 240,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
});
