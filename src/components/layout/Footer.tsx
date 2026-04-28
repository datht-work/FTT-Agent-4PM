import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <p className={styles.text}>
          FTT-Agent — Figma-to-Tracking Documentation Agent
        </p>
        <p className={styles.sub}>
          Automation Handover — where design and data become one.
        </p>
      </div>
    </footer>
  );
}
