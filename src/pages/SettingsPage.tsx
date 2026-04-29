import { Link } from 'react-router-dom';
import styles from '../styles/pageBase.module.css';

export default function SettingsPage() {
  return (
    <div className={styles.page} style={{ justifyContent: 'flex-start', paddingTop: '3rem' }}>
      <h1 className={styles.title}>設定</h1>

      <section style={{ width: '100%', maxWidth: '400px', marginBottom: '2rem' }}>
        <p style={{ color: '#9E9589', fontSize: '0.85rem', marginBottom: '0.5rem' }}>アカウント</p>
        {/* Phase 4 で Supabase ユーザー情報・ログアウトを実装 */}
        <button className={styles.buttonSecondary} disabled style={{ opacity: 0.4, cursor: 'not-allowed' }}>
          ログアウト
        </button>
      </section>

      <section style={{ width: '100%', maxWidth: '400px', marginBottom: '2rem' }}>
        <p style={{ color: '#9E9589', fontSize: '0.85rem', marginBottom: '0.5rem' }}>ストレージ管理</p>
        {/* Phase 4 で Cache API の使用量計算・削除を実装 */}
        <button className={styles.buttonSecondary} disabled style={{ opacity: 0.4, cursor: 'not-allowed' }}>
          AIデータを削除する
        </button>
      </section>

      <Link to="/home" className={styles.buttonSecondary}>← ホームへ戻る</Link>
    </div>
  );
}
