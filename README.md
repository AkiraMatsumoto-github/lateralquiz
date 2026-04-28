# 謎解きはブランチの前に (AIメイド 水平思考クイズ)

AI（LLM）をゲームマスターとし、ユーザーが質問を投げかけて真相を解き明かす「水平思考クイズ（ウミガメのスープ）」のWeb/Appサービスです。

## 🌟 特徴

*   **AIゲームマスター**: ユーザーの質問に対してAIが「はい」「いいえ」「関係ありません」をベースに回答。一人でも本格的な水平思考クイズが楽しめます。
*   **エッジAI推論 (WebGPU)**: WebGPU（WebLLM等）を利用し、ブラウザ内で推論を実行。サーバーコストを抑え、高速かつプライバシーの保たれたプレイを実現します。
*   **上品なミステリー体験**: クラシックでユーモアのあるサスペンス感を演出するUI/UX。

## 🛠 技術スタック

*   **フロントエンド**: React + TypeScript (Vite構成)
*   **スタイリング**: CSS Modules (グローバル汚染を防ぐスコープ化)
*   **エッジAI**: WebGPU / WebLLM (`@mlc-ai/web-llm` の WebWorker 実装によりメインスレッドのフリーズを回避)
*   **バックエンド / BaaS**: Supabase (予定: Google認証、問題データ配信、プレイログ管理)

## 📁 ドキュメント

プロジェクトの詳細な企画や設計については、`docs/` ディレクトリを参照してください。

*   [企画書 (PROJECT_PROPOSAL.md)](./docs/PROJECT_PROPOSAL.md)
*   [デザインガイドライン (design_guidelines.md)](./docs/design_guidelines.md)
*   [サイトマップ・ワイヤーフレーム (sitemap.md)](./docs/sitemap.md)
*   [開発計画書 (development_plan.md)](./docs/development_plan.md)
*   [モックデータ (mock_data.md)](./docs/mock_data.md)

## 🚀 開発環境のセットアップ

本プロジェクトは Node.js 環境が必要です。パッケージマネージャーは `npm` を使用します。

### 1. 依存関係のインストール

```bash
npm install
```

### 2. ローカルサーバーの起動

```bash
npm run dev
```

起動後、ブラウザで `http://localhost:5173/` にアクセスしてください。
初回起動時のみ、WebLLMのモデルデータ（約1.5GB）のダウンロードがブラウザのIndexedDB領域に対して行われます。
