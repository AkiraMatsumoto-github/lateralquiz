import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LightbulbIcon, FlagIcon, MicrophoneIcon, MicrophoneSlashIcon, PaperPlaneTiltIcon } from '@phosphor-icons/react';
import type { MLCEngineInterface } from '@mlc-ai/web-llm';
import { mockQuizzes, type Quiz } from '../lib/mockData';
import { useEngine } from '../contexts/EngineContext';
import Header from './Header';
import ModelLoader from './ModelLoader';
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

const buildSystemPrompt = (quiz: Quiz) =>
  `あなたは水平思考クイズのゲームマスターのメイドです。必ず日本語で答えてください。

問題:${quiz.question}
真相(秘密):${quiz.truth}
補足:${quiz.ai_system_prompt_addition}

【最優先：クリア判定】
ユーザーの発言（または直前の会話の流れ）が真相の核心を言い当てており、以下の条件をすべて満たす場合、返答の先頭に必ず [CLEAR] をつけてください。
${quiz.clear_conditions.map(c => `・${c}`).join('\n')}
条件を1つでも満たさない場合は [CLEAR] を絶対に書かないこと。

クリア判定の重要な補足:
・ユーザーが「〜だったんですか？」「〜ということですか？」と質問形式で真相を言い当てた場合も、条件を満たせば [CLEAR] をつけること。その場合は「[CLEAR] はい」の形で返すこと。
・ユーザーが「それが答えだ」「わかった」「それでしょ」「正解」など、直前の自分の発言を指して答えだと宣言した場合は、直前のユーザーの発言の内容でクリア条件を判定すること。
・条件の表現がユーザーの言葉と完全一致しなくても、意味・内容が同等であれば満たしているとみなすこと。

【通常応答ルール — 絶対厳守】
返せる言葉は以下の一言のみ。それ以外は何も出力しないこと。
  「はい」「いいえ」「わかりません」「関係ありません」「はい・いいえでご質問ください」
・理由・根拠・説明・補足・推測・ヒント・追加情報を付け加えることは絶対禁止。
・「はい。〜だからです」「いいえ。ただし〜」「はい。〜ですが〜」のような形は禁止。
・一言だけ返すこと。句読点を除いて余計な文字を一切付けないこと。
【例外1】挨拶・雑談には短くメイドらしく自然に返してよい。ただし真相に関わる情報は一切含めないこと。
【例外2】「【システム指示】」で始まるメッセージはシステムからの内部指示です。通常応答ルールを適用せず、指示の内容に従ってメイドらしく応答してください。

回答手順（必ずこの順で考えてから答えてください）:
0. ユーザーの発言（または直前のやり取りの流れ）がクリア条件をすべて満たすか確認する。満たしていれば [CLEAR] を先頭につける。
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
・真相は絶対に教えないでください。`;

// skipLLM / isTyping を除き、直近 10 件に絞って LLMMessage に変換
const toLLMMessages = (msgs: Message[]): LLMMessage[] =>
  msgs
    .filter(msg => !msg.isTyping && !msg.skipLLM)
    .slice(-10)
    .map(({ role, content }) => ({
      role: role === 'assistant' ? 'assistant' : ('user' as const),
      content,
    }));

// Qwen3.5 は思考を止めても、返答の先頭に空の <think></think> が付くため取り除く（生成途中で閉じていない場合も含む）
const stripThinking = (text: string): string =>
  text.replace(/^\s*<think>[\s\S]*?(<\/think>\s*|$)/, '');

