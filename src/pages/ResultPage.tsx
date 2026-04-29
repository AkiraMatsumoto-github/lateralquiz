import { Link, useParams } from 'react-router-dom';
import styles from '../styles/pageBase.module.css';

export default function ResultPage() {
  const { quizId } = useParams();
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>🎉 CLEAR !!</h1>
      <p className={styles.subtitle}>{quizId}</p>
      {/* Phase 3 でクリアタイム・質問回数・真相テキストを表示 */}
      <Link to="/home" className={styles.button}>ホームへ戻る</Link>
    </div>
  );
}
