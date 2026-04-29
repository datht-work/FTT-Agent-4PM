'use client';

import React, { useState, useCallback } from 'react';
import { useTracking } from '@/lib/store/tracking-context';
import { TrackingEvent, PriorityLevel, TriggerType } from '@/lib/figma/types';
import styles from './TrackingTable.module.css';

interface TrackingTableProps {
  events: TrackingEvent[];
  // Bulk select props (optional — backward compatible)
  selectedIds?: Set<string>;
  isAllSelected?: boolean;
  isIndeterminate?: boolean;
  onToggleSelectAll?: () => void;
  onToggleSelect?: (id: string) => void;
}

export default function TrackingTable({
  events,
  selectedIds = new Set(),
  isAllSelected = false,
  isIndeterminate = false,
  onToggleSelectAll,
  onToggleSelect,
}: TrackingTableProps) {
  const { dispatch } = useTracking();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleEditStart = useCallback((event: TrackingEvent) => {
    setEditingId(event.id);
    setEditValue(event.eventName);
  }, []);

  const handleEditSave = useCallback((id: string) => {
    if (editValue.trim()) {
      dispatch({
        type: 'UPDATE_EVENT',
        payload: { id, updates: { eventName: editValue.trim() } },
      });
    }
    setEditingId(null);
  }, [editValue, dispatch]);

  const handleEditKeyDown = useCallback((e: React.KeyboardEvent, id: string) => {
    if (e.key === 'Enter') handleEditSave(id);
    if (e.key === 'Escape') setEditingId(null);
  }, [handleEditSave]);

  const handlePriorityChange = useCallback((id: string, priority: PriorityLevel) => {
    dispatch({ type: 'UPDATE_EVENT', payload: { id, updates: { priority } } });
  }, [dispatch]);

  const handleTriggerChange = useCallback((id: string, trigger: TriggerType) => {
    dispatch({ type: 'UPDATE_EVENT', payload: { id, updates: { trigger } } });
  }, [dispatch]);

  const handleDelete = useCallback((id: string) => {
    dispatch({ type: 'DELETE_EVENT', payload: id });
  }, [dispatch]);

  const toggleExpand = useCallback((id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  }, []);

  const hasBulk = !!onToggleSelect;

  return (
    <div className={styles.tableWrapper}>
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              {hasBulk && (
                <th className={styles.thCheck}>
                  <input
                    type="checkbox"
                    className={styles.checkbox}
                    checked={isAllSelected}
                    ref={el => { if (el) el.indeterminate = isIndeterminate; }}
                    onChange={onToggleSelectAll}
                    aria-label="Select all"
                    id="select-all-checkbox"
                  />
                </th>
              )}
              <th className={styles.thIndex}>#</th>
              <th className={styles.thScreen}>Screen</th>
              <th className={styles.thElement}>Element</th>
              <th className={styles.thEvent}>Event Name</th>
              <th className={styles.thTrigger}>Trigger</th>
              <th className={styles.thPriority}>Priority</th>
              <th className={styles.thActions}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event, i) => (
              <React.Fragment key={event.id}>
                <tr
                  className={`${styles.row} ${event.isCustomized ? styles.rowCustomized : ''} ${selectedIds.has(event.id) ? styles.rowSelected : ''}`}
                  style={{ animationDelay: `${Math.min(i * 0.04, 0.5)}s` }}
                >
                  {hasBulk && (
                    <td className={styles.cellCheck}>
                      <input
                        type="checkbox"
                        className={styles.checkbox}
                        checked={selectedIds.has(event.id)}
                        onChange={() => onToggleSelect?.(event.id)}
                        aria-label={`Select ${event.eventName}`}
                      />
                    </td>
                  )}
                  <td className={styles.cellIndex}>{event.index}</td>
                  <td className={styles.cellScreen}>
                    <span className={styles.screenBadge}>{event.screenName}</span>
                  </td>
                  <td className={styles.cellElement}>
                    <span className={styles.elementName} title={event.elementName}>
                      {event.elementName}
                    </span>
                  </td>
                  <td className={styles.cellEvent}>
                    {editingId === event.id ? (
                      <input
                        className={`input input-mono ${styles.editInput}`}
                        value={editValue}
                        onChange={e => setEditValue(e.target.value)}
                        onBlur={() => handleEditSave(event.id)}
                        onKeyDown={e => handleEditKeyDown(e, event.id)}
                        autoFocus
                      />
                    ) : (
                      <code
                        className={styles.eventCode}
                        onClick={() => handleEditStart(event)}
                        title="Click to edit"
                      >
                        {event.eventName}
                      </code>
                    )}
                  </td>
                  <td className={styles.cellTrigger}>
                    <select
                      className="select"
                      value={event.trigger}
                      onChange={e => handleTriggerChange(event.id, e.target.value as TriggerType)}
                    >
                      <option value="click">click</option>
                      <option value="view">view</option>
                      <option value="toggle">toggle</option>
                      <option value="submit">submit</option>
                      <option value="focus">focus</option>
                      <option value="select">select</option>
                      <option value="scroll">scroll</option>
                      <option value="hover">hover</option>
                    </select>
                  </td>
                  <td className={styles.cellPriority}>
                    <select
                      className={`select ${styles.prioritySelect} ${styles[`priority${event.priority}`]}`}
                      value={event.priority}
                      onChange={e => handlePriorityChange(event.id, e.target.value as PriorityLevel)}
                    >
                      <option value="P0">🔴 P0</option>
                      <option value="P1">🟡 P1</option>
                      <option value="P2">🟢 P2</option>
                    </select>
                  </td>
                  <td className={styles.cellActions}>
                    <button
                      className={styles.expandBtn}
                      onClick={() => toggleExpand(event.id)}
                      title="View properties"
                    >
                      {expandedId === event.id ? '▾' : '▸'}
                    </button>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(event.id)}
                      title="Remove event"
                    >
                      ×
                    </button>
                  </td>
                </tr>

                {/* Expanded properties row */}
                {expandedId === event.id && (
                  <tr key={`${event.id}-props`} className={styles.expandedRow}>
                    <td colSpan={hasBulk ? 8 : 7}>
                      <div className={styles.propsSection}>
                        <div className={styles.propsHeader}>
                          <span className={styles.propsTitle}>📦 Properties</span>
                          <span className={styles.propsCount}>{event.properties.length} properties</span>
                        </div>
                        {event.properties.length > 0 ? (
                          <table className={styles.propsTable}>
                            <thead>
                              <tr>
                                <th>Key</th>
                                <th>Type</th>
                                <th>Required</th>
                                <th>Description</th>
                              </tr>
                            </thead>
                            <tbody>
                              {event.properties.map(prop => (
                                <tr key={prop.key}>
                                  <td><code className={styles.propKey}>{prop.key}</code></td>
                                  <td className={styles.propType}>{prop.type}</td>
                                  <td>{prop.required ? '✅' : '—'}</td>
                                  <td className={styles.propDesc}>{prop.description}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <p className={styles.noProps}>No properties suggested for this event.</p>
                        )}
                        <div className={styles.confidence}>
                          Detection confidence: <strong>{(event.interactiveElement.confidenceScore * 100).toFixed(0)}%</strong>
                          &nbsp;· Category: <strong>{event.interactiveElement.elementCategory}</strong>
                          {event.interactiveElement.hasPrototypeInteraction && (
                            <span className={styles.protoTag}>🔗 Has Prototype Link</span>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
