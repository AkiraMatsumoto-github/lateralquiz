import { useEngine } from '../contexts/EngineContext';

export default function GlobalLoadingBar() {
  const { engine, isLoading, loadingProgress, loadingProgressValue } = useEngine();

  if (engine || !isLoading) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      background: '#2C2422',
      borderTop: '1px solid #3D2E2C',
      padding: '0.5rem 1rem',
      zIndex: 1000,
    }}>
      <div style={{ background: '#3D2E2C', borderRadius: '4px', height: '4px', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          background: '#B38B4D',
          width: `${Math.round(loadingProgressValue * 100)}%`,
          transition: 'width 0.4s ease',
        }} />
      </div>
      <p style={{
        color: '#9E9589',
        fontSize: '0.75rem',
        margin: '0.3rem 0 0',
        fontFamily: "'Noto Serif JP', serif",
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}>
        {loadingProgress || 'AIモデル準備中...'}
      </p>
    </div>
  );
}
