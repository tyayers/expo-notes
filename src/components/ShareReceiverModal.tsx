import { useNotes } from '@/context/NotesContext';
import { ArrowRight, Globe, Link, Share2, Sparkles, Type, X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface ShareReceiverModalProps {
  visible: boolean;
  onClose: () => void;
  isDark?: boolean;
}

export const ShareReceiverModal: React.FC<ShareReceiverModalProps> = ({
  visible,
  onClose,
  isDark = false,
}) => {
  const { importSharePayload } = useNotes();
  const [pastedUrl, setPastedUrl] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [title, setTitle] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const sampleLinks = [
    { title: 'React Native Docs', url: 'https://reactnative.dev' },
    { title: 'Expo SDK 57 Guide', url: 'https://docs.expo.dev/versions/v57.0.0/' },
    { title: 'GitHub Repository', url: 'https://github.com/expo/expo' },
  ];

  const handleImport = async () => {
    if (!pastedUrl.trim() && !pastedText.trim()) return;

    setIsProcessing(true);
    try {
      await importSharePayload({
        title: title.trim() || undefined,
        url: pastedUrl.trim() || undefined,
        text: pastedText.trim() || undefined,
        type: pastedUrl.trim() ? 'url' : 'text',
      });
      setPastedUrl('');
      setPastedText('');
      setTitle('');
      onClose();
    } finally {
      setIsProcessing(false);
    }
  };

  const applySample = (sample: { title: string; url: string }) => {
    setTitle(sample.title);
    setPastedUrl(sample.url);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View
          style={[
            styles.modalContent,
            { backgroundColor: isDark ? '#1E293B' : '#FFFFFF' },
          ]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleGroup}>
              <View style={styles.iconCircle}>
                <Share2 size={18} color="#6366F1" />
              </View>
              <View>
                <Text style={[styles.headerTitle, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
                  Share Receiver & Importer
                </Text>
                <Text style={styles.headerSub}>
                  Accept shared links or text from mobile apps
                </Text>
              </View>
            </View>

            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={isDark ? '#94A3B8' : '#64748B'} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
            {/* Quick Presets */}
            <Text style={[styles.sectionLabel, { color: isDark ? '#94A3B8' : '#64748B' }]}>
              TEST SAMPLE SHARED LINKS
            </Text>
            <View style={styles.samplesRow}>
              {sampleLinks.map((s, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.samplePill,
                    { backgroundColor: isDark ? '#0F172A' : '#F1F5F9' },
                  ]}
                  onPress={() => applySample(s)}>
                  <Globe size={12} color="#3B82F6" />
                  <Text style={[styles.sampleText, { color: isDark ? '#CBD5E1' : '#334155' }]}>
                    {s.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Inputs */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: isDark ? '#CBD5E1' : '#334155' }]}>
                Note Title (Optional)
              </Text>
              <View
                style={[
                  styles.inputWrapper,
                  { backgroundColor: isDark ? '#0F172A' : '#F8FAFC', borderColor: isDark ? '#334155' : '#E2E8F0' },
                ]}>
                <Type size={16} color="#64748B" />
                <TextInput
                  style={[styles.input, { color: isDark ? '#F8FAFC' : '#0F172A' }]}
                  placeholder="e.g. Modern Mobile Architecture"
                  placeholderTextColor="#94A3B8"
                  value={title}
                  onChangeText={setTitle}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: isDark ? '#CBD5E1' : '#334155' }]}>
                Shared Web URL
              </Text>
              <View
                style={[
                  styles.inputWrapper,
                  { backgroundColor: isDark ? '#0F172A' : '#F8FAFC', borderColor: isDark ? '#334155' : '#E2E8F0' },
                ]}>
                <Link size={16} color="#3B82F6" />
                <TextInput
                  style={[styles.input, { color: isDark ? '#F8FAFC' : '#0F172A' }]}
                  placeholder="https://..."
                  placeholderTextColor="#94A3B8"
                  value={pastedUrl}
                  onChangeText={setPastedUrl}
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: isDark ? '#CBD5E1' : '#334155' }]}>
                Shared Text / Article Content
              </Text>
              <View
                style={[
                  styles.textAreaWrapper,
                  { backgroundColor: isDark ? '#0F172A' : '#F8FAFC', borderColor: isDark ? '#334155' : '#E2E8F0' },
                ]}>
                <TextInput
                  style={[styles.textArea, { color: isDark ? '#F8FAFC' : '#0F172A' }]}
                  placeholder="Paste excerpt or shared content..."
                  placeholderTextColor="#94A3B8"
                  value={pastedText}
                  onChangeText={setPastedText}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
            </View>

            {/* Info Box */}
            <View style={styles.infoBox}>
              <Sparkles size={16} color="#6366F1" />
              <Text style={styles.infoText}>
                The app will auto-parse the link, format a clean markdown template with tasks, auto-assign tags & category, and save offline!
              </Text>
            </View>
          </ScrollView>

          {/* Action Button */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={[
                styles.importBtn,
                (!pastedUrl.trim() && !pastedText.trim()) && styles.disabledBtn,
              ]}
              onPress={handleImport}
              disabled={(!pastedUrl.trim() && !pastedText.trim()) || isProcessing}
              activeOpacity={0.8}>
              <Text style={styles.importBtnText}>
                {isProcessing ? 'Importing...' : 'Import into Notes'}
              </Text>
              <ArrowRight size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  headerSub: {
    fontSize: 12,
    color: '#64748B',
  },
  closeBtn: {
    padding: 6,
  },
  body: {
    paddingHorizontal: 20,
  },
  bodyContent: {
    paddingVertical: 16,
    gap: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  samplesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  samplePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  sampleText: {
    fontSize: 12,
    fontWeight: '500',
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
  },
  textAreaWrapper: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  textArea: {
    fontSize: 14,
    minHeight: 80,
  },
  infoBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#EEF2FF',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 12,
    color: '#4338CA',
    flex: 1,
    lineHeight: 18,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  importBtn: {
    backgroundColor: '#6366F1',
    height: 50,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  disabledBtn: {
    opacity: 0.5,
  },
  importBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
