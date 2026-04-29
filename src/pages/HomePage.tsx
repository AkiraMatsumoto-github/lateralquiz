import { Link } from 'react-router-dom';
import { mockQuiz } from '../lib/mockData';
import styles from '../styles/pageBase.module.css';

export default function HomePage() {
  return (
    <div className={styles.page} style={{ justifyContent: 'flex-start', paddingTop: '3rem' }}>
      <h1 className={styles.title} style={{ marginBottom: '2rem' }}>未解決の事件</h1>
      {/* Phase 3 で Supabase から問題一覧を取得する */}
      <Link to={`/quiz/${mockQuiz.id}`} className={styles.card}>
        <div style={{ fontSize: '0.8rem', color: '#B38B4D', marginBottom: '0.3rem' }}>
          難易度: {'★'.repeat(mockQuiz.difficulty)}{'☆'.repeat(3 - mockQuiz.difficulty)}
        </div>
        <div style={{ fontWeight: 'bold' }}>{mockQuiz.title}</div>
      </Link>
      <div style={{ marginTop: '1.5rem' }}>
        <Link to="/settings" className={styles.buttonSecondary}>設定</Link>
      </div>
    </div>
  );
}
