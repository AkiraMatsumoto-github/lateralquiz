import { useState, useRef, useEffect } from 'react';
import { Wllama } from '@wllama/wllama';
import wllamaSingle from '@wllama/wllama/esm/single-thread/wllama.wasm?url';
import wllamaMulti from '@wllama/wllama/esm/multi-thread/wllama.wasm?url';
import { mockQuiz } from '../lib/mockData';
import styles from '../styles/App.module.css';

type LLMMessage = {
  role: 'assistant' | 'user' | 'system';
  content: string;
};

type Message = LLMMessage & {
  isTyping?: boolean;
  skipLLM?: boolean; // UI表示専用（LLMの会話履歴に含めない）
};

function App() {
  const [engine, setEngine] = useState<Wllama | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState('');
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isCleared, setIsCleared] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // チャットを一番下までスクロール
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // モデルの初期化 (Wllama経由でGGUFを直接ロード)
  const initModel = async () => {
    setIsLoading(true);
    setLoadingProgress('');
    const wllama = new Wllama({
      "single-thread/wllama.wasm": wllamaSingle,
      "multi-thread/wllama.wasm": wllamaMulti,
    });
    try {
      const MODEL_URL = 'https://huggingface.co/bartowski/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/Qwen2.5-1.5B-Instruct-Q4_K_M.gguf';

      setLoadingProgress('モデルをダウンロード・初期化しています...');

      await wllama.loadModelFromUrl(MODEL_URL, {
        progressCallback: ({ loaded, total }) => {
          const progress = Math.round((loaded / total) * 100);
          setLoadingProgress(`Loading... ${progress}%`);
        },
      });

      setEngine(wllama);
      setLoadingProgress('準備完了！');
      // skipLLM: true — この挨拶はUI表示専用。LLMの会話履歴には渡さない
      setMessages([{ role: 'assistant', content: '若様、本日の不可解な事件についてお話ししましょうか。何かご質問はございますか？', skipLLM: true }]);
    } catch (error) {
      console.error('Initialization failed:', error);
      setLoadingProgress('エラーが発生しました。再度お試しください。');
      // 初期化失敗時に Wllama が確保したリソース（Worker・WASM）を解放する
      await wllama.exit().catch(() => {});
    } finally {
      setIsLoading(false);
    }
  };

  const buildSystemPrompt = () =>
    `あなたは水平思考クイズのゲームマスターのメイドです。返答は必ず日本語のみで行ってください。

【問題】${mockQuiz.question}
【真相・絶対に教えないこと】${mockQuiz.truth}
【補足】${mockQuiz.ai_system_prompt_addition}

【回答ルール】
プレイヤーの質問を次の基準で分類して答えてください。
1. 質問の内容が真相と一致する → 「はい」
2. 質問の内容が真相と一致しない → 「いいえ」
3. 質問の内容が真相と無関係 → 「関係ありません」
4. 質問が曖昧で判断できない → 「もう少し詳しく教えていただけますか？」
返答は1〜2文にとどめ、真相は絶対に明かさないでください。

【クリア判定】
プレイヤーの発言が以下の条件をすべて満たす推理であれば、返答の先頭に [CLEAR] を付けてください。それ以外の場合は [CLEAR] を絶対に書かないでください。
${mockQuiz.clear_conditions.map(c => `・${c}`).join('\n')}`;

  // skipLLM / isTyping フラグを除いた LLMMessage に変換
  const toLLMMessages = (msgs: Message[]): LLMMessage[] =>
    msgs
      .filter(msg => !msg.isTyping && !msg.skipLLM)
      .map(({ role, content }) => ({
        role: role === 'assistant' ? 'assistant' : ('user' as const),
        content,
      }));

  // 質問の送信
  const handleSend = async () => {
    if (!input.trim() || !engine) return;

    const userMessage = input.trim();
    setInput('');

    const newMessages: Message[] = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);

    const llmMessages: LLMMessage[] = [
      { role: 'system', content: buildSystemPrompt() },
      ...toLLMMessages(newMessages),
    ];

    await executeInference(engine, llmMessages);
  };

  // ヒントをもらう
  const handleHint = async () => {
    if (!engine) return;

    const llmMessages: LLMMessage[] = [
      { role: 'system', content: buildSystemPrompt() },
      ...toLLMMessages(messages),
      { role: 'user', content: '【システム指示】推理に行き詰まっています。真相の核心に迫るヒントを1つ、正解は言わずにメイドらしく短く教えてください。' },
    ];

    await executeInference(engine, llmMessages);
  };

  // ギブアップ
  const handleGiveUp = () => {
    if (window.confirm('本当にあきらめて真相を見ますか？')) {
      setIsCleared(true);
      setMessages(prev => [...prev, { role: 'assistant', content: '承知いたしました。それでは、私が真相をご説明いたしますね。', skipLLM: true }]);
    }
  };

  // Wllama 推論実行ラッパー
  const executeInference = async (llm: Wllama, llmMessages: LLMMessage[]) => {
    try {
      setMessages(prev => [...prev, { role: 'assistant', content: '...', isTyping: true }]);

      const rawReply = await llm.createChatCompletion(llmMessages, {
        nPredict: 80,
        sampling: {
          temp: 0.5,
          top_p: 0.9,
        }
      });

      let replyContent = rawReply || '';

      if (replyContent.includes('[CLEAR]')) {
        setIsCleared(true);
        replyContent = replyContent.replace('[CLEAR]', '').trim();
      }

      setMessages(prev => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: replyContent }
      ]);
    } catch (error) {
      console.error('Chat generation failed:', error);
      setMessages(prev => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: '（エラーが発生しました。もう一度お試しください）' }
      ]);
    }
  };

  return (
    <div className={styles.appContainer}>
      <header className={styles.header}>
        <h1>謎解きはブランチの前に (PoC)</h1>
      </header>

      <div className={styles.quizPanel}>
        <h2>【問題】 {mockQuiz.title}</h2>
        <p className={styles.questionText}>{mockQuiz.question}</p>
      </div>

      <div className={styles.chatContainer}>
        {!engine ? (
          <div className={styles.initPanel}>
            <button 
              className={styles.initButton} 
              onClick={initModel}
              disabled={isLoading}
            >
              {isLoading ? 'モデルロード中...' : 'AIメイドを呼び出す (初回DL有)'}
            </button>
            <p className={styles.progressText}>{loadingProgress}</p>
          </div>
        ) : (
          <div className={styles.chatHistory}>
            {messages.map((msg, idx) => (
              <div key={idx} className={`${styles.chatBubble} ${msg.role === 'user' ? styles.user : styles.assistant}`}>
                <span className={styles.speaker}>{msg.role === 'user' ? '若様' : 'メイド'}:</span>
                <p className={styles.content}>{msg.content}</p>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {engine && (
        <div className={styles.inputArea}>
          {!isCleared && (
            <div className={styles.actionRow}>
              <button 
                className={styles.hintButton}
                onClick={handleHint}
                disabled={messages.length > 0 && messages[messages.length - 1].isTyping}
              >
                💡 ヒントをもらう
              </button>
              <button 
                className={styles.giveupButton}
                onClick={handleGiveUp}
                disabled={messages.length > 0 && messages[messages.length - 1].isTyping}
              >
                🏳️ ギブアップ
              </button>
            </div>
          )}
          
          <div className={styles.inputRow}>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="AIメイドに質問する・推理を話す..."
              disabled={isCleared || (messages.length > 0 && messages[messages.length - 1].isTyping)}
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isCleared || (messages.length > 0 && messages[messages.length - 1].isTyping)}
            >
              送信
            </button>
          </div>
          {isCleared && (
            <div className={styles.clearMessage}>
              <h3>【真相】</h3>
              <p>{mockQuiz.truth}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
