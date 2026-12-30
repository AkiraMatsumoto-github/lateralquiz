import { Link } from 'react-router-dom';
import ModelLoader from '../components/ModelLoader';
import styles from '../styles/pageBase.module.css';

export default function ProloguePage() {
  return (
    <div className={styles.page}>
      <p className={styles.subtitle}>夜の洋館。メイドが静かに紅茶をテーブルに置いた。</p>

      <div className={styles.quoteBox}>
        <p style={{ margin: 0 }}>
          「若様、本日の不可解な事件について<br />お話ししましょうか」
        </p>
      </div>

      <ModelLoader />

      <Link to="/home" className={styles.buttonSecondary}>事件を選ぶ</Link>
    </div>
  );
}
