'use client';

import { useMemo, useState } from 'react';
import { useTracking } from '@/lib/store/tracking-context';
import TrackingTable from './TrackingTable';
import styles from './AuditView.module.css';

export default function AuditView() {
  const { state, dispatch } = useTracking();
  const [filterScreen, setFilterScreen] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');

  const screens = useMemo(() => {
    const s = new Set(state.trackingEvents.map(e => e.screenName));
    return Array.from(s);
  }, [state.trackingEvents]);

  const filteredEvents = useMemo(() => {
    return state.trackingEvents.filter(e => {
      if (filterScreen !== 'all' && e.screenName !== filterScreen) return false;
      if (filterPriority !== 'all' && e.priority !== filterPriority) return false;
      return true;
    });
  }, [state.trackingEvents, filterScreen, filterPriority]);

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

      {/* Filters + actions */}
      <div className={styles.toolbar}>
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
            <option value="P0">🔴 P0 - Must Have</option>
            <option value="P1">🟡 P1 - Should Have</option>
            <option value="P2">🟢 P2 - Nice to Have</option>
          </select>
        </div>

        <button className="btn btn-primary" onClick={handleExport} id="export-btn">
          <span>📄</span>
          Export Markdown
        </button>
      </div>

      {/* Table */}
      <TrackingTable events={filteredEvents} />

      {filteredEvents.length === 0 && (
        <div className={styles.empty}>
          <p>No events match the current filters.</p>
        </div>
      )}
    </div>
  );
}
