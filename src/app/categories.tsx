import { useNotes } from '@/context/NotesContext';
import { FolderKanban, Plus, Tag as TagIcon, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';

const PRESET_COLORS = [
  '#6366F1', // Indigo
  '#0EA5E9', // Sky
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#8B5CF6', // Purple
  '#EF4444', // Red
];

export default function CategoriesScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { categories, tags, notes, addNewCategory, addNewTag } = useNotes();

  const [newCatName, setNewCatName] = useState('');
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
  const [newTagName, setNewTagName] = useState('');

  const handleCreateCategory = async () => {
    if (!newCatName.trim()) return;
    await addNewCategory(newCatName.trim(), selectedColor, 'folder');
    setNewCatName('');
  };

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return;
    await addNewTag(newTagName.trim());
    setNewTagName('');
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: isDark ? '#0F172A' : '#F8FAFC' }]}
      contentContainerStyle={styles.content}>
      {/* Categories Section */}
      <View style={styles.sectionHeader}>
        <FolderKanban size={18} color="#6366F1" />
        <Text style={[styles.sectionTitle, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
          Categories ({categories.length})
        </Text>
      </View>

      {/* Add Category Form */}
      <View
        style={[
          styles.formCard,
          { backgroundColor: isDark ? '#1E293B' : '#FFFFFF', borderColor: isDark ? '#334155' : '#E2E8F0' },
        ]}>
        <Text style={[styles.formLabel, { color: isDark ? '#CBD5E1' : '#334155' }]}>
          Create New Category
        </Text>

        <View style={styles.inputRow}>
          <TextInput
            style={[
              styles.input,
              { color: isDark ? '#F8FAFC' : '#0F172A', backgroundColor: isDark ? '#0F172A' : '#F8FAFC' },
            ]}
            placeholder="Category name (e.g. Finance)"
            placeholderTextColor="#94A3B8"
            value={newCatName}
            onChangeText={setNewCatName}
          />
          <TouchableOpacity
            style={[styles.addBtn, !newCatName.trim() && styles.disabledBtn]}
            onPress={handleCreateCategory}
            disabled={!newCatName.trim()}>
            <Plus size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Color Palette */}
        <View style={styles.colorRow}>
          {PRESET_COLORS.map((col) => (
            <TouchableOpacity
              key={col}
              style={[
                styles.colorDot,
                { backgroundColor: col },
                selectedColor === col && styles.selectedColorDot,
              ]}
              onPress={() => setSelectedColor(col)}
            />
          ))}
        </View>
      </View>

      {/* Categories List */}
      <View style={styles.grid}>
        {categories.map((cat) => {
          const count = notes.filter((n) => n.categoryId === cat.id).length;
          return (
            <View
              key={cat.id}
              style={[
                styles.catCard,
                { backgroundColor: isDark ? '#1E293B' : '#FFFFFF', borderColor: isDark ? '#334155' : '#E2E8F0' },
              ]}>
              <View style={styles.catLeft}>
                <View style={[styles.colorBadge, { backgroundColor: cat.color }]} />
                <View>
                  <Text style={[styles.catName, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
                    {cat.name}
                  </Text>
                  <Text style={styles.catCount}>{count} notes</Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>

      {/* Tags Section */}
      <View style={[styles.sectionHeader, { marginTop: 20 }]}>
        <TagIcon size={18} color="#3B82F6" />
        <Text style={[styles.sectionTitle, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
          Tags ({tags.length})
        </Text>
      </View>

      {/* Add Tag Form */}
      <View
        style={[
          styles.formCard,
          { backgroundColor: isDark ? '#1E293B' : '#FFFFFF', borderColor: isDark ? '#334155' : '#E2E8F0' },
        ]}>
        <Text style={[styles.formLabel, { color: isDark ? '#CBD5E1' : '#334155' }]}>
          Create New Tag
        </Text>

        <View style={styles.inputRow}>
          <TextInput
            style={[
              styles.input,
              { color: isDark ? '#F8FAFC' : '#0F172A', backgroundColor: isDark ? '#0F172A' : '#F8FAFC' },
            ]}
            placeholder="Tag name (e.g. urgent)"
            placeholderTextColor="#94A3B8"
            value={newTagName}
            onChangeText={setNewTagName}
          />
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: '#3B82F6' }, !newTagName.trim() && styles.disabledBtn]}
            onPress={handleCreateTag}
            disabled={!newTagName.trim()}>
            <Plus size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tags List */}
      <View style={styles.tagsContainer}>
        {tags.map((tag) => {
          const count = notes.filter((n) => n.tags.includes(tag.id)).length;
          return (
            <View
              key={tag.id}
              style={[
                styles.tagChip,
                { backgroundColor: isDark ? '#1E293B' : '#FFFFFF', borderColor: isDark ? '#334155' : '#E2E8F0' },
              ]}>
              <Text style={[styles.tagName, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
                #{tag.name}
              </Text>
              <Text style={styles.tagBadgeCount}>{count}</Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  formCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledBtn: {
    opacity: 0.4,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  colorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  selectedColorDot: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  grid: {
    gap: 10,
  },
  catCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  catLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  colorBadge: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  catName: {
    fontSize: 14,
    fontWeight: '600',
  },
  catCount: {
    fontSize: 12,
    color: '#94A3B8',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  tagName: {
    fontSize: 13,
    fontWeight: '600',
  },
  tagBadgeCount: {
    fontSize: 11,
    fontWeight: '700',
    color: '#3B82F6',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
});
