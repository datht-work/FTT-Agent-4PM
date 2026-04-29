'use client';

import { useState, useEffect } from 'react';
import {
  NamingConvention,
  NamingPreset,
  NamingFormat,
  NAMING_PRESETS,
  PRESET_LABELS,
  FORMAT_EXAMPLES,
  loadNamingConvention,
  saveNamingConvention,
} from '@/lib/engine/naming-convention';
import styles from './NamingConventionPanel.module.css';

interface Props {
  onClose: () => void;
  onApply: (convention: NamingConvention) => void;
}

const FORMAT_OPTIONS: { value: NamingFormat; label: string }[] = [
  { value: 'object_action',        label: 'Object Action (Title Case)' },
  { value: 'snake_case',           label: 'snake_case' },
  { value: 'camelCase',            label: 'camelCase' },
  { value: 'SCREAMING_SNAKE',      label: 'SCREAMING_SNAKE' },
  { value: 'screen_object_action', label: 'screen_object_action' },
];

export default function NamingConventionPanel({ onClose, onApply }: Props) {
  const [convention, setConvention] = useState<NamingConvention>(NAMING_PRESETS.default);

  useEffect(() => {
    setConvention(loadNamingConvention());
  }, []);

  const handlePresetChange = (preset: NamingPreset) => {
    setConvention(NAMING_PRESETS[preset]);
  };

  const handleFormatChange = (format: NamingFormat) => {
    setConvention(prev => ({ ...prev, preset: 'custom', format }));
  };

  const handleToggleScreen = () => {
    setConvention(prev => ({ ...prev, includeScreen: !prev.includeScreen }));
  };

  const handlePrefixChange = (val: string) => {
    setConvention(prev => ({ ...prev, customPrefix: val || undefined }));
  };

  const handleApply = () => {
    saveNamingConvention(convention);
    onApply(convention);
    onClose();
  };

  const handleReset = () => {
    const def = NAMING_PRESETS.default;
    setConvention(def);
    saveNamingConvention(def);
    onApply(def);
    onClose();
  };

  const exampleBefore = 'Submit Button';
  const exampleAction = 'Clicked';
  const exampleScreen = 'Checkout';
  const exampleAfter = FORMAT_EXAMPLES[convention.format];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.panel} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div>
            <h3 className={styles.title}>⚙️ Naming Convention</h3>
            <p className={styles.subtitle}>Configure how event names are generated</p>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">×</button>
        </div>

        {/* Presets */}
        <div className={styles.section}>
          <label className={styles.label}>Platform Preset</label>
          <div className={styles.presetGrid}>
            {(Object.keys(NAMING_PRESETS) as NamingPreset[]).map(p => (
              <button
                key={p}
                className={`${styles.presetBtn} ${convention.preset === p ? styles.presetActive : ''}`}
                onClick={() => handlePresetChange(p)}
              >
                {PRESET_LABELS[p]}
              </button>
            ))}
          </div>
        </div>

        {/* Format */}
        <div className={styles.section}>
          <label className={styles.label}>Format</label>
          <select
            className={`select ${styles.select}`}
            value={convention.format}
            onChange={e => handleFormatChange(e.target.value as NamingFormat)}
          >
            {FORMAT_OPTIONS.map(f => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
        </div>

        {/* Options */}
        <div className={styles.section}>
          <label className={styles.label}>Options</label>
          <label className={styles.checkLabel}>
            <input
              type="checkbox"
              checked={convention.includeScreen}
              onChange={handleToggleScreen}
              className={styles.check}
            />
            Include screen name as prefix
          </label>

          <div className={styles.prefixRow}>
            <span className={styles.prefixLabel}>Custom prefix</span>
            <input
              className={`input ${styles.prefixInput}`}
              placeholder='e.g. "app_" or empty'
              value={convention.customPrefix ?? ''}
              onChange={e => handlePrefixChange(e.target.value)}
            />
          </div>
        </div>

        {/* Preview */}
        <div className={styles.preview}>
          <span className={styles.previewLabel}>Preview</span>
          <div className={styles.previewBox}>
            <span className={styles.previewInput}>
              {exampleScreen} · {exampleBefore} · {exampleAction}
            </span>
            <span className={styles.previewArrow}>→</span>
            <code className={styles.previewOutput}>{exampleAfter}</code>
          </div>
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          <button className="btn btn-ghost btn-sm" onClick={handleReset}>Reset to Default</button>
          <div className={styles.actionRight}>
            <button className="btn btn-secondary btn-sm" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary btn-sm" onClick={handleApply}>Apply Convention</button>
          </div>
        </div>
      </div>
    </div>
  );
}
