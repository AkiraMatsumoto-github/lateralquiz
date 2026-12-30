# 謎解きはブランチの前に

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![React](https://img.shields.io/badge/React-19-149eca.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6.svg)
![WebLLM](https://img.shields.io/badge/WebLLM-WebGPU-8a2be2.svg)

**AI のメイドが出題者になる、1 人で遊べる「ウミガメのスープ」。**

不可解な事件について質問すると、メイドが「はい」「いいえ」で答えます。質問を重ねて真相を言い当てればクリアです。
AI は**あなたの PC のブラウザの中**で動くので、AI サービスの契約も API キーも要りません。

| プロローグ | 事件を選ぶ | 質問して推理する |
|:---:|:---:|:---:|
| ![プロローグ画面](public/screenshots/prologue.png) | ![クイズ一覧画面](public/screenshots/home.png) | ![メイドに質問している画面](public/screenshots/quiz-chat.png) |

> 開発中の試作版（PoC）です。公開デモはないため、[手元で動かして](#手元で動かす)遊びます。

## ウミガメのスープとは

一見すると筋の通らない出来事について、「はい」か「いいえ」で答えられる質問を重ね、隠された真相を突き止める推理ゲームです。水平思考クイズとも呼ばれます。

> **例題**: 10 階に住んでいる男は、外出するときはエレベーターで 1 階まで降りる。しかし帰宅するときは、晴れた日は 6 階で降りて階段を使い、雨の日だけ 10 階まで直接エレベーターで帰る。なぜか？

本来は、真相を知っていて質問に答える「出題者」が必要です。このアプリでは AI がその役を務めるので、1 人でも、好きなときに遊べます。

## 遊び方

1. 事件を選ぶ。難易度 ★〜★★★ の 10 問があります。
2. 「事故死ですか？」のように、はい・いいえで答えられる質問をする。
3. 真相が見えたら、推理をそのまま書いて送る。核心を突いていればクリアになり、真相が表示されます。

行き詰まったら「ヒントをもらう」、あきらめるときは「回答をみる」を押します。質問はマイクでも入力できます。

## 動作環境

| 項目 | 必要なもの |
|---|---|
| 端末 | PC（スマートフォンは非対応） |
| ブラウザ | WebGPU が使える最新の Chrome または Edge |
| GPU | 空き VRAM 約 5 GB。WebGPU の `shader-f16` に対応していること |
| 初回の通信 | AI モデル約 4.3 GB のダウンロード |

モデルはブラウザに保存され、2 回目からは保存済みのものを読み込みます。

## 手元で動かす

[Node.js](https://nodejs.org/) 20.19 以上（20 系）、または 22.12 以上が必要です。

```bash
git clone https://github.com/AkiraMatsumoto-github/lateralquiz.git
cd lateralquiz
npm install
npm run dev
```

http://localhost:5173 を開くと、AI モデルの読み込みが始まります。最初の画面の「Googleでログイン」は見た目だけで、アカウントがなくても押せば先へ進めます。

## 仕組み

```mermaid
flowchart LR
  U[あなたの質問] --> P["指示文を組み立てる<br/>問題・真相・クリア条件・直近の会話"]
  subgraph B[ブラウザの中]
    P --> W["Web Worker<br/>WebLLM + WebGPU"]
    W --> J{"返答に [CLEAR] があるか"}
    J -->|ない| A[はい・いいえなどを表示]
    J -->|ある| C[クリア・真相を表示]
  end
  H[(モデルの配布元)] -.->|初回だけ| W
```

- **推論はブラウザの中だけで行う。** [WebLLM](https://github.com/mlc-ai/web-llm) で Qwen2.5-7B を動かします。推論用のサーバーがないため、遊ぶたびの API 料金はかかりません。
- **画面を止めない。** 重い推論は Web Worker に分け、返答は生成された分から順に表示します。
- **言い回しが違っても正解にできる。** 真相との文字の一致ではなく、問題ごとのクリア条件を意味として満たすかを AI が判断し、満たせば返答に `[CLEAR]` を付けます。

| 区分 | 技術 |
|---|---|
| 画面 | React 19、TypeScript、Vite、React Router 7、CSS Modules |
| AI | WebLLM、WebGPU、`Qwen2.5-7B-Instruct-q4f16_1-MLC` |
| 音声入力 | Web Speech API |

## 知っておいてほしいこと

- **AI は間違えることがあります。** 質問への答えやクリアの判定が、真相と食い違う場合があります。
- **音声入力は外部に送られることがあります。** 文字で入力した質問は端末内で処理しますが、マイクの音声は、Chrome などではブラウザの提供元のサーバーで文字に変換されます。
- **未実装の機能があります。** ログイン、設定、プレイ記録の保存はまだ動きません。

## 問題を追加する

[src/lib/mockData.ts](src/lib/mockData.ts) の `mockQuizzes` に 1 件足すと、一覧に表示されます。

```ts
{
  id: "quiz_011",            // ほかの問題と重ならない ID
  title: "タイトル",
  difficulty: 2,             // 1〜3
  question: "プレイヤーに見せる問題文",
  truth: "真相（クリアか回答表示まで画面に出ない）",
  ai_system_prompt_addition: "AI が質問に正しく答えるための補足",
  clear_conditions: ["推理に含まれるべき要点 1", "推理に含まれるべき要点 2"],
}
```

## 開発

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバーを起動 |
| `npx tsc --noEmit -p tsconfig.app.json` | 型チェック |
| `npm run lint` | ESLint |
| `npm run build` | 本番用にビルド |

`vite.config.ts` の COOP / COEP ヘッダーは WebLLM の動作のために設定しています。消さないでください。

| ドキュメント | 内容 |
|---|---|
| [PROJECT_PROPOSAL.md](docs/PROJECT_PROPOSAL.md) | 企画書 |
| [development_plan.md](docs/development_plan.md) | 開発計画 |
| [sitemap.md](docs/sitemap.md) | 画面一覧とワイヤーフレーム |
| [design_guidelines.md](docs/design_guidelines.md) | デザインガイドライン |
| [mock_data.md](docs/mock_data.md) | クイズデータの構造 |

## ライセンス

[MIT ライセンス](LICENSE)
