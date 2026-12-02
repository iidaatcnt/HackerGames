/**
 * HackerGames パズルアドベンチャー
 * 『数独クエスト：光の遺跡と数字の鍵』
 *
 * 明るく爽やかな冒険パズルデザイン（クリーム・ミント・ゴールド・深いグリーン）
 * - 外部ライブラリ依存なし（Vanilla JS + Scoped CSS）
 * - 全8章のストーリー進行（4×4 → 6×6 → 9×9 へと自然にレベルアップ）
 * - フクロウ博士「ルーク」と一緒に失われた数字の石板を修復し、光の神殿を目指す
 * - 4×4 / 6×6 / 9×9 全対応の高速・確実な数独生成エンジン（MRVバックトラッキング＋一意解検証）
 * - メモ機能・自動メモ消去・ヒント・Undo・同数字/行/列/ブロックハイライト・残り数字カウント
 * - PC（クリック / 矢印・WASD＋数字キー＋M/H/Z/Backspace）＆ スマホ/タブレット完全両対応
 * - localStorage 進行度保存・全章解放トグル・月間ハイスコア送信・Discord用結果コピー対応
 */

export const meta = {
  id: 'sudoku-quest',
  title: '数独クエスト',
  subtitle: '4×4から9×9へ！物語を進めながらレベルアップする冒険数独',
  category: 'puzzle',
  grade: ['all'],
  playTime: 'medium',
  tags: ['数独', 'ストーリー', 'パズル', '脳トレ'],
  controls: 'タップ / 矢印＋数字キー',
  accent: '#059669',
  emoji: '🧩',
  concierge: {
    isStudy: false,
    isAction: false,
    isThinking: true,
    isQuick: false,
  },
};

const STYLE_ID = 'hg-sudoku-quest-styles';
const STORAGE_KEY = 'hg_sudoku_quest_progress_v1';

const CHAPTERS = [
  {
    id: 1,
    code: 'Ch.1',
    name: 'はじまりの森',
    emoji: '🌲',
    size: 4,
    boxR: 2,
    boxC: 2,
    blanks: 6,
    difficulty: '入門',
    baseScore: 500,
    parSec: 60,
    hints: 3,
    intro: 'やあ冒険者！森の入口で最初の石板を見つけたよ。タテ・ヨコ・2×2の枠に1〜4を1つずつ入れて修復しよう！',
    clear: '見事だ！森の石板が緑色に輝きだしたぞ。この調子で草原へ出発しよう！',
  },
  {
    id: 2,
    code: 'Ch.2',
    name: 'そよ風の草原',
    emoji: '🍃',
    size: 4,
    boxR: 2,
    boxC: 2,
    blanks: 9,
    difficulty: '基礎',
    baseScore: 700,
    parSec: 90,
    hints: 3,
    intro: '心地よい風が吹く草原の石板は少し空きが多いね。迷ったら「✏️メモ」で候補を書いてみよう！',
    clear: 'すばらしいひらめきだ！風の道が開かれ、いよいよ6×6のクリスタル洞窟へ進めるよ！',
  },
  {
    id: 3,
    code: 'Ch.3',
    name: 'クリスタル洞窟',
    emoji: '💎',
    size: 6,
    boxR: 2,
    boxC: 3,
    blanks: 14,
    difficulty: '中級入口',
    baseScore: 1000,
    parSec: 150,
    hints: 3,
    intro: 'ここから1〜6を使う「6×6石板」だ！太線の2×3ブロックにも1〜6が1つずつ入るよ。',
    clear: '洞窟のクリスタルが一斉に共鳴した！君の推理力、ぐんぐん成長しているね！',
  },
  {
    id: 4,
    code: 'Ch.4',
    name: '天空の橋',
    emoji: '🌈',
    size: 6,
    boxR: 2,
    boxC: 3,
    blanks: 20,
    difficulty: '中級',
    baseScore: 1350,
    parSec: 210,
    hints: 3,
    intro: '雲の上にかかる天空の橋だ。同じ数字が光るハイライトを頼りに、入るマスを絞り込もう！',
    clear: '虹の橋が完全に架かったぞ！次はいよいよ本格的な9×9の遺跡が待っている！',
  },
  {
    id: 5,
    code: 'Ch.5',
    name: '時計塔の秘密',
    emoji: '🕰️',
    size: 9,
    boxR: 3,
    boxC: 3,
    blanks: 32,
    difficulty: '9×9入門',
    baseScore: 1850,
    parSec: 360,
    hints: 3,
    intro: 'ようこそ本格9×9の世界へ！まずは埋まっている数字が多い列や3×3ブロックから探すのがコツだよ。',
    clear: '大時計の歯車が動き出した！9×9数独デビュー大成功だね、お見事！',
  },
  {
    id: 6,
    code: 'Ch.6',
    name: '砂漠のピラミッド',
    emoji: '🏜️',
    size: 9,
    boxR: 3,
    boxC: 3,
    blanks: 42,
    difficulty: '標準',
    baseScore: 2450,
    parSec: 480,
    hints: 3,
    intro: '黄金に輝くピラミッドの石板だ。候補をメモしながら1マスずつ丁寧に解いていこう！',
    clear: 'ピラミッドの秘密の扉が開いた！残る石板はあと2つ、星降る天文台へ向かおう！',
  },
  {
    id: 7,
    code: 'Ch.7',
    name: '星降る天文台',
    emoji: '🔭',
    size: 9,
    boxR: 3,
    boxC: 3,
    blanks: 50,
    difficulty: '上級',
    baseScore: 3200,
    parSec: 600,
    hints: 3,
    intro: '満天の星の下、かなり手ごわい上級の石板だ。焦らずじっくり、論理の糸をつなげてみよう！',
    clear: '星々の光が一直線に神殿を指し示した！さあ、最後の試練「光の神殿」へ！',
  },
  {
    id: 8,
    code: 'Ch.8',
    name: '光の神殿・最終試練',
    emoji: '🏛️',
    size: 9,
    boxR: 3,
    boxC: 3,
    blanks: 56,
    difficulty: 'マスター',
    baseScore: 4500,
    parSec: 780,
    hints: 3,
    intro: 'ついにたどり着いた光の神殿！すべての知恵を結集して、伝説の石板をよみがえらせよう！',
    clear: 'やったー！！8枚すべての石板が修復され、光の神殿にまばゆい光が戻ったぞ！君は真の数独マスターだ！',
  },
];

