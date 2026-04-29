import { Link } from 'react-router-dom';
import styles from '../styles/pageBase.module.css';

export default function LoginPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>謎解きはブランチの前に</h1>
      <p className={styles.subtitle}>AI Game Master</p>
      {/* Phase 4 で Supabase Google 認証に置き換え */}
      <Link to="/prologue" className={styles.button}>
        G &nbsp; Googleでログイン
      </Link>
    </div>
  );
}
