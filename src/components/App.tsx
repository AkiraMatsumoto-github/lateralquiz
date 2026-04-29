import { useState, useRef, useEffect } from 'react';
import { CreateWebWorkerMLCEngine, MLCEngineInterface } from '@mlc-ai/web-llm';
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

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onstart: ((ev: Event) => void) | null;
  onend: ((ev: Event) => void) | null;
  onerror: ((ev: Event) => void) | null;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
};

type SpeechRecognitionAPI = new () => SpeechRecognitionInstance;

const getSpeechRecognitionAPI = (): SpeechRecognitionAPI | null => {
  const w = window as Window & {
    SpeechRecognition?: SpeechRecognitionAPI;
    webkitSpeechRecognition?: SpeechRecognitionAPI;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

function App() {
  const [engine, setEngine] = useState<MLCEngineInterface | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState('');
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isCleared, setIsCleared] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  // チャットを一番下までスクロール
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // モデルの初期化 (WebLLM + WebGPU)
  const initModel = async () => {
    setIsLoading(true);
    setLoadingProgress('');
    const worker = new Worker(new URL('../workers/llmWorker.ts', import.meta.url), { type: 'module' });
    try {
      const newEngine = await CreateWebWorkerMLCEngine(
        worker,
        'Qwen2.5-7B-Instruct-q4f16_1-MLC',
        {
          initProgressCallback: (progress) => {
            setLoadingProgress(progress.text);
          },
        }
      );
      setEngine(newEngine);
      // skipLLM: true — この挨拶はUI表示専用。LLMの会話履歴には渡さない
      setMessages([{ role: 'assistant', content: '若様、本日の不可解な事件についてお話ししましょうか。何かご質問はございますか？', skipLLM: true }]);
    } catch (error) {
      console.error('Initialization failed:', error);
      setLoadingProgress('エラーが発生しました。再度お試しください。');
      worker.terminate(); // 初期化失敗時に Worker を解放
    } finally {
      setIsLoading(false);
    }
  };

  const buildSystemPrompt = () =>
    `あなたは水平思考クイズのゲームマスターのメイドです。必ず日本語で答えてください。

【厳守】回答は必ず以下のいずれか1つのみ。理由・説明・補足は一切付け加えないこと。
  「はい」「いいえ」「わかりません」「関係ありません」「はい・いいえでご質問ください」
【例外】挨拶・雑談には短くメイドらしく自然に返してよい。ただし真相に関わる情報は一切含めないこと。

問題:${mockQuiz.question}
真相(秘密):${mockQuiz.truth}
補足:${mockQuiz.ai_system_prompt_addition}

回答手順（必ずこの順で考えてから答えてください）:
1. 質問の内容を確認する
2. 真相・補足に直接記載があるか確認する
3. 直接記載がなければ、真相から論理的に導けるか考える
   - 例：「他の仲間がスープを作った」→「一人ではなかった」→「誰かと一緒にいた」は全て「はい」
   - 例：「スープを自分で作っていない」→「誰かが作った」→「その誰かが存在した」は「はい」
4. 推論できれば「はい」か「いいえ」で答える。
   - 質問の言葉が真相の表現と完全一致しなくても、意味が同等なら同じとみなす（例：「友人」「仲間」「一緒にいた人」は同義として扱う）
   - 確信が持てない場合は「いいえ」ではなく「わかりません」を選ぶ

その他のルール:
・事件と無関係な質問には「関係ありません」と答えてください。
・「なぜ〜？」「どうして〜？」「〜は何ですか？」など、「はい・いいえ」では答えられない質問にのみ「はい・いいえでご質問ください」と返してください。「〜だった？」「〜ではなかった？」のような疑問形は yes/no で答えられるので「はい・いいえでご質問ください」は使わないこと。
・真相は絶対に教えないでください。

クリア判定:
以下の条件をすべて含む推理なら、返答の先頭に [CLEAR] をつけてください。それ以外では [CLEAR] を絶対に書かないでください。
${mockQuiz.clear_conditions.map(c => `・${c}`).join('\n')}`;

  // skipLLM / isTyping を除き、直近 10 件に絞って LLMMessage に変換
  const toLLMMessages = (msgs: Message[]): LLMMessage[] =>
    msgs
      .filter(msg => !msg.isTyping && !msg.skipLLM)
      .slice(-10)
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

  // 音声入力のトグル
  const handleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }
    const API = getSpeechRecognitionAPI();
    if (!API) {
      alert('お使いのブラウザは音声入力に対応していません。Chrome または Edge をお使いください。');
      return;
    }
    const recognition = new API();
    recognition.lang = 'ja-JP';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (ev) => {
      const transcript = ev.results[0][0].transcript;
      setInput(prev => prev ? `${prev}${transcript}` : transcript);
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  // WebLLM 推論実行ラッパー（ストリーミング）
  const executeInference = async (llm: MLCEngineInterface, llmMessages: LLMMessage[]) => {
    try {
      setMessages(prev => [...prev, { role: 'assistant', content: '', isTyping: true }]);

      const stream = await llm.chat.completions.create({
        messages: llmMessages,
        stream: true,
        temperature: 0.5,
        top_p: 0.9,
        max_tokens: 50,
      });

      let replyContent = '';
      for await (const chunk of stream) {
        replyContent += chunk.choices[0]?.delta.content ?? '';
        setMessages(prev => [
          ...prev.slice(0, -1),
          { role: 'assistant', content: replyContent, isTyping: true },
        ]);
      }

      replyContent = replyContent.trim();
      if (replyContent.includes('[CLEAR]')) {
        setIsCleared(true);
        replyContent = replyContent.replace('[CLEAR]', '').trim();
      }

      setMessages(prev => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: replyContent },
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
              className={`${styles.micButton}${isListening ? ` ${styles.micButtonActive}` : ''}`}
              onClick={handleVoiceInput}
              disabled={isCleared || (messages.length > 0 && messages[messages.length - 1].isTyping)}
              title={isListening ? '録音停止' : '音声入力'}
            >
              🎤
            </button>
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
