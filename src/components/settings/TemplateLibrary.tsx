'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  TrackingTemplate,
  TemplateCategory,
  CATEGORY_LABELS,
  loadAllTemplates,
  saveCustomTemplate,
  deleteCustomTemplate,
  eventsToTemplate,
  BUILTIN_TEMPLATES,
} from '@/lib/store/templates';
import { TrackingEvent } from '@/lib/figma/types';
import styles from './TemplateLibrary.module.css';

interface Props {
  onClose: () => void;
  currentEvents: TrackingEvent[];
  onUseTemplate: (template: TrackingTemplate) => void;
}

type Mode = 'browse' | 'save';

const CATEGORY_FILTER: Array<{ value: 'all' | TemplateCategory; label: string }> = [
  { value: 'all', label: '📚 All' },
  { value: 'auth', label: '🔐 Auth' },
  { value: 'onboarding', label: '🚀 Onboarding' },
  { value: 'ecommerce', label: '🛒 E-commerce' },
  { value: 'dashboard', label: '📊 Dashboard' },
  { value: 'custom', label: '✨ Custom' },
];

export default function TemplateLibrary({ onClose, currentEvents, onUseTemplate }: Props) {
  const [mode, setMode] = useState<Mode>('browse');
  const [templates, setTemplates] = useState<TrackingTemplate[]>([]);
  const [filterCat, setFilterCat] = useState<'all' | TemplateCategory>('all');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Save form state
  const [saveName, setSaveName] = useState('');
  const [saveDesc, setSaveDesc] = useState('');
  const [saveCategory, setSaveCategory] = useState<TemplateCategory>('custom');
  const [saveTags, setSaveTags] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setTemplates(loadAllTemplates());
  }, []);

  const filtered = useMemo(() => {
    return templates.filter(t => {
      if (filterCat !== 'all' && t.category !== filterCat) return false;
      if (search && !t.name.toLowerCase().includes(search.toLowerCase()) && !t.description.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [templates, filterCat, search]);

  const handleDelete = (id: string) => {
    deleteCustomTemplate(id);
    setTemplates(loadAllTemplates());
  };

  const handleSave = () => {
    if (!saveName.trim()) return;
    const tags = saveTags.split(',').map(t => t.trim()).filter(Boolean);
    saveCustomTemplate(eventsToTemplate(currentEvents, saveName, saveDesc, saveCategory, tags));
    setSaveSuccess(true);
    setTemplates(loadAllTemplates());
    setTimeout(() => { setSaveSuccess(false); setMode('browse'); }, 1500);
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.panel} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div>
            <h3 className={styles.title}>📚 Template Library</h3>
            <p className={styles.subtitle}>Reuse common tracking patterns across projects</p>
          </div>
          <div className={styles.headerActions}>
            {mode === 'browse' && currentEvents.length > 0 && (
              <button className="btn btn-secondary btn-sm" onClick={() => setMode('save')}>
                💾 Save Current as Template
              </button>
            )}
            <button className={styles.closeBtn} onClick={onClose}>×</button>
          </div>
        </div>

        {mode === 'save' ? (
          /* Save form */
          <div className={styles.saveForm}>
            <h4 className={styles.saveTitle}>Save {currentEvents.length} events as template</h4>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Template Name *</label>
              <input className="input" value={saveName} onChange={e => setSaveName(e.target.value)} placeholder="e.g. Our Product Checkout Flow" />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Description</label>
              <input className="input" value={saveDesc} onChange={e => setSaveDesc(e.target.value)} placeholder="What this template covers" />
            </div>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Category</label>
                <select className="select" value={saveCategory} onChange={e => setSaveCategory(e.target.value as TemplateCategory)}>
                  {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Tags (comma-separated)</label>
                <input className="input" value={saveTags} onChange={e => setSaveTags(e.target.value)} placeholder="checkout, payment, funnel" />
              </div>
            </div>
            <div className={styles.saveActions}>
              <button className="btn btn-ghost btn-sm" onClick={() => setMode('browse')}>Cancel</button>
              <button
                className={`btn btn-primary btn-sm ${saveSuccess ? styles.successBtn : ''}`}
                onClick={handleSave}
                disabled={!saveName.trim()}
              >
                {saveSuccess ? '✅ Saved!' : '💾 Save Template'}
              </button>
            </div>
          </div>
        ) : (
          /* Browse */
          <>
            <div className={styles.browseToolbar}>
              <div className={styles.searchWrapper}>
                <span className={styles.searchIcon}>🔍</span>
                <input className={`input ${styles.searchInput}`} placeholder="Search templates…" value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <div className={styles.categoryTabs}>
                {CATEGORY_FILTER.map(c => (
                  <button key={c.value} className={`${styles.catTab} ${filterCat === c.value ? styles.catTabActive : ''}`} onClick={() => setFilterCat(c.value)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.templateList}>
              {filtered.length === 0 ? (
                <div className={styles.empty}>
                  <p>No templates found.</p>
                </div>
              ) : filtered.map(t => (
                <div key={t.id} className={styles.templateCard}>
                  <div className={styles.templateTop}>
                    <div className={styles.templateInfo}>
                      <span className={styles.templateName}>{t.name}</span>
                      <span className={styles.templateMeta}>
                        {CATEGORY_LABELS[t.category]} · {t.eventCount} events
                      </span>
                      <p className={styles.templateDesc}>{t.description}</p>
                      {t.tags.length > 0 && (
                        <div className={styles.tags}>
                          {t.tags.map(tag => <span key={tag} className={styles.tag}>{tag}</span>)}
                        </div>
                      )}
                    </div>
                    <div className={styles.templateActions}>
                      <button className="btn btn-primary btn-sm" onClick={() => { onUseTemplate(t); onClose(); }}>
                        Use Template
                      </button>
                      <button
                        className={styles.expandBtn}
                        onClick={() => setExpandedId(expandedId === t.id ? null : t.id)}
                      >
                        {expandedId === t.id ? '▾' : '▸'} Preview
                      </button>
                      {!t.id.startsWith('builtin_') && (
                        <button className={styles.deleteBtn} onClick={() => handleDelete(t.id)}>×</button>
                      )}
                    </div>
                  </div>

                  {/* Expanded event preview */}
                  {expandedId === t.id && (
                    <div className={styles.eventPreview}>
                      {t.events.slice(0, 5).map((e, i) => (
                        <div key={i} className={styles.previewRow}>
                          <span className={`${styles.pBadge} ${styles[`p${e.priority}`]}`}>{e.priority}</span>
                          <code className={styles.previewEvent}>{e.eventName}</code>
                          <span className={styles.previewMeta}>{e.screenName} · {e.trigger}</span>
                        </div>
                      ))}
                      {t.events.length > 5 && <p className={styles.moreEvents}>+{t.events.length - 5} more events…</p>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