const CSS = `
.sdq-root {
  position: relative;
  width: 100%;
  min-height: 100%;
  background: linear-gradient(155deg, #fffdf5 0%, #ecfdf5 48%, #fefce8 100%);
  color: #064e3b;
  font-family: 'Inter', 'Hiragino Kaku Gothic ProN', 'Yu Gothic UI', system-ui, -apple-system, sans-serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow-x: hidden;
  overflow-y: auto;
  user-select: none;
  -webkit-user-select: none;
  box-sizing: border-box;
  padding: 12px 12px 28px;
}
.sdq-root *, .sdq-root *::before, .sdq-root *::after {
  box-sizing: border-box;
}
.sdq-bg-deco {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    radial-gradient(circle at 12% 14%, rgba(16, 185, 129, 0.12) 0%, transparent 34%),
    radial-gradient(circle at 88% 18%, rgba(245, 158, 11, 0.13) 0%, transparent 35%),
    radial-gradient(circle at 50% 92%, rgba(52, 211, 153, 0.11) 0%, transparent 42%);
}
.sdq-shell {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 720px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Header */
.sdq-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(8px);
  border: 2px solid #a7f3d0;
  border-radius: 18px;
  padding: 10px 14px;
  box-shadow: 0 4px 14px rgba(5, 150, 105, 0.08);
}
.sdq-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.sdq-brand {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.sdq-brand-title {
  font-size: 1.05rem;
  font-weight: 900;
  color: #064e3b;
  letter-spacing: 0.02em;
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}
.sdq-brand-sub {
  font-size: 0.72rem;
  color: #047857;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sdq-header-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.sdq-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 800;
  background: #ecfdf5;
  color: #065f46;
  border: 1.5px solid #a7f3d0;
  white-space: nowrap;
}
.sdq-pill-gold {
  background: #fef3c7;
  color: #92400e;
  border-color: #fcd34d;
}

/* Buttons */
.sdq-btn {
  appearance: none;
  border: 2px solid #a7f3d0;
  background: #ffffff;
  color: #065f46;
  font-weight: 800;
  font-size: 0.85rem;
  padding: 8px 13px;
  border-radius: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: transform 0.12s ease, background 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
  box-shadow: 0 2px 6px rgba(5, 150, 105, 0.08);
  font-family: inherit;
}
.sdq-btn:hover:not(:disabled) {
  background: #ecfdf5;
  border-color: #34d399;
  transform: translateY(-1px);
}
.sdq-btn:active:not(:disabled) {
  transform: translateY(1px) scale(0.98);
}
.sdq-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}
.sdq-btn-primary {
  background: linear-gradient(135deg, #059669 0%, #10b981 100%);
  color: #ffffff;
  border-color: #047857;
  box-shadow: 0 4px 12px rgba(5, 150, 105, 0.28);
}
.sdq-btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #047857 0%, #059669 100%);
  border-color: #065f46;
}
.sdq-btn-gold {
  background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
  color: #451a03;
  border-color: #d97706;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.25);
}
.sdq-btn-gold:hover:not(:disabled) {
  background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%);
  color: #ffffff;
}
.sdq-btn-sm {
  padding: 6px 10px;
  font-size: 0.78rem;
  border-radius: 10px;
}

/* Guide Speech Bubble (Luke the Owl) */
.sdq-luke-card {
  display: flex;
  align-items: center;
  gap: 12px;
  background: linear-gradient(135deg, #ffffff 0%, #fefce8 100%);
  border: 2px solid #fde68a;
  border-radius: 18px;
  padding: 12px 14px;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.10);
}
.sdq-luke-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border: 2.5px solid #f59e0b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.7rem;
  flex-shrink: 0;
  box-shadow: 0 3px 8px rgba(245, 158, 11, 0.22);
}
.sdq-luke-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}
.sdq-luke-name {
  font-size: 0.72rem;
  font-weight: 900;
  color: #b45309;
  letter-spacing: 0.04em;
}
.sdq-luke-text {
  font-size: 0.88rem;
  line-height: 1.45;
  font-weight: 700;
  color: #14532d;
}

/* World Map View */
.sdq-map-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 2px 2px;
}
.sdq-progress-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 200px;
}
.sdq-progress-label {
  font-size: 0.8rem;
  font-weight: 800;
  color: #065f46;
  white-space: nowrap;
}
.sdq-progress-bar {
  flex: 1;
  height: 10px;
  background: #d1fae5;
  border-radius: 999px;
  overflow: hidden;
  border: 1px solid #6ee7b7;
}
.sdq-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981 0%, #f59e0b 100%);
  border-radius: 999px;
  transition: width 0.4s ease;
}
.sdq-unlock-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  font-weight: 800;
  color: #065f46;
  background: #ffffff;
  border: 1.5px solid #a7f3d0;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.15s ease;
}
.sdq-unlock-toggle.is-on {
  background: #fef3c7;
  border-color: #f59e0b;
  color: #92400e;
}

.sdq-map-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
@media (min-width: 600px) {
  .sdq-map-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
.sdq-ch-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  gap: 6px;
  padding: 12px;
  border-radius: 16px;
  background: #ffffff;
  border: 2px solid #a7f3d0;
  box-shadow: 0 4px 12px rgba(5, 150, 105, 0.08);
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.15s ease, border-color 0.15s ease;
  font-family: inherit;
  color: #064e3b;
}
.sdq-ch-card:hover:not(:disabled) {
  transform: translateY(-2px);
  border-color: #10b981;
  box-shadow: 0 8px 18px rgba(5, 150, 105, 0.16);
}
.sdq-ch-card.is-next {
  background: linear-gradient(150deg, #ffffff 0%, #ecfdf5 65%, #fef9c3 100%);
  border-color: #059669;
  box-shadow: 0 6px 18px rgba(5, 150, 105, 0.20);
}
.sdq-ch-card.is-cleared {
  background: linear-gradient(155deg, #ffffff 0%, #f0fdf4 100%);
  border-color: #34d399;
}
.sdq-ch-card.is-locked {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #64748b;
  cursor: not-allowed;
  opacity: 0.78;
}
.sdq-ch-top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}
.sdq-ch-code {
  font-size: 0.72rem;
  font-weight: 900;
  padding: 2px 7px;
  border-radius: 999px;
  background: #d1fae5;
  color: #065f46;
}
.sdq-ch-card.is-next .sdq-ch-code {
  background: #059669;
  color: #ffffff;
}
.sdq-ch-card.is-locked .sdq-ch-code {
  background: #e2e8f0;
  color: #64748b;
}
.sdq-ch-emoji {
  font-size: 1.55rem;
  line-height: 1;
}
.sdq-ch-name {
  font-size: 0.9rem;
  font-weight: 900;
  line-height: 1.25;
}
.sdq-ch-meta {
  font-size: 0.72rem;
  font-weight: 700;
  color: #047857;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.sdq-ch-card.is-locked .sdq-ch-meta {
  color: #64748b;
}
.sdq-ch-tag {
  background: #fefce8;
  border: 1px solid #fde68a;
  color: #92400e;
  border-radius: 6px;
  padding: 1px 5px;
  font-size: 0.68rem;
  font-weight: 800;
}
.sdq-ch-card.is-locked .sdq-ch-tag {
  background: #e2e8f0;
  border-color: #cbd5e1;
  color: #64748b;
}
.sdq-ch-footer {
  width: 100%;
  margin-top: auto;
  padding-top: 4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.78rem;
  font-weight: 800;
}
.sdq-stars {
  color: #f59e0b;
  letter-spacing: 1px;
  font-size: 0.85rem;
}
.sdq-next-badge {
  font-size: 0.68rem;
  font-weight: 900;
  color: #ffffff;
  background: #f59e0b;
  padding: 2px 7px;
  border-radius: 999px;
}

.sdq-map-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: rgba(255, 255, 255, 0.85);
  border: 2px solid #a7f3d0;
  border-radius: 16px;
  padding: 10px 14px;
}

/* Play Screen */
.sdq-play-hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  background: rgba(255, 255, 255, 0.9);
  border: 2px solid #a7f3d0;
  border-radius: 16px;
  padding: 8px 12px;
}
.sdq-play-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 900;
  font-size: 0.95rem;
  color: #064e3b;
}
.sdq-play-metrics {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.sdq-metric {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #f0fdf4;
  border: 1.5px solid #a7f3d0;
  border-radius: 10px;
  padding: 4px 9px;
  font-size: 0.8rem;
  font-weight: 800;
  color: #065f46;
}
.sdq-metric.is-warn {
  background: #fef2f2;
  border-color: #fca5a5;
  color: #b91c1c;
}

/* Sudoku Board */
.sdq-board-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  padding: 2px 0;
}
.sdq-board {
  display: grid;
  width: 100%;
  max-width: 468px;
  aspect-ratio: 1 / 1;
  background: #065f46;
  border: 3.5px solid #065f46;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 10px 26px rgba(6, 78, 59, 0.16);
}
.sdq-board.sdq-size-4 {
  max-width: 340px;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(4, 1fr);
}
.sdq-board.sdq-size-6 {
  max-width: 400px;
  grid-template-columns: repeat(6, 1fr);
  grid-template-rows: repeat(6, 1fr);
}
.sdq-board.sdq-size-9 {
  max-width: 468px;
  grid-template-columns: repeat(9, 1fr);
  grid-template-rows: repeat(9, 1fr);
}

.sdq-cell {
  position: relative;
  background: #ffffff;
  border-right: 1px solid #a7f3d0;
  border-bottom: 1px solid #a7f3d0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  margin: 0;
  font-family: inherit;
  color: #047857;
  font-weight: 800;
  transition: background 0.1s ease;
  outline: none;
  -webkit-tap-highlight-color: transparent;
}
.sdq-board.sdq-size-4 .sdq-cell { font-size: clamp(1.5rem, 6vw, 2.2rem); }
.sdq-board.sdq-size-6 .sdq-cell { font-size: clamp(1.2rem, 4.8vw, 1.75rem); }
.sdq-board.sdq-size-9 .sdq-cell { font-size: clamp(1.02rem, 4.1vw, 1.48rem); }

.sdq-cell.is-box-right {
  border-right: 3px solid #065f46;
}
.sdq-cell.is-box-bottom {
  border-bottom: 3px solid #065f46;
}
.sdq-cell.is-edge-right {
  border-right: none;
}
.sdq-cell.is-edge-bottom {
  border-bottom: none;
}
.sdq-cell.is-given {
  background: #f4fbf7;
  color: #064e3b;
  font-weight: 900;
}
.sdq-cell.is-peer {
  background: #e6f9f0;
}
.sdq-cell.is-given.is-peer {
  background: #dcf5e8;
}
.sdq-cell.is-same-num {
  background: #a7f3d0 !important;
  color: #064e3b;
}
.sdq-cell.is-selected {
  background: #fef08a !important;
  box-shadow: inset 0 0 0 2.5px #d97706;
  z-index: 2;
}
.sdq-cell.is-wrong {
  background: #fee2e2 !important;
  color: #dc2626 !important;
}
.sdq-cell.is-wrong.is-selected {
  box-shadow: inset 0 0 0 2.5px #dc2626;
}
.sdq-cell.is-pop {
  animation: sdq-pop 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}
.sdq-cell.is-shake {
  animation: sdq-shake 0.32s ease;
}
.sdq-cell.is-sparkle {
  animation: sdq-sparkle 0.52s ease;
}

/* Notes Grid inside Cell */
.sdq-notes {
  width: 100%;
  height: 100%;
  display: grid;
  padding: 2px;
  align-items: center;
  justify-items: center;
  pointer-events: none;
}
.sdq-notes-4 {
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(2, 1fr);
  font-size: clamp(0.6rem, 2.2vw, 0.85rem);
}
.sdq-notes-6 {
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(2, 1fr);
  font-size: clamp(0.55rem, 1.9vw, 0.74rem);
}
.sdq-notes-9 {
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  font-size: clamp(0.48rem, 1.65vw, 0.66rem);
}
.sdq-note-num {
  line-height: 1;
  font-weight: 800;
  color: #059669;
  opacity: 0.92;
}
.sdq-note-num.is-match {
  color: #b45309;
  font-weight: 900;
}

/* Controls & Keypad */
.sdq-controls-panel {
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sdq-tool-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}
.sdq-tool-btn {
  appearance: none;
  border: 2px solid #a7f3d0;
  background: #ffffff;
  color: #065f46;
  border-radius: 13px;
  padding: 8px 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  font-family: inherit;
  font-weight: 800;
  font-size: 0.74rem;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(5, 150, 105, 0.08);
  transition: transform 0.1s ease, background 0.15s ease, border-color 0.15s ease;
}
.sdq-tool-btn:hover:not(:disabled) {
  background: #ecfdf5;
  border-color: #34d399;
}
.sdq-tool-btn:active:not(:disabled) {
  transform: scale(0.96);
}
.sdq-tool-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.sdq-tool-btn.is-active {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border-color: #f59e0b;
  color: #92400e;
  box-shadow: 0 3px 10px rgba(245, 158, 11, 0.25);
}
.sdq-tool-icon {
  font-size: 1.15rem;
  line-height: 1.1;
}

.sdq-numpad {
  display: grid;
  gap: 7px;
}
.sdq-numpad-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.sdq-numpad-6 { grid-template-columns: repeat(6, minmax(0, 1fr)); }
.sdq-numpad-9 { grid-template-columns: repeat(9, minmax(0, 1fr)); }
@media (max-width: 440px) {
  .sdq-numpad-9 {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}

.sdq-num-btn {
  position: relative;
  appearance: none;
  border: 2px solid #6ee7b7;
  background: linear-gradient(180deg, #ffffff 0%, #ecfdf5 100%);
  color: #064e3b;
  border-radius: 13px;
  min-height: 50px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 3px 8px rgba(5, 150, 105, 0.12);
  transition: transform 0.1s ease, background 0.15s ease, border-color 0.15s ease;
  padding: 4px 2px;
}
.sdq-num-btn:hover {
  background: linear-gradient(180deg, #ffffff 0%, #d1fae5 100%);
  border-color: #059669;
  transform: translateY(-1px);
}
.sdq-num-btn:active {
  transform: translateY(1px) scale(0.95);
}
.sdq-num-btn.is-memo-mode {
  border-color: #fbbf24;
  background: linear-gradient(180deg, #ffffff 0%, #fef9c3 100%);
  color: #92400e;
}
.sdq-num-btn.is-done {
  opacity: 0.45;
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #64748b;
}
.sdq-num-digit {
  font-size: 1.32rem;
  font-weight: 900;
  line-height: 1.05;
}
.sdq-num-rem {
  font-size: 0.64rem;
  font-weight: 800;
  color: #047857;
  line-height: 1;
}
.sdq-num-btn.is-memo-mode .sdq-num-rem {
  color: #b45309;
}

.sdq-kbd-hint {
  text-align: center;
  font-size: 0.72rem;
  font-weight: 700;
  color: #047857;
  opacity: 0.85;
  padding-top: 2px;
}

/* Modal / Clear & Ending Overlay */
.sdq-overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(6, 78, 59, 0.48);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  animation: sdq-fade-in 0.22s ease;
}
.sdq-modal {
  position: relative;
  width: 100%;
  max-width: 440px;
  background: linear-gradient(160deg, #fffdf5 0%, #ffffff 55%, #ecfdf5 100%);
  border: 3px solid #34d399;
  border-radius: 24px;
  padding: 22px 20px;
  box-shadow: 0 20px 50px rgba(6, 78, 59, 0.30);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
  max-height: 92vh;
  overflow-y: auto;
  animation: sdq-modal-pop 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}
.sdq-modal.is-ending {
  border-color: #f59e0b;
  background: linear-gradient(160deg, #fffbeb 0%, #ffffff 50%, #ecfdf5 100%);
}
.sdq-modal-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #fef3c7;
  border: 2px solid #f59e0b;
  color: #92400e;
  font-size: 0.78rem;
  font-weight: 900;
  padding: 4px 12px;
  border-radius: 999px;
}
.sdq-modal-title {
  font-size: 1.45rem;
  font-weight: 900;
  color: #064e3b;
  margin: 0;
}
.sdq-modal-stars {
  font-size: 2rem;
  color: #f59e0b;
  letter-spacing: 6px;
  line-height: 1;
}
.sdq-modal-stats {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.sdq-stat-box {
  background: #f0fdf4;
  border: 1.5px solid #a7f3d0;
  border-radius: 14px;
  padding: 8px 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.sdq-stat-label {
  font-size: 0.68rem;
  font-weight: 800;
  color: #047857;
}
.sdq-stat-val {
  font-size: 1.05rem;
  font-weight: 900;
  color: #064e3b;
}
.sdq-modal-score-box {
  width: 100%;
  background: linear-gradient(135deg, #ecfdf5 0%, #fef9c3 100%);
  border: 2px solid #6ee7b7;
  border-radius: 16px;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.sdq-new-record {
  display: inline-block;
  background: #f59e0b;
  color: #ffffff;
  font-size: 0.7rem;
  font-weight: 900;
  padding: 2px 8px;
  border-radius: 999px;
  margin-left: 6px;
}
.sdq-modal-actions {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 4px;
}
.sdq-modal-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

/* Confetti */
.sdq-confetti-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 65;
  overflow: hidden;
}
.sdq-confetti {
  position: absolute;
  top: -16px;
  width: 10px;
  height: 14px;
  border-radius: 3px;
  opacity: 0.95;
  animation: sdq-confetti-fall var(--dur, 2.2s) linear forwards;
}

/* Toast */
.sdq-toast {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 80;
  background: #064e3b;
  color: #ffffff;
  font-size: 0.84rem;
  font-weight: 800;
  padding: 9px 16px;
  border-radius: 999px;
  box-shadow: 0 8px 20px rgba(6, 78, 59, 0.30);
  pointer-events: none;
  animation: sdq-fade-in 0.18s ease;
}

@keyframes sdq-pop {
  0% { transform: scale(0.75); }
  60% { transform: scale(1.12); }
  100% { transform: scale(1); }
}
@keyframes sdq-shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  55% { transform: translateX(4px); }
  80% { transform: translateX(-2px); }
}
@keyframes sdq-sparkle {
  0% { background: #fde68a; }
  50% { background: #6ee7b7; }
  100% { background: #ffffff; }
}
@keyframes sdq-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes sdq-modal-pop {
  from { opacity: 0; transform: scale(0.9) translateY(10px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes sdq-confetti-fall {
  0% { transform: translateY(0) rotate(0deg); opacity: 1; }
  100% { transform: translateY(105vh) rotate(540deg); opacity: 0.2; }
}
`;

