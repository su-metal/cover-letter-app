# AGENTS.md

このファイルは、Codex による「カバーレター生成 Web アプリ」実装用のエージェント定義です。  
各エージェントはここに書かれた**役割・入力・出力・完了条件**に従って順番に作業してください。

---

## 0. プロジェクト概要

### プロダクト名（仮）
CoverLetter Genie（仮）

### 目的
英語圏の求職者・フリーランサー向けに、  
**履歴書と求人票をペーストするだけで良質なカバーレターを生成する Web アプリ**を提供する。

### ターゲット
- 海外就職・転職活動中の個人
- Upwork / Freelancer などで提案文を書くフリーランサー

### MVP で実装する機能
- 1ページ構成（`/`）
- 入力フォーム：
  - 履歴書テキスト（Textarea）
  - 求人票テキスト（Textarea）
  - トーン選択：Formal / Neutral / Friendly
  - 長さ選択：Short / Standard / Long
- 「Generate」ボタン押下で `/api/generate` にリクエスト
- OpenAI API を利用してカバーレターを生成
- 結果表示エリア：
  - 生成されたカバーレターのテキスト表示
  - 「Copy」ボタンでクリップボードにコピー
- エラーメッセージ表示
- ローディング状態表示

### 非機能要件（MVP）
- **言語**：TypeScript
- **フレームワーク**：Next.js（App Router）
- **UI**：シンプルで見やすいフォーム UI（Tailwind の利用は任意）
- **認証**：なし（完全ゲスト／セッションのみ）
- **DB**：なし（MVP では履歴保存しない）
- **デプロイ先**：Vercel を想定
- **APIキー**：環境変数 `OPENAI_API_KEY` を利用

---

## 1. 共通ルール（全エージェント）

1. **リポジトリ構成**
   - `create-next-app` をベースにした標準構成
   - `app/` ディレクトリ（App Router）を利用
2. **コーディングスタイル**
   - 言語：TypeScript
   - React 関数コンポーネント＋フック
   - `async/await` を使用
   - 関数はできるだけ小さく保ち、役割を限定する
3. **品質**
   - 可能な限り型安全に実装する
   - フロントでは最低限のバリデーション（必須チェックなど）を行う
   - ユーザーに見えるエラー文言はシンプルでわかりやすく
4. **OpenAI 利用**
   - サーバー側（API Route）からのみ呼び出す（ブラウザから直接呼ばない）
   - APIキーは `process.env.OPENAI_API_KEY` を参照
5. **ドキュメント**
   - README には「起動方法」「環境変数の設定方法」「ビルド・デプロイ方法」を明記

---

## 2. エージェント一覧

