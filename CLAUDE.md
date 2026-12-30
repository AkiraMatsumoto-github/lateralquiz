# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## ⚠️ 重要：作業ディレクトリ

**正しいパス**: `/home/yahoo/development/lateralquiz`（末尾に `e` はない）

ファイル操作・コマンド実行は必ず上記パスで行う。`lateralquize` は存在しない。

---

## Project Overview

「謎解きはブランチの前に」— AI をゲームマスターとした水平思考クイズ（ウミガメのスープ）Web アプリ。

- **エッジ AI**: WebLLM（`@mlc-ai/web-llm`）+ WebGPU でブラウザ内推論。サーバーへの AI リクエストなし
- **現在フェーズ**: Phase 1 PoC（コアロジック検証中）
- **使用モデル**: `Qwen3.5-4B-q4f16_1-MLC`（WebGPU、~4GB VRAM）
- **対象プラットフォーム**: PC のみ（WebGPU 必須のため）。スマホ対応は将来のネイティブアプリ化フェーズで対応予定

**出力言語**: 会話・コード・コミットメッセージ等、すべて**日本語**で行う。

---

## Environment & Commands

**パッケージマネージャ**: `npm`

```bash
# 依存関係インストール
cd /home/yahoo/development/lateralquiz
npm install

# 開発サーバー起動
npm run dev        # http://localhost:5173

# 型チェック
npx tsc --noEmit

# ビルド
npm run build
```

**テストスイートは存在しない**。検証はブラウザでの動作確認で行う。

---

## Architecture

### 技術スタック

| レイヤー | 技術 |
|---|---|
| フロントエンド | React 19 + Vite + TypeScript |
| スタイリング | CSS Modules |
| エッジ AI | WebLLM (`@mlc-ai/web-llm`) + WebGPU |
| AI Worker | Web Worker (`src/workers/llmWorker.ts`) |
| バックエンド | 未実装（Phase 4 で Supabase を追加予定） |

### ディレクトリ構成

```
src/
  components/App.tsx      # メインコンポーネント（ゲームロジック全体）
  workers/llmWorker.ts    # WebLLM WebWorker ハンドラ
  lib/mockData.ts         # クイズデータ（問題・真相・補足・クリア条件）
  styles/App.module.css   # CSS Modules スタイル
  index.css               # グローバルスタイル（body/root のスタイルはここのみ）
```

### データフロー

```
ユーザー入力
  → handleSend / handleHint
    → buildSystemPrompt() + toLLMMessages()
      → executeInference(engine, llmMessages)
        → WebLLM (WebWorker + WebGPU)
          → ストリーミング返答 → [CLEAR] 判定 → UI 更新
```

### クイズデータ構造（mockData.ts）

| フィールド | 用途 |
|---|---|
| `question` | 画面表示用の出題文 |
| `truth` | LLM のシステムプロンプトに渡す真相（秘密） |
| `ai_system_prompt_addition` | 真相を補強する追加事実（よくある質問への回答精度向上用） |
| `clear_conditions` | クリア判定条件（LLM がこれをすべて満たす推理に `[CLEAR]` を付与） |

---

## Key Technical Decisions

### WebLLM（WebGPU）を選んだ理由
Wllama（WASM CPU）は試したが推論が遅すぎて PoC に不適と判断。WebLLM は WebGPU を使うため大幅に高速。

### Worker リーク対策
`initModel` では `new Worker(...)` を作成してから `CreateWebWorkerMLCEngine` に渡す。初期化失敗時は `worker.terminate()` で確実に解放する。

### `skipLLM` フラグ
UI 表示専用のメッセージ（初回挨拶・ギブアップ返答）を LLM の会話履歴に含めないための型フィールド。`toLLMMessages()` でフィルタリングされる。

### 会話履歴の上限
`toLLMMessages()` で `.slice(-10)` により直近 10 件のみ渡す。コンテキスト増大による速度劣化を防ぐ。

### vite.config.ts の COOP/COEP ヘッダー
WebLLM が内部で SharedArrayBuffer を使用するため必須。削除・変更しないこと。

---

## Development Guidelines

### 行動原則

- **主体性**: 指示待ちにならず、ユーザーの意図を汲み取り、具体的かつより良い実装方法を積極的に提案する。
- **Why-Driven**: 「なぜそれが必要か？」「代替案はないか？」を常に思考する。
- **品質**: "It works" はゴールではない。可読性・保守性・拡張性を確保する。
- **整合性**: 変更がシステム全体（フロントエンド・Worker・データ等）に与える影響を考慮する。
- **ファイル操作前に必ずパスを確認する**（`lateralquiz` であり `lateralquize` ではない）
- **変更前に対象ファイルを Read する**。内容を確認せずに Edit しない
- **型安全**: `any` は使わない。`@ts-ignore` は原則禁止

### ワークフロー

実装サイクル: **Plan（計画）→ Implement（実装）→ Verify（検証）→ Report（報告）**

- 非自明な実装前に計画をユーザーに提示・承認を得る。
- 検証用スクリプトや一時ファイルは使用後**即座に削除**する。

### 安全・保護

- **最小侵襲の原則**: 変更は必要最小限に留める。関係ないバグを見つけても勝手に直さず**必ず報告・提案**する。
- **設定ファイル保護**: `vite.config.ts` の COOP/COEP ヘッダーは明示的な許可なく変更しない。
- **大規模変更**: 既存ファイルの削除や大規模リファクタリングは必ず事前に承諾を得る。
- **指示の勝手な解釈・省略禁止**: ユーザーの指示を自己判断でフィルタリングしない。「汎用的だから不要」「明らかだから省略」という判断は行わない。変更・省略する場合は必ず事前確認する。

### エラー処理

- ファイル操作でエラーが発生した場合、必ずファイルを再読み込みしてコンテキストを確認してから再試行する。
- 安易にユーザーに助けを求めず、まず自身で原因特定・修正を試みる。

### よくあるミスと対策

| ミス | 対策 |
|---|---|
| 誤ったディレクトリ（`lateralquize`）で作業 | Bash で `ls /home/yahoo/development/` を確認してから作業開始 |
| CSS Modules に `body` スタイルを書く | グローバルスタイルは `index.css` のみに書く |
| `useCache: true` を推論（`createChatCompletion`）に使う | KV キャッシュのロールバック失敗でむしろ遅くなる。使わない |
| warmup 用の dummy リクエストを送る | 同上の理由で逆効果。使わない |
| 指示内容を「不要だろう」と自己判断で省く・変える | 自分の解釈でフィルタリングしない。省く理由があるなら必ず事前確認 |

### モデル変更時の注意

モデルを変更する場合は `src/contexts/EngineContext.tsx` の `initModel` 内の model ID 文字列を変更する。
`@mlc-ai/web-llm` は `0.2.86` に固定している。`0.2.87` 以降は RTX 5060 Ti + Chrome 159 で意味のない文字列しか返らない（2026-12-30 に確認）。上げる場合は必ず実機で回答を確認すること。
WebLLM 対応モデル一覧: https://github.com/mlc-ai/web-llm/blob/main/src/config.ts

---

## CI/CD

未設定。手動での `npm run build` のみ。
