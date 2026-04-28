'use client';

import { useTracking } from '@/lib/store/tracking-context';
import styles from './AnalyzingView.module.css';

export default function AnalyzingView() {
  const { state } = useTracking();

  const getStepLabel = (progress: number) => {
    if (progress < 15) return 'Connecting to Figma API...';
    if (progress < 35) return 'Fetching file metadata...';
    if (progress < 55) return 'Downloading layer tree...';
    if (progress < 75) return 'Detecting interactive elements...';
    if (progress < 90) return 'Generating event names...';
    return 'Finalizing tracking document...';
  };

  return (
    <div className={styles.wrapper}>
      <div className={`glass-card ${styles.card}`}>
        <div className={styles.spinnerWrapper}>
          <div className={styles.orbitSpinner}>
            <div className={styles.orbit} />
            <div className={styles.orbit} />
            <div className={styles.orbit} />
            <div className={styles.core} />
          </div>
        </div>

        <h2 className={styles.title}>Analyzing your Figma frame</h2>
        <p className={styles.step}>{getStepLabel(state.analysisProgress)}</p>

        <div className={styles.progressWrapper}>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${state.analysisProgress}%` }} />
          </div>
          <span className={styles.progressLabel}>{state.analysisProgress}%</span>
        </div>

        <div className={styles.tips}>
          <p className={styles.tip}>
            💡 FTT-Agent scans layer names, node types, and prototype transitions to identify trackable elements.
          </p>
        </div>
      </div>
    </div>
  );
}
