'use client';

import { useMemo, useState, useCallback } from 'react';
import { useTracking } from '@/lib/store/tracking-context';
import { generateMarkdown } from '@/lib/export/markdown';
import { generateCSV, generateDetailedCSV } from '@/lib/export/csv';
import { generateJSONSchema, generateAmplitudeSchema, generateSegmentSchema } from '@/lib/export/json-schema';
import { generateFullSnippetFile, SNIPPET_PLATFORMS, SnippetPlatform } from '@/lib/export/code-snippets';
import styles from './ExportView.module.css';

type ExportFormat =
  | 'markdown'
  | 'csv'
  | 'csv-detailed'
  | 'json'
  | 'json-amplitude'
  | 'json-segment'
  | 'code-amplitude'
  | 'code-mixpanel'
  | 'code-segment'
  | 'code-ga4'
  | 'code-posthog'
  | 'code-generic';

interface FormatOption {
  value: ExportFormat;
  label: string;
  icon: string;
  ext: string;
  description: string;
  badge?: string;
}

const FORMAT_OPTIONS: FormatOption[] = [
  { value: 'markdown',       label: 'Markdown',          icon: '📝', ext: 'md',  description: 'Confluence & Notion ready documentation' },
  { value: 'csv',            label: 'CSV (Summary)',      icon: '📊', ext: 'csv', description: 'One row per event — for Google Sheets', badge: 'NEW' },
  { value: 'csv-detailed',   label: 'CSV (Detailed)',     icon: '📊', ext: 'csv', description: 'One row per property — normalized form', badge: 'NEW' },
  { value: 'json',           label: 'JSON Schema',        icon: '🗂', ext: 'json', description: 'Universal tracking taxonomy', badge: 'NEW' },
  { value: 'json-amplitude', label: 'JSON (Amplitude)',   icon: '⚡', ext: 'json', description: 'Amplitude Data compatible format', badge: 'NEW' },
  { value: 'json-segment',   label: 'JSON (Segment)',     icon: '🔀', ext: 'json', description: 'Segment Protocols tracking plan', badge: 'NEW' },
  { value: 'code-amplitude', label: 'Code: Amplitude',    icon: '⚡', ext: 'ts',   description: 'Amplitude Browser SDK 2.x', badge: 'NEW' },
  { value: 'code-mixpanel',  label: 'Code: Mixpanel',     icon: '🔮', ext: 'ts',   description: 'Mixpanel Browser SDK', badge: 'NEW' },
  { value: 'code-segment',   label: 'Code: Segment',      icon: '🔀', ext: 'ts',   description: 'Segment Analytics.js 2.x', badge: 'NEW' },
  { value: 'code-ga4',       label: 'Code: GA4',          icon: '📈', ext: 'js',   description: 'Google Analytics 4 gtag.js', badge: 'NEW' },
  { value: 'code-posthog',   label: 'Code: PostHog',      icon: '🦔', ext: 'ts',   description: 'PostHog JS SDK', badge: 'NEW' },
  { value: 'code-generic',   label: 'Code: Generic',      icon: '🛠', ext: 'ts',   description: 'Framework-agnostic wrapper', badge: 'NEW' },
];

