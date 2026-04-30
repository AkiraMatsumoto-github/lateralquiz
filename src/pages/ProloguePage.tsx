import { Link } from 'react-router-dom';
import { useEngine } from '../contexts/EngineContext';
import styles from '../styles/pageBase.module.css';

export default function ProloguePage() {
  const { engine, isLoading, loadingProgress } = useEngine();

  const isReady = !!engine;

  return (
    <div className={styles.page}>
      <p className={styles.subtitle}>夜の洋館。メイドが静かに紅茶をテーブルに置いた。</p>

      <div className={styles.quoteBox}>
        <p style={{ margin: 0 }}>
          「若様、本日の不可解な事件について<br />お話ししましょうか」
        </p>
      </div>

      <div style={{ width: '100%', maxWidth: '360px', marginBottom: '1.5rem' }}>
        <div className={styles.progressTrack}>
          <div
            className={styles.progressFill}
            style={{ width: isReady ? '100%' : isLoading ? '60%' : '0%' }}
          />
        </div>
        <p className={styles.progressText}>
          {isReady ? 'AIメイド準備完了' : loadingProgress || (isLoading ? 'AIモデル準備中...' : '初回のみ約5GBのダウンロードが発生します')}
        </p>
      </div>

      <Link to="/home" className={styles.button}>開始する</Link>
    </div>
  );
}
