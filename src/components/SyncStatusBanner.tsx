import { useNotes } from '@/context/NotesContext';
import { Cloud, CloudOff, RefreshCw } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export const SyncStatusBanner: React.FC<{ isDark?: boolean }> = ({ isDark = false }) => {
  const { syncQueueCount, isSyncing, lastSyncedAt, triggerManualSync } = useNotes();

  const formattedLastSync = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Never';

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
          borderColor: isDark ? '#334155' : '#E2E8F0',
        },
      ]}>
      <View style={styles.left}>
        {syncQueueCount > 0 ? (
          <CloudOff size={16} color="#F59E0B" />
        ) : (
          <Cloud size={16} color="#10B981" />
        )}
        <View>
          <Text style={[styles.titleText, { color: isDark ? '#F1F5F9' : '#1E293B' }]}>
            {syncQueueCount > 0
              ? `${syncQueueCount} pending local ${syncQueueCount === 1 ? 'change' : 'changes'}`
              : 'Local DB & Sync Ready'}
          </Text>
          <Text style={styles.subText}>
            {syncQueueCount > 0 ? 'Saved offline' : `Last sync: ${formattedLastSync}`}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.syncBtn,
          { backgroundColor: isDark ? '#312E81' : '#EEF2FF' },
        ]}
        onPress={triggerManualSync}
        disabled={isSyncing}
        activeOpacity={0.7}>
        {isSyncing ? (
          <ActivityIndicator size="small" color="#6366F1" />
        ) : (
          <>
            <RefreshCw size={14} color="#6366F1" />
            <Text style={styles.syncBtnText}>Sync</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  titleText: {
    fontSize: 13,
    fontWeight: '600',
  },
  subText: {
    fontSize: 11,
    color: '#64748B',
  },
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  syncBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6366F1',
  },
});
