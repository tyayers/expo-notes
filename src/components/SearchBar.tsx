import { useNotes } from '@/context/NotesContext';
import { Search, X } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

export const SearchBar: React.FC<{ isDark?: boolean }> = ({ isDark = false }) => {
  const { filter, updateFilter } = useNotes();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
          borderColor: isDark ? '#334155' : '#E2E8F0',
        },
      ]}>
      <Search size={18} color={isDark ? '#94A3B8' : '#64748B'} />
      <TextInput
        style={[styles.input, { color: isDark ? '#F8FAFC' : '#0F172A' }]}
        placeholder="Search notes, tags, tables, code..."
        placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
        value={filter.searchQuery}
        onChangeText={(q) => updateFilter({ searchQuery: q })}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {filter.searchQuery.length > 0 && (
        <TouchableOpacity onPress={() => updateFilter({ searchQuery: '' })}>
          <X size={18} color={isDark ? '#94A3B8' : '#64748B'} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
    marginHorizontal: 16,
    marginVertical: 4,
  },
  input: {
    flex: 1,
    fontSize: 14,
    height: '100%',
  },
});
