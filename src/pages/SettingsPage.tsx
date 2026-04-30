import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import styles from '../styles/pageBase.module.css';

export default function SettingsPage() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', background: '#1A1514', display: 'flex', flexDirection: 'column' }}>
      <Header title="設定" onBack={() => navigate('/home')} />
      <div className={styles.page} style={{ flex: 1, justifyContent: 'flex-start', paddingTop: '1.5rem' }}>

        <section style={{ width: '100%', maxWidth: '400px', marginBottom: '2rem' }}>
          <p style={{ color: '#9E9589', fontSize: '0.85rem', marginBottom: '0.5rem' }}>■ アカウント</p>
          {/* Phase 4 で Supabase ユーザー情報・ログアウトを実装 */}
          <button className={styles.buttonSecondary} disabled style={{ opacity: 0.4, cursor: 'not-allowed' }}>
            ログアウト
          </button>
        </section>

        <section style={{ width: '100%', maxWidth: '400px' }}>
          <p style={{ color: '#9E9589', fontSize: '0.85rem', marginBottom: '0.5rem' }}>■ ストレージ管理</p>
          {/* Phase 4 で Cache API の使用量計算・削除を実装 */}
          <button className={styles.buttonSecondary} disabled style={{ opacity: 0.4, cursor: 'not-allowed' }}>
            AIデータを削除する
          </button>
        </section>

      </div>
    </div>
  );
}
