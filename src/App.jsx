import { useState, useRef, useEffect } from 'react';
import { CreateMLCEngine } from '@mlc-ai/web-llm';
import { mockQuiz } from './mockData';
import './App.css';

function App() {
  const [engine, setEngine] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState('');
  
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  // チャットを一番下までスクロール
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // モデルの初期化
  const initModel = async () => {
    setIsLoading(true);
    try {
      const selectedModel = 'gemma-2b-it-q4f32_1-MLC';
      
      const newEngine = await CreateMLCEngine(selectedModel, {
        initProgressCallback: (progress) => {
          setLoadingProgress(progress.text);
        },
      });
      setEngine(newEngine);
      setMessages([{ role: 'assistant', content: 'お坊ちゃん、本日の不可解な事件についてお話ししましょうか。何かご質問はございますか？' }]);
    } catch (error) {
      console.error('Model initialization failed:', error);
      setLoadingProgress('モデルの読み込みに失敗しました。WebGPUがサポートされているか確認してください。');
    } finally {
      setIsLoading(false);
    }
  };

  // 質問の送信
  const handleSend = async () => {
    if (!input.trim() || !engine) return;

    const userMessage = input.trim();
    setInput('');
    
    // 画面にユーザーのメッセージを追加
    const newMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);

    // AIメイドのシステムプロンプト構築
    const systemPrompt = `
      あなたはミステリアスな洋館に仕える知的で冷静なメイドであり、ゲームマスターです。
      プレイヤーは「お坊ちゃん」です。
      
      以下の【出題】と【真相】および【追加情報】を把握した上で、お坊ちゃんからの質問に答えてください。
      
      【出題】
      ${mockQuiz.question}
      
      【真相】
      ${mockQuiz.truth}
      
      【追加情報】
      ${mockQuiz.ai_system_prompt_addition}
      
      【回答のルール】
      ・あなたは真相を知っていますが、プレイヤーには直接教えてはいけません。
      ・質問に対しては、基本的に「はい」「いいえ」「関係ありません」のいずれかで答えてください。
      ・少しだけメイドらしい上品な敬語（「はい、お坊ちゃん。」など）を添えても構いません。
      ・プレイヤーが真相の核心を突く質問をした場合は、「お見事です、お坊ちゃん。」と返し、正解であることをほのめかしてください。
    `;

    // WebLLM 用のメッセージ配列
    const llmMessages = [
      { role: 'system', content: systemPrompt },
      ...newMessages.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      }))
    ];

    try {
      // 「入力中...」の表示用ダミーメッセージ
      setMessages(prev => [...prev, { role: 'assistant', content: '...', isTyping: true }]);

      const reply = await engine.chat.completions.create({
        messages: llmMessages,
      });

      // 実際の返答に置き換え
      setMessages(prev => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: reply.choices[0].message.content }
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
    <div className="app-container">
      <header className="header">
        <h1>謎解きはブランチの前に (PoC)</h1>
      </header>

      <div className="quiz-panel">
        <h2>【問題】 {mockQuiz.title}</h2>
        <p className="question-text">{mockQuiz.question}</p>
      </div>

      <div className="chat-container">
        {!engine ? (
          <div className="init-panel">
            <button 
              className="init-button" 
              onClick={initModel}
              disabled={isLoading}
            >
              {isLoading ? 'モデルロード中...' : 'AIメイドを呼び出す (初回1.5GB DL有)'}
            </button>
            <p className="progress-text">{loadingProgress}</p>
          </div>
        ) : (
          <div className="chat-history">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-bubble ${msg.role}`}>
                <span className="speaker">{msg.role === 'user' ? 'お坊ちゃん' : 'メイド'}:</span>
                <p className="content">{msg.content}</p>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {engine && (
        <div className="input-area">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="AIメイドに質問する..."
            disabled={messages.length > 0 && messages[messages.length - 1].isTyping}
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || (messages.length > 0 && messages[messages.length - 1].isTyping)}
          >
            送信
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
