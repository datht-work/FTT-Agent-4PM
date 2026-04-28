'use client';

import { useMemo, useState, useCallback } from 'react';
import { useTracking } from '@/lib/store/tracking-context';
import { generateMarkdown } from '@/lib/export/markdown';
import styles from './ExportView.module.css';

export default function ExportView() {
  const { state, dispatch } = useTracking();
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'preview' | 'raw'>('preview');

  const markdown = useMemo(() => {
    return generateMarkdown(state.trackingEvents, {
      fileName: state.fileName,
      figmaUrl: state.figmaUrl,
      generatedAt: new Date(),
    });
  }, [state.trackingEvents, state.fileName, state.figmaUrl]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = markdown;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }, [markdown]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tracking-doc-${state.fileName.replace(/\s+/g, '-').toLowerCase()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [markdown, state.fileName]);

  const handleBackToAudit = () => {
    dispatch({ type: 'SET_STEP', payload: 'audit' });
  };

  // Simple markdown renderer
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
        const dataRows = tableRows.slice(2); // skip separator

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

      // Code blocks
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

      if (inCodeBlock) {
        codeLines.push(line);
        continue;
      }

      // Table detection
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        if (!inTable) inTable = true;
        tableRows.push(line);
        // Check if next line is not a table row
        if (!lines[i + 1]?.trim().startsWith('|')) {
          flushTable();
        }
        continue;
      } else if (inTable) {
        flushTable();
      }

      // Headings
      if (line.startsWith('# ')) {
        elements.push(<h1 key={i} className={styles.mdH1} dangerouslySetInnerHTML={{ __html: processInline(line.slice(2)) }} />);
      } else if (line.startsWith('## ')) {
        elements.push(<h2 key={i} className={styles.mdH2} dangerouslySetInnerHTML={{ __html: processInline(line.slice(3)) }} />);
      } else if (line.startsWith('### ')) {
        elements.push(<h3 key={i} className={styles.mdH3} dangerouslySetInnerHTML={{ __html: processInline(line.slice(4)) }} />);
      } else if (line.startsWith('#### ')) {
        elements.push(<h4 key={i} className={styles.mdH4} dangerouslySetInnerHTML={{ __html: processInline(line.slice(5)) }} />);
      }
      // Blockquote
      else if (line.startsWith('> ')) {
        elements.push(<blockquote key={i} className={styles.mdBlockquote} dangerouslySetInnerHTML={{ __html: processInline(line.slice(2)) }} />);
      }
      // HR
      else if (line.trim() === '---') {
        elements.push(<hr key={i} className={styles.mdHr} />);
      }
      // List item
      else if (line.startsWith('- ')) {
        elements.push(<li key={i} className={styles.mdLi} dangerouslySetInnerHTML={{ __html: processInline(line.slice(2)) }} />);
      }
      // Empty line
      else if (line.trim() === '') {
        elements.push(<div key={i} className={styles.mdSpacer} />);
      }
      // Paragraph
      else {
        elements.push(<p key={i} className={styles.mdP} dangerouslySetInnerHTML={{ __html: processInline(line) }} />);
      }
    }

    if (inTable) flushTable();

    return elements;
  };

  // Process inline markdown
  const processInline = (text: string): string => {
    return text
      .replace(/`([^`]+)`/g, '<code class="md-inline-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  };

  return (
    <div className={styles.wrapper}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <button className="btn btn-ghost btn-sm" onClick={handleBackToAudit}>
            ← Back to Audit
          </button>
          <h2 className={styles.title}>📄 Export Preview</h2>
        </div>
        <div className={styles.headerRight}>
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
              Raw Markdown
            </button>
          </div>

          <button
            className={`btn btn-secondary btn-sm`}
            onClick={handleCopy}
            id="copy-btn"
          >
            {copied ? '✅ Copied!' : '📋 Copy'}
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={handleDownload}
            id="download-btn"
          >
            💾 Download .md
          </button>
        </div>
      </div>

      {/* Content */}
      <div className={`glass-card ${styles.contentCard}`}>
        {viewMode === 'preview' ? (
          <div className={styles.preview}>
            {renderMarkdown(markdown)}
          </div>
        ) : (
          <div className={styles.rawWrapper}>
            <pre className={styles.raw}>{markdown}</pre>
          </div>
        )}
      </div>

      {/* Confluence notice */}
      <div className={styles.notice}>
        <div className={styles.noticeIcon}>💡</div>
        <div>
          <p className={styles.noticeTitle}>Ready for Confluence & Notion</p>
          <p className={styles.noticeText}>
            Copy the markdown and paste directly into Confluence (using markdown macro) or Notion.
            Table formatting is optimized for both platforms.
          </p>
        </div>
      </div>
    </div>
  );
}
