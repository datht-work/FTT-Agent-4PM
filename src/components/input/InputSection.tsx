'use client';

import { useState, useCallback } from 'react';
import { useTracking } from '@/lib/store/tracking-context';
import { isValidFigmaUrl } from '@/lib/figma/api';
import styles from './InputSection.module.css';

export default function InputSection() {
  const { state, dispatch, analyzeFile, analyzeDemo } = useTracking();
  const [showTokenHelp, setShowTokenHelp] = useState(false);
  const [urlValid, setUrlValid] = useState<boolean | null>(null);

  const handleUrlChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    dispatch({ type: 'SET_URL', payload: value });
    if (value.length > 10) {
      setUrlValid(isValidFigmaUrl(value));
    } else {
      setUrlValid(null);
    }
  }, [dispatch]);

  const handleTokenChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({ type: 'SET_TOKEN', payload: e.target.value });
  }, [dispatch]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.figmaUrl || !state.figmaToken) return;
    if (!isValidFigmaUrl(state.figmaUrl)) return;
    await analyzeFile();
  }, [state.figmaUrl, state.figmaToken, analyzeFile]);

  const canSubmit = state.figmaUrl && state.figmaToken && urlValid === true;

  return (
    <div className={styles.wrapper}>
      {/* Hero section */}
      <div className={styles.hero}>
        <div className={styles.heroGlow} />
        <h1 className={styles.title}>
          <span className={styles.titleGradient}>Figma → Tracking</span>
          <br />
          <span className={styles.titleSub}>Documentation in Seconds</span>
        </h1>
        <p className={styles.subtitle}>
          Paste a Figma URL. FTT-Agent analyzes your design layers, detects interactive elements,
          and generates standardized tracking documentation — automatically.
        </p>
      </div>

      {/* Input form */}
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={`glass-card ${styles.card}`}>
          {/* Figma URL input */}
          <div className={styles.inputGroup}>
            <label className={styles.label} htmlFor="figma-url">
              <span className={styles.labelIcon}>🔗</span>
              Figma URL
            </label>
            <div className={styles.inputWrapper}>
              <input
                id="figma-url"
                type="url"
                className={`input input-mono ${styles.urlInput} ${
                  urlValid === true ? styles.inputValid : ''
                } ${urlValid === false ? styles.inputInvalid : ''}`}
                placeholder="https://www.figma.com/design/abc123/MyProject?node-id=1-234"
                value={state.figmaUrl}
                onChange={handleUrlChange}
                autoFocus
                autoComplete="off"
              />
              {urlValid !== null && (
                <span className={`${styles.validIcon} ${urlValid ? styles.valid : styles.invalid}`}>
                  {urlValid ? '✓' : '✗'}
                </span>
              )}
            </div>
            <p className={styles.hint}>
              Supports /design/, /file/, and /proto/ URLs. Optionally include a specific node-id.
            </p>
          </div>

          {/* Token input */}
          <div className={styles.inputGroup}>
            <label className={styles.label} htmlFor="figma-token">
              <span className={styles.labelIcon}>🔑</span>
              Personal Access Token
            </label>
            <input
              id="figma-token"
              type="password"
              className={`input input-mono ${styles.tokenInput}`}
              placeholder="figd_xxxxxxxxxxxxxxxxxxxxxxxxxx"
              value={state.figmaToken}
              onChange={handleTokenChange}
              autoComplete="off"
            />
            <button
              type="button"
              className={styles.helpToggle}
              onClick={() => setShowTokenHelp(!showTokenHelp)}
            >
              {showTokenHelp ? '▾ Hide instructions' : '▸ How to get your token'}
            </button>

            {showTokenHelp && (
              <div className={styles.helpBox}>
                <ol className={styles.helpList}>
                  <li>Go to <strong>Figma → Settings → Account</strong></li>
                  <li>Scroll to <strong>&quot;Personal access tokens&quot;</strong></li>
                  <li>Click <strong>&quot;Generate new token&quot;</strong></li>
                  <li>Give it a name (e.g., &quot;FTT-Agent&quot;) and copy the token</li>
                  <li>Paste it here — it stays in your browser only 🔒</li>
                </ol>
              </div>
            )}
          </div>

          {/* Error display */}
          {state.error && (
            <div className={styles.error}>
              <span className={styles.errorIcon}>⚠️</span>
              {state.error}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            className={`btn btn-primary btn-lg ${styles.submitBtn}`}
            disabled={!canSubmit}
          >
            <span className={styles.btnIcon}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10 3v14M5 10l5-5 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            Analyze Figma Frame
          </button>

          {/* Demo button */}
          <div className={styles.divider}>
            <span className={styles.dividerText}>or</span>
          </div>
          <button
            type="button"
            className={`btn btn-secondary btn-lg ${styles.submitBtn}`}
            onClick={analyzeDemo}
            id="demo-btn"
          >
            🚀 Try with Demo Data
          </button>
        </div>
      </form>

      {/* Features */}
      <div className={styles.features}>
        <div className={styles.feature}>
          <div className={styles.featureIcon}>⚡</div>
          <h3 className={styles.featureTitle}>30-Second Analysis</h3>
          <p className={styles.featureText}>From Figma URL to tracking doc in under a minute</p>
        </div>
        <div className={styles.feature}>
          <div className={styles.featureIcon}>🎯</div>
          <h3 className={styles.featureTitle}>Smart Detection</h3>
          <p className={styles.featureText}>AI identifies buttons, inputs, toggles, and navigation elements</p>
        </div>
        <div className={styles.feature}>
          <div className={styles.featureIcon}>📋</div>
          <h3 className={styles.featureTitle}>Markdown Export</h3>
          <p className={styles.featureText}>Confluence & Notion-ready format with event specs</p>
        </div>
      </div>
    </div>
  );
}
