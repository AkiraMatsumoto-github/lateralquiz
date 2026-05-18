import { useNavigate } from 'react-router-dom';
import { Gear } from '@phosphor-icons/react';
import { mockQuizzes } from '../lib/mockData';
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
        <div className={styles.contentWrapper}>
          <h2 className={styles.sectionTitle}>■ 未解決の事件</h2>
          {mockQuizzes.map(quiz => (
            <div
              key={quiz.id}
              className={styles.card}
              onClick={() => navigate(`/quiz/${quiz.id}`)}
              style={{ cursor: 'pointer' }}
            >
              <div style={{ fontSize: '0.8rem', color: '#B38B4D', marginBottom: '0.3rem' }}>
                難易度: {'★'.repeat(quiz.difficulty)}{'☆'.repeat(3 - quiz.difficulty)}
              </div>
              <div style={{ fontWeight: 'bold' }}>{quiz.title}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
