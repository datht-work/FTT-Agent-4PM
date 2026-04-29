'use client';

import { useMemo, useState, useCallback } from 'react';
import { useTracking } from '@/lib/store/tracking-context';
import TrackingTable from './TrackingTable';
import styles from './AuditView.module.css';
import { PriorityLevel } from '@/lib/figma/types';

export default function AuditView() {
  const { state, dispatch } = useTracking();

  // ── Filter state ───────────────────────────────────────────
  const [filterScreen, setFilterScreen] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // ── Bulk select state ──────────────────────────────────────
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkPriority, setBulkPriority] = useState<PriorityLevel>('P1');

  const screens = useMemo(() => {
    const s = new Set(state.trackingEvents.map(e => e.screenName));
    return Array.from(s);
  }, [state.trackingEvents]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return state.trackingEvents.filter(e => {
      if (filterScreen !== 'all' && e.screenName !== filterScreen) return false;
      if (filterPriority !== 'all' && e.priority !== filterPriority) return false;
      if (q && !e.eventName.toLowerCase().includes(q) && !e.elementName.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.trackingEvents, filterScreen, filterPriority, searchQuery]);

  const stats = useMemo(() => {
    const events = state.trackingEvents;
    return {
      total: events.length,
      screens: new Set(events.map(e => e.screenName)).size,
      p0: events.filter(e => e.priority === 'P0').length,
      p1: events.filter(e => e.priority === 'P1').length,
      p2: events.filter(e => e.priority === 'P2').length,
    };
  }, [state.trackingEvents]);

  // ── Bulk select handlers ───────────────────────────────────
  const isAllSelected = selectedIds.size > 0 && filteredEvents.every(e => selectedIds.has(e.id));
  const isIndeterminate = selectedIds.size > 0 && !isAllSelected;

  const handleToggleSelectAll = useCallback(() => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredEvents.map(e => e.id)));
    }
  }, [isAllSelected, filteredEvents]);

  const handleToggleSelect = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const handleBulkDelete = useCallback(() => {
    selectedIds.forEach(id => dispatch({ type: 'DELETE_EVENT', payload: id }));
    setSelectedIds(new Set());
  }, [selectedIds, dispatch]);

  const handleBulkPriority = useCallback(() => {
    selectedIds.forEach(id =>
      dispatch({ type: 'UPDATE_EVENT', payload: { id, updates: { priority: bulkPriority } } })
    );
    setSelectedIds(new Set());
  }, [selectedIds, bulkPriority, dispatch]);

  const handleExport = () => {
    dispatch({ type: 'SET_STEP', payload: 'export' });
  };

  return (
    <div className={styles.wrapper}>
      {/* Stats bar */}
      <div className={styles.statsBar}>
        <div className={styles.statsLeft}>
          <h2 className={styles.title}>
            <span className={styles.titleIcon}>📊</span>
            Tracking Events
            <span className={styles.titleBadge}>{stats.total} detected</span>
          </h2>
          <p className={styles.subtitle}>
            Source: <strong>{state.fileName}</strong> · {stats.screens} screen{stats.screens > 1 ? 's' : ''}
          </p>
        </div>
        <div className={styles.statsRight}>
          <div className={styles.statPills}>
            <span className={`${styles.pill} ${styles.pillP0}`}>{stats.p0} P0</span>
            <span className={`${styles.pill} ${styles.pillP1}`}>{stats.p1} P1</span>
            <span className={`${styles.pill} ${styles.pillP2}`}>{stats.p2} P2</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className={styles.toolbar}>
        {/* Left: search + filters */}
        <div className={styles.toolbarLeft}>
          <div className={styles.searchWrapper}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              className={`input ${styles.searchInput}`}
              type="text"
              placeholder="Search event or element…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              id="search-events"
            />
            {searchQuery && (
              <button
                className={styles.searchClear}
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className={styles.filters}>
            <select
              className="select"
              value={filterScreen}
              onChange={e => setFilterScreen(e.target.value)}
              id="filter-screen"
            >
              <option value="all">All Screens</option>
              {screens.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              className="select"
              value={filterPriority}
              onChange={e => setFilterPriority(e.target.value)}
              id="filter-priority"
            >
              <option value="all">All Priorities</option>
              <option value="P0">🔴 P0</option>
              <option value="P1">🟡 P1</option>
              <option value="P2">🟢 P2</option>
            </select>
          </div>
        </div>

        {/* Right: export */}
        <button className="btn btn-primary" onClick={handleExport} id="export-btn">
          <span>📥</span>
          Export &amp; Download
        </button>
      </div>

      {/* Bulk action bar — only shown when items selected */}
      {selectedIds.size > 0 && (
        <div className={styles.bulkBar}>
          <span className={styles.bulkCount}>{selectedIds.size} selected</span>
          <div className={styles.bulkActions}>
            <select
              className="select"
              value={bulkPriority}
              onChange={e => setBulkPriority(e.target.value as PriorityLevel)}
              id="bulk-priority-select"
            >
              <option value="P0">🔴 Set P0</option>
              <option value="P1">🟡 Set P1</option>
              <option value="P2">🟢 Set P2</option>
            </select>
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleBulkPriority}
              id="bulk-priority-btn"
            >
              Apply Priority
            </button>
            <button
              className={`btn btn-sm ${styles.bulkDeleteBtn}`}
              onClick={handleBulkDelete}
              id="bulk-delete-btn"
            >
              🗑 Delete Selected
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setSelectedIds(new Set())}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <TrackingTable
        events={filteredEvents}
        selectedIds={selectedIds}
        isAllSelected={isAllSelected}
        isIndeterminate={isIndeterminate}
        onToggleSelectAll={handleToggleSelectAll}
        onToggleSelect={handleToggleSelect}
      />

      {filteredEvents.length === 0 && (
        <div className={styles.empty}>
          <p>
            {searchQuery
              ? `No events matching "${searchQuery}".`
              : 'No events match the current filters.'}
          </p>
        </div>
      )}
    </div>
  );
}
