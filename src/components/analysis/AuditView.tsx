'use client';

import { useMemo, useState, useCallback, useEffect } from 'react';
import { useTracking } from '@/lib/store/tracking-context';
import TrackingTable from './TrackingTable';
import ScreenshotMap from './ScreenshotMap';
import NamingConventionPanel from '@/components/settings/NamingConventionPanel';
import HistoryPanel from '@/components/settings/HistoryPanel';
import TemplateLibrary from '@/components/settings/TemplateLibrary';
import { PriorityLevel } from '@/lib/figma/types';
import { NamingConvention, applyNamingConvention } from '@/lib/engine/naming-convention';
import { HistoryEntry } from '@/lib/store/history';
import { TrackingTemplate } from '@/lib/store/templates';
import styles from './AuditView.module.css';

type ViewMode = 'table' | 'map';

export default function AuditView() {
  const { state, dispatch } = useTracking();

  // ── Filter state ───────────────────────────────────────────
  const [filterScreen, setFilterScreen] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  // ── Bulk select state ──────────────────────────────────────
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkPriority, setBulkPriority] = useState<PriorityLevel>('P1');

  // ── Panels ─────────────────────────────────────────────────
  const [showNaming, setShowNaming] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [activeMapEventId, setActiveMapEventId] = useState<string | null>(null);

  const screens = useMemo(() => {
    const s = new Set(state.trackingEvents.map(e => e.screenName));
    return Array.from(s);
  }, [state.trackingEvents]);

  // Map view: show first screen by default
  const [mapScreen, setMapScreen] = useState('');
  useEffect(() => {
    if (screens.length > 0 && !mapScreen) setMapScreen(screens[0]);
  }, [screens]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return state.trackingEvents.filter(e => {
      if (filterScreen !== 'all' && e.screenName !== filterScreen) return false;
      if (filterPriority !== 'all' && e.priority !== filterPriority) return false;
      if (q && !e.eventName.toLowerCase().includes(q) && !e.elementName.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.trackingEvents, filterScreen, filterPriority, searchQuery]);

  const mapEvents = useMemo(() =>
    state.trackingEvents.filter(e => e.screenName === mapScreen),
    [state.trackingEvents, mapScreen]
  );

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

  // ── Naming convention apply ────────────────────────────────
  const handleApplyNaming = useCallback((convention: NamingConvention) => {
    // Re-apply naming to ALL events that haven't been manually renamed
    const renames = state.trackingEvents
      .filter(e => !e.isCustomized) // Don't override manually renamed events
      .map(e => ({
        id: e.id,
        eventName: applyNamingConvention(
          e.elementName,   // object token
          e.trigger,       // action token
          e.screenName,    // screen token
          convention
        ),
      }));
    if (renames.length > 0) {
      dispatch({ type: 'RENAME_ALL_EVENTS', payload: renames });
    }
  }, [state.trackingEvents, dispatch]);

  // ── History restore ────────────────────────────────────────
  const handleRestore = useCallback((entry: HistoryEntry) => {
    dispatch({ type: 'SET_TRACKING_EVENTS', payload: entry.events });
    dispatch({ type: 'SET_FILE_INFO', payload: { fileKey: state.fileKey, fileName: entry.fileName } });
    dispatch({ type: 'SET_STEP', payload: 'audit' });
  }, [dispatch, state.fileKey]);

  // ── Template use ────────────────────────────────────────────
  const handleUseTemplate = useCallback((template: TrackingTemplate) => {
    // Merge template events with existing events (append, deduplicated by eventName)
    const existingNames = new Set(state.trackingEvents.map(e => e.eventName));
    const newEvents = template.events
      .filter(te => !existingNames.has(te.eventName))
      .map((te, i) => ({
        id: `tmpl_${Date.now()}_${i}`,
        index: state.trackingEvents.length + i + 1,
        screenName: te.screenName,
        elementName: te.elementName,
        eventName: te.eventName,
        trigger: te.trigger as any,
        priority: te.priority as any,
        properties: te.properties.map(p => ({
          ...p,
          type: p.type as 'string' | 'number' | 'boolean' | 'object',
        })),
        isCustomized: true,
        interactiveElement: {
          id: `tmpl_el_${i}`,
          nodeId: `tmpl_node_${i}`,
          name: te.elementName,
          type: 'FRAME' as any,
          frameName: te.screenName,
          detectionSignals: [],
          confidenceScore: 1,
          elementCategory: 'button' as any,
          hasPrototypeInteraction: false,
        },
      }));
    dispatch({ type: 'SET_TRACKING_EVENTS', payload: [...state.trackingEvents, ...newEvents] });
  }, [state.trackingEvents, dispatch]);

  const handleExport = () => {
    dispatch({ type: 'SET_STEP', payload: 'export' });
  };

  return (
    <div className={styles.wrapper}>
      {/* Panels (modals) */}
      {showNaming && (
        <NamingConventionPanel
          onClose={() => setShowNaming(false)}
          onApply={handleApplyNaming}
        />
      )}
      {showHistory && (
        <HistoryPanel
          onClose={() => setShowHistory(false)}
          onRestore={handleRestore}
        />
      )}
      {showTemplates && (
        <TemplateLibrary
          onClose={() => setShowTemplates(false)}
          currentEvents={state.trackingEvents}
          onUseTemplate={handleUseTemplate}
        />
      )}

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
              <button className={styles.searchClear} onClick={() => setSearchQuery('')} aria-label="Clear">×</button>
            )}
          </div>

          <div className={styles.filters}>
            <select className="select" value={filterScreen} onChange={e => setFilterScreen(e.target.value)} id="filter-screen">
              <option value="all">All Screens</option>
              {screens.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select className="select" value={filterPriority} onChange={e => setFilterPriority(e.target.value)} id="filter-priority">
              <option value="all">All Priorities</option>
              <option value="P0">🔴 P0</option>
              <option value="P1">🟡 P1</option>
              <option value="P2">🟢 P2</option>
            </select>
          </div>
        </div>

        {/* Right: view toggle + panels + export */}
        <div className={styles.toolbarRight}>
          {/* View toggle */}
          <div className={styles.viewToggle}>
            <button
              className={`${styles.viewBtn} ${viewMode === 'table' ? styles.viewBtnActive : ''}`}
              onClick={() => setViewMode('table')}
              id="view-table-btn"
            >
              📋 Table
            </button>
            <button
              className={`${styles.viewBtn} ${viewMode === 'map' ? styles.viewBtnActive : ''}`}
              onClick={() => setViewMode('map')}
              id="view-map-btn"
            >
              🗺 Map
            </button>
          </div>

          <button className="btn btn-secondary btn-sm" onClick={() => setShowTemplates(true)} id="templates-btn" title="Template library">
            📚 Templates
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowNaming(true)} id="naming-btn" title="Configure naming convention">
            ⚙️ Naming
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowHistory(true)} id="history-btn" title="View analysis history">
            🕘 History
          </button>
          <button className="btn btn-primary btn-sm" onClick={handleExport} id="export-btn">
            📥 Export
          </button>
        </div>
      </div>

      {/* Bulk action bar */}
      {selectedIds.size > 0 && (
        <div className={styles.bulkBar}>
          <span className={styles.bulkCount}>{selectedIds.size} selected</span>
          <div className={styles.bulkActions}>
            <select className="select" value={bulkPriority} onChange={e => setBulkPriority(e.target.value as PriorityLevel)} id="bulk-priority-select">
              <option value="P0">🔴 Set P0</option>
              <option value="P1">🟡 Set P1</option>
              <option value="P2">🟢 Set P2</option>
            </select>
            <button className="btn btn-secondary btn-sm" onClick={handleBulkPriority} id="bulk-priority-btn">Apply Priority</button>
            <button className={`btn btn-sm ${styles.bulkDeleteBtn}`} onClick={handleBulkDelete} id="bulk-delete-btn">🗑 Delete Selected</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setSelectedIds(new Set())}>Cancel</button>
          </div>
        </div>
      )}

      {/* Map view */}
      {viewMode === 'map' && (
        <div className={styles.mapSection}>
          {screens.length > 1 && (
            <div className={styles.screenTabs}>
              {screens.map(s => (
                <button
                  key={s}
                  className={`${styles.screenTab} ${mapScreen === s ? styles.screenTabActive : ''}`}
                  onClick={() => setMapScreen(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <ScreenshotMap
            events={mapEvents}
            frameName={mapScreen}
            activeEventId={activeMapEventId}
            onEventClick={id => {
              setActiveMapEventId(id);
              setViewMode('table');
            }}
          />
        </div>
      )}

      {/* Table view */}
      {viewMode === 'table' && (
        <>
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
              <p>{searchQuery ? `No events matching "${searchQuery}".` : 'No events match the current filters.'}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
