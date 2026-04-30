import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import styles from '../styles/pageBase.module.css';

export default function ResultPage() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', background: '#1A1514', display: 'flex', flexDirection: 'column' }}>
      <Header title="リザルト" onBack={() => navigate('/home')} />
      <div className={styles.page} style={{ flex: 1 }}>
        <h1 className={styles.title}>🎉 CLEAR !!</h1>
        {/* Phase 3 でクリアタイム・質問回数・真相テキストを表示 */}
        <button className={styles.button} onClick={() => navigate('/home')}>
          ホームへ戻る
        </button>
      </div>
    </div>
  );
}