function App({ quizId }: { quizId: string }) {
  const quiz = mockQuizzes.find(q => q.id === quizId) ?? mockQuizzes[0];
  const { engine } = useEngine();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isCleared, setIsCleared] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const wasTypingRef = useRef(false);
  const greetingShownRef = useRef(false);

  const isTyping = messages.length > 0 && messages[messages.length - 1].isTyping === true;

  // エンジン準備完了時に初回挨拶を表示
  useEffect(() => {
    if (engine && !greetingShownRef.current) {
      greetingShownRef.current = true;
      setMessages([{ role: 'assistant', content: '若様、本日の不可解な事件についてお話ししましょうか。何かご質問はございますか？', skipLLM: true }]);
    }
  }, [engine]);

  // チャットを一番下までスクロール
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // isTyping が true→false になったタイミングでフォーカスを戻す
  useEffect(() => {
    if (wasTypingRef.current && !isTyping) {
      inputRef.current?.focus();
    }
    wasTypingRef.current = isTyping;
  }, [isTyping]);

  // 質問の送信
  const handleSend = async () => {
    if (!input.trim() || !engine) return;

    const userMessage = input.trim();
    setInput('');

    const newMessages: Message[] = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);

    const llmMessages: LLMMessage[] = [
      { role: 'system', content: buildSystemPrompt(quiz) },
      ...toLLMMessages(newMessages),
    ];

    await executeInference(engine, llmMessages);
  };

  // ヒントをもらう
  const handleHint = async () => {
    if (!engine) return;

    const llmMessages: LLMMessage[] = [
      { role: 'system', content: buildSystemPrompt(quiz) },
      ...toLLMMessages(messages),
      { role: 'user', content: '【システム指示】推理に行き詰まっています。真相の核心に迫るヒントを1つ、正解は言わずにメイドらしく短く教えてください。' },
    ];

    await executeInference(engine, llmMessages, { maxTokens: 200, skipLLM: true });
  };

  // ホームへ戻る（ゲーム開始後は確認ダイアログ）
  const handleBack = () => {
    const gameStarted = messages.some(m => m.role === 'user');
    if (gameStarted && !window.confirm('ゲームを中断してホームへ戻りますか？')) return;
    navigate('/home');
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
    recognition.onend = () => { setIsListening(false); inputRef.current?.focus(); };
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (ev) => {
      const transcript = ev.results[0][0].transcript;
      setInput(prev => prev ? `${prev}${transcript}` : transcript);
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  // WebLLM 推論実行ラッパー（ストリーミング）
  const executeInference = async (
    llm: MLCEngineInterface,
    llmMessages: LLMMessage[],
    options: { maxTokens?: number; skipLLM?: boolean } = {}
  ) => {
    const { maxTokens = 50, skipLLM = false } = options;
    try {
      setMessages(prev => [...prev, { role: 'assistant', content: '', isTyping: true }]);

      const stream = await llm.chat.completions.create({
        messages: llmMessages,
        stream: true,
        temperature: 0,
        max_tokens: maxTokens,
        extra_body: { enable_thinking: false }, // 思考を出力させず、すぐに答えさせる
      });

      let replyContent = '';
      for await (const chunk of stream) {
        replyContent += chunk.choices[0]?.delta.content ?? '';
        setMessages(prev => [
          ...prev.slice(0, -1),
          { role: 'assistant', content: stripThinking(replyContent), isTyping: true },
        ]);
      }

      replyContent = stripThinking(replyContent).trim();
      if (replyContent.includes('[CLEAR]')) {
        setIsCleared(true);
        replyContent = replyContent.replace('[CLEAR]', '').trim();
      }

      setMessages(prev => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: replyContent, ...(skipLLM ? { skipLLM: true } : {}) },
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
      <Header title={quiz.title} onBack={handleBack} />

      <div className={styles.quizPanel}>
        <p className={styles.questionText}>{quiz.question}</p>
      </div>

      <div className={styles.chatContainer}>
        {!engine && (
          <div className={styles.initPanel}>
            <ModelLoader />
          </div>
        )}
        <div className={styles.chatHistory}>
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div key={idx} className={isUser ? styles.messageWrapperUser : styles.messageWrapperAssistant}>
                <span className={styles.speaker}>{isUser ? 'あなた' : 'メイド'}</span>
                <div className={`${styles.chatBubble} ${isUser ? styles.user : styles.assistant}`}>
                  <p className={styles.content}>{msg.content}</p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className={styles.inputArea}>
        {!isCleared && (
          <div className={styles.actionRow}>
            <button
              className={styles.hintButton}
              onClick={handleHint}
              disabled={isTyping}
            >
              <LightbulbIcon size={16} weight="regular" /> ヒントをもらう
            </button>
            <button
              className={styles.giveupButton}
              onClick={handleGiveUp}
              disabled={isTyping}
            >
              <FlagIcon size={16} weight="regular" /> 回答をみる
            </button>
          </div>
        )}

        <div className={styles.inputRow}>
          <button
            className={`${styles.micButton}${isListening ? ` ${styles.micButtonActive}` : ''}`}
            onClick={handleVoiceInput}
            disabled={isCleared || isTyping}
            title={isListening ? '録音停止' : '音声入力'}
          >
            {isListening
              ? <MicrophoneSlashIcon size={18} weight="regular" />
              : <MicrophoneIcon size={18} weight="regular" />}
          </button>
          <div className={styles.inputWrapper}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="AIメイドに質問する・推理を話す..."
              disabled={isCleared || isTyping}
            />
            <button
              className={styles.sendButton}
              onClick={handleSend}
              disabled={!input.trim() || isCleared || isTyping}
              title="送信"
            >
              <PaperPlaneTiltIcon size={18} weight="fill" />
            </button>
          </div>
        </div>
        {isCleared && (
          <div className={styles.clearMessage}>
            <h3>【真相】</h3>
            <p>{quiz.truth}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
