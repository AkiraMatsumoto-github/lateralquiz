# 謎解きはブランチの前に

AI をゲームマスターとした水平思考クイズ（ウミガメのスープ）Web アプリ。

ユーザーが「はい／いいえ」で答えられる質問を投げかけ、隠された真相を推理します。LLM はすべてブラウザ内で動作するため、**サーバーへの AI リクエストは一切発生しません**。

---

## スクリーンショット

| プロローグ | クイズ一覧 | ゲーム画面 |
|:---:|:---:|:---:|
| ![プロローグ](public/screenshots/prologue.png) | ![クイズ一覧](public/screenshots/home.png) | ![ゲーム画面](public/screenshots/quiz-chat.png) |

---

## 特徴

- **エッジ AI 推論**: WebLLM（`@mlc-ai/web-llm`）+ WebGPU でブラウザ内推論。API コストゼロ、プライバシー完全保護
- **Web Worker 分離**: LLM 推論を Web Worker で実行し、メインスレッドのフリーズを防止
- **マルチクイズ対応**: ホーム画面から複数のシナリオを選択可能
- **収録クイズ 5 問**: 「閉ざされた部屋のスープ」「銃を突きつけられた男」など定番シナリオを収録

---

## 動作要件

| 要件 | 詳細 |
|---|---|
| ブラウザ | WebGPU 対応ブラウザ（Chrome 113+ / Edge 113+ 推奨） |
| VRAM | 約 5 GB（Qwen2.5-7B モデル使用時） |
| プラットフォーム | **PC のみ**（WebGPU の制約によりスマホ非対応） |

> **初回アクセス時**、WebLLM のモデルデータ（約 5 GB）がブラウザの IndexedDB にダウンロードされます。2 回目以降はキャッシュが使われます。

---

## 技術スタック

| レイヤー | 技術 |
|---|---|
| フロントエンド | React 19 + TypeScript + Vite |
| ルーティング | React Router v7 |
| スタイリング | CSS Modules |
| エッジ AI | WebLLM (`@mlc-ai/web-llm`) + WebGPU |
| AI Worker | Web Worker (`src/workers/llmWorker.ts`) |
| 使用モデル | `Qwen2.5-7B-Instruct-q4f16_1-MLC` |
| バックエンド | 未実装（Phase 4 で Supabase を追加予定） |

---

## セットアップ

Node.js と npm が必要です。

```bash
# リポジトリをクローン
git clone <this-repo>
cd lateralquiz

# 依存関係インストール
npm install

# 開発サーバー起動
npm run dev
```

ブラウザで `http://localhost:5173/` を開いてください。

```bash
# 型チェック
npx tsc --noEmit

# プロダクションビルド
npm run build
```

---

## ディレクトリ構成

```
src/
  components/
    App.tsx              # メインコンポーネント（ルーティング・ゲームロジック）
    Header.tsx           # 共通ヘッダー
    GlobalLoadingBar.tsx # モデルロード進捗バー
  pages/
    HomePage.tsx         # クイズ一覧
    ProloguePage.tsx     # クイズ開始前プロローグ
    QuizPage.tsx         # メインゲーム画面
    ResultPage.tsx       # クリア結果画面
    LoginPage.tsx        # ログイン（UI のみ）
    SettingsPage.tsx     # 設定（UI のみ）
  contexts/
    EngineContext.tsx     # WebLLM エンジンのグローバル管理
  workers/
    llmWorker.ts         # WebLLM Web Worker ハンドラ
  lib/
    mockData.ts          # クイズデータ（問題・真相・クリア条件）
  styles/                # CSS Modules
  index.css              # グローバルスタイル
```

---

## クイズデータの追加

[src/lib/mockData.ts](src/lib/mockData.ts) にクイズオブジェクトを追加するだけで新しいシナリオが一覧に表示されます。

```ts
{
  id: "quiz_006",
  title: "タイトル",
  question: "出題文（プレイヤーに見せる）",
  truth: "真相（LLM のシステムプロンプトに渡す秘密情報）",
  ai_system_prompt_addition: "補足情報（よくある質問への回答精度向上用）",
  clear_conditions: ["クリア条件1", "クリア条件2"],
}
```

---

## 注意事項

- `vite.config.ts` の `Cross-Origin-Embedder-Policy` / `Cross-Origin-Opener-Policy` ヘッダーは WebLLM（SharedArrayBuffer）に必須のため削除しないでください
- バックエンド（Supabase）は未実装です。ログイン・設定画面は UI のみです

---

## ドキュメント

| ファイル | 内容 |
|---|---|
| [docs/PROJECT_PROPOSAL.md](docs/PROJECT_PROPOSAL.md) | 企画書 |
| [docs/design_guidelines.md](docs/design_guidelines.md) | デザインガイドライン |
| [docs/sitemap.md](docs/sitemap.md) | サイトマップ・ワイヤーフレーム |
| [docs/development_plan.md](docs/development_plan.md) | 開発計画書 |
| [docs/mock_data.md](docs/mock_data.md) | クイズモックデータ仕様 |

---

## ライセンス

MIT