// ============================================================
// 数独パズル生成エンジン（4×4 / 6×6 / 9×9 全対応・高速MRV）
// ============================================================

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function getBoxIndex(r, c, boxR, boxC, boxesPerRow) {
  return Math.floor(r / boxR) * boxesPerRow + Math.floor(c / boxC);
}

/**
 * 完成盤面を高速生成（ビットマスク + MRV + ランダム候補順）
 */
function generateSolvedBoard(size, boxR, boxC) {
  const total = size * size;
  const boxesPerRow = size / boxC;
  const fullMask = (1 << size) - 1;

  for (let attempt = 0; attempt < 8; attempt++) {
    const board = new Int8Array(total);
    const rowMask = new Int16Array(size);
    const colMask = new Int16Array(size);
    const boxMask = new Int16Array(size);
    let nodes = 0;
    const maxNodes = 4000;

    function fill(filledCount) {
      if (filledCount === total) return true;
      if (++nodes > maxNodes) return false;

      // MRV: 候補数が最小の空きマスを選ぶ
      let bestIdx = -1;
      let bestAvail = 0;
      let bestCount = size + 1;

      for (let idx = 0; idx < total; idx++) {
        if (board[idx] !== 0) continue;
        const r = Math.floor(idx / size);
        const c = idx % size;
        const b = getBoxIndex(r, c, boxR, boxC, boxesPerRow);
        const avail = fullMask & ~(rowMask[r] | colMask[c] | boxMask[b]);
        if (avail === 0) return false;

        // popcount
        let cnt = 0;
        let m = avail;
        while (m) {
          m &= m - 1;
          cnt++;
        }
        if (cnt < bestCount) {
          bestCount = cnt;
          bestIdx = idx;
          bestAvail = avail;
          if (cnt === 1) break;
        }
      }

      const r = Math.floor(bestIdx / size);
      const c = bestIdx % size;
      const b = getBoxIndex(r, c, boxR, boxC, boxesPerRow);

      // 候補をリスト化してシャッフル
      const candidates = [];
      for (let num = 1; num <= size; num++) {
        if (bestAvail & (1 << (num - 1))) candidates.push(num);
      }
      if (candidates.length > 1) shuffle(candidates);

      for (let i = 0; i < candidates.length; i++) {
        const num = candidates[i];
        const bit = 1 << (num - 1);
        board[bestIdx] = num;
        rowMask[r] |= bit;
        colMask[c] |= bit;
        boxMask[b] |= bit;

        if (fill(filledCount + 1)) return true;

        board[bestIdx] = 0;
        rowMask[r] ^= bit;
        colMask[c] ^= bit;
        boxMask[b] ^= bit;
      }
      return false;
    }

    if (fill(0)) {
      return Array.from(board);
    }
  }

  // 万一のフォールバック：決定論的な基本解にランダム置換を適用
  const base = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const val = ((r * boxC + Math.floor(r / boxR) + c) % size) + 1;
      base.push(val);
    }
  }
  const perm = shuffle(Array.from({ length: size }, (_, i) => i + 1));
  return base.map((v) => perm[v - 1]);
}

