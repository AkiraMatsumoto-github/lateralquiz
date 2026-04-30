import type { ReactNode } from 'react';
import { CaretLeft } from '@phosphor-icons/react';
import styles from '../styles/Header.module.css';

type HeaderProps = {
  title: string;
  onBack?: () => void;
  right?: ReactNode;
};

export default function Header({ title, onBack, right }: HeaderProps) {
  return (
    <header className={styles.header}>
      {onBack ? (
        <button className={styles.backButton} onClick={onBack}>
          <CaretLeft size={18} weight="regular" />戻る
        </button>
      ) : (
        <div style={{ width: '3.5rem' }} /> // 右要素とのバランス用スペーサー
      )}
      <h1 className={styles.title}>{title}</h1>
      <div className={styles.right}>
        {right ?? <div style={{ width: '3.5rem' }} />}
      </div>
    </header>
  );
}
