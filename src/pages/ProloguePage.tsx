import { Link } from 'react-router-dom';
import { useEngine } from '../contexts/EngineContext';
import styles from '../styles/pageBase.module.css';

export default function ProloguePage() {
  const { engine, isLoading, loadingProgress } = useEngine();

  const isReady = !!engine;

  return (
    <div className={styles.page}>
      <p className={styles.subtitle}>夜の洋館。メイドが静かに紅茶をテーブルに置いた。</p>
      <p style={{ color: '#E8E3D9', marginBottom: '2.5rem', textAlign: 'center', lineHeight: 1.8 }}>
        「若様、本日の不可解な事件について<br />お話ししましょうか」
      </p>

      <div style={{ width: '100%', maxWidth: '360px', marginBottom: '1.5rem' }}>
        <div style={{
          background: '#2C2422',
          borderRadius: '4px',
          height: '6px',
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            background: '#B38B4D',
            width: isReady ? '100%' : isLoading ? '60%' : '0%',
            transition: 'width 0.4s ease',
          }} />
        </div>
        <p style={{ color: '#9E9589', fontSize: '0.8rem', marginTop: '0.5rem', minHeight: '1.2em' }}>
          {isReady ? 'AIメイド準備完了' : loadingProgress || (isLoading ? 'AIモデル準備中...' : '初回のみ約5GBのダウンロードが発生します')}
        </p>
      </div>

      <Link to="/home" className={styles.button}>開始する</Link>
    </div>
  );
}