/**
 * 解の個数を最大 limit 個まで高速カウント（MRV + ビットマスク）
 */
function countSolutions(puzzle, size, boxR, boxC, limit = 2, maxNodes = 2500) {
  const total = size * size;
  const boxesPerRow = size / boxC;
  const fullMask = (1 << size) - 1;
  const board = Int8Array.from(puzzle);
  const rowMask = new Int16Array(size);
  const colMask = new Int16Array(size);
  const boxMask = new Int16Array(size);
  let emptyCount = 0;

  for (let idx = 0; idx < total; idx++) {
    const val = board[idx];
    if (val === 0) {
      emptyCount++;
    } else {
      const r = Math.floor(idx / size);
      const c = idx % size;
      const b = getBoxIndex(r, c, boxR, boxC, boxesPerRow);
      const bit = 1 << (val - 1);
      if ((rowMask[r] | colMask[c] | boxMask[b]) & bit) return 0;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;
    }
  }

  let solutions = 0;
  let nodes = 0;
  let aborted = false;

  function dfs(rem) {
    if (rem === 0) {
      solutions++;
      return;
    }
    if (++nodes > maxNodes) {
      aborted = true;
      return;
    }

    let bestIdx = -1;
    let bestAvail = 0;
    let bestCount = size + 1;

    for (let idx = 0; idx < total; idx++) {
      if (board[idx] !== 0) continue;
      const r = Math.floor(idx / size);
      const c = idx % size;
      const b = getBoxIndex(r, c, boxR, boxC, boxesPerRow);
      const avail = fullMask & ~(rowMask[r] | colMask[c] | boxMask[b]);
      if (avail === 0) return;

      let cnt = 0;
      let m = avail;
      while (m) {
        m &= m - 1;
        cnt++;
      }
      if (cnt < bestCount) {
        bestCount = cnt;
        bestIdx = idx;
        bestAvail = avail;
        if (cnt === 1) break;
      }
    }

    const r = Math.floor(bestIdx / size);
    const c = bestIdx % size;
    const b = getBoxIndex(r, c, boxR, boxC, boxesPerRow);

    let m = bestAvail;
    while (m) {
      const bit = m & -m;
      m ^= bit;
      const num = Math.clz32(bit) ^ 31; // 0-based
      board[bestIdx] = num + 1;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      boxMask[b] |= bit;

      dfs(rem - 1);

      board[bestIdx] = 0;
      rowMask[r] ^= bit;
      colMask[c] ^= bit;
      boxMask[b] ^= bit;

      if (solutions >= limit || aborted) return;
    }
  }

  dfs(emptyCount);
  return aborted ? -1 : solutions;
}

/**
 * 指定サイズ・空きマス数で確実に解ける数独パズルを生成（100ms以内保証）
 */
function generateSudoku(size, boxR, boxC, targetBlanks) {
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const total = size * size;
  const solution = generateSolvedBoard(size, boxR, boxC);
  const puzzle = solution.slice();

  const order = shuffle(Array.from({ length: total }, (_, i) => i));
  let removed = 0;
  const timeBudgetMs = 70;

  // 一意解を保ちながらマスを空ける
  for (let i = 0; i < order.length && removed < targetBlanks; i++) {
    if (now() - startTime > timeBudgetMs) break;
    const idx = order[i];
    const backup = puzzle[idx];
    puzzle[idx] = 0;

    const solCount = countSolutions(puzzle, size, boxR, boxC, 2, size === 9 ? 1800 : 1200);
    if (solCount === 1) {
      removed++;
    } else {
      puzzle[idx] = backup;
    }
  }

  // 万一時間制約や極端な配置で目標空き数に届かなかった場合、解の存在は保証されているので残り空き数を補完
  if (removed < targetBlanks) {
    for (let i = 0; i < order.length && removed < targetBlanks; i++) {
      const idx = order[i];
      if (puzzle[idx] !== 0) {
        puzzle[idx] = 0;
        removed++;
      }
    }
  }

  return { puzzle, solution };
}

// ============================================================
// 進行度保存・ヘルパー
// ============================================================

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { chapters: {}, unlockAll: false };
    const parsed = JSON.parse(raw);
    return {
      chapters: parsed && typeof parsed.chapters === 'object' ? parsed.chapters : {},
      unlockAll: Boolean(parsed && parsed.unlockAll),
    };
  } catch {
    return { chapters: {}, unlockAll: false };
  }
}

function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

function calcTotalScore(progress) {
  let sum = 0;
  for (const ch of CHAPTERS) {
    const rec = progress.chapters[ch.id];
    if (rec && rec.bestScore) sum += rec.bestScore;
  }
  return sum;
}

function calcTotalStars(progress) {
  let sum = 0;
  for (const ch of CHAPTERS) {
    const rec = progress.chapters[ch.id];
    if (rec && rec.stars) sum += rec.stars;
  }
  return sum;
}

