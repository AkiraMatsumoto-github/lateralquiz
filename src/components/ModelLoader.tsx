import { useEngine } from '../contexts/EngineContext';
import styles from '../styles/pageBase.module.css';

/** AI モデルの読み込みボタン・進捗・非対応理由の表示 */
export default function ModelLoader() {
  const { engine, isLoading, loadingProgress, loadingProgressValue, unsupportedReason, initModel } = useEngine();

  if (unsupportedReason) {
    return <p className={styles.loaderNotice} role="alert">{unsupportedReason}</p>;
  }

  if (!engine && !isLoading) {
    return (
      <div className={styles.loader}>
        {/* 読み込みに失敗したときのエラー文 */}
        {loadingProgress && <p className={styles.loaderNotice} role="alert">{loadingProgress}</p>}
        <button className={styles.button} onClick={initModel}>AIメイドを呼ぶ</button>
        <p className={styles.progressText}>
          初回のみ約4.3GBをダウンロードします。Wi-Fi などの定額回線をお使いください。
        </p>
      </div>
    );
  }

  return (
    <div className={styles.loader}>
      <div className={styles.progressTrack}>
        <div
          className={styles.progressFill}
          style={{ width: engine ? '100%' : `${Math.round(loadingProgressValue * 100)}%` }}
        />
      </div>
      <p className={styles.progressText}>
        {engine ? 'AIメイド準備完了' : loadingProgress || 'AIモデル準備中...'}
      </p>
    </div>
  );
}
