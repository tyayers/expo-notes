import { useNotes } from '@/context/NotesContext';
import { getSyncConfig, updateSyncConfig } from '@/services/syncService';
import {
  Cloud,
  CloudOff,
  Database,
  Globe,
  RefreshCw,
  Server,
  Trash2,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch as RNSwitch,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';

export default function SyncSettingsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const {
    notes,
    syncQueueCount,
    isSyncing,
    lastSyncedAt,
    triggerManualSync,
    reloadAll,
  } = useNotes();

  const [config, setConfig] = useState(getSyncConfig());
  const [apiUrlInput, setApiUrlInput] = useState(config.apiUrl);

  const handleToggleMock = (val: boolean) => {
    updateSyncConfig({ mockServerMode: val });
    setConfig(getSyncConfig());
  };

  const handleToggleAutoSync = (val: boolean) => {
    updateSyncConfig({ autoSyncEnabled: val });
    setConfig(getSyncConfig());
  };

  const handleSaveApiUrl = () => {
    updateSyncConfig({ apiUrl: apiUrlInput.trim() });
    setConfig(getSyncConfig());
  };

  const formattedLastSync = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleString()
    : 'Never synced';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: isDark ? '#0F172A' : '#F8FAFC' }]}
      contentContainerStyle={styles.content}>
      {/* Header Info */}
      <View
        style={[
          styles.statusCard,
          { backgroundColor: isDark ? '#1E293B' : '#FFFFFF', borderColor: isDark ? '#334155' : '#E2E8F0' },
        ]}>
        <View style={styles.statusHeader}>
          <View style={styles.statusTitleGroup}>
            {syncQueueCount > 0 ? (
              <CloudOff size={24} color="#F59E0B" />
            ) : (
              <Cloud size={24} color="#10B981" />
            )}
            <View>
              <Text style={[styles.statusTitle, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
                {syncQueueCount > 0
                  ? `${syncQueueCount} Changes Pending Sync`
                  : 'All Changes Synced'}
              </Text>
              <Text style={styles.statusSub}>Last Sync: {formattedLastSync}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.syncBtn, isSyncing && styles.disabledBtn]}
            onPress={triggerManualSync}
            disabled={isSyncing}>
            {isSyncing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <RefreshCw size={16} color="#FFFFFF" />
                <Text style={styles.syncBtnText}>Sync Now</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Storage Specs */}
      <View style={styles.sectionHeader}>
        <Database size={18} color="#6366F1" />
        <Text style={[styles.sectionTitle, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
          Local Storage Info
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: isDark ? '#1E293B' : '#FFFFFF', borderColor: isDark ? '#334155' : '#E2E8F0' },
        ]}>
        <View style={styles.row}>
          <Text style={[styles.rowLabel, { color: isDark ? '#CBD5E1' : '#334155' }]}>
            Total Notes Stored
          </Text>
          <Text style={[styles.rowValue, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
            {notes.length} notes
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={[styles.rowLabel, { color: isDark ? '#CBD5E1' : '#334155' }]}>
            Local Database Engine
          </Text>
          <Text style={[styles.rowValue, { color: '#10B981' }]}>
            SQLite / AsyncStorage
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={[styles.rowLabel, { color: isDark ? '#CBD5E1' : '#334155' }]}>
            Offline Capability
          </Text>
          <Text style={[styles.rowValue, { color: '#10B981' }]}>100% Offline Active</Text>
        </View>
      </View>

      {/* Server API Settings */}
      <View style={styles.sectionHeader}>
        <Server size={18} color="#0EA5E9" />
        <Text style={[styles.sectionTitle, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
          Server Sync API Config
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: isDark ? '#1E293B' : '#FFFFFF', borderColor: isDark ? '#334155' : '#E2E8F0' },
        ]}>
        <View style={styles.switchRow}>
          <View style={styles.switchLeft}>
            <Text style={[styles.switchTitle, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
              Mock Server Mode
            </Text>
            <Text style={styles.switchSub}>
              Simulate server sync API response without external server
            </Text>
          </View>
          <RNSwitch
            value={config.mockServerMode}
            onValueChange={handleToggleMock}
            trackColor={{ false: '#CBD5E1', true: '#6366F1' }}
          />
        </View>

        <View style={styles.switchRow}>
          <View style={styles.switchLeft}>
            <Text style={[styles.switchTitle, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
              Auto Sync
            </Text>
            <Text style={styles.switchSub}>
              Automatically process local queue when online
            </Text>
          </View>
          <RNSwitch
            value={config.autoSyncEnabled}
            onValueChange={handleToggleAutoSync}
            trackColor={{ false: '#CBD5E1', true: '#6366F1' }}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: isDark ? '#CBD5E1' : '#334155' }]}>
            Server REST API Base URL
          </Text>
          <View style={styles.apiUrlRow}>
            <TextInput
              style={[
                styles.input,
                { color: isDark ? '#F8FAFC' : '#0F172A', backgroundColor: isDark ? '#0F172A' : '#F8FAFC' },
              ]}
              value={apiUrlInput}
              onChangeText={setApiUrlInput}
              placeholder="https://api.yourserver.com/v1"
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveApiUrl}>
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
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
  statusCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  statusSub: {
    fontSize: 12,
    color: '#64748B',
  },
  syncBtn: {
    backgroundColor: '#6366F1',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  syncBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  disabledBtn: {
    opacity: 0.6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  card: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLabel: {
    fontSize: 14,
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLeft: {
    flex: 1,
    paddingRight: 10,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  switchSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  inputGroup: {
    gap: 6,
    marginTop: 4,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  apiUrlRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    height: 42,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  saveBtn: {
    backgroundColor: '#0EA5E9',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});
