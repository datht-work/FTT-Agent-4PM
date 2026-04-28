'use client';

import { useTracking } from '@/lib/store/tracking-context';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import InputSection from '@/components/input/InputSection';
import AnalyzingView from '@/components/analysis/AnalyzingView';
import AuditView from '@/components/analysis/AuditView';
import ExportView from '@/components/export/ExportView';
import styles from './page.module.css';

export default function Home() {
  const { state } = useTracking();

  const renderStep = () => {
    switch (state.step) {
      case 'input':
        return <InputSection />;
      case 'analyzing':
        return <AnalyzingView />;
      case 'audit':
        return <AuditView />;
      case 'export':
        return <ExportView />;
      default:
        return <InputSection />;
    }
  };

  return (
    <>
      <Header />
      <main className={styles.main}>
        <div className="container">
          {renderStep()}
        </div>
      </main>
      <Footer />
    </>
  );
}
