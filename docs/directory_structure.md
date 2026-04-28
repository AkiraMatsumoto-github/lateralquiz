# ディレクトリ構成定義（Directory Structure）

本プロジェクト（Vite + React + TypeScript）の標準的なディレクトリ構成と、各フォルダの役割を定義します。開発が進むにつれて必要に応じて拡張します。

```text
lateralquize/
├── docs/                       # ドキュメント類（企画書、設計書）
│   ├── wireframes/             # 各画面のワイヤーフレーム（md）
│   ├── PROJECT_PROPOSAL.md     # 企画書
│   ├── sitemap.md              # サイトマップ
│   ├── design_guidelines.md    # デザインガイドライン
│   └── directory_structure.md  # 本ファイル
│
├── public/                     # 静的ファイル（ビルド時にそのままコピーされる）
│   ├── favicon.ico
│   └── images/                 # 背景画像やアイコン等の静的アセット
│
├── src/                        # アプリケーションのソースコード
│   ├── assets/                 # コンパイル対象のアセット（フォント等）
│   │
│   ├── components/             # 再利用可能なReactコンポーネント
│   │   ├── common/             # Button, Modal, Header等の共通部品
│   │   ├── chat/               # ChatBubble, ChatInput等のチャット関連UI
│   │   └── quiz/               # ProblemCard, HintButton等のクイズ特化UI
│   │
│   ├── contexts/               # React Context (状態のグローバル管理)
│   │   ├── AuthContext.tsx     # ユーザー認証・ログイン状態
│   │   └── GameContext.tsx     # 現在プレイ中の問題、チャット履歴状態
│   │
│   ├── hooks/                  # カスタムフック (ロジックの分離)
│   │   ├── useWebLLM.ts        # WebLLMモデルのDL、初期化、推論ロジック
│   │   └── useQuizSession.ts   # クイズの進行（質問追加、判定など）
│   │
│   ├── lib/                    # 外部ライブラリ・APIの初期化とラッパー
│   │   ├── supabase.ts         # Supabaseクライアント初期化
│   │   └── llm-engine.ts       # WebLLMエンジンのシングルトン設定
│   │
│   ├── pages/                  # ワイヤーフレームに対応する画面コンポーネント
│   │   ├── Login.tsx           # 01_login
│   │   ├── Prologue.tsx        # 02_prologue_loading
│   │   ├── Home.tsx            # 03_home_select
│   │   ├── QuizPlay.tsx        # 04_quiz_chat (05_answer_submit含む)
│   │   ├── Result.tsx          # 06_result_truth
│   │   └── Settings.tsx        # 07_settings
│   │
│   ├── styles/                 # スタイルシート
│   │   ├── tokens.css          # 色やフォントのCSS変数（デザインガイドライン準拠）
│   │   ├── reset.css           # ブラウザリセットCSS
│   │   └── main.css            # 全体共通スタイル
│   │
│   ├── types/                  # TypeScriptの型定義ファイル
│   │   ├── index.ts            # 共通の型（User, QuizProblem, ChatMessage等）
│   │   └── supabase.ts         # SupabaseのDBスキーマ型
│   │
│   ├── App.tsx                 # アプリケーションのルート（ルーティング設定）
│   └── main.tsx                # Reactのマウント用エントリーポイント
│
├── .env                        # 環境変数（Supabase URL, Anon Key等）
├── .env.example                # 環境変数のサンプル
├── .gitignore                  # Git除外設定
├── index.html                  # HTMLエントリーポイント
├── package.json                # npm/bun 依存関係とスクリプト
├── tsconfig.json               # TypeScript設定
└── vite.config.ts              # Viteビルド設定
```

## コンポーネント設計方針 (Component Architecture)
1. **Pages (画面)**: `pages/` フォルダ配下のコンポーネントは、ルーティングの起点となり、状態（State）やロジック（Hooks）を管理する役割（Smart Component）を持ちます。
2. **Components (部品)**: `components/` フォルダ配下のコンポーネントは、可能な限りプロパティ（Props）を受け取ってUIを描画するだけの純粋な役割（Dumb Component / Presentational Component）に徹します。
3. **Styles (CSS)**: TailwindCSSは使用せず、Vanilla CSS（またはCSS Modules）を使用します。`tokens.css` で定義したCSS変数を利用して、一貫したデザインを担保します。
