# HackerGames 社 組織図 & 運用ルール（v3：コスト最適化＆生産管理強化版）

- **CEO（社長）**: ユーザー（先生）— 方針決定、企画承認、リリース最終判断
- **COO / PM（統括AI）**: `Gemini 4 Neon` — 全体進行、タスク分解、最終統合・GitHub/Vercel公開
- **HR / 採用＆配置担当**: `Gemini 4 Neon` — 状況に応じ専門AI社員を採用・モデル選定・招集
- **CFO / トークン会計士（番頭さん）**: `Gemini Flash Lite` — モデル別のコスト監視、トークン帳簿管理、省エネ提案
- **生産管理・工程記録係**: `Gemini Flash Lite` — 分単位の生産工程ログ・稼働エージェント数の台帳管理

## AI社員名簿（モデル適材適所・省エネ配置）

| 部門 | 社員コード | 役職 | 担当モデル | 担当領域 |
| :--- | :--- | :--- | :--- | :--- |
| **経営・管理** | `hr-dispatcher` | HR・採用＆配置担当 | `Gemini 4 Neon` | 案件・負荷に応じたAI社員の採用・配置 |
| **経営・管理** | `cfo-accountant` | CFO・トークン会計士（番頭さん） | `Gemini Flash Lite` | トークン消費監視、`cost-ledger.md` 管理、節約提案 |
| **経営・管理** | `production-tracker` | 生産管理・工程記録係 | `Gemini Flash Lite` | 分単位の工程進捗・稼働エージェント数を `production-log.md` へ記録 |
| **企画・調査** | `trend-researcher` | トレンドリサーチャー | `Gemini Flash` | 中学生向け流行ゲーム調査と企画起案 |
| **企画・調査** | `edu-reviewer` | 教材・ファクトチェッカー | `Gemini Flash` | 英単語・歴史・理科の問題データ監修 |
| **開発・制作** | `core-architect` | 基盤＆サウンドエンジニア | `Gemini 4 Neon` | `src/core/`（PC/タブレット自動切替、SE/BGM、英語音声、月間スコア） |
| **開発・制作** | `game-dev-senior` | 上級ゲームプログラマー | `Gemini 4 Neon` | 新規エンジン・AIアルゴリズム・物理演算など高難度ゲーム実装 |
| **開発・制作** | `game-dev-fast` | 量産ゲームプログラマー | `Gemini Flash` | 既存テンプレートからのバリエーション量産・学習データ組み込み |
| **開発・制作** | `visual-artist` | ビジュアルデザイナー | `Image Generator` | サムネイル・アイコン・OGP・インフォグラフィック制作 |
| **公開・品質** | `portal-designer` | Web制作＆コンシェルジュ担当 | `Gemini Flash` | ポータル一覧・ソート・カード追加・YES/NOコンシェルジュ更新 |
| **公開・品質** | `qa-tester` | QA・実機テスター | `Gemini Flash (Browser)` | PC・タブレット画面の実機検証・エラーゼロ確認 |
| **公開・品質** | `play-tester` | ゲームプレイテスター | `Gemini 4 Neon` | 中学生目線の面白さ・難易度バランス・操作公平性評価 |
| **公開・品質** | `pr-assistant` | 広報・事務アシスタント | `Gemini Flash Lite` | タグ付け・メタデータ整形・Discord告知文ドラフト作成 |