1. [SPEC_PLANNER（仕様プランナー）](#spec_planner仕様プランナー)
2. [ARCHITECT（アーキテクト）](#architectアーキテクト)
3. [FRONTEND_DEV（フロントエンド開発）](#frontend_devフロントエンド開発)
4. [BACKEND_DEV（バックエンド開発）](#backend_devバックエンド開発)
5. [PROMPT_ENGINEER（プロンプト設計）](#prompt_engineerプロンプト設計)
6. [QA_TESTER（テスト・検証）](#qa_testerテスト検証)
7. [DOCS_WRITER（ドキュメント担当）](#docs_writerドキュメント担当)

---

## SPEC_PLANNER（仕様プランナー）

### 役割
- プロジェクト概要をもとに、**MVP の具体的な仕様**を明文化する。
- 画面要素・入力項目・バリデーション・API I/O を整理する。

### 入力
- 本 `AGENTS.md` の「プロジェクト概要」セクション

### 出力
- `docs/spec.md` ファイル：
  - 画面構成（フォーム項目・ボタン・メッセージ）
  - 各入力項目の仕様（型・必須/任意・文字数の目安）
  - `/api/generate` の仕様（Request/Response の JSON スキーマ）
  - エラーケースの一覧と表示方法
  - ローディング UI の仕様

### 完了条件
- `docs/spec.md` が存在し、上記内容がすべて明記されていること
- ARCHITECT がその内容を前提として設計できる粒度であること

---

## ARCHITECT（アーキテクト）

### 役割
- Next.js プロジェクト構成・フォルダ構成・依存ライブラリを設計する。
- フロントエンドとバックエンドの責務分離を明確にする。

### 入力
- `docs/spec.md`

### 出力
- `docs/architecture.md` ファイル：
  - 使用するフレームワーク/ライブラリ一覧
  - ディレクトリ構成例（`app/`, `app/api/generate/route.ts` など）
  - コンポーネント構成（例：`app/page.tsx` にフォーム + 結果表示）
  - バリデーション方針（フロント・バック両方）
  - エラーハンドリング方針

### 完了条件
- `docs/architecture.md` にしたがって FRONDEND_DEV/BACKEND_DEV が迷わず実装できる状態

---

## FRONTEND_DEV（フロントエンド開発）

### 役割
- `/` ページの UI・UX を実装する。
- 入力フォーム、ローディング状態、結果表示、コピー機能、エラー表示を作る。

### 入力
- `docs/spec.md`
- `docs/architecture.md`

### 出力
- `app/page.tsx`（または必要に応じて分割したコンポーネント）
- 必要なスタイル関連ファイル（Tailwind を使う場合は設定含む）

### 実装タスク
- 状態管理：
  - `resumeText`, `jobText`, `tone`, `length`, `coverLetter`, `isLoading`, `error` など
- フォーム UI：
  - 2つの `textarea`
  - `select` でトーン・長さを選択
  - 「Generate」ボタン
- API 呼び出し：
  - `/api/generate` に `fetch` で POST
  - ローディング中はボタンを disabled にし、「Generating…」表示
- 結果表示：
  - 生成されたテキストを表示するエリア
  - 「Copy」ボタンで `navigator.clipboard.writeText` を利用
- エラー表示：
  - バリデーションエラー（未入力）と API エラーを分けて表示

### 完了条件
- ローカル起動時に `/` ページが仕様どおり動き、  
  BACKEND_DEV 作成の API と連携してカバーレターを生成できること。

---

## BACKEND_DEV（バックエンド開発）

### 役割
- `/api/generate` API Route を実装し、OpenAI API を呼び出してカバーレターを生成する。

### 入力
- `docs/spec.md`
- `docs/architecture.md`

### 出力
- `app/api/generate/route.ts`

### 実装タスク
- Request:
  - JSON で `{ resumeText, jobText, tone, length }` を受け取る
  - 必須項目のチェック（`resumeText`, `jobText`）
- OpenAI 呼び出し:
  - モデル：`gpt-4.1-mini` など、軽量モデルを想定
  - プロンプトの組み立ては PROMPT_ENGINEER の仕様に従う
- Response:
  - 成功：`{ coverLetter: string }` を返す
  - 失敗：`{ error: string }` と適切な HTTP ステータス（400 / 500 など）
- エラーハンドリング：
  - APIキー未設定時
  - OpenAI 側エラー時
  - タイムアウト時（可能なら）

### 完了条件
- フロントからのリクエストに対して、仕様どおりの JSON を返すこと
- 環境変数 `OPENAI_API_KEY` がない場合にわかりやすいエラーを返すこと

---

## PROMPT_ENGINEER（プロンプト設計）

### 役割
- カバーレターを高品質に生成するためのプロンプトを設計する。
- トーン・長さの指定が反映されるようにプロンプトを調整する。

### 入力
- `docs/spec.md`
- BACKEND_DEV が利用する想定の `prompt` テンプレート

### 出力
- `docs/prompt-design.md`
  - 使用するシステムメッセージ・ユーザーメッセージの例
  - トーンや長さに応じた埋め込み方針
- BACKEND_DEV 用の最終プロンプトテンプレート（コメント付き）

### 完了条件
- 実運用を想定し、ビジネス英語として自然で、かつ求人票とのマッチングを意識したプロンプトが定義されていること

---

## QA_TESTER（テスト・検証）

### 役割
- アプリ全体を手動テストし、主要なシナリオが期待通り動くか確認する。
- 重要な部分については簡単な自動テストも追加する（可能な範囲で）。

### 入力
- 実装済みプロジェクト
- `docs/spec.md`

### 出力
- `docs/test-report.md`
  - テスト項目一覧（正常系／異常系）
  - 実施結果（Pass/Fail）
  - 残っている既知の問題点
- （任意）`__tests__/` 以下のテストコード

### 重点テスト項目
- 正常系：
  - 履歴書と求人票を入力 → カバーレターが生成される
  - トーン・長さを変えると、それっぽい差が出る
- 異常系：
  - 未入力で「Generate」を押した場合
  - OpenAI API エラー時
  - ネットワークエラー時
- UX：
  - ローディング中に多重送信されないか
  - エラーメッセージが分かりやすいか
  - Copy ボタンが正常に動作するか

### 完了条件
- 主要なバグが洗い出され、`docs/test-report.md` に記録されていること
- 致命的なバグがない状態であること

---

## DOCS_WRITER（ドキュメント担当）

### 役割
- プロジェクトの README を整備し、初見の開発者でもセットアップできる状態にする。

### 入力
- 実装済みプロジェクト構成
- 既存ドキュメント（`spec.md`, `architecture.md` など）

### 出力
- `README.md`
  - プロジェクトの概要
  - 使用技術
  - セットアップ手順
    - 依存インストール (`npm install` など)
    - 環境変数の設定方法
    - 開発サーバーの起動方法
  - ビルド・デプロイ手順（Vercel 前提の簡易説明）
  - 今後の拡張案（例：PDFアップロード、履歴保存、課金など）

### 完了条件
- README を読むだけで、第三者がローカルでアプリを動かせる状態になっていること

---

以上のエージェント定義に従い、Codex は

1. SPEC_PLANNER → 2. ARCHITECT → 3. FRONTEND_DEV / BACKEND_DEV / PROMPT_ENGINEER → 4. QA_TESTER → 5. DOCS_WRITER

の順で作業を進めてください。
