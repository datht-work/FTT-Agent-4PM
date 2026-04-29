// Local History Manager
// Saves/restores tracking plan snapshots in localStorage + IndexedDB fallback

import { TrackingEvent } from '../figma/types';

export interface HistoryEntry {
  id: string;
  savedAt: string;        // ISO timestamp
  fileName: string;
  figmaUrl: string;
  eventCount: number;
  p0Count: number;
  p1Count: number;
  p2Count: number;
  events: TrackingEvent[];
}

const STORAGE_KEY = 'ftt-history';
const MAX_ENTRIES = 10;

// ─── Load / Save ─────────────────────────────────────────────────────────────

export function loadHistory(): HistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as HistoryEntry[];
  } catch { /* ignore */ }
  return [];
}

function saveHistory(entries: HistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (e) {
    // localStorage quota exceeded — trim oldest and retry
    const trimmed = entries.slice(0, Math.floor(MAX_ENTRIES / 2));
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed)); } catch { /* ignore */ }
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Save current tracking plan as a history entry.
 * Older entries beyond MAX_ENTRIES are removed.
 */
export function saveSnapshot(
  fileName: string,
  figmaUrl: string,
  events: TrackingEvent[]
): HistoryEntry {
  const existing = loadHistory();

  const entry: HistoryEntry = {
    id: `snap_${Date.now()}`,
    savedAt: new Date().toISOString(),
    fileName,
    figmaUrl,
    eventCount: events.length,
    p0Count: events.filter(e => e.priority === 'P0').length,
    p1Count: events.filter(e => e.priority === 'P1').length,
    p2Count: events.filter(e => e.priority === 'P2').length,
    events,
  };

  // Newest first, cap at MAX_ENTRIES
  const updated = [entry, ...existing].slice(0, MAX_ENTRIES);
  saveHistory(updated);
  return entry;
}

/**
 * Delete a history entry by ID
 */
export function deleteSnapshot(id: string): void {
  const existing = loadHistory();
  saveHistory(existing.filter(e => e.id !== id));
}

/**
 * Clear all history
 */
export function clearHistory(): void {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
}

// ─── Diff ─────────────────────────────────────────────────────────────────────

export interface EventDiff {
  added: TrackingEvent[];
  removed: TrackingEvent[];
  modified: Array<{ before: TrackingEvent; after: TrackingEvent }>;
  unchanged: TrackingEvent[];
}

/**
 * Compare two lists of tracking events and return a structured diff
 */
export function diffEvents(before: TrackingEvent[], after: TrackingEvent[]): EventDiff {
  const beforeMap = new Map(before.map(e => [e.id, e]));
  const afterMap  = new Map(after.map(e => [e.id, e]));

  const added   = after.filter(e => !beforeMap.has(e.id));
  const removed = before.filter(e => !afterMap.has(e.id));

  const modified: EventDiff['modified'] = [];
  const unchanged: TrackingEvent[] = [];

  for (const afterEvent of after) {
    const beforeEvent = beforeMap.get(afterEvent.id);
    if (!beforeEvent) continue;
    if (
      beforeEvent.eventName !== afterEvent.eventName ||
      beforeEvent.priority  !== afterEvent.priority  ||
      beforeEvent.trigger   !== afterEvent.trigger
    ) {
      modified.push({ before: beforeEvent, after: afterEvent });
    } else {
      unchanged.push(afterEvent);
    }
  }

  return { added, removed, modified, unchanged };
}

/** Format a saved-at ISO string into a human-readable label */
export function formatHistoryDate(isoString: string): string {
  const date = new Date(isoString);
  const now  = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1)   return 'Just now';
  if (diffMins < 60)  return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7)   return `${diffDays}d ago`;
  return date.toLocaleDateString();
}
