import { clearSyncQueue, getSyncQueue, markNoteSynced } from '@/services/db';
import { SyncQueueItem } from '@/types/note';

export interface SyncConfig {
  apiUrl: string;
  autoSyncEnabled: boolean;
  mockServerMode: boolean;
}

export interface SyncResult {
  success: boolean;
  processedCount: number;
  error?: string;
  timestamp: number;
}

let syncConfig: SyncConfig = {
  apiUrl: 'https://api.example-notes-server.com/v1',
  autoSyncEnabled: true,
  mockServerMode: true,
};

let lastSyncTimestamp: number | null = null;
let isSyncing = false;

export function getSyncConfig(): SyncConfig {
  return { ...syncConfig };
}

export function updateSyncConfig(newConfig: Partial<SyncConfig>) {
  syncConfig = { ...syncConfig, ...newConfig };
}

export function getLastSyncTime(): number | null {
  return lastSyncTimestamp;
}

export async function processSync(): Promise<SyncResult> {
  if (isSyncing) {
    return {
      success: false,
      processedCount: 0,
      error: 'Sync already in progress',
      timestamp: Date.now(),
    };
  }

  isSyncing = true;
  try {
    const queue = await getSyncQueue();
    if (queue.length === 0) {
      lastSyncTimestamp = Date.now();
      isSyncing = false;
      return { success: true, processedCount: 0, timestamp: lastSyncTimestamp };
    }

    if (syncConfig.mockServerMode) {
      // Simulate network roundtrip delay
      await new Promise((resolve) => setTimeout(resolve, 800));

      for (const item of queue) {
        const mockServerId = `srv-${item.noteId.replace('note-', '')}`;
        await markNoteSynced(item.noteId, mockServerId);
      }

      await clearSyncQueue();
      lastSyncTimestamp = Date.now();
      isSyncing = false;

      return {
        success: true,
        processedCount: queue.length,
        timestamp: lastSyncTimestamp,
      };
    } else {
      // Real API Sync call
      const response = await fetch(`${syncConfig.apiUrl}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: queue }),
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }

      const data = await response.json();
      for (const item of queue) {
        await markNoteSynced(item.noteId, data?.serverIds?.[item.noteId] || `srv-${item.noteId}`);
      }

      await clearSyncQueue();
      lastSyncTimestamp = Date.now();
      isSyncing = false;

      return {
        success: true,
        processedCount: queue.length,
        timestamp: lastSyncTimestamp,
      };
    }
  } catch (err: any) {
    isSyncing = false;
    return {
      success: false,
      processedCount: 0,
      error: err?.message || 'Network / Sync server unavailable',
      timestamp: Date.now(),
    };
  }
}
