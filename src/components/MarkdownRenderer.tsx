import { Check, CheckSquare, Copy, ExternalLink, Square } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface MarkdownRendererProps {
  content: string;
  onContentChange?: (updatedContent: string) => void;
  textColor?: string;
  isDark?: boolean;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  onContentChange,
  textColor = '#1E293B',
  isDark = false,
}) => {
  const [copiedCodeIndex, setCopiedCodeIndex] = useState<number | null>(null);

  const handleCopyCode = (codeText: string, index: number) => {
    // Copy code logic
    setCopiedCodeIndex(index);
    setTimeout(() => setCopiedCodeIndex(null), 2000);
  };

  const handleToggleChecklist = (lineIndex: number) => {
    if (!onContentChange) return;
    const lines = content.split('\n');
    const targetLine = lines[lineIndex];

    if (targetLine.includes('- [ ]')) {
      lines[lineIndex] = targetLine.replace('- [ ]', '- [x]');
    } else if (targetLine.includes('- [x]')) {
      lines[lineIndex] = targetLine.replace('- [x]', '- [ ]');
    }

    onContentChange(lines.join('\n'));
  };

  // Parse lines into blocks (headers, tables, code blocks, lists, blockquotes, paragraphs)
  const renderFormattedBlocks = () => {
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];

    let i = 0;
    while (i < lines.length) {
      const line = lines[i];

      // Code block start ```
      if (line.trim().startsWith('```')) {
        const lang = line.trim().replace('```', '').trim() || 'code';
        const codeLines: string[] = [];
        let j = i + 1;
        while (j < lines.length && !lines[j].trim().startsWith('```')) {
          codeLines.push(lines[j]);
          j++;
        }
        const codeText = codeLines.join('\n');
        const codeIndex = i;

        elements.push(
          <View
            key={`code-${i}`}
            style={[
              styles.codeBlockContainer,
              { backgroundColor: isDark ? '#0F172A' : '#1E293B' },
            ]}>
            <View style={styles.codeHeader}>
              <Text style={styles.codeLangText}>{lang.toUpperCase()}</Text>
              <TouchableOpacity
                style={styles.copyBtn}
                onPress={() => handleCopyCode(codeText, codeIndex)}>
                {copiedCodeIndex === codeIndex ? (
                  <>
                    <Check size={14} color="#10B981" />
                    <Text style={styles.copyBtnTextSuccess}>Copied</Text>
                  </>
                ) : (
                  <>
                    <Copy size={14} color="#94A3B8" />
                    <Text style={styles.copyBtnText}>Copy</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Text style={styles.codeBlockText}>{codeText}</Text>
            </ScrollView>
          </View>
        );

        i = j + 1;
        continue;
      }

      // Markdown Table start (lines containing '|')
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        const tableLines: string[] = [];
        let j = i;
        while (j < lines.length && lines[j].trim().startsWith('|') && lines[j].trim().endsWith('|')) {
          tableLines.push(lines[j]);
          j++;
        }

        // Parse Table Header, Divider, Rows
        if (tableLines.length >= 2) {
          const headerCells = tableLines[0]
            .split('|')
            .slice(1, -1)
            .map((c) => c.trim());
          
          const rowLines = tableLines.filter((_, idx) => idx !== 1); // Skip separator line |---|
          const bodyRows = rowLines.slice(1).map((r) =>
            r
              .split('|')
              .slice(1, -1)
              .map((c) => c.trim())
          );

          elements.push(
            <ScrollView
              key={`table-${i}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.tableScroll}>
              <View
                style={[
                  styles.tableContainer,
                  { borderColor: isDark ? '#334155' : '#E2E8F0' },
                ]}>
                {/* Header Row */}
                <View
                  style={[
                    styles.tableRow,
                    styles.tableHeaderRow,
                    { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' },
                  ]}>
                  {headerCells.map((cell, cIdx) => (
                    <View
                      key={`th-${cIdx}`}
                      style={[
                        styles.tableCell,
                        { borderRightWidth: cIdx < headerCells.length - 1 ? 1 : 0, borderColor: isDark ? '#334155' : '#CBD5E1' },
                      ]}>
                      <Text style={[styles.tableHeaderText, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
                        {cell}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Body Rows */}
                {bodyRows.map((row, rIdx) => (
                  <View
                    key={`tr-${rIdx}`}
                    style={[
                      styles.tableRow,
                      {
                        backgroundColor:
                          rIdx % 2 === 0
                            ? isDark
                              ? '#0F172A'
                              : '#FFFFFF'
                            : isDark
                            ? '#1E293B'
                            : '#F8FAFC',
                        borderTopWidth: 1,
                        borderColor: isDark ? '#334155' : '#E2E8F0',
                      },
                    ]}>
                    {row.map((cell, cIdx) => (
                      <View
                        key={`td-${cIdx}`}
                        style={[
                          styles.tableCell,
                          { borderRightWidth: cIdx < row.length - 1 ? 1 : 0, borderColor: isDark ? '#334155' : '#CBD5E1' },
                        ]}>
                        <Text style={[styles.tableCellText, { color: isDark ? '#CBD5E1' : '#334155' }]}>
                          {cell}
                        </Text>
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            </ScrollView>
          );
        }

        i = j;
        continue;
      }

      // Checklists: - [ ] or - [x]
      if (line.trim().startsWith('- [ ]') || line.trim().startsWith('- [x]')) {
        const isChecked = line.trim().startsWith('- [x]');
        const text = line.trim().replace(/- \[(x| )\]/, '').trim();
        const currentLineIdx = i;

        elements.push(
          <TouchableOpacity
            key={`check-${i}`}
            style={styles.checklistRow}
            activeOpacity={0.7}
            onPress={() => handleToggleChecklist(currentLineIdx)}>
            {isChecked ? (
              <CheckSquare size={20} color="#6366F1" style={styles.checkIcon} />
            ) : (
              <Square size={20} color={isDark ? '#64748B' : '#94A3B8'} style={styles.checkIcon} />
            )}
            <Text
              style={[
                styles.checklistText,
                { color: isDark ? '#E2E8F0' : '#334155' },
                isChecked && styles.checklistCompleted,
              ]}>
              {renderInlineText(text, textColor, isDark)}
            </Text>
          </TouchableOpacity>
        );

        i++;
        continue;
      }

      // Headers (#, ##, ###)
      if (line.startsWith('# ')) {
        elements.push(
          <Text key={`h1-${i}`} style={[styles.h1, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
            {line.replace('# ', '')}
          </Text>
        );
        i++;
        continue;
      }
      if (line.startsWith('## ')) {
        elements.push(
          <Text key={`h2-${i}`} style={[styles.h2, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>
            {line.replace('## ', '')}
          </Text>
        );
        i++;
        continue;
      }
      if (line.startsWith('### ')) {
        elements.push(
          <Text key={`h3-${i}`} style={[styles.h3, { color: isDark ? '#E2E8F0' : '#334155' }]}>
            {line.replace('### ', '')}
          </Text>
        );
        i++;
        continue;
      }

      // Blockquotes (> quote)
      if (line.startsWith('> ')) {
        elements.push(
          <View
            key={`quote-${i}`}
            style={[
              styles.blockquote,
              {
                borderLeftColor: '#6366F1',
                backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
              },
            ]}>
            <Text style={[styles.blockquoteText, { color: isDark ? '#94A3B8' : '#475569' }]}>
              {renderInlineText(line.replace('> ', ''), textColor, isDark)}
            </Text>
          </View>
        );
        i++;
        continue;
      }

      // Image embedding: ![alt](url)
      const imgMatch = line.match(/^!\[(.*?)\]\((.*?)\)$/);
      if (imgMatch) {
        const alt = imgMatch[1];
        const imgUrl = imgMatch[2];
        elements.push(
          <View key={`img-${i}`} style={styles.imageContainer}>
            <Image source={{ uri: imgUrl }} style={styles.imageEmbed} resizeMode="cover" />
            {alt ? <Text style={styles.imageAlt}>{alt}</Text> : null}
          </View>
        );
        i++;
        continue;
      }

      // Horizontal Rule ---
      if (line.trim() === '---') {
        elements.push(
          <View
            key={`hr-${i}`}
            style={[styles.hr, { backgroundColor: isDark ? '#334155' : '#E2E8F0' }]}
          />
        );
        i++;
        continue;
      }

      // Bullet lists
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const text = line.trim().substring(2);
        elements.push(
          <View key={`bullet-${i}`} style={styles.bulletRow}>
            <View style={[styles.bulletDot, { backgroundColor: '#6366F1' }]} />
            <Text style={[styles.paragraph, { color: textColor }]}>
              {renderInlineText(text, textColor, isDark)}
            </Text>
          </View>
        );
        i++;
        continue;
      }

      // Empty line / paragraph
      if (line.trim() === '') {
        elements.push(<View key={`empty-${i}`} style={{ height: 10 }} />);
        i++;
        continue;
      }

      // Normal paragraph line
      elements.push(
        <Text key={`p-${i}`} style={[styles.paragraph, { color: textColor }]}>
          {renderInlineText(line, textColor, isDark)}
        </Text>
      );

      i++;
    }

    return elements;
  };

  return <View style={styles.container}>{renderFormattedBlocks()}</View>;
};

// Helper function to render bold, italic, inline code, and links
function renderInlineText(text: string, textColor: string, isDark: boolean): React.ReactNode {
  // Check for link [text](url)
  const parts: React.ReactNode[] = [];
  const linkRegex = /\[(.*?)\]\((.*?)\)/g;

  let lastIndex = 0;
  let match;

  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(parseFormattedInline(text.substring(lastIndex, match.index), `txt-${lastIndex}`, isDark));
    }

    const linkText = match[1];
    const linkUrl = match[2];

    parts.push(
      <Text
        key={`link-${match.index}`}
        style={styles.linkText}
        onPress={() => Linking.openURL(linkUrl)}>
        {linkText} <ExternalLink size={12} color="#6366F1" />
      </Text>
    );

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(parseFormattedInline(text.substring(lastIndex), `txt-${lastIndex}`, isDark));
  }

  return parts;
}

function parseFormattedInline(text: string, keyPrefix: string, isDark: boolean): React.ReactNode {
  // Basic parser for **bold** and `code`
  if (text.includes('**')) {
    const chunks = text.split('**');
    return (
      <Text key={keyPrefix}>
        {chunks.map((chunk, idx) =>
          idx % 2 === 1 ? (
            <Text key={`${keyPrefix}-b-${idx}`} style={styles.boldText}>
              {chunk}
            </Text>
          ) : (
            chunk
          )
        )}
      </Text>
    );
  }

  if (text.includes('`')) {
    const chunks = text.split('`');
    return (
      <Text key={keyPrefix}>
        {chunks.map((chunk, idx) =>
          idx % 2 === 1 ? (
            <Text
              key={`${keyPrefix}-c-${idx}`}
              style={[
                styles.inlineCode,
                { backgroundColor: isDark ? '#334155' : '#F1F5F9', color: isDark ? '#F1F5F9' : '#0F172A' },
              ]}>
              {chunk}
            </Text>
          ) : (
            chunk
          )
        )}
      </Text>
    );
  }

  return text;
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  h1: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 12,
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  h3: {
    fontSize: 17,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 4,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 24,
  },
  boldText: {
    fontWeight: '700',
  },
  inlineCode: {
    fontFamily: 'monospace',
    fontSize: 13,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  linkText: {
    color: '#6366F1',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  codeBlockContainer: {
    borderRadius: 10,
    padding: 12,
    marginVertical: 8,
    overflow: 'hidden',
  },
  codeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    marginBottom: 8,
  },
  codeLangText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  copyBtnText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '500',
  },
  copyBtnTextSuccess: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '600',
  },
  codeBlockText: {
    color: '#E2E8F0',
    fontFamily: 'monospace',
    fontSize: 13,
    lineHeight: 20,
  },
  tableScroll: {
    marginVertical: 8,
  },
  tableContainer: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
  },
  tableHeaderRow: {
    borderBottomWidth: 1,
  },
  tableCell: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 100,
    justifyContent: 'center',
  },
  tableHeaderText: {
    fontSize: 13,
    fontWeight: '700',
  },
  tableCellText: {
    fontSize: 13,
  },
  checklistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
    gap: 8,
  },
  checkIcon: {
    marginTop: 2,
  },
  checklistText: {
    fontSize: 15,
    flex: 1,
  },
  checklistCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  blockquote: {
    borderLeftWidth: 4,
    paddingLeft: 12,
    paddingVertical: 8,
    borderRadius: 4,
    marginVertical: 6,
  },
  blockquoteText: {
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginVertical: 2,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 9,
  },
  hr: {
    height: 1,
    width: '100%',
    marginVertical: 12,
  },
  imageContainer: {
    marginVertical: 8,
    alignItems: 'center',
  },
  imageEmbed: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  imageAlt: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
    fontStyle: 'italic',
  },
});
