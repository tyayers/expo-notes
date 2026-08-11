import {
  Bold,
  CheckSquare,
  Code,
  Heading2,
  Image as ImageIcon,
  Italic,
  Link,
  Quote,
  Table as TableIcon,
} from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

interface MarkdownToolbarProps {
  onInsertSnippet: (snippet: string) => void;
  isDark?: boolean;
}

export const MarkdownToolbar: React.FC<MarkdownToolbarProps> = ({
  onInsertSnippet,
  isDark = false,
}) => {
  const tools = [
    {
      id: 'bold',
      icon: Bold,
      action: () => onInsertSnippet('**bold text**'),
    },
    {
      id: 'italic',
      icon: Italic,
      action: () => onInsertSnippet('*italic text*'),
    },
    {
      id: 'heading',
      icon: Heading2,
      action: () => onInsertSnippet('\n## New Heading\n'),
    },
    {
      id: 'checklist',
      icon: CheckSquare,
      action: () => onInsertSnippet('\n- [ ] Task item\n'),
    },
    {
      id: 'table',
      icon: TableIcon,
      action: () =>
        onInsertSnippet(
          '\n| Column 1 | Column 2 | Column 3 |\n|---|---|---|\n| Item A | Item B | Item C |\n'
        ),
    },
    {
      id: 'code',
      icon: Code,
      action: () => onInsertSnippet('\n```typescript\n// Write your code here\n```\n'),
    },
    {
      id: 'quote',
      icon: Quote,
      action: () => onInsertSnippet('\n> Blockquote text\n'),
    },
    {
      id: 'link',
      icon: Link,
      action: () => onInsertSnippet('[Link Title](https://example.com)'),
    },
    {
      id: 'image',
      icon: ImageIcon,
      action: () => onInsertSnippet('![Image Alt](https://picsum.photos/600/300)'),
    },
  ];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
          borderColor: isDark ? '#334155' : '#E2E8F0',
        },
      ]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {tools.map((item) => {
          const IconComp = item.icon;
          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.toolBtn,
                { backgroundColor: isDark ? '#0F172A' : '#FFFFFF' },
              ]}
              onPress={item.action}
              activeOpacity={0.7}>
              <IconComp size={18} color={isDark ? '#CBD5E1' : '#475569'} />
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 6,
  },
  scroll: {
    paddingHorizontal: 12,
    gap: 8,
    alignItems: 'center',
  },
  toolBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
});
