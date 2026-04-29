import { createContext, useContext, useState, useRef, useEffect, type ReactNode } from 'react';
import { CreateWebWorkerMLCEngine, type MLCEngineInterface } from '@mlc-ai/web-llm';

type EngineState = {
  engine: MLCEngineInterface | null;
  isLoading: boolean;
  loadingProgress: string;
  loadingProgressValue: number; // 0〜1
  initModel: () => Promise<void>;
};

const EngineContext = createContext<EngineState | null>(null);

export function EngineProvider({ children }: { children: ReactNode }) {
  const [engine, setEngine] = useState<MLCEngineInterface | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState('');
  const [loadingProgressValue, setLoadingProgressValue] = useState(0);
  const initCalledRef = useRef(false);

  const initModel = async () => {
    if (initCalledRef.current) return;
    initCalledRef.current = true;
    setIsLoading(true);
    setLoadingProgress('');
    const worker = new Worker(new URL('../workers/llmWorker.ts', import.meta.url), { type: 'module' });
    try {
      const newEngine = await CreateWebWorkerMLCEngine(
        worker,
        'Qwen2.5-7B-Instruct-q4f16_1-MLC',
        { initProgressCallback: (p) => { setLoadingProgress(p.text); setLoadingProgressValue(p.progress); } }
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
    initModel();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <EngineContext.Provider value={{ engine, isLoading, loadingProgress, loadingProgressValue, initModel }}>
      {children}
    </EngineContext.Provider>
  );
}

export function useEngine(): EngineState {
  const ctx = useContext(EngineContext);
  if (!ctx) throw new Error('useEngine must be used within EngineProvider');
  return ctx;
}