export default function ExportView() {
  const { state, dispatch } = useTracking();
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'preview' | 'raw'>('preview');
  const [activeFormat, setActiveFormat] = useState<ExportFormat>('markdown');

  const meta = useMemo(
    () => ({ fileName: state.fileName, figmaUrl: state.figmaUrl, generatedAt: new Date() }),
    [state.fileName, state.figmaUrl]
  );

  const content = useMemo(() => {
    switch (activeFormat) {
      case 'markdown':       return generateMarkdown(state.trackingEvents, meta);
      case 'csv':            return generateCSV(state.trackingEvents, meta);
      case 'csv-detailed':   return generateDetailedCSV(state.trackingEvents, meta);
      case 'json':           return generateJSONSchema(state.trackingEvents, meta);
      case 'json-amplitude': return generateAmplitudeSchema(state.trackingEvents, meta);
      case 'json-segment':   return generateSegmentSchema(state.trackingEvents, meta);
      case 'code-amplitude': return generateFullSnippetFile(state.trackingEvents, 'amplitude', meta);
      case 'code-mixpanel':  return generateFullSnippetFile(state.trackingEvents, 'mixpanel', meta);
      case 'code-segment':   return generateFullSnippetFile(state.trackingEvents, 'segment', meta);
      case 'code-ga4':       return generateFullSnippetFile(state.trackingEvents, 'ga4', meta);
      case 'code-posthog':   return generateFullSnippetFile(state.trackingEvents, 'posthog', meta);
      case 'code-generic':   return generateFullSnippetFile(state.trackingEvents, 'generic', meta);
      default: return '';
    }
  }, [activeFormat, state.trackingEvents, meta]);

  const currentFormat = FORMAT_OPTIONS.find(f => f.value === activeFormat)!;

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }, [content]);

  const handleDownload = useCallback(() => {
    const mimeType =
      activeFormat.startsWith('json') ? 'application/json' :
      activeFormat.startsWith('csv') ? 'text/csv' :
      'text/markdown';
    const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = state.fileName.replace(/\s+/g, '-').toLowerCase();
    const suffix = activeFormat === 'markdown' ? '' : `-${activeFormat}`;
    a.download = `tracking-doc-${safeName}${suffix}.${currentFormat.ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [content, activeFormat, state.fileName, currentFormat.ext]);

  const handleBackToAudit = () => {
    dispatch({ type: 'SET_STEP', payload: 'audit' });
  };

  // Simple markdown renderer (only used for markdown format)
  const renderMarkdown = (md: string) => {
    const lines = md.split('\n');
    const elements: React.ReactNode[] = [];
    let inTable = false;
    let tableRows: string[] = [];
    let inCodeBlock = false;
    let codeLines: string[] = [];

    const flushTable = () => {
      if (tableRows.length > 0) {
        const headers = tableRows[0].split('|').filter(c => c.trim());
        const dataRows = tableRows.slice(2);
        elements.push(
          <div key={`table-${elements.length}`} className={styles.mdTableWrapper}>
            <table className={styles.mdTable}>
              <thead>
                <tr>
                  {headers.map((h, i) => (
                    <th key={i} dangerouslySetInnerHTML={{ __html: processInline(h.trim()) }} />
                  ))}
                </tr>
              </thead>
              <tbody>
                {dataRows.map((row, ri) => (
                  <tr key={ri}>
                    {row.split('|').filter(c => c.trim()).map((c, ci) => (
                      <td key={ci} dangerouslySetInnerHTML={{ __html: processInline(c.trim()) }} />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableRows = [];
      }
      inTable = false;
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.startsWith('```')) {
        if (inCodeBlock) {
          elements.push(
            <pre key={`code-${i}`} className={styles.mdCode}>
              <code>{codeLines.join('\n')}</code>
            </pre>
          );
          codeLines = [];
          inCodeBlock = false;
        } else {
          inCodeBlock = true;
        }
        continue;
      }
      if (inCodeBlock) { codeLines.push(line); continue; }

      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        if (!inTable) inTable = true;
        tableRows.push(line);
        if (!lines[i + 1]?.trim().startsWith('|')) flushTable();
        continue;
      } else if (inTable) {
        flushTable();
      }

      if (line.startsWith('# ')) {
        elements.push(<h1 key={i} className={styles.mdH1} dangerouslySetInnerHTML={{ __html: processInline(line.slice(2)) }} />);
      } else if (line.startsWith('## ')) {
        elements.push(<h2 key={i} className={styles.mdH2} dangerouslySetInnerHTML={{ __html: processInline(line.slice(3)) }} />);
      } else if (line.startsWith('### ')) {
        elements.push(<h3 key={i} className={styles.mdH3} dangerouslySetInnerHTML={{ __html: processInline(line.slice(4)) }} />);
      } else if (line.startsWith('#### ')) {
        elements.push(<h4 key={i} className={styles.mdH4} dangerouslySetInnerHTML={{ __html: processInline(line.slice(5)) }} />);
      } else if (line.startsWith('> ')) {
        elements.push(<blockquote key={i} className={styles.mdBlockquote} dangerouslySetInnerHTML={{ __html: processInline(line.slice(2)) }} />);
      } else if (line.trim() === '---') {
        elements.push(<hr key={i} className={styles.mdHr} />);
      } else if (line.startsWith('- ')) {
        elements.push(<li key={i} className={styles.mdLi} dangerouslySetInnerHTML={{ __html: processInline(line.slice(2)) }} />);
      } else if (line.trim() === '') {
        elements.push(<div key={i} className={styles.mdSpacer} />);
      } else {
        elements.push(<p key={i} className={styles.mdP} dangerouslySetInnerHTML={{ __html: processInline(line) }} />);
      }
    }
    if (inTable) flushTable();
    return elements;
  };

  const processInline = (text: string): string =>
    text
      .replace(/`([^`]+)`/g, '<code class="md-inline-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

  const isTextFormat = activeFormat === 'markdown';

  return (
    <div className={styles.wrapper}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <button className="btn btn-ghost btn-sm" onClick={handleBackToAudit}>
            ← Back to Audit
          </button>
          <h2 className={styles.title}>📥 Export</h2>
        </div>
        <div className={styles.headerRight}>
          {isTextFormat && (
            <div className={styles.viewToggle}>
              <button
                className={`${styles.toggleBtn} ${viewMode === 'preview' ? styles.toggleActive : ''}`}
                onClick={() => setViewMode('preview')}
              >
                Preview
              </button>
              <button
                className={`${styles.toggleBtn} ${viewMode === 'raw' ? styles.toggleActive : ''}`}
                onClick={() => setViewMode('raw')}
              >
                Raw
              </button>
            </div>
          )}
          <button className="btn btn-secondary btn-sm" onClick={handleCopy} id="copy-btn">
            {copied ? '✅ Copied!' : '📋 Copy'}
          </button>
          <button className="btn btn-primary btn-sm" onClick={handleDownload} id="download-btn">
            💾 Download .{currentFormat.ext}
          </button>
        </div>
      </div>

      {/* Format picker */}
      <div className={styles.formatPicker}>
        {FORMAT_OPTIONS.map(fmt => (
          <button
            key={fmt.value}
            className={`${styles.formatBtn} ${activeFormat === fmt.value ? styles.formatBtnActive : ''}`}
            onClick={() => { setActiveFormat(fmt.value); setViewMode('preview'); }}
            id={`format-${fmt.value}`}
          >
            <span className={styles.formatIcon}>{fmt.icon}</span>
            <span className={styles.formatLabel}>{fmt.label}</span>
            {fmt.badge && <span className={styles.formatBadge}>{fmt.badge}</span>}
          </button>
        ))}
      </div>

      {/* Format description */}
      <p className={styles.formatDesc}>
        {currentFormat.icon} <strong>{currentFormat.label}</strong> — {currentFormat.description}
      </p>

      {/* Content */}
      <div className={`glass-card ${styles.contentCard}`}>
        {isTextFormat && viewMode === 'preview' ? (
          <div className={styles.preview}>{renderMarkdown(content)}</div>
        ) : (
          <div className={styles.rawWrapper}>
            <pre className={styles.raw}>{content}</pre>
          </div>
        )}
      </div>

      {/* Info notice */}
      <div className={styles.notice}>
        <div className={styles.noticeIcon}>💡</div>
        <div>
          <p className={styles.noticeTitle}>
            {activeFormat === 'markdown' && 'Ready for Confluence & Notion'}
            {activeFormat === 'csv' && 'Open in Google Sheets or Excel'}
            {activeFormat === 'csv-detailed' && 'Normalized format — one row per property'}
            {activeFormat === 'json' && 'Universal JSON tracking taxonomy'}
            {activeFormat === 'json-amplitude' && 'Amplitude Data compatible'}
            {activeFormat === 'json-segment' && 'Segment Protocols tracking plan'}
          </p>
          <p className={styles.noticeText}>
            {activeFormat === 'markdown' && 'Copy and paste directly into Confluence (markdown macro) or Notion.'}
            {activeFormat === 'csv' && 'Import directly into Google Sheets. Each event is one row with all property keys joined.'}
            {activeFormat === 'csv-detailed' && 'Each property gets its own row. Use for detailed data analysis or import into database.'}
            {activeFormat === 'json' && 'Universal format compatible with any data governance tool. Use as reference when setting up Avo or Amplitude.'}
            {activeFormat === 'json-amplitude' && 'Use as reference when setting up Amplitude Data governance. Matches Amplitude event taxonomy format.'}
            {activeFormat === 'json-segment' && 'Matches Segment Protocols schema. Use to configure Segment tracking plan validation.'}
          </p>
        </div>
      </div>
    </div>
  );
}