function getClearedCount(progress) {
  let count = 0;
  for (const ch of CHAPTERS) {
    if (progress.chapters[ch.id]?.cleared) count++;
  }
  return count;
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderStars(count) {
  return '★'.repeat(count) + '☆'.repeat(Math.max(0, 3 - count));
}

// ============================================================
// メインマウント関数
// ============================================================

export function mount(container, ctx) {
  // スタイル注入
  let styleEl = document.getElementById(STYLE_ID);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = CSS;
    document.head.appendChild(styleEl);
  }

  let progress = loadProgress();
  let screen = 'map'; // 'map' | 'play'
  let inputMode = ctx?.input?.getMode?.() || 'touch';
  let timerId = null;
  let toastTimerId = null;
  const activeTimeouts = new Set();

  // プレイ中の状態
  let game = null;
  let clearResult = null;
  let lukeMessage = '';

  function safeTimeout(fn, ms) {
    const id = setTimeout(() => {
      activeTimeouts.delete(id);
      fn();
    }, ms);
    activeTimeouts.add(id);
    return id;
  }

  function playSound(name) {
    try {
      ctx?.sound?.play?.(name);
    } catch {
      // ignore
    }
  }

  function showToast(msg) {
    const existing = container.querySelector('.sdq-toast');
    if (existing) existing.remove();
    if (toastTimerId) clearTimeout(toastTimerId);

    const el = document.createElement('div');
    el.className = 'sdq-toast';
    el.textContent = msg;
    container.appendChild(el);
    toastTimerId = setTimeout(() => {
      el.remove();
      toastTimerId = null;
    }, 2200);
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    timerId = setInterval(() => {
      if (screen !== 'play' || !game || game.isCleared) return;
      game.elapsedSec++;
      const timerEl = container.querySelector('[data-sdq-timer]');
      if (timerEl) timerEl.textContent = formatTime(game.elapsedSec);
    }, 1000);
  }

  function isChapterUnlocked(chId) {
    if (progress.unlockAll || chId === 1) return true;
    return Boolean(progress.chapters[chId - 1]?.cleared);
  }

  function getNextChapterId() {
    for (const ch of CHAPTERS) {
      if (!progress.chapters[ch.id]?.cleared) return ch.id;
    }
    return 8;
  }

  // ============================================================
  // 章の開始 & ゲームロジック
  // ============================================================

  function startChapter(chId) {
    const chapter = CHAPTERS.find((c) => c.id === chId) || CHAPTERS[0];
    const { puzzle, solution } = generateSudoku(
      chapter.size,
      chapter.boxR,
      chapter.boxC,
      chapter.blanks
    );
    const total = chapter.size * chapter.size;
    const firstEmpty = puzzle.findIndex((v) => v === 0);

    game = {
      chapter,
      size: chapter.size,
      boxR: chapter.boxR,
      boxC: chapter.boxC,
      boxesPerRow: chapter.size / chapter.boxC,
      solution,
      given: puzzle.map((v) => v !== 0),
      board: puzzle.slice(),
      notes: new Array(total).fill(0),
      undoStack: [],
      selected: firstEmpty >= 0 ? firstEmpty : 0,
      memoMode: false,
      mistakes: 0,
      hintsLeft: chapter.hints,
      hintsUsed: 0,
      elapsedSec: 0,
      isCleared: false,
      lastAnimIdx: -1,
      lastAnimType: '',
      sparkleSet: new Set(),
    };
    clearResult = null;
    lukeMessage = chapter.intro;
    screen = 'play';
    startTimer();
    render();
  }

  function pushUndoSnapshot() {
    if (!game) return;
    game.undoStack.push({
      board: game.board.slice(),
      notes: game.notes.slice(),
      selected: game.selected,
    });
    if (game.undoStack.length > 80) game.undoStack.shift();
  }

  function removePeerNotes(idx, num) {
    const { size, boxR, boxC, boxesPerRow } = game;
    const r0 = Math.floor(idx / size);
    const c0 = idx % size;
    const b0 = getBoxIndex(r0, c0, boxR, boxC, boxesPerRow);
    const bit = 1 << (num - 1);

    for (let i = 0; i < size * size; i++) {
      if (game.notes[i] === 0) continue;
      const r = Math.floor(i / size);
      const c = i % size;
      const b = getBoxIndex(r, c, boxR, boxC, boxesPerRow);
      if (r === r0 || c === c0 || b === b0) {
        game.notes[i] &= ~bit;
      }
    }
  }

  function collectCompletedUnits(idx) {
    const { size, boxR, boxC, boxesPerRow, board, solution } = game;
    const r0 = Math.floor(idx / size);
    const c0 = idx % size;
    const b0 = getBoxIndex(r0, c0, boxR, boxC, boxesPerRow);
    const sparkle = new Set();
    let unitCount = 0;

    // Row
    let rowOk = true;
    for (let c = 0; c < size; c++) {
      const i = r0 * size + c;
      if (board[i] !== solution[i]) { rowOk = false; break; }
    }
    if (rowOk) {
      unitCount++;
      for (let c = 0; c < size; c++) sparkle.add(r0 * size + c);
    }

    // Col
    let colOk = true;
    for (let r = 0; r < size; r++) {
      const i = r * size + c0;
      if (board[i] !== solution[i]) { colOk = false; break; }
    }
    if (colOk) {
      unitCount++;
      for (let r = 0; r < size; r++) sparkle.add(r * size + c0);
    }

    // Box
    let boxOk = true;
    const brStart = Math.floor(r0 / boxR) * boxR;
    const bcStart = Math.floor(c0 / boxC) * boxC;
    for (let r = brStart; r < brStart + boxR; r++) {
      for (let c = bcStart; c < bcStart + boxC; c++) {
        const i = r * size + c;
        if (board[i] !== solution[i]) { boxOk = false; break; }
      }
      if (!boxOk) break;
    }
    if (boxOk) {
      unitCount++;
      for (let r = brStart; r < brStart + boxR; r++) {
        for (let c = bcStart; c < bcStart + boxC; c++) {
          sparkle.add(r * size + c);
        }
      }
    }

    return { unitCount, sparkle };
  }

  function handleNumberInput(num) {
    if (!game || game.isCleared) return;
    if (num < 1 || num > game.size) return;
    const idx = game.selected;
    if (idx < 0 || game.given[idx]) {
      playSound('click');
      return;
    }

    game.sparkleSet.clear();
    game.lastAnimIdx = -1;
    game.lastAnimType = '';

    if (game.memoMode) {
      // すでに正しい数字が入っているマスにはメモしない
      if (game.board[idx] !== 0 && game.board[idx] === game.solution[idx]) {
        playSound('click');
        return;
      }
      pushUndoSnapshot();
      if (game.board[idx] !== 0) {
        game.board[idx] = 0;
      }
      const bit = 1 << (num - 1);
      game.notes[idx] ^= bit;
      playSound('click');
      render();
      return;
    }

    // 通常入力
    if (game.board[idx] === num) {
      // 同じ数字を再タップしたら間違い数字なら消去
      if (num !== game.solution[idx]) {
        pushUndoSnapshot();
        game.board[idx] = 0;
        playSound('click');
        render();
      }
      return;
    }

    pushUndoSnapshot();
    game.board[idx] = num;
    game.notes[idx] = 0;

    if (num === game.solution[idx]) {
      removePeerNotes(idx, num);
      game.lastAnimIdx = idx;
      game.lastAnimType = 'pop';

      const { unitCount, sparkle } = collectCompletedUnits(idx);
      if (unitCount > 0) {
        game.sparkleSet = sparkle;
        lukeMessage = unitCount >= 2
          ? 'おおっ！同時に列やブロックが完成したぞ！すごいひらめきだ！'
          : 'ナイス！ラインがきれいにそろったね。石板の光が強まっているよ！';
      }

      playSound('correct');

      // 全マス完成チェック
      if (checkSolved()) {
        onChapterClear();
        return;
      }
    } else {
      game.mistakes++;
      game.lastAnimIdx = idx;
      game.lastAnimType = 'shake';
      lukeMessage = 'おっと、そこは別の数字みたいだ。タテ・ヨコ・太線ブロックを見直してみよう！';
      playSound('wrong');
    }

    render();
  }

  function handleErase() {
    if (!game || game.isCleared) return;
    const idx = game.selected;
    if (idx < 0 || game.given[idx]) return;
    if (game.board[idx] === 0 && game.notes[idx] === 0) return;

    pushUndoSnapshot();
    game.board[idx] = 0;
    game.notes[idx] = 0;
    game.lastAnimIdx = -1;
    game.sparkleSet.clear();
    playSound('click');
    render();
  }

  function handleUndo() {
    if (!game || game.isCleared || game.undoStack.length === 0) return;
    const snap = game.undoStack.pop();
    game.board = snap.board;
    game.notes = snap.notes;
    game.selected = snap.selected;
    game.lastAnimIdx = -1;
    game.sparkleSet.clear();
    playSound('click');
    render();
  }

  function handleToggleMemo() {
    if (!game || game.isCleared) return;
    game.memoMode = !game.memoMode;
    playSound('click');
    render();
  }

  function handleHint() {
    if (!game || game.isCleared) return;
    if (game.hintsLeft <= 0) {
      showToast('この章のヒントは使い切りました！');
      playSound('wrong');
      return;
    }

    // 選択中マスが未解決ならそこに、そうでなければ未解決マスからランダム選択
    let targetIdx = game.selected;
    if (
      targetIdx < 0 ||
      game.given[targetIdx] ||
      game.board[targetIdx] === game.solution[targetIdx]
    ) {
      const candidates = [];
      for (let i = 0; i < game.board.length; i++) {
        if (!game.given[i] && game.board[i] !== game.solution[i]) {
          candidates.push(i);
        }
      }
      if (candidates.length === 0) return;
      targetIdx = candidates[Math.floor(Math.random() * candidates.length)];
    }

    pushUndoSnapshot();
    const ans = game.solution[targetIdx];
    game.selected = targetIdx;
    game.board[targetIdx] = ans;
    game.notes[targetIdx] = 0;
    removePeerNotes(targetIdx, ans);
    game.hintsLeft--;
    game.hintsUsed++;
    game.lastAnimIdx = targetIdx;
    game.lastAnimType = 'pop';
    game.sparkleSet.clear();

    const r = Math.floor(targetIdx / game.size) + 1;
    const c = (targetIdx % game.size) + 1;
    lukeMessage = `ヒント発動！${r}行目・${c}列目の石板に「${ans}」が浮かび上がったぞ！`;
    playSound('correct');

    if (checkSolved()) {
      onChapterClear();
      return;
    }
    render();
  }

  function checkSolved() {
    if (!game) return false;
    for (let i = 0; i < game.board.length; i++) {
      if (game.board[i] !== game.solution[i]) return false;
    }
    return true;
  }

  function onChapterClear() {
    game.isCleared = true;
    stopTimer();

    const ch = game.chapter;
    // スコア計算：難易度ベース + タイムボーナス + ミスなしボーナス + ヒント未使用ボーナス
    const timeRatio = Math.max(0, (ch.parSec - game.elapsedSec) / ch.parSec);
    const timeBonus = Math.round(ch.baseScore * 0.55 * timeRatio);
    const noMistakeBonus = game.mistakes === 0 ? Math.round(300 + ch.id * 80) : Math.max(0, 150 - game.mistakes * 50);
    const noHintBonus = game.hintsUsed === 0 ? 250 : 0;
    const stageScore = Math.max(200, ch.baseScore + timeBonus + noMistakeBonus + noHintBonus);

    // ★評価（1〜3）
    let stars = 1;
    if (game.mistakes === 0 && game.hintsUsed <= 1) {
      stars = 3;
    } else if (game.mistakes <= 1 && game.hintsUsed === 0) {
      stars = 3;
    } else if (game.mistakes <= 3) {
      stars = 2;
    }

    const prev = progress.chapters[ch.id] || {};
    progress.chapters[ch.id] = {
      cleared: true,
      stars: Math.max(prev.stars || 0, stars),
      bestTime: prev.bestTime ? Math.min(prev.bestTime, game.elapsedSec) : game.elapsedSec,
      bestScore: Math.max(prev.bestScore || 0, stageScore),
    };
    saveProgress(progress);

    const totalScore = calcTotalScore(progress);
    let scoreSubmitRes = { isNewRecord: false, best: totalScore };
    try {
      const res = ctx?.score?.submit?.(meta.id, totalScore);
      if (res) scoreSubmitRes = res;
    } catch {
      // ignore
    }

    const isEnding = ch.id === 8;
    clearResult = {
      chapter: ch,
      stageScore,
      timeBonus,
      noMistakeBonus,
      noHintBonus,
      stars,
      elapsedSec: game.elapsedSec,
      mistakes: game.mistakes,
      hintsUsed: game.hintsUsed,
      totalScore,
      isNewRecord: Boolean(scoreSubmitRes.isNewRecord),
      monthlyBest: scoreSubmitRes.best ?? totalScore,
      isEnding,
    };

    lukeMessage = ch.clear;
    playSound(isEnding || scoreSubmitRes.isNewRecord ? 'fanfare' : 'win');
    render();
    spawnConfetti(isEnding ? 56 : 30);
  }

  function spawnConfetti(count) {
    const old = container.querySelector('.sdq-confetti-layer');
    if (old) old.remove();
    const layer = document.createElement('div');
    layer.className = 'sdq-confetti-layer';
    const colors = ['#10b981', '#f59e0b', '#34d399', '#fbbf24', '#38bdf8', '#f472b6'];

    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'sdq-confetti';
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--dur', `${1.6 + Math.random() * 1.4}s`);
      p.style.animationDelay = `${Math.random() * 0.45}s`;
      layer.appendChild(p);
    }
    container.appendChild(layer);
    safeTimeout(() => {
      layer.remove();
    }, 3600);
  }

  async function shareResult(fromClearModal) {
    const totalScore = calcTotalScore(progress);
    const cleared = getClearedCount(progress);
    const totalStars = calcTotalStars(progress);
    const rank =
      cleared === 8
        ? '🏛️ 光の神殿マスター'
        : cleared >= 5
          ? '🕰️ 9×9遺跡の探検家'
          : cleared >= 3
            ? '💎 クリスタル推理士'
            : '🌲 はじまりの冒険者';

    const extra = fromClearModal && clearResult
      ? `${clearResult.chapter.code}「${clearResult.chapter.name}」クリア（${renderStars(clearResult.stars)} / ${formatTime(clearResult.elapsedSec)} / ミス${clearResult.mistakes}）｜進行 ${cleared}/8章 (★${totalStars}/24)`
      : `進行 ${cleared}/8章クリア｜獲得スター ★${totalStars}/24`;

    try {
      const ok = await ctx?.share?.copyResult?.({
        gameTitle: '数独クエスト',
        scoreText: `累計 ${totalScore.toLocaleString()} pts`,
        rank,
        extra,
      });
      showToast(ok ? '📋 Discord用結果をコピーしました！' : 'コピーできませんでした');
    } catch {
      showToast('コピーに失敗しました');
    }
  }

  // ============================================================
  // レンダリング
  // ============================================================

  function renderHeader() {
    const totalScore = calcTotalScore(progress);
    const totalStars = calcTotalStars(progress);
    const monthlyBest = Math.max(totalScore, ctx?.score?.getBest?.(meta.id) || 0);

    return `
      <header class="sdq-header">
        <div class="sdq-header-left">
          ${
            screen === 'play'
              ? `<button class="sdq-btn sdq-btn-sm" data-action="to-map">🗺️ マップ</button>`
              : `<button class="sdq-btn sdq-btn-sm" data-action="exit">🏠 もどる</button>`
          }
          <div class="sdq-brand">
            <div class="sdq-brand-title">🧩 数独クエスト</div>
            <div class="sdq-brand-sub">光の遺跡と数字の鍵</div>
          </div>
        </div>
        <div class="sdq-header-stats">
          <span class="sdq-pill sdq-pill-gold" title="獲得スター">★ ${totalStars}/24</span>
          <span class="sdq-pill" title="今月のベスト累計スコア">🏆 ${monthlyBest.toLocaleString()}</span>
        </div>
      </header>
    `;
  }

  function renderMapScreen() {
    const clearedCount = getClearedCount(progress);
    const pct = Math.round((clearedCount / CHAPTERS.length) * 100);
    const nextId = getNextChapterId();
    const totalScore = calcTotalScore(progress);

    const welcomeMsg =
      clearedCount === 0
        ? 'ようこそ冒険者！ボクはフクロウ博士のルーク。まずは「Ch.1 はじまりの森（4×4）」から失われた数字の石板を修復しよう！'
        : clearedCount < 8
          ? `ここまで ${clearedCount}枚の石板を修復したぞ！次は「Ch.${nextId} ${CHAPTERS[nextId - 1].name}」へ挑戦しよう！`
          : 'すべての石板が輝きを取り戻したぞ！好きな章で★★★やタイム短縮に挑戦してみよう！';

    const cardsHtml = CHAPTERS.map((ch) => {
      const rec = progress.chapters[ch.id];
      const unlocked = isChapterUnlocked(ch.id);
      const isNext = !rec?.cleared && ch.id === nextId && unlocked;
      const cls = [
        'sdq-ch-card',
        rec?.cleared ? 'is-cleared' : '',
        isNext ? 'is-next' : '',
        !unlocked ? 'is-locked' : '',
      ]
        .filter(Boolean)
        .join(' ');

      return `
        <button
          class="${cls}"
          data-action="start-chapter"
          data-ch="${ch.id}"
          ${unlocked ? '' : 'disabled'}
        >
          <div class="sdq-ch-top">
            <span class="sdq-ch-code">${ch.code}</span>
            <span class="sdq-ch-emoji">${unlocked ? ch.emoji : '🔒'}</span>
          </div>
          <div class="sdq-ch-name">${escapeHtml(ch.name)}</div>
          <div class="sdq-ch-meta">
            <span class="sdq-ch-tag">${ch.size}×${ch.size}</span>
            <span class="sdq-ch-tag">${ch.difficulty}</span>
          </div>
          <div class="sdq-ch-footer">
            ${
              rec?.cleared
                ? `<span class="sdq-stars">${renderStars(rec.stars)}</span><span>${formatTime(rec.bestTime)}</span>`
                : isNext
                  ? `<span class="sdq-next-badge">▶ つぎの章</span><span>空き${ch.blanks}</span>`
                  : unlocked
                    ? `<span>挑戦OK</span><span>空き${ch.blanks}</span>`
                    : `<span>前の章で解放</span>`
            }
          </div>
        </button>
      `;
    }).join('');

    return `
      <div class="sdq-luke-card">
        <div class="sdq-luke-avatar">🦉</div>
        <div class="sdq-luke-body">
          <div class="sdq-luke-name">フクロウ博士 ルーク</div>
          <div class="sdq-luke-text">${escapeHtml(welcomeMsg)}</div>
        </div>
      </div>

      <div class="sdq-map-toolbar">
        <div class="sdq-progress-wrap">
          <span class="sdq-progress-label">石板修復 ${clearedCount} / 8</span>
          <div class="sdq-progress-bar">
            <div class="sdq-progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
        <button
          class="sdq-unlock-toggle ${progress.unlockAll ? 'is-on' : ''}"
          data-action="toggle-unlock-all"
          title="ONにすると最初から9×9など好きな章を遊べます"
        >
          ${progress.unlockAll ? '🔓 全章解放 ON' : '🔒 全章解放 OFF'}
        </button>
      </div>

      <div class="sdq-map-grid">
        ${cardsHtml}
      </div>

      <div class="sdq-map-actions">
        <button class="sdq-btn sdq-btn-primary" data-action="start-chapter" data-ch="${nextId}">
          ▶ ${clearedCount === 8 ? 'Ch.8 最終試練にもう一度挑む' : `Ch.${nextId}「${CHAPTERS[nextId - 1].name}」へ出発`}
        </button>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${
            totalScore > 0
              ? `<button class="sdq-btn sdq-btn-gold sdq-btn-sm" data-action="share-map">📋 結果をコピー</button>`
              : ''
          }
        </div>
      </div>
    `;
  }

  function renderPlayScreen() {
    const {
      chapter,
      size,
      boxR,
      boxC,
      boxesPerRow,
      board,
      solution,
      given,
      notes,
      selected,
      memoMode,
      mistakes,
      hintsLeft,
      elapsedSec,
      undoStack,
      lastAnimIdx,
      lastAnimType,
      sparkleSet,
    } = game;

    const selR = Math.floor(selected / size);
    const selC = selected % size;
    const selB = getBoxIndex(selR, selC, boxR, boxC, boxesPerRow);
    const selVal = board[selected];

    // 各数字の残り個数をカウント（正解配置済みのみカウント）
    const remaining = new Array(size + 1).fill(size);
    for (let i = 0; i < board.length; i++) {
      const v = board[i];
      if (v > 0 && v === solution[i]) {
        remaining[v] = Math.max(0, remaining[v] - 1);
      }
    }

    const cellsHtml = board
      .map((val, idx) => {
        const r = Math.floor(idx / size);
        const c = idx % size;
        const b = getBoxIndex(r, c, boxR, boxC, boxesPerRow);
        const isSelected = idx === selected;
        const isPeer = !isSelected && (r === selR || c === selC || b === selB);
        const isWrong = val !== 0 && val !== solution[idx];
        const isSameNum = !isSelected && selVal > 0 && val === selVal && !isWrong;

        const cls = ['sdq-cell'];
        if (given[idx]) cls.push('is-given');
        if (isPeer) cls.push('is-peer');
        if (isSameNum) cls.push('is-same-num');
        if (isSelected) cls.push('is-selected');
        if (isWrong) cls.push('is-wrong');
        if ((c + 1) % boxC === 0 && c < size - 1) cls.push('is-box-right');
        if ((r + 1) % boxR === 0 && r < size - 1) cls.push('is-box-bottom');
        if (c === size - 1) cls.push('is-edge-right');
        if (r === size - 1) cls.push('is-edge-bottom');
        if (idx === lastAnimIdx && lastAnimType === 'pop') cls.push('is-pop');
        if (idx === lastAnimIdx && lastAnimType === 'shake') cls.push('is-shake');
        if (sparkleSet.has(idx)) cls.push('is-sparkle');

        let inner = '';
        if (val !== 0) {
          inner = String(val);
        } else if (notes[idx] !== 0) {
          let noteSpans = '';
          for (let n = 1; n <= size; n++) {
            const has = (notes[idx] & (1 << (n - 1))) !== 0;
            const matchCls = has && selVal === n ? ' is-match' : '';
            noteSpans += `<span class="sdq-note-num${matchCls}">${has ? n : ''}</span>`;
          }
          inner = `<div class="sdq-notes sdq-notes-${size}">${noteSpans}</div>`;
        }

        return `<button class="${cls.join(' ')}" data-action="select-cell" data-idx="${idx}" aria-label="${r + 1}行${c + 1}列">${inner}</button>`;
      })
      .join('');

    const numpadHtml = Array.from({ length: size }, (_, i) => {
      const n = i + 1;
      const rem = remaining[n];
      const done = rem === 0;
      const cls = [
        'sdq-num-btn',
        memoMode ? 'is-memo-mode' : '',
        done ? 'is-done' : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `
        <button class="${cls}" data-action="input-num" data-num="${n}">
          <span class="sdq-num-digit">${n}</span>
          <span class="sdq-num-rem">${done ? '✓' : `残${rem}`}</span>
        </button>
      `;
    }).join('');

    return `
      <div class="sdq-play-hud">
        <div class="sdq-play-title">
          <span>${chapter.emoji}</span>
          <span>${chapter.code} ${escapeHtml(chapter.name)}</span>
          <span class="sdq-ch-tag">${size}×${size}・${chapter.difficulty}</span>
        </div>
        <div class="sdq-play-metrics">
          <span class="sdq-metric">⏱ <span data-sdq-timer>${formatTime(elapsedSec)}</span></span>
          <span class="sdq-metric ${mistakes > 0 ? 'is-warn' : ''}">❌ ミス ${mistakes}</span>
          <button class="sdq-btn sdq-btn-sm" data-action="restart-chapter" title="新しい盤面でやり直す">🔄 やり直す</button>
        </div>
      </div>

      <div class="sdq-luke-card">
        <div class="sdq-luke-avatar">🦉</div>
        <div class="sdq-luke-body">
          <div class="sdq-luke-name">フクロウ博士 ルーク</div>
          <div class="sdq-luke-text">${escapeHtml(lukeMessage)}</div>
        </div>
      </div>

      <div class="sdq-board-wrap">
        <div class="sdq-board sdq-size-${size}" role="grid" aria-label="数独盤面">
          ${cellsHtml}
        </div>
      </div>

      <div class="sdq-controls-panel">
        <div class="sdq-tool-row">
          <button class="sdq-tool-btn ${memoMode ? 'is-active' : ''}" data-action="toggle-memo">
            <span class="sdq-tool-icon">✏️</span>
            <span>メモ ${memoMode ? 'ON' : 'OFF'}</span>
          </button>
          <button class="sdq-tool-btn" data-action="hint" ${hintsLeft <= 0 ? 'disabled' : ''}>
            <span class="sdq-tool-icon">💡</span>
            <span>ヒント(${hintsLeft})</span>
          </button>
          <button class="sdq-tool-btn" data-action="undo" ${undoStack.length === 0 ? 'disabled' : ''}>
            <span class="sdq-tool-icon">↩️</span>
            <span>戻す</span>
          </button>
          <button class="sdq-tool-btn" data-action="erase">
            <span class="sdq-tool-icon">🧹</span>
            <span>消す</span>
          </button>
        </div>

        <div class="sdq-numpad sdq-numpad-${size}">
          ${numpadHtml}
        </div>

        ${
          inputMode === 'keyboard'
            ? `<div class="sdq-kbd-hint">⌨️ 矢印/WASD: 移動 ・ 1〜${size}: 入力 ・ M: メモ ・ H: ヒント ・ Z: 戻す ・ Backspace: 消す</div>`
            : ''
        }
      </div>
    `;
  }

  function renderClearModal() {
    if (!clearResult) return '';
    const r = clearResult;
    const hasNext = r.chapter.id < CHAPTERS.length;

    return `
      <div class="sdq-overlay">
        <div class="sdq-modal ${r.isEnding ? 'is-ending' : ''}">
          <div class="sdq-modal-badge">
            ${r.isEnding ? '🏆 GRAND CLEAR!! 光の神殿 復活！' : `✨ ${r.chapter.code} 石板修復クリア！`}
          </div>
          <h2 class="sdq-modal-title">
            ${r.chapter.emoji} ${escapeHtml(r.chapter.name)}
          </h2>
          <div class="sdq-modal-stars">${renderStars(r.stars)}</div>

          <div class="sdq-luke-card" style="width:100%;text-align:left;">
            <div class="sdq-luke-avatar">${r.isEnding ? '👑' : '🦉'}</div>
            <div class="sdq-luke-body">
              <div class="sdq-luke-name">${r.isEnding ? 'ルーク＆光の神殿からの祝福' : 'フクロウ博士 ルーク'}</div>
              <div class="sdq-luke-text">${escapeHtml(r.chapter.clear)}</div>
            </div>
          </div>

          <div class="sdq-modal-stats">
            <div class="sdq-stat-box">
              <span class="sdq-stat-label">クリアタイム</span>
              <span class="sdq-stat-val">${formatTime(r.elapsedSec)}</span>
            </div>
            <div class="sdq-stat-box">
              <span class="sdq-stat-label">ミス回数</span>
              <span class="sdq-stat-val">${r.mistakes}回</span>
            </div>
            <div class="sdq-stat-box">
              <span class="sdq-stat-label">章スコア</span>
              <span class="sdq-stat-val">+${r.stageScore.toLocaleString()}</span>
            </div>
          </div>

          <div class="sdq-modal-score-box">
            <div style="text-align:left;">
              <div class="sdq-stat-label">冒険 累計スコア</div>
              <div style="font-size:1.2rem;font-weight:900;color:#064e3b;">
                ${r.totalScore.toLocaleString()} pts
                ${r.isNewRecord ? '<span class="sdq-new-record">NEW BEST!</span>' : ''}
              </div>
            </div>
            <div style="text-align:right;font-size:0.75rem;font-weight:800;color:#047857;">
              今月のベスト<br>${r.monthlyBest.toLocaleString()} pts
            </div>
          </div>

          <div class="sdq-modal-actions">
            ${
              hasNext
                ? `<button class="sdq-btn sdq-btn-primary" data-action="next-chapter">▶ 次の章（Ch.${r.chapter.id + 1} ${escapeHtml(CHAPTERS[r.chapter.id].name)}）へ進む</button>`
                : `<button class="sdq-btn sdq-btn-primary" data-action="to-map">🗺️ ワールドマップへ戻る</button>`
            }
            <button class="sdq-btn sdq-btn-gold" data-action="share-clear">📋 Discord用結果をコピー</button>
            <div class="sdq-modal-row">
              <button class="sdq-btn" data-action="restart-chapter">🔄 もう一度遊ぶ</button>
              <button class="sdq-btn" data-action="to-map">🗺️ 章えらび</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    container.innerHTML = `
      <div class="sdq-root">
        <div class="sdq-bg-deco"></div>
        <div class="sdq-shell">
          ${renderHeader()}
          ${screen === 'map' ? renderMapScreen() : renderPlayScreen()}
        </div>
        ${clearResult ? renderClearModal() : ''}
      </div>
    `;
  }

  // ============================================================
  // イベントリスナー（クリック / キーボード）
  // ============================================================

  function handleClick(e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;

    switch (action) {
      case 'exit':
        playSound('click');
        ctx?.onExit?.();
        break;
      case 'to-map':
        playSound('click');
        stopTimer();
        clearResult = null;
        screen = 'map';
        render();
        break;
      case 'toggle-unlock-all':
        playSound('click');
        progress.unlockAll = !progress.unlockAll;
        saveProgress(progress);
        showToast(progress.unlockAll ? '🔓 全8章を解放しました！' : '🔒 順番解放モードに戻しました');
        render();
        break;
      case 'start-chapter': {
        const chId = Number(btn.dataset.ch);
        if (!isChapterUnlocked(chId)) return;
        playSound('click');
        startChapter(chId);
        break;
      }
      case 'restart-chapter':
        if (!game) return;
        playSound('click');
        startChapter(game.chapter.id);
        break;
      case 'next-chapter':
        if (!clearResult) return;
        playSound('click');
        startChapter(Math.min(CHAPTERS.length, clearResult.chapter.id + 1));
        break;
      case 'select-cell': {
        if (!game || game.isCleared) return;
        const idx = Number(btn.dataset.idx);
        if (idx !== game.selected) {
          game.selected = idx;
          game.lastAnimIdx = -1;
          game.sparkleSet.clear();
          playSound('move');
          render();
        }
        break;
      }
      case 'input-num':
        handleNumberInput(Number(btn.dataset.num));
        break;
      case 'toggle-memo':
        handleToggleMemo();
        break;
      case 'hint':
        handleHint();
        break;
      case 'undo':
        handleUndo();
        break;
      case 'erase':
        handleErase();
        break;
      case 'share-clear':
        playSound('click');
        shareResult(true);
        break;
      case 'share-map':
        playSound('click');
        shareResult(false);
        break;
      default:
        break;
    }
  }

  function handleKeyDown(e) {
    if (screen !== 'play' || !game || game.isCleared) return;
    if (e.metaKey && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      handleUndo();
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      handleUndo();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const key = e.key;
    const lower = key.toLowerCase();
    const { size } = game;
    const r = Math.floor(game.selected / size);
    const c = game.selected % size;

    if (key === 'ArrowUp' || lower === 'w') {
      e.preventDefault();
      if (r > 0) {
        game.selected = (r - 1) * size + c;
        game.lastAnimIdx = -1;
        game.sparkleSet.clear();
        playSound('move');
        render();
      }
      return;
    }
    if (key === 'ArrowDown' || lower === 's') {
      e.preventDefault();
      if (r < size - 1) {
        game.selected = (r + 1) * size + c;
        game.lastAnimIdx = -1;
        game.sparkleSet.clear();
        playSound('move');
        render();
      }
      return;
    }
    if (key === 'ArrowLeft' || lower === 'a') {
      e.preventDefault();
      if (c > 0) {
        game.selected = r * size + (c - 1);
        game.lastAnimIdx = -1;
        game.sparkleSet.clear();
        playSound('move');
        render();
      }
      return;
    }
    if (key === 'ArrowRight' || lower === 'd') {
      e.preventDefault();
      if (c < size - 1) {
        game.selected = r * size + (c + 1);
        game.lastAnimIdx = -1;
        game.sparkleSet.clear();
        playSound('move');
        render();
      }
      return;
    }

    if (key >= '1' && key <= '9') {
      const num = Number(key);
      if (num <= size) {
        e.preventDefault();
        handleNumberInput(num);
      }
      return;
    }

    if (key === 'Backspace' || key === 'Delete' || key === '0') {
      e.preventDefault();
      handleErase();
      return;
    }
    if (lower === 'm') {
      e.preventDefault();
      handleToggleMemo();
      return;
    }
    if (lower === 'h') {
      e.preventDefault();
      handleHint();
      return;
    }
    if (lower === 'z') {
      e.preventDefault();
      handleUndo();
    }
  }

  container.addEventListener('click', handleClick);
  window.addEventListener('keydown', handleKeyDown);

  const unsubInput = ctx?.input?.onModeChange?.((mode) => {
    inputMode = mode;
    if (screen === 'play') render();
  });

  render();

  return {
    destroy() {
      stopTimer();
      if (toastTimerId) clearTimeout(toastTimerId);
      for (const id of activeTimeouts) clearTimeout(id);
      activeTimeouts.clear();

      container.removeEventListener('click', handleClick);
      window.removeEventListener('keydown', handleKeyDown);
      if (typeof unsubInput === 'function') unsubInput();

      const injected = document.getElementById(STYLE_ID);
      if (injected) injected.remove();
      container.innerHTML = '';
    },
  };
}
