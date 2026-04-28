# LateralQuize (水平思考クイズ AIゲームマスター)

AI（LLM）をゲームマスターとし、ユーザーが質問を投げかけて真相を解き明かす「水平思考クイズ（ウミガメのスープ）」のWeb/Appサービスです。

## 🌟 特徴

*   **AIゲームマスター**: ユーザーの質問に対してAIが「はい」「いいえ」「関係ありません」をベースに回答。一人でも本格的な水平思考クイズが楽しめます。
*   **エッジAI推論 (WebGPU)**: WebGPU（WebLLM等）を利用し、ブラウザ内で推論を実行。Gemma等の軽量LLMを活用することで、サーバーコストを抑え、高速なプレイを実現します。
*   **上品なミステリー体験**: 「謎解きはディナーのあとで」のような、クラシックでユーモアのあるサスペンス感を演出するUI/UX。

## 🛠 技術スタック

*   **フロントエンド**: React (モバイルファースト設計)
*   **モバイルアプリ (予定)**: React Native
*   **エッジAI**: WebGPU / WebLLM (モデル: Gemma等を想定)
*   **バックエンド / BaaS**: Supabase (Google認証、問題データ配信、プレイログ管理)

## 📁 ドキュメント

プロジェクトの詳細な企画や設計については、`docs/` ディレクトリを参照してください。

*   [企画書 (PROJECT_PROPOSAL.md)](./docs/PROJECT_PROPOSAL.md)
*   [デザインガイドライン (design_guidelines.md)](./docs/design_guidelines.md)
*   [ディレクトリ構成 (directory_structure.md)](./docs/directory_structure.md)
*   [サイトマップ (sitemap.md)](./docs/sitemap.md)
*   [ワイヤーフレーム](./docs/wireframes/)

## 🚀 開発の始め方

(今後、開発環境のセットアップ手順などを追記予定です)
