import { Link, useNavigate } from 'react-router-dom';
import { Gear } from '@phosphor-icons/react';
import { mockQuiz } from '../lib/mockData';
import Header from '../components/Header';
import styles from '../styles/pageBase.module.css';

export default function HomePage() {
  const navigate = useNavigate();

  const settingsButton = (
    <button
      onClick={() => navigate('/settings')}
      style={{ background: 'none', border: 'none', color: '#B38B4D', cursor: 'pointer', display: 'flex', padding: '0.25rem' }}
      title="設定"
    >
      <Gear size={22} weight="regular" />
    </button>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header title="謎解きはブランチの前に" right={settingsButton} />
      <div className={styles.page} style={{ flex: 1, justifyContent: 'flex-start', paddingTop: '1.5rem' }}>
        <h2 className={styles.sectionTitle}>■ 未解決の事件</h2>
        <Link to={`/quiz/${mockQuiz.id}`} className={styles.card}>
          <div style={{ fontSize: '0.8rem', color: '#B38B4D', marginBottom: '0.3rem' }}>
            難易度: {'★'.repeat(mockQuiz.difficulty)}{'☆'.repeat(3 - mockQuiz.difficulty)}
          </div>
          <div style={{ fontWeight: 'bold' }}>{mockQuiz.title}</div>
        </Link>
      </div>
    </div>
  );
}
