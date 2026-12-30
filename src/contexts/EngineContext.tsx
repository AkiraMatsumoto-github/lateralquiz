import { createContext, useContext, useState, useRef, useEffect, type ReactNode } from 'react';
import { CreateWebWorkerMLCEngine, type MLCEngineInterface } from '@mlc-ai/web-llm';
import { getUnsupportedReason } from '../lib/deviceSupport';
import { toJapaneseProgress } from '../lib/loadingText';

type EngineState = {
  engine: MLCEngineInterface | null;
  isLoading: boolean;
  loadingProgress: string;
  loadingProgressValue: number; // 0〜1
  unsupportedReason: string | null; // 非対応端末のとき、その理由
  initModel: () => Promise<void>;
};

const EngineContext = createContext<EngineState | null>(null);

export function EngineProvider({ children }: { children: ReactNode }) {
  const [engine, setEngine] = useState<MLCEngineInterface | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState('');
  const [loadingProgressValue, setLoadingProgressValue] = useState(0);
  const [unsupportedReason, setUnsupportedReason] = useState<string | null>(null);
  const initCalledRef = useRef(false);

  const initModel = async () => {
    if (initCalledRef.current) return;
    initCalledRef.current = true;
    setIsLoading(true);
    setLoadingProgress('');
    setLoadingProgressValue(0);

    // 非対応の端末で大容量のダウンロードを始めないよう、先に確認する
    const reason = await getUnsupportedReason();
    if (reason) {
      setUnsupportedReason(reason);
      setIsLoading(false);
      initCalledRef.current = false;
      return;
    }

    const worker = new Worker(new URL('../workers/llmWorker.ts', import.meta.url), { type: 'module' });
    try {
      const newEngine = await CreateWebWorkerMLCEngine(
        worker,
        'Qwen3.5-4B-q4f16_1-MLC',
        { initProgressCallback: (p) => { setLoadingProgress(toJapaneseProgress(p.text)); setLoadingProgressValue(p.progress); } }
      );
      setEngine(newEngine);
    } catch (error) {
      console.error('Initialization failed:', error);
      setLoadingProgress('エラーが発生しました。再度お試しください。');
      worker.terminate();
      initCalledRef.current = false;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // ダウンロードは始めず、対応端末かどうかだけを調べる
    getUnsupportedReason().then(setUnsupportedReason);
  }, []);

  return (
    <EngineContext.Provider value={{ engine, isLoading, loadingProgress, loadingProgressValue, unsupportedReason, initModel }}>
      {children}
    </EngineContext.Provider>
  );
}

export function useEngine(): EngineState {
  const ctx = useContext(EngineContext);
  if (!ctx) throw new Error('useEngine must be used within EngineProvider');
  return ctx;
}
