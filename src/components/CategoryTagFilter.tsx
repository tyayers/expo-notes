import { useNotes } from '@/context/NotesContext';
import { Bookmark, Heart, Pin, Tag as TagIcon, X } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export const CategoryTagFilter: React.FC<{ isDark?: boolean }> = ({ isDark = false }) => {
  const { categories, tags, filter, updateFilter, resetFilter } = useNotes();

  const activeCategory = categories.find((c) => c.id === filter.categoryId);
  const activeTag = tags.find((t) => t.id === filter.tagId);

  const hasActiveFilter =
    filter.categoryId !== null ||
    filter.tagId !== null ||
    filter.isFavorite ||
    filter.isArchived;

  return (
    <View style={styles.container}>
      {/* Top Main Quick Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollRow}>
        {hasActiveFilter && (
          <TouchableOpacity
            style={[styles.pill, styles.clearBtn]}
            onPress={resetFilter}
            activeOpacity={0.7}>
            <X size={14} color="#EF4444" />
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.pill,
            filter.categoryId === null && !filter.isFavorite && !filter.isArchived && styles.activePill,
            { backgroundColor: filter.categoryId === null && !filter.isFavorite && !filter.isArchived ? '#6366F1' : isDark ? '#1E293B' : '#F1F5F9' },
          ]}
          onPress={() => updateFilter({ categoryId: null, tagId: null, isFavorite: false, isArchived: false })}>
          <Text
            style={[
              styles.pillText,
              { color: filter.categoryId === null && !filter.isFavorite && !filter.isArchived ? '#FFFFFF' : isDark ? '#E2E8F0' : '#475569' },
            ]}>
            All Notes
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.pill,
            filter.isFavorite && styles.activePill,
            { backgroundColor: filter.isFavorite ? '#EC4899' : isDark ? '#1E293B' : '#F1F5F9' },
          ]}
          onPress={() => updateFilter({ isFavorite: !filter.isFavorite, categoryId: null })}>
          <Heart size={14} color={filter.isFavorite ? '#FFFFFF' : '#EC4899'} />
          <Text style={[styles.pillText, { color: filter.isFavorite ? '#FFFFFF' : isDark ? '#E2E8F0' : '#475569' }]}>
            Favorites
          </Text>
        </TouchableOpacity>

        {categories.map((cat) => {
          const isSelected = filter.categoryId === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.pill,
                isSelected && { backgroundColor: cat.color },
                !isSelected && { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' },
              ]}
              onPress={() => updateFilter({ categoryId: isSelected ? null : cat.id, isFavorite: false })}>
              <View style={[styles.colorDot, { backgroundColor: isSelected ? '#FFFFFF' : cat.color }]} />
              <Text style={[styles.pillText, { color: isSelected ? '#FFFFFF' : isDark ? '#E2E8F0' : '#475569' }]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Secondary Tags Filter Row */}
      {tags.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollRowSecondary}>
          {tags.map((tag) => {
            const isSelected = filter.tagId === tag.id;
            return (
              <TouchableOpacity
                key={tag.id}
                style={[
                  styles.tagPill,
                  isSelected && styles.tagPillActive,
                  { backgroundColor: isSelected ? '#3B82F6' : isDark ? '#0F172A' : '#E2E8F0' },
                ]}
                onPress={() => updateFilter({ tagId: isSelected ? null : tag.id })}>
                <TagIcon size={12} color={isSelected ? '#FFFFFF' : isDark ? '#94A3B8' : '#64748B'} />
                <Text
                  style={[
                    styles.tagText,
                    { color: isSelected ? '#FFFFFF' : isDark ? '#CBD5E1' : '#475569' },
                  ]}>
                  #{tag.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    gap: 8,
  },
  scrollRow: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
  },
  scrollRowSecondary: {
    paddingHorizontal: 16,
    gap: 6,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  activePill: {
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  clearBtn: {
    backgroundColor: '#FEE2E2',
  },
  clearText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '700',
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  tagPillActive: {},
  tagText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
