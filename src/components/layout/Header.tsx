'use client';

import { useTracking } from '@/lib/store/tracking-context';
import styles from './Header.module.css';

export default function Header() {
  const { state, dispatch } = useTracking();

  const handleReset = () => {
    dispatch({ type: 'RESET' });
  };

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.brand} onClick={handleReset} role="button" tabIndex={0}>
          <div className={styles.logo}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="28" height="28" rx="8" fill="url(#logo-grad)" />
              <path d="M8 8h4.5v4.5H8V8zm7.5 0H20v4.5h-4.5V8zM8 15.5h4.5V20H8v-4.5zm7.5 0H20V20h-4.5v-4.5z" fill="white" opacity="0.9" />
              <path d="M12.5 12.5h3v3h-3z" fill="white" />
              <defs>
                <linearGradient id="logo-grad" x1="0" y1="0" x2="28" y2="28">
                  <stop stopColor="#7c3aed" />
                  <stop offset="1" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span className={styles.brandName}>FTT-Agent</span>
          <span className={styles.brandTag}>v1.0</span>
        </div>

        <nav className={styles.nav}>
          {state.step !== 'input' && (
            <div className={styles.stepIndicator}>
              <span className={`${styles.step} ${state.step === 'analyzing' || state.step === 'audit' || state.step === 'export' ? styles.stepActive : ''}`}>
                1. Analyze
              </span>
              <span className={styles.stepArrow}>→</span>
              <span className={`${styles.step} ${state.step === 'audit' || state.step === 'export' ? styles.stepActive : ''}`}>
                2. Audit
              </span>
              <span className={styles.stepArrow}>→</span>
              <span className={`${styles.step} ${state.step === 'export' ? styles.stepActive : ''}`}>
                3. Export
              </span>
            </div>
          )}

          {state.step !== 'input' && (
            <button className="btn btn-ghost btn-sm" onClick={handleReset}>
              ← New Analysis
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
