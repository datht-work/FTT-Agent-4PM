'use client';

import { useState, useEffect } from 'react';
import { HistoryEntry, loadHistory, deleteSnapshot, clearHistory, formatHistoryDate } from '@/lib/store/history';
import styles from './HistoryPanel.module.css';

interface Props {
  onClose: () => void;
  onRestore: (entry: HistoryEntry) => void;
}

export default function HistoryPanel({ onClose, onRestore }: Props) {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setEntries(loadHistory());
  }, []);

  const handleDelete = (id: string) => {
    deleteSnapshot(id);
    setEntries(prev => prev.filter(e => e.id !== id));
  };

  const handleClearAll = () => {
    if (confirmClear) {
      clearHistory();
      setEntries([]);
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.panel} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div>
            <h3 className={styles.title}>🕘 History</h3>
            <p className={styles.subtitle}>Saved tracking plan snapshots (last {entries.length} of 10)</p>
          </div>
          <div className={styles.headerActions}>
            {entries.length > 0 && (
              <button
                className={`btn btn-sm ${confirmClear ? styles.confirmBtn : 'btn-ghost'}`}
                onClick={handleClearAll}
              >
                {confirmClear ? '⚠️ Confirm Clear' : 'Clear All'}
              </button>
            )}
            <button className={styles.closeBtn} onClick={onClose} aria-label="Close">×</button>
          </div>
        </div>

        {/* Entry list */}
        <div className={styles.list}>
          {entries.length === 0 ? (
            <div className={styles.empty}>
              <span className={styles.emptyIcon}>📭</span>
              <p>No saved snapshots yet.</p>
              <p className={styles.emptyHint}>Snapshots are saved automatically when you analyze a file.</p>
            </div>
          ) : (
            entries.map(entry => (
              <div key={entry.id} className={styles.entry}>
                <div className={styles.entryLeft}>
                  <span className={styles.fileName}>{entry.fileName}</span>
                  <span className={styles.entryMeta}>
                    {formatHistoryDate(entry.savedAt)} · {entry.eventCount} events
                  </span>
                  <div className={styles.entryPills}>
                    <span className={styles.pillP0}>{entry.p0Count} P0</span>
                    <span className={styles.pillP1}>{entry.p1Count} P1</span>
                    <span className={styles.pillP2}>{entry.p2Count} P2</span>
                  </div>
                </div>
                <div className={styles.entryActions}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => { onRestore(entry); onClose(); }}
                  >
                    Restore
                  </button>
                  <button
                    className={styles.deleteBtn}
                    onClick={() => handleDelete(entry.id)}
                    aria-label="Delete snapshot"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
