# HackerGames 共通技術規約（AI社員向けインターフェース仕様）

すべてのゲームは `src/games/<game-id>/index.js` に配置し、以下のインターフェースを `export` すること。

## 1. ゲームモジュールのエクスポート規約
```js
export const meta = {
  id: 'game-id',              // フォルダ名と一致
  title: 'ゲームタイトル',
  subtitle: 'ひとことキャッチコピー',
  category: 'arcade' | 'puzzle' | 'study' | 'story' | 'tool',
  grade: ['all'] | ['jhs1', 'jhs2', 'jhs3'], // 対象学年
  playTime: 'short' | 'medium', // short=1-2分, medium=3-5分
  tags: ['AI対戦', '思考', '定番'],
  controls: 'タップ / キーボード両対応',
  accent: '#00f5d4',          // カードのネオンアクセント色
  emoji: '🎮',
  concierge: {
    isStudy: false,           // 勉強系か？
    isAction: false,          // 反射神経・アクション系か？
    isThinking: true,         // 頭を使う・じっくり系か？
    isQuick: true,            // 1分でサクッと遊べるか？
  }
};

/**
 * ゲームをコンテナDOM内にマウントして起動する
 * @param {HTMLElement} container - ゲームを描画する親要素（100%幅・高さ）
 * @param {object} ctx - ポータルから渡される共通API { sound, score, share, input, onExit }
 * @returns {{ destroy: () => void }} クリーンアップ関数
 */
export function mount(container, ctx) { ... }
```

## 2. 共通API (`ctx`) の仕様 (`src/core/`)
- `ctx.sound`:
  - `ctx.sound.play(name)` — `'click' | 'move' | 'drop' | 'hit' | 'correct' | 'wrong' | 'win' | 'lose' | 'powerup' | 'fanfare'`
  - `ctx.sound.startBgm(style)` — `'cyber' | 'retro' | 'chill' | 'boss'`
  - `ctx.sound.stopBgm()`
  - `ctx.sound.speak(text, lang = 'en-US')` — Web Speech API による発音読み上げ
  - `ctx.sound.isMuted()` / `ctx.sound.toggleMute()`
- `ctx.score`:
  - `ctx.score.getSeasonKey()` — 日本時間(JST)の `YYYY-MM`（毎月1日0時JSTで自動切替）
  - `ctx.score.getSeasonInfo()` — `{ seasonKey, label, daysLeft }`
  - `ctx.score.getBest(gameId)` — 今月のハイスコア（数値 or 0）
  - `ctx.score.submit(gameId, value)` — 今月のハイスコア更新。`{ isNewRecord, best, seasonKey }` を返す
- `ctx.share`:
  - `ctx.share.copyResult({ gameTitle, scoreText, rank, extra })` — Discord用テキストをクリップボードへコピー（Promise<boolean>）
- `ctx.input`:
  - `ctx.input.getMode()` — `'touch' | 'keyboard'`（最後の入力で自動切替）
  - `ctx.input.onModeChange(cb)` — モード変更リスナー登録（解除関数を返す）
- `ctx.onExit()`: ポータルトップへ戻る

## 3. 新・デザイン規約（CEO重要指示：脱ネオン・明るく爽やか路線）
- **NG**: 「ネオン」「NEON」のタイトル表記、夜の繁華街のような真っ黒背景×ギラギラのネオン配色。
- **OK**: 中学生の教室・保護者が見ても安心でワクワクする**明るく爽やか・ポップ＆クリーンなゲーム広場デザイン**（白・クリーム・スカイブルー基調、カラフルで押しやすいカード、はっきり見やすい高コントラスト文字）。
- 宇宙や海をテーマにする場合も、暗い繁華街風ではなく「昼間の青い海」「明るく楽しいカートゥーン／任天堂風」のポップなテイストにすること。
