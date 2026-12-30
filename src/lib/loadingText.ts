const formatElapsed = (seconds: number): string =>
  seconds < 60 ? `${seconds}秒` : `${Math.floor(seconds / 60)}分${seconds % 60}秒`;

/** WebLLM の英語の進捗文を日本語にする（文面が変わって読み取れないときは汎用の文を返す） */
export function toJapaneseProgress(text: string): string {
  const params = text.match(/^(Fetching param cache|Loading model from cache)\[\d+\/\d+\]: (\d+)MB \w+\. (\d+)% completed, (\d+) secs elapsed/);
  if (params) {
    const [, kind, mb, percent, secs] = params;
    const detail = `${percent}%（${mb}MB・${formatElapsed(Number(secs))}経過）`;
    return kind === 'Fetching param cache'
      ? `AIモデルをダウンロード中... ${detail} 次回からは早く始められます。`
      : `AIモデルを読み込み中... ${detail}`;
  }
  if (text.startsWith('Start to fetch params')) return 'AIモデルの取得を開始しています...';
  if (text.startsWith('Loading GPU shader modules')) return 'GPUの準備をしています...';
  if (text.startsWith('Finish loading')) return 'AIモデルの読み込みが完了しました';
  return 'AIモデル準備中...';
}
