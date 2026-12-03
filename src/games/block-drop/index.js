/**
 * 爆速コンボ・ブロック（Block Drop）
 * HackerGames 共通技術規約準拠（明るく爽やかポップ路線・外部ライブラリ依存なし）
 * 7-bag / SRSウォールキック / ゴースト / HOLD / NEXT 3 / RENコンボ / 2モード / PC・タッチ完全両対応
 */

export const meta = {
  id: 'block-drop',
  title: '爆速コンボ・ブロック',
  subtitle: 'ゴースト＆HOLD搭載！連続ライン消しで爆速スコアを狙う落ち物パズル',
  category: 'puzzle',
  grade: ['all'],
  playTime: 'short',
  tags: ['落ち物パズル', 'テトリス風', '定番', 'スコアアタック'],
  controls: 'タッチパッド＆スワイプ / 矢印＋Space',
  accent: '#6366f1',
  emoji: '🧱',
  concierge: {
    isStudy: false,
    isAction: true,
    isThinking: true,
    isQuick: true,
  },
};

const GAME_ID = 'block-drop';
const STYLE_ID = 'bdr-style-sheet';

// ============================================================================
// ゲーム定数
// ============================================================================
const COLS = 10;
const VISIBLE_ROWS = 20;
const HIDDEN_ROWS = 2;
const TOTAL_ROWS = VISIBLE_ROWS + HIDDEN_ROWS; // 22行（上部2行はスポーンバッファ）
const CELL_SIZE = 32; // Canvas論理セルサイズ
const BOARD_W = COLS * CELL_SIZE; // 320
const BOARD_H = VISIBLE_ROWS * CELL_SIZE; // 640

const SPRINT_DURATION = 120; // 2分間スコアアタック
const LOCK_DELAY = 0.5; // 接地後の猶予時間（秒）
const MAX_LOCK_RESETS = 15; // ロック猶予リセット上限
const CLEAR_ANIM_DURATION = 0.19; // ライン消去フラッシュ演出時間（秒）

const DAS_DELAY = 0.145; // 左右長押し初回遅延（秒）
const ARR_INTERVAL = 0.042; // 左右長押し連続移動間隔（秒）
const SOFT_DROP_INTERVAL = 0.035; // ソフトドロップ間隔（秒）

// 7種テトリミノ定義（明るく爽やかポップな光沢カラー）
const PIECE_TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

const PIECE_COLORS = {
  I: { fill: '#06b6d4', light: '#cffafe', shade: '#0891b2', border: '#0e7490', ghost: 'rgba(6, 182, 212, 0.24)' },
  O: { fill: '#facc15', light: '#fef9c3', shade: '#eab308', border: '#ca8a04', ghost: 'rgba(234, 179, 8, 0.26)' },
  T: { fill: '#8b5cf6', light: '#ede9fe', shade: '#7c3aed', border: '#6d28d9', ghost: 'rgba(139, 92, 246, 0.24)' },
  S: { fill: '#10b981', light: '#d1fae5', shade: '#059669', border: '#047857', ghost: 'rgba(16, 185, 129, 0.24)' },
  Z: { fill: '#f43f5e', light: '#ffe4e6', shade: '#e11d48', border: '#be123c', ghost: 'rgba(244, 63, 94, 0.24)' },
  J: { fill: '#3b82f6', light: '#dbeafe', shade: '#2563eb', border: '#1d4ed8', ghost: 'rgba(59, 130, 246, 0.24)' },
  L: { fill: '#f97316', light: '#ffedd5', shade: '#ea580c', border: '#c2410c', ghost: 'rgba(249, 115, 22, 0.24)' },
};

// SRS 4回転状態ごとのローカル座標 [x, y]（原点左上）
const SHAPES = {
  I: [
    [[0, 1], [1, 1], [2, 1], [3, 1]],
    [[2, 0], [2, 1], [2, 2], [2, 3]],
    [[0, 2], [1, 2], [2, 2], [3, 2]],
    [[1, 0], [1, 1], [1, 2], [1, 3]],
  ],
  O: [
    [[1, 0], [2, 0], [1, 1], [2, 1]],
    [[1, 0], [2, 0], [1, 1], [2, 1]],
    [[1, 0], [2, 0], [1, 1], [2, 1]],
    [[1, 0], [2, 0], [1, 1], [2, 1]],
  ],
  T: [
    [[1, 0], [0, 1], [1, 1], [2, 1]],
    [[1, 0], [1, 1], [2, 1], [1, 2]],
    [[0, 1], [1, 1], [2, 1], [1, 2]],
    [[1, 0], [0, 1], [1, 1], [1, 2]],
  ],
  S: [
    [[1, 0], [2, 0], [0, 1], [1, 1]],
    [[1, 0], [1, 1], [2, 1], [2, 2]],
    [[1, 1], [2, 1], [0, 2], [1, 2]],
    [[0, 0], [0, 1], [1, 1], [1, 2]],
  ],
  Z: [
    [[0, 0], [1, 0], [1, 1], [2, 1]],
    [[2, 0], [1, 1], [2, 1], [1, 2]],
    [[0, 1], [1, 1], [1, 2], [2, 2]],
    [[1, 0], [0, 1], [1, 1], [0, 2]],
  ],
  J: [
    [[0, 0], [0, 1], [1, 1], [2, 1]],
    [[1, 0], [2, 0], [1, 1], [1, 2]],
    [[0, 1], [1, 1], [2, 1], [2, 2]],
    [[1, 0], [1, 1], [0, 2], [1, 2]],
  ],
  L: [
    [[2, 0], [0, 1], [1, 1], [2, 1]],
    [[1, 0], [1, 1], [1, 2], [2, 2]],
    [[0, 1], [1, 1], [2, 1], [0, 2]],
    [[0, 0], [1, 0], [1, 1], [1, 2]],
  ],
};

// SRS ウォールキック表（画面座標系: y下向き正）
const KICKS_JLSTZ = {
  '0>1': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '1>0': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  '1>2': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  '2>1': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '2>3': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '3>2': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '3>0': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '0>3': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
};

const KICKS_I = {
  '0>1': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
  '1>0': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
  '1>2': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
  '2>1': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
  '2>3': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
  '3>2': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
  '3>0': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
  '0>3': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
};

// レベル別落下速度（秒/1マス）
function getGravityInterval(level) {
  const lv = Math.max(1, Math.min(20, level));
  return Math.max(0.055, Math.pow(0.84, lv - 1) * 0.82);
}

// スコアからランク判定
function getRank(score) {
  if (score >= 12000) return { rank: 'S', label: 'ブロックマスター！', color: '#f59e0b', bg: '#fef3c7' };
  if (score >= 6000) return { rank: 'A', label: '爆速コンボ職人！', color: '#6366f1', bg: '#e0e7ff' };
  if (score >= 2500) return { rank: 'B', label: 'ナイスパズル！', color: '#10b981', bg: '#d1fae5' };
  return { rank: 'C', label: 'つぎはコンボを狙おう！', color: '#64748b', bg: '#f1f5f9' };
}

// ============================================================================
// スタイル定義（明るく爽やかポップ・脱ネオン・bdr- プレフィックス）
// ============================================================================
const CSS_TEXT = `
.bdr-root {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 520px;
  display: flex;
  flex-direction: column;
  background: linear-gradient(155deg, #f8fafc 0%, #eef2ff 50%, #e0f2fe 100%);
  color: #1e293b;
  font-family: 'Hiragino Kaku Gothic ProN', 'Yu Gothic', 'Segoe UI', system-ui, sans-serif;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
  box-sizing: border-box;
}
.bdr-root *, .bdr-root *::before, .bdr-root *::after {
  box-sizing: border-box;
}

/* ヘッダーバー */
.bdr-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 14px;
  background: rgba(255, 255, 255, 0.88);
  border-bottom: 2px solid #e0e7ff;
  backdrop-filter: blur(8px);
  flex-shrink: 0;
  z-index: 10;
}
.bdr-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.bdr-brand-emoji {
  font-size: 20px;
  line-height: 1;
}
.bdr-brand-title {
  font-size: 15px;
  font-weight: 800;
  color: #312e81;
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.bdr-mode-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: #e0e7ff;
  color: #4338ca;
  white-space: nowrap;
}
.bdr-header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.bdr-best-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 999px;
  background: #fef3c7;
  border: 1.5px solid #fde68a;
  color: #b45309;
  font-size: 12px;
  font-weight: 800;
  white-space: nowrap;
}
.bdr-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  height: 34px;
  padding: 0 9px;
  border-radius: 10px;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.1s ease, background 0.15s ease, border-color 0.15s ease;
}
.bdr-icon-btn:hover {
  background: #f1f5f9;
  border-color: #94a3b8;
}
.bdr-icon-btn:active {
  transform: scale(0.94);
}

/* メインゲームエリア */
.bdr-main {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px 10px 6px;
  gap: 8px;
  position: relative;
}

.bdr-stage {
  display: flex;
  align-items: stretch;
  justify-content: center;
  gap: 12px;
  width: 100%;
  max-width: 700px;
  flex: 1;
  min-height: 0;
}

/* サイドパネル */
.bdr-side {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 132px;
  flex-shrink: 0;
}
.bdr-panel {
  background: rgba(255, 255, 255, 0.92);
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  padding: 8px 10px;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.08);
  display: flex;
  flex-direction: column;
  align-items: center;
}
.bdr-panel-label {
  font-size: 11px;
  font-weight: 800;
  color: #6366f1;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 4px;
  width: 100%;
  text-align: center;
}
.bdr-preview-canvas {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 8px;
  background: #f8fafc;
}
.bdr-hold-panel.bdr-hold-used {
  opacity: 0.58;
}
.bdr-stat-box {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.bdr-stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 5px 6px;
}
.bdr-stat-k {
  font-size: 10px;
  font-weight: 800;
  color: #64748b;
  letter-spacing: 0.05em;
}
.bdr-stat-v {
  font-size: 18px;
  font-weight: 900;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
}
.bdr-stat-v.bdr-score-v {
  color: #4f46e5;
  font-size: 20px;
}
.bdr-stat-v.bdr-timer-warn {
  color: #e11d48;
  animation: bdrPulse 0.6s ease-in-out infinite;
}
.bdr-combo-badge {
  width: 100%;
  text-align: center;
  padding: 5px 6px;
  border-radius: 10px;
  background: linear-gradient(135deg, #f97316, #ec4899);
  color: #ffffff;
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.03em;
  box-shadow: 0 4px 10px rgba(249, 115, 22, 0.3);
  transition: transform 0.15s ease, opacity 0.15s ease;
}
.bdr-combo-badge.bdr-hidden {
  opacity: 0;
  transform: scale(0.85);
  pointer-events: none;
}

.bdr-keys-hint {
  font-size: 10px;
  line-height: 1.5;
  color: #64748b;
  background: rgba(255, 255, 255, 0.78);
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 7px 8px;
}
.bdr-keys-hint b {
  color: #334155;
}

/* 盤面コンテナ */
.bdr-board-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-width: 0;
  min-height: 0;
}
.bdr-board-frame {
  position: relative;
  height: 100%;
  max-height: 100%;
  aspect-ratio: 1 / 2;
  background: #ffffff;
  border-radius: 16px;
  padding: 5px;
  border: 3px solid #818cf8;
  box-shadow: 0 10px 28px rgba(79, 70, 229, 0.16), 0 2px 6px rgba(15, 23, 42, 0.08);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.bdr-board-frame.bdr-danger {
  border-color: #f43f5e;
  box-shadow: 0 0 0 4px rgba(244, 63, 94, 0.2), 0 10px 28px rgba(244, 63, 94, 0.22);
}
.bdr-board-canvas {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 11px;
  background: #f8fafc;
}

/* タッチコントローラー（下部固定・押しやすさ最優先） */
.bdr-controls {
  width: 100%;
  max-width: 560px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 2px 4px 4px;
  flex-shrink: 0;
}
.bdr-ctrl-group {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}
.bdr-ctrl-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 52px;
  border-radius: 14px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #1e293b;
  font-weight: 800;
  font-size: 16px;
  line-height: 1.1;
  box-shadow: 0 4px 0 #cbd5e1, 0 6px 12px rgba(15, 23, 42, 0.08);
  cursor: pointer;
  touch-action: none;
  transition: transform 0.06s ease, box-shadow 0.06s ease, background 0.1s ease;
}
.bdr-ctrl-btn span.bdr-btn-sub {
  font-size: 10px;
  font-weight: 800;
  margin-top: 2px;
  opacity: 0.85;
}
.bdr-ctrl-btn:active,
.bdr-ctrl-btn.bdr-active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 #cbd5e1;
  background: #eef2ff;
}
.bdr-ctrl-btn.bdr-btn-rotate {
  background: linear-gradient(180deg, #818cf8, #6366f1);
  border-color: #4f46e5;
  color: #ffffff;
  box-shadow: 0 4px 0 #4338ca, 0 6px 12px rgba(99, 102, 241, 0.25);
}
.bdr-ctrl-btn.bdr-btn-rotate:active,
.bdr-ctrl-btn.bdr-btn-rotate.bdr-active {
  box-shadow: 0 1px 0 #4338ca;
  background: #4f46e5;
}
.bdr-ctrl-btn.bdr-btn-drop {
  background: linear-gradient(180deg, #fb923c, #f97316);
  border-color: #ea580c;
  color: #ffffff;
  box-shadow: 0 4px 0 #c2410c, 0 6px 12px rgba(249, 115, 22, 0.25);
}
.bdr-ctrl-btn.bdr-btn-drop:active,
.bdr-ctrl-btn.bdr-btn-drop.bdr-active {
  box-shadow: 0 1px 0 #c2410c;
  background: #ea580c;
}
.bdr-ctrl-btn.bdr-btn-hold {
  background: linear-gradient(180deg, #34d399, #10b981);
  border-color: #059669;
  color: #ffffff;
  box-shadow: 0 4px 0 #047857, 0 6px 12px rgba(16, 185, 129, 0.25);
}
.bdr-ctrl-btn.bdr-btn-hold:active,
.bdr-ctrl-btn.bdr-btn-hold.bdr-active {
  box-shadow: 0 1px 0 #047857;
  background: #059669;
}

/* オーバーレイ（スタート / ポーズ / リザルト） */
.bdr-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(241, 245, 249, 0.84);
  backdrop-filter: blur(6px);
  z-index: 30;
  padding: 16px;
}
.bdr-overlay.bdr-hidden {
  display: none;
}
.bdr-card {
  width: 100%;
  max-width: 420px;
  background: #ffffff;
  border: 2.5px solid #c7d2fe;
  border-radius: 24px;
  padding: 22px 20px;
  box-shadow: 0 20px 44px rgba(79, 70, 229, 0.18);
  text-align: center;
  animation: bdrPopIn 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}
.bdr-hero-emoji {
  font-size: 46px;
  line-height: 1.1;
  margin-bottom: 6px;
}
.bdr-card-title {
  font-size: 24px;
  font-weight: 900;
  color: #1e1b4b;
  margin: 0 0 6px;
}
.bdr-card-sub {
  font-size: 13px;
  color: #475569;
  margin: 0 0 16px;
  line-height: 1.5;
}
.bdr-mode-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
  margin-bottom: 14px;
}
.bdr-mode-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  width: 100%;
  padding: 13px 15px;
  border-radius: 16px;
  border: 2px solid #c7d2fe;
  background: linear-gradient(135deg, #ffffff 0%, #eef2ff 100%);
  cursor: pointer;
  transition: transform 0.12s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}
.bdr-mode-btn:hover {
  transform: translateY(-2px);
  border-color: #6366f1;
  box-shadow: 0 8px 20px rgba(99, 102, 241, 0.18);
}
.bdr-mode-btn:active {
  transform: translateY(0);
}
.bdr-mode-btn.bdr-mode-primary {
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
  border-color: #4338ca;
  color: #ffffff;
  box-shadow: 0 8px 20px rgba(79, 70, 229, 0.28);
}
.bdr-mode-btn-title {
  font-size: 16px;
  font-weight: 900;
  display: flex;
  align-items: center;
  gap: 6px;
}
.bdr-mode-btn-desc {
  font-size: 12px;
  margin-top: 3px;
  opacity: 0.88;
}
.bdr-tips-box {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 11.5px;
  color: #475569;
  text-align: left;
  line-height: 1.6;
}

/* リザルト画面 */
.bdr-rank-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  border-radius: 20px;
  font-size: 40px;
  font-weight: 900;
  margin-bottom: 6px;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.1);
}
.bdr-new-record {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: #ffffff;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.05em;
  margin-bottom: 6px;
}
.bdr-result-score {
  font-size: 36px;
  font-weight: 900;
  color: #4f46e5;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  margin-bottom: 12px;
}
.bdr-result-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 16px;
}
.bdr-result-cell {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 8px 4px;
}
.bdr-result-cell-k {
  font-size: 10px;
  font-weight: 800;
  color: #64748b;
}
.bdr-result-cell-v {
  font-size: 18px;
  font-weight: 900;
  color: #0f172a;
  margin-top: 2px;
}
.bdr-action-stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.bdr-btn-primary {
  width: 100%;
  padding: 12px 16px;
  border-radius: 14px;
  border: none;
  background: linear-gradient(135deg, #6366f1, #4f46e5);
  color: #ffffff;
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(79, 70, 229, 0.28);
  transition: transform 0.1s ease;
}
.bdr-btn-primary:active {
  transform: scale(0.98);
}
.bdr-btn-share {
  width: 100%;
  padding: 11px 16px;
  border-radius: 14px;
  border: 2px solid #6366f1;
  background: #eef2ff;
  color: #4338ca;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.1s ease, background 0.15s ease;
}
.bdr-btn-share:hover {
  background: #e0e7ff;
}
.bdr-btn-secondary {
  width: 100%;
  padding: 10px 16px;
  border-radius: 14px;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #475569;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
}

@keyframes bdrPopIn {
  from { opacity: 0; transform: scale(0.92) translateY(8px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes bdrPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

/* モバイル・狭い画面向け最適化 */
@media (max-width: 640px) {
  .bdr-header {
    padding: 6px 10px;
  }
  .bdr-brand-title {
    font-size: 13px;
  }
  .bdr-best-chip {
    display: none;
  }
  .bdr-main {
    padding: 6px 6px 4px;
    gap: 6px;
  }
  .bdr-stage {
    gap: 6px;
  }
  .bdr-side {
    width: 82px;
    gap: 6px;
  }
  .bdr-panel {
    padding: 5px 5px;
    border-radius: 10px;
  }
  .bdr-panel-label {
    font-size: 9.5px;
    margin-bottom: 2px;
  }
  .bdr-stat-item {
    padding: 4px 3px;
    border-radius: 8px;
  }
  .bdr-stat-k {
    font-size: 9px;
  }
  .bdr-stat-v {
    font-size: 14px;
  }
  .bdr-stat-v.bdr-score-v {
    font-size: 15px;
  }
  .bdr-keys-hint {
    display: none;
  }
  .bdr-controls {
    gap: 6px;
    padding: 0 2px 2px;
  }
  .bdr-ctrl-group {
    gap: 5px;
  }
  .bdr-ctrl-btn {
    height: 50px;
    font-size: 15px;
    border-radius: 12px;
  }
}
`;

// ============================================================================
// ユーティリティ関数
// ============================================================================
function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS_TEXT;
  document.head.appendChild(style);
}

function createEmptyBoard() {
  return Array.from({ length: TOTAL_ROWS }, () => Array(COLS).fill(null));
}

function shuffleBag() {
  const bag = [...PIECE_TYPES];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

// 光沢ポップブロックの描画
function drawGlossyBlock(ctx, px, py, size, type, alpha = 1) {
  const pal = PIECE_COLORS[type];
  if (!pal) return;
  const pad = Math.max(1, size * 0.045);
  const x = px + pad;
  const y = py + pad;
  const w = size - pad * 2;
  const h = size - pad * 2;
  const r = Math.max(3, size * 0.2);

  ctx.save();
  ctx.globalAlpha = alpha;

  // ベース塗り（縦グラデーション）
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, pal.fill);
  grad.addColorStop(1, pal.shade);
  drawRoundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = grad;
  ctx.fill();

  // 下部のシャドウ帯
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, r);
  ctx.clip();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.fillRect(x, y + h * 0.76, w, h * 0.24);

  // 上部のつやつやハイライト
  const glossGrad = ctx.createLinearGradient(x, y, x, y + h * 0.48);
  glossGrad.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
  glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0.06)');
  drawRoundedRect(ctx, x + w * 0.09, y + h * 0.07, w * 0.82, h * 0.38, r * 0.6);
  ctx.fillStyle = glossGrad;
  ctx.fill();

  // 左上のキラッとドット
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(x + w * 0.22, y + h * 0.22, Math.max(1.4, size * 0.065), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // くっきり縁取り
  drawRoundedRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r);
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = Math.max(1, size * 0.05);
  ctx.stroke();

  ctx.restore();
}

// ゴーストブロックの描画
function drawGhostBlock(ctx, px, py, size, type) {
  const pal = PIECE_COLORS[type];
  if (!pal) return;
  const pad = Math.max(1.5, size * 0.06);
  const x = px + pad;
  const y = py + pad;
  const w = size - pad * 2;
  const h = size - pad * 2;
  const r = Math.max(3, size * 0.18);

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = pal.ghost;
  ctx.fill();
  ctx.strokeStyle = pal.fill;
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 3]);
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// メインマウント関数
// ============================================================================
export function mount(container, ctx) {
  injectStyles();

  // 状態管理
  let state = 'title'; // 'title' | 'playing' | 'paused' | 'gameover'
  let mode = 'sprint2m'; // 'sprint2m' | 'endless'
  let board = createEmptyBoard();
  let bag = [];
  let nextQueue = [];
  let holdType = null;
  let holdUsed = false;
  let active = null; // { type, rot, x, y }

  let score = 0;
  let lines = 0;
  let level = 1;
  let combo = -1; // 連続消去数（1回目で0、2連続で1 REN）
  let maxCombo = 0;
  let quadCount = 0;
  let b2bActive = false;
  let timeLeft = SPRINT_DURATION;
  let elapsedTime = 0;

  let fallTimer = 0;
  let lockTimer = 0;
  let lockResets = 0;
  let isGrounded = false;
  let lastActionWasRotate = false;

  // ライン消去演出状態
  let clearingRows = [];
  let clearTimer = 0;

  // Juice エフェクト
  let particles = [];
  let trails = []; // ハードドロップ光の筋
  let floatTexts = [];
  let shakeTime = 0;
  let shakePower = 0;
  let boardBounceY = 0;

  // 入力状態（DAS / ARR）
  const heldDirs = { left: false, right: false, down: false };
  let moveDir = 0; // -1 | 0 | 1
  let dasTimer = 0;
  let arrTimer = 0;
  let softDropTimer = 0;

  // ポインタースワイプ状態
  let swipeState = null;

  // ライフサイクル管理
  let rafId = 0;
  let lastTs = 0;
  let destroyed = false;
  const cleanups = [];

  // サウンド安全ラッパー
  function playSfx(name) {
    try {
      if (ctx && ctx.sound && typeof ctx.sound.play === 'function') {
        ctx.sound.play(name);
      }
    } catch (_) { /* ignore */ }
  }

  function getBestScore() {
    try {
      return (ctx && ctx.score && typeof ctx.score.getBest === 'function')
        ? (ctx.score.getBest(GAME_ID) || 0)
        : 0;
    } catch (_) {
      return 0;
    }
  }

  // ============================================================================
  // DOM構築
  // ============================================================================
  container.innerHTML = `
    <div class="bdr-root">
      <header class="bdr-header">
        <div class="bdr-brand">
          <span class="bdr-brand-emoji">🧱</span>
          <span class="bdr-brand-title">爆速コンボ・ブロック</span>
          <span class="bdr-mode-pill" data-el="modePill">⏱️ 2分間</span>
        </div>
        <div class="bdr-header-actions">
          <div class="bdr-best-chip">🏆 <span data-el="bestScore">0</span></div>
          <button type="button" class="bdr-icon-btn" data-action="mute" title="サウンド切替">🔊</button>
          <button type="button" class="bdr-icon-btn" data-action="pause" title="ポーズ (P)">⏸</button>
          <button type="button" class="bdr-icon-btn" data-action="exit" title="ゲーム一覧へ戻る">✕</button>
        </div>
      </header>

      <main class="bdr-main">
        <div class="bdr-stage">
          <!-- 左サイドパネル: HOLD & ステータス -->
          <aside class="bdr-side">
            <div class="bdr-panel bdr-hold-panel" data-el="holdPanel">
              <div class="bdr-panel-label">HOLD</div>
              <canvas class="bdr-preview-canvas" data-el="holdCanvas" width="96" height="72"></canvas>
            </div>
            <div class="bdr-panel">
              <div class="bdr-stat-box">
                <div class="bdr-stat-item">
                  <span class="bdr-stat-k" data-el="timeLabel">TIME</span>
                  <span class="bdr-stat-v" data-el="timeVal">2:00</span>
                </div>
                <div class="bdr-stat-item">
                  <span class="bdr-stat-k">LEVEL</span>
                  <span class="bdr-stat-v" data-el="levelVal">1</span>
                </div>
                <div class="bdr-stat-item">
                  <span class="bdr-stat-k">LINES</span>
                  <span class="bdr-stat-v" data-el="linesVal">0</span>
                </div>
              </div>
            </div>
            <div class="bdr-combo-badge bdr-hidden" data-el="comboBadge">🔥 2 REN!</div>
          </aside>

          <!-- 中央: 10x20 ゲーム盤面 -->
          <div class="bdr-board-wrap">
            <div class="bdr-board-frame" data-el="boardFrame">
              <canvas class="bdr-board-canvas" data-el="boardCanvas" width="${BOARD_W}" height="${BOARD_H}"></canvas>
            </div>
          </div>

          <!-- 右サイドパネル: SCORE & NEXT 3 -->
          <aside class="bdr-side">
            <div class="bdr-panel">
              <div class="bdr-panel-label">SCORE</div>
              <div class="bdr-stat-v bdr-score-v" data-el="scoreVal">0</div>
            </div>
            <div class="bdr-panel">
              <div class="bdr-panel-label">NEXT</div>
              <canvas class="bdr-preview-canvas" data-el="nextCanvas" width="96" height="216"></canvas>
            </div>
            <div class="bdr-keys-hint">
              <b>←→</b> 移動 / <b>↓</b> 落下<br>
              <b>↑・X</b> 右回転 / <b>Z</b> 左回転<br>
              <b>Space</b> 即落下<br>
              <b>C・Shift</b> HOLD / <b>P</b> 停止
            </div>
          </aside>
        </div>

        <!-- 専用タッチコントローラー（PC・スマホ両対応） -->
        <div class="bdr-controls" data-el="touchControls">
          <div class="bdr-ctrl-group">
            <button type="button" class="bdr-ctrl-btn" data-pad="left" aria-label="左へ移動">
              <span>◀</span><span class="bdr-btn-sub">ひだり</span>
            </button>
            <button type="button" class="bdr-ctrl-btn" data-pad="down" aria-label="下へ落とす">
              <span>⬇</span><span class="bdr-btn-sub">した</span>
            </button>
            <button type="button" class="bdr-ctrl-btn" data-pad="right" aria-label="右へ移動">
              <span>▶</span><span class="bdr-btn-sub">みぎ</span>
            </button>
          </div>
          <div class="bdr-ctrl-group">
            <button type="button" class="bdr-ctrl-btn bdr-btn-hold" data-pad="hold" aria-label="ホールド">
              <span>📦</span><span class="bdr-btn-sub">HOLD</span>
            </button>
            <button type="button" class="bdr-ctrl-btn bdr-btn-rotate" data-pad="rotate" aria-label="回転">
              <span>↻</span><span class="bdr-btn-sub">回転</span>
            </button>
            <button type="button" class="bdr-ctrl-btn bdr-btn-drop" data-pad="drop" aria-label="ハードドロップ">
              <span>⏬</span><span class="bdr-btn-sub">落下</span>
            </button>
          </div>
        </div>

        <!-- タイトル / モード選択オーバーレイ -->
        <div class="bdr-overlay" data-el="titleOverlay">
          <div class="bdr-card">
            <div class="bdr-hero-emoji">🧱✨</div>
            <h2 class="bdr-card-title">爆速コンボ・ブロック</h2>
            <p class="bdr-card-sub">
              ゴースト＆HOLD＆7-bag搭載！<br>
              連続ライン消し（REN）と4ライン同時消し（QUAD!）で爆速スコアを狙おう！
            </p>
            <div class="bdr-mode-grid">
              <button type="button" class="bdr-mode-btn bdr-mode-primary" data-start="sprint2m">
                <span class="bdr-mode-btn-title">⏱️ 2分間スコアアタック</span>
                <span class="bdr-mode-btn-desc">120秒でハイスコア勝負！サクッと遊べる定番モード</span>
              </button>
              <button type="button" class="bdr-mode-btn" data-start="endless">
                <span class="bdr-mode-btn-title">♾️ エンドレスモード</span>
                <span class="bdr-mode-btn-desc">10ラインごとにレベルUP！限界スピードに挑戦</span>
              </button>
            </div>
            <div class="bdr-tips-box">
              💡 <b>操作方法</b>：PCは矢印＋Space（CでHOLD）、スマホは下のボタンまたは盤面スワイプ＆タップ回転でサクサク遊べるよ！
            </div>
          </div>
        </div>

        <!-- ポーズオーバーレイ -->
        <div class="bdr-overlay bdr-hidden" data-el="pauseOverlay">
          <div class="bdr-card">
            <div class="bdr-hero-emoji">⏸️</div>
            <h2 class="bdr-card-title">いちじ停止中</h2>
            <p class="bdr-card-sub">深呼吸してつぎの一手を考えよう！</p>
            <div class="bdr-action-stack">
              <button type="button" class="bdr-btn-primary" data-action="resume">▶ ゲームを再開</button>
              <button type="button" class="bdr-btn-secondary" data-action="restart">🔄 はじめからやり直す</button>
              <button type="button" class="bdr-btn-secondary" data-action="toTitle">🏠 モード選択へ</button>
            </div>
          </div>
        </div>

        <!-- リザルトオーバーレイ -->
        <div class="bdr-overlay bdr-hidden" data-el="resultOverlay">
          <div class="bdr-card">
            <div class="bdr-rank-wrap" data-el="resRank">A</div>
            <div><span class="bdr-new-record bdr-hidden" data-el="resNewRecord">🎉 今月の新記録！</span></div>
            <h2 class="bdr-card-title" data-el="resTitle">フィニッシュ！</h2>
            <div class="bdr-result-score" data-el="resScore">0</div>
            <div class="bdr-result-grid">
              <div class="bdr-result-cell">
                <div class="bdr-result-cell-k">消去ライン</div>
                <div class="bdr-result-cell-v" data-el="resLines">0</div>
              </div>
              <div class="bdr-result-cell">
                <div class="bdr-result-cell-k">最大コンボ</div>
                <div class="bdr-result-cell-v" data-el="resCombo">0</div>
              </div>
              <div class="bdr-result-cell">
                <div class="bdr-result-cell-k">QUAD回数</div>
                <div class="bdr-result-cell-v" data-el="resQuad">0</div>
              </div>
            </div>
            <div class="bdr-action-stack">
              <button type="button" class="bdr-btn-share" data-action="share">📋 結果をDiscord用にコピー</button>
              <button type="button" class="bdr-btn-primary" data-action="restart">🔄 もういちど遊ぶ</button>
              <button type="button" class="bdr-btn-secondary" data-action="toTitle">🏠 モード選択へ</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  `;

  // DOM要素取得
  const q = (sel) => container.querySelector(sel);
  const elBoardCanvas = q('[data-el="boardCanvas"]');
  const elBoardFrame = q('[data-el="boardFrame"]');
  const elHoldCanvas = q('[data-el="holdCanvas"]');
  const elHoldPanel = q('[data-el="holdPanel"]');
  const elNextCanvas = q('[data-el="nextCanvas"]');
  const elScoreVal = q('[data-el="scoreVal"]');
  const elLinesVal = q('[data-el="linesVal"]');
  const elLevelVal = q('[data-el="levelVal"]');
  const elTimeLabel = q('[data-el="timeLabel"]');
  const elTimeVal = q('[data-el="timeVal"]');
  const elModePill = q('[data-el="modePill"]');
  const elBestScore = q('[data-el="bestScore"]');
  const elComboBadge = q('[data-el="comboBadge"]');
  const elMuteBtn = q('[data-action="mute"]');

  const elTitleOverlay = q('[data-el="titleOverlay"]');
  const elPauseOverlay = q('[data-el="pauseOverlay"]');
  const elResultOverlay = q('[data-el="resultOverlay"]');

  const elResRank = q('[data-el="resRank"]');
  const elResNewRecord = q('[data-el="resNewRecord"]');
  const elResTitle = q('[data-el="resTitle"]');
  const elResScore = q('[data-el="resScore"]');
  const elResLines = q('[data-el="resLines"]');
  const elResCombo = q('[data-el="resCombo"]');
  const elResQuad = q('[data-el="resQuad"]');
  const elShareBtn = q('[data-action="share"]');

  const bCtx = elBoardCanvas.getContext('2d');
  const hCtx = elHoldCanvas.getContext('2d');
  const nCtx = elNextCanvas.getContext('2d');

  // 初期ベストスコア・ミュート状態反映
  elBestScore.textContent = getBestScore().toLocaleString();
  function syncMuteIcon() {
    try {
      const muted = ctx && ctx.sound && typeof ctx.sound.isMuted === 'function' ? ctx.sound.isMuted() : false;
      elMuteBtn.textContent = muted ? '🔇' : '🔊';
    } catch (_) { /* ignore */ }
  }
  syncMuteIcon();

  // ============================================================================
  // 7-bag & ピース操作ロジック
  // ============================================================================
  function refillQueue() {
    while (nextQueue.length < 7) {
      if (bag.length === 0) bag = shuffleBag();
      nextQueue.push(bag.pop());
    }
  }

  function getPieceCells(type, rot, px, py) {
    return SHAPES[type][rot].map(([dx, dy]) => [px + dx, py + dy]);
  }

  function canPlace(type, rot, px, py) {
    const cells = getPieceCells(type, rot, px, py);
    for (const [cx, cy] of cells) {
      if (cx < 0 || cx >= COLS || cy >= TOTAL_ROWS) return false;
      if (cy >= 0 && board[cy][cx] !== null) return false;
    }
    return true;
  }

  function spawnPiece(forcedType = null) {
    refillQueue();
    const type = forcedType || nextQueue.shift();
    refillQueue();
    const startX = 3;
    const startY = 0; // バッファ行の上端（可視行の直上）
    active = { type, rot: 0, x: startX, y: startY };
    fallTimer = 0;
    lockTimer = 0;
    lockResets = 0;
    isGrounded = false;
    lastActionWasRotate = false;

    // 1マス下に落とせるなら見やすい位置にスポーン
    if (canPlace(type, 0, startX, startY + 1)) {
      active.y = startY + 1;
    }

    if (!canPlace(active.type, active.rot, active.x, active.y)) {
      active = null;
      finishGame('topped');
      return;
    }

    checkGrounded();
    renderPreviews();
  }

  function checkGrounded() {
    if (!active) return;
    const groundedNow = !canPlace(active.type, active.rot, active.x, active.y + 1);
    if (groundedNow && !isGrounded) {
      isGrounded = true;
      lockTimer = 0;
    } else if (!groundedNow) {
      isGrounded = false;
      lockTimer = 0;
    }
  }

  function resetLockIfGrounded() {
    if (isGrounded && lockResets < MAX_LOCK_RESETS) {
      lockTimer = 0;
      lockResets++;
    }
  }

  function moveHorizontal(dx) {
    if (state !== 'playing' || !active || clearingRows.length > 0) return false;
    if (canPlace(active.type, active.rot, active.x + dx, active.y)) {
      active.x += dx;
      lastActionWasRotate = false;
      checkGrounded();
      resetLockIfGrounded();
      playSfx('move');
      return true;
    }
    return false;
  }

  function rotatePiece(dir) {
    // dir: 1 = 右回転, -1 = 左回転
    if (state !== 'playing' || !active || clearingRows.length > 0) return false;
    const fromRot = active.rot;
    const toRot = (fromRot + dir + 4) % 4;

    if (active.type === 'O') {
      active.rot = toRot;
      playSfx('click');
      return true;
    }

    const kickTable = active.type === 'I' ? KICKS_I : KICKS_JLSTZ;
    const key = `${fromRot}>${toRot}`;
    const kicks = kickTable[key] || [[0, 0]];

    for (const [kx, ky] of kicks) {
      if (canPlace(active.type, toRot, active.x + kx, active.y + ky)) {
        active.x += kx;
        active.y += ky;
        active.rot = toRot;
        lastActionWasRotate = true;
        checkGrounded();
        resetLockIfGrounded();
        playSfx('click');
        return true;
      }
    }
    return false;
  }

  function softDropStep() {
    if (state !== 'playing' || !active || clearingRows.length > 0) return false;
    if (canPlace(active.type, active.rot, active.x, active.y + 1)) {
      active.y += 1;
      score += 1;
      fallTimer = 0;
      lastActionWasRotate = false;
      checkGrounded();
      updateHud();
      return true;
    }
    return false;
  }

  function getGhostY() {
    if (!active) return 0;
    let gy = active.y;
    while (canPlace(active.type, active.rot, active.x, gy + 1)) {
      gy++;
    }
    return gy;
  }

  function hardDrop() {
    if (state !== 'playing' || !active || clearingRows.length > 0) return;
    const startY = active.y;
    const ghostY = getGhostY();
    const dropDist = ghostY - startY;

    // 光のスピードライン生成
    if (dropDist > 0) {
      const cells = getPieceCells(active.type, active.rot, active.x, startY);
      const pal = PIECE_COLORS[active.type];
      for (const [cx, cy] of cells) {
        const topY = Math.max(0, (cy - HIDDEN_ROWS) * CELL_SIZE);
        const botY = (cy + dropDist - HIDDEN_ROWS + 1) * CELL_SIZE;
        if (botY > 0) {
          trails.push({
            x: cx * CELL_SIZE + 3,
            y: topY,
            w: CELL_SIZE - 6,
            h: Math.max(8, botY - topY),
            color: pal.fill,
            life: 0.16,
            maxLife: 0.16,
          });
        }
      }
      score += dropDist * 2;
      lastActionWasRotate = false;
    }

    active.y = ghostY;
    boardBounceY = 4.5;
    spawnLandingDust(active);
    playSfx('drop');
    lockActivePiece();
  }

  function doHold() {
    if (state !== 'playing' || !active || holdUsed || clearingRows.length > 0) return;
    const currentType = active.type;
    holdUsed = true;
    if (holdType === null) {
      holdType = currentType;
      spawnPiece();
    } else {
      const swapType = holdType;
      holdType = currentType;
      spawnPiece(swapType);
    }
    playSfx('click');
    updateHoldStyle();
    renderPreviews();
  }

  // 簡易 T-Spin 判定（Tミノで直前操作が回転かつ4隅のうち3隅以上が埋まっている）
  function isTSpin(piece) {
    if (!piece || piece.type !== 'T' || !lastActionWasRotate) return false;
    const cx = piece.x + 1;
    const cy = piece.y + 1;
    const corners = [
      [cx - 1, cy - 1],
      [cx + 1, cy - 1],
      [cx - 1, cy + 1],
      [cx + 1, cy + 1],
    ];
    let blocked = 0;
    for (const [x, y] of corners) {
      if (x < 0 || x >= COLS || y >= TOTAL_ROWS || (y >= 0 && board[y][x] !== null)) {
        blocked++;
      }
    }
    return blocked >= 3;
  }

  function lockActivePiece() {
    if (!active) return;
    const tSpin = isTSpin(active);
    const cells = getPieceCells(active.type, active.rot, active.x, active.y);
    let allAboveVisible = true;
    for (const [cx, cy] of cells) {
      if (cy >= HIDDEN_ROWS) allAboveVisible = false;
      if (cy >= 0 && cy < TOTAL_ROWS && cx >= 0 && cx < COLS) {
        board[cy][cx] = active.type;
      }
    }

    const lockedCenterX = (active.x + 1.5) * CELL_SIZE;
    const lockedCenterY = Math.max(40, (active.y - HIDDEN_ROWS + 1) * CELL_SIZE);
    active = null;
    holdUsed = false;
    updateHoldStyle();

    if (allAboveVisible) {
      finishGame('topped');
      return;
    }

    // 揃った行を検出
    const fullRows = [];
    for (let r = 0; r < TOTAL_ROWS; r++) {
      if (board[r].every((cell) => cell !== null)) {
        fullRows.push(r);
      }
    }

    if (fullRows.length > 0) {
      clearingRows = fullRows;
      clearTimer = CLEAR_ANIM_DURATION;
      applyLineClearScore(fullRows.length, tSpin, lockedCenterX, lockedCenterY);
      spawnLineClearParticles(fullRows, fullRows.length >= 4);
    } else {
      combo = -1;
      updateComboBadge();
      updateHud();
      spawnPiece();
    }
  }

  function applyLineClearScore(count, tSpin, fx, fy) {
    combo += 1;
    if (combo > maxCombo) maxCombo = combo;

    const isQuad = count === 4;
    if (isQuad) quadCount += 1;

    const baseTable = [0, 100, 300, 500, 800];
    let gained = (baseTable[count] || 800) * level;
    let label = ['', 'SINGLE!', 'DOUBLE!', 'TRIPLE!', 'QUAD!!'][count] || 'QUAD!!';
    let textColor = '#4f46e5';

    if (tSpin) {
      gained = Math.round(gained * 1.6) + 200 * level;
      label = `T-SPIN ${label}`;
      textColor = '#9333ea';
    }

    // Back-to-Back ボーナス
    const difficultClear = isQuad || tSpin;
    if (difficultClear && b2bActive) {
      gained = Math.round(gained * 1.5);
      label = `B2B ${label}`;
    }
    b2bActive = difficultClear;

    // 連続コンボ（REN）ボーナス
    if (combo >= 1) {
      const renBonus = 50 * combo * level;
      gained += renBonus;
    }

    score += gained;
    lines += count;

    // レベルアップ判定（10ラインごと）
    const nextLevel = Math.floor(lines / 10) + 1;
    const leveledUp = nextLevel > level;
    level = nextLevel;

    // 演出・効果音
    if (isQuad) {
      triggerShake(10, 0.28);
      textColor = '#f97316';
      playSfx('fanfare');
    } else if (combo >= 2 || tSpin) {
      triggerShake(6, 0.2);
      textColor = '#ec4899';
      playSfx('powerup');
    } else {
      triggerShake(3, 0.12);
      playSfx('correct');
    }

    addFloatText(label, fx, fy - 10, textColor, isQuad ? 24 : 18);
    addFloatText(`+${gained.toLocaleString()}`, fx, fy + 16, '#0f172a', 15);
    if (combo >= 1) {
      addFloatText(`🔥 ${combo} REN!`, BOARD_W / 2, Math.max(66, fy - 38), '#ea580c', 17);
    }
    if (leveledUp) {
      addFloatText(`⬆ LEVEL ${level}!`, BOARD_W / 2, BOARD_H * 0.36, '#10b981', 20);
      playSfx('powerup');
    }

    updateComboBadge();
    updateHud();
  }

  function completeLineClear() {
    const rowSet = new Set(clearingRows);
    const remaining = board.filter((_, idx) => !rowSet.has(idx));
    while (remaining.length < TOTAL_ROWS) {
      remaining.unshift(Array(COLS).fill(null));
    }
    board = remaining;
    clearingRows = [];

    // パーフェクトクリア（盤面全消し）判定
    const isAllClear = board.every((row) => row.every((cell) => cell === null));
    if (isAllClear) {
      const bonus = 2000 * level;
      score += bonus;
      triggerShake(11, 0.32);
      addFloatText('🌈 ALL CLEAR!!', BOARD_W / 2, BOARD_H * 0.44, '#6366f1', 25);
      addFloatText(`+${bonus.toLocaleString()}`, BOARD_W / 2, BOARD_H * 0.51, '#f59e0b', 20);
      spawnCelebrationBurst();
      playSfx('fanfare');
      updateHud();
    }

    spawnPiece();
  }

  // ============================================================================
  // パーティクル＆画面エフェクト
  // ============================================================================
  function triggerShake(power, duration) {
    shakePower = Math.max(shakePower, power);
    shakeTime = Math.max(shakeTime, duration);
  }

  function addFloatText(text, x, y, color, size = 18) {
    const clampedX = Math.max(58, Math.min(BOARD_W - 58, x));
    const clampedY = Math.max(36, Math.min(BOARD_H - 36, y));
    floatTexts.push({
      text,
      x: clampedX,
      y: clampedY,
      color,
      size,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  function spawnLandingDust(piece) {
    const cells = getPieceCells(piece.type, piece.rot, piece.x, piece.y);
    const pal = PIECE_COLORS[piece.type];
    for (const [cx, cy] of cells) {
      const py = (cy - HIDDEN_ROWS + 1) * CELL_SIZE;
      if (py < 0) continue;
      for (let i = 0; i < 2; i++) {
        particles.push({
          x: (cx + 0.5) * CELL_SIZE + (Math.random() - 0.5) * 18,
          y: py,
          vx: (Math.random() - 0.5) * 90,
          vy: -Math.random() * 60 - 20,
          size: 3 + Math.random() * 3,
          color: pal.fill,
          life: 0.28 + Math.random() * 0.14,
          maxLife: 0.42,
          gravity: 240,
        });
      }
    }
  }

  function spawnLineClearParticles(rows, isQuad) {
    const countPerCell = isQuad ? 5 : 3;
    for (const r of rows) {
      const py = (r - HIDDEN_ROWS + 0.5) * CELL_SIZE;
      for (let c = 0; c < COLS; c++) {
        const type = board[r][c] || 'I';
        const pal = PIECE_COLORS[type];
        const px = (c + 0.5) * CELL_SIZE;
        for (let i = 0; i < countPerCell; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (isQuad ? 140 : 90) + Math.random() * 140;
          particles.push({
            x: px,
            y: py,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 60,
            size: (isQuad ? 5 : 4) + Math.random() * 4,
            color: i % 3 === 0 ? '#ffffff' : pal.fill,
            life: 0.45 + Math.random() * 0.35,
            maxLife: 0.8,
            gravity: 340,
          });
        }
      }
    }
  }

  function spawnCelebrationBurst() {
    const colors = ['#06b6d4', '#facc15', '#8b5cf6', '#10b981', '#f43f5e', '#f97316'];
    for (let i = 0; i < 42; i++) {
      const angle = (Math.PI * 2 * i) / 42 + Math.random() * 0.2;
      const speed = 110 + Math.random() * 200;
      particles.push({
        x: BOARD_W / 2,
        y: BOARD_H * 0.48,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 5 + Math.random() * 4,
        color: colors[i % colors.length],
        life: 0.7 + Math.random() * 0.4,
        maxLife: 1.1,
        gravity: 260,
      });
    }
  }

  // ============================================================================
  // UI 更新
  // ============================================================================
  function updateHud() {
    elScoreVal.textContent = score.toLocaleString();
    elLinesVal.textContent = String(lines);
    elLevelVal.textContent = String(level);

    if (mode === 'sprint2m') {
      elTimeLabel.textContent = 'TIME';
      elTimeVal.textContent = formatTime(timeLeft);
      elTimeVal.classList.toggle('bdr-timer-warn', state === 'playing' && timeLeft <= 15);
    } else {
      elTimeLabel.textContent = 'ELAPSED';
      elTimeVal.textContent = formatTime(elapsedTime);
      elTimeVal.classList.remove('bdr-timer-warn');
    }

    // 危険ライン判定（可視上部4行にブロックがあるか）
    let danger = false;
    for (let r = HIDDEN_ROWS; r < HIDDEN_ROWS + 4; r++) {
      if (board[r].some((cell) => cell !== null)) {
        danger = true;
        break;
      }
    }
    elBoardFrame.classList.toggle('bdr-danger', state === 'playing' && danger);
  }

  function updateHoldStyle() {
    elHoldPanel.classList.toggle('bdr-hold-used', holdUsed);
  }

  function updateComboBadge() {
    if (combo >= 1) {
      elComboBadge.textContent = `🔥 ${combo} REN!`;
      elComboBadge.classList.remove('bdr-hidden');
    } else {
      elComboBadge.classList.add('bdr-hidden');
    }
  }

  function drawMiniPiece(context, type, centerX, centerY, cellSize) {
    if (!type) return;
    const cells = SHAPES[type][0];
    let minX = 99;
    let maxX = -99;
    let minY = 99;
    let maxY = -99;
    for (const [x, y] of cells) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const w = (maxX - minX + 1) * cellSize;
    const h = (maxY - minY + 1) * cellSize;
    const ox = centerX - w / 2 - minX * cellSize;
    const oy = centerY - h / 2 - minY * cellSize;
    for (const [x, y] of cells) {
      drawGlossyBlock(context, ox + x * cellSize, oy + y * cellSize, cellSize, type);
    }
  }

  function renderPreviews() {
    // HOLD Canvas
    hCtx.clearRect(0, 0, elHoldCanvas.width, elHoldCanvas.height);
    if (holdType) {
      drawMiniPiece(hCtx, holdType, elHoldCanvas.width / 2, elHoldCanvas.height / 2, 18);
    } else {
      hCtx.fillStyle = '#94a3b8';
      hCtx.font = '700 11px sans-serif';
      hCtx.textAlign = 'center';
      hCtx.textBaseline = 'middle';
      hCtx.fillText('EMPTY', elHoldCanvas.width / 2, elHoldCanvas.height / 2);
    }

    // NEXT 3 Canvas
    nCtx.clearRect(0, 0, elNextCanvas.width, elNextCanvas.height);
    const slotH = elNextCanvas.height / 3;
    for (let i = 0; i < 3; i++) {
      const type = nextQueue[i];
      if (i > 0) {
        nCtx.strokeStyle = '#e2e8f0';
        nCtx.lineWidth = 1;
        nCtx.beginPath();
        nCtx.moveTo(10, i * slotH);
        nCtx.lineTo(elNextCanvas.width - 10, i * slotH);
        nCtx.stroke();
      }
      if (type) {
        drawMiniPiece(nCtx, type, elNextCanvas.width / 2, i * slotH + slotH / 2, i === 0 ? 19 : 16);
      }
    }
  }

  // ============================================================================
  // ゲーム進行制御
  // ============================================================================
  function startGame(selectedMode) {
    mode = selectedMode || mode;
    board = createEmptyBoard();
    bag = [];
    nextQueue = [];
    holdType = null;
    holdUsed = false;
    active = null;

    score = 0;
    lines = 0;
    level = 1;
    combo = -1;
    maxCombo = 0;
    quadCount = 0;
    b2bActive = false;
    timeLeft = SPRINT_DURATION;
    elapsedTime = 0;

    fallTimer = 0;
    lockTimer = 0;
    lockResets = 0;
    isGrounded = false;
    clearingRows = [];
    clearTimer = 0;

    particles = [];
    trails = [];
    floatTexts = [];
    shakeTime = 0;
    shakePower = 0;
    boardBounceY = 0;

    heldDirs.left = false;
    heldDirs.right = false;
    heldDirs.down = false;
    moveDir = 0;

    elModePill.textContent = mode === 'sprint2m' ? '⏱️ 2分間' : '♾️ エンドレス';
    elTitleOverlay.classList.add('bdr-hidden');
    elPauseOverlay.classList.add('bdr-hidden');
    elResultOverlay.classList.add('bdr-hidden');
    elShareBtn.textContent = '📋 結果をDiscord用にコピー';

    state = 'playing';
    updateHoldStyle();
    updateComboBadge();
    spawnPiece();
    updateHud();
    playSfx('click');
  }

  function togglePause() {
    if (state === 'playing') {
      state = 'paused';
      elPauseOverlay.classList.remove('bdr-hidden');
      playSfx('click');
    } else if (state === 'paused') {
      state = 'playing';
      lastTs = performance.now();
      elPauseOverlay.classList.add('bdr-hidden');
      playSfx('click');
    }
  }

  function showTitle() {
    state = 'title';
    elTitleOverlay.classList.remove('bdr-hidden');
    elPauseOverlay.classList.add('bdr-hidden');
    elResultOverlay.classList.add('bdr-hidden');
    elBoardFrame.classList.remove('bdr-danger');
  }

  function finishGame(reason) {
    if (state === 'gameover') return;
    state = 'gameover';
    elBoardFrame.classList.remove('bdr-danger');

    // スコア送信
    let isNewRecord = false;
    try {
      if (ctx && ctx.score && typeof ctx.score.submit === 'function') {
        const res = ctx.score.submit(GAME_ID, score);
        if (res && res.isNewRecord) isNewRecord = true;
        if (res && typeof res.best === 'number') {
          elBestScore.textContent = res.best.toLocaleString();
        }
      }
    } catch (_) { /* ignore */ }

    const rankInfo = getRank(score);
    elResRank.textContent = rankInfo.rank;
    elResRank.style.color = rankInfo.color;
    elResRank.style.background = rankInfo.bg;
    elResNewRecord.classList.toggle('bdr-hidden', !isNewRecord);

    if (reason === 'timeup') {
      elResTitle.textContent = '⏱️ TIME UP！おつかれさま！';
      playSfx(score >= 6000 ? 'fanfare' : 'win');
    } else {
      elResTitle.textContent = rankInfo.label;
      playSfx(isNewRecord ? 'win' : 'lose');
    }

    elResScore.textContent = `${score.toLocaleString()} pts`;
    elResLines.textContent = String(lines);
    elResCombo.textContent = `${maxCombo} REN`;
    elResQuad.textContent = String(quadCount);
    elShareBtn.textContent = '📋 結果をDiscord用にコピー';
    elResultOverlay.classList.remove('bdr-hidden');
  }

  // ============================================================================
  // 更新＆描画ループ
  // ============================================================================
  function update(dt) {
    // エフェクト更新（ポーズ中でも止めるがゲームオーバー後も余韻を描画）
    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      if (shakeTime === 0) shakePower = 0;
    }
    if (boardBounceY > 0.05) {
      boardBounceY *= Math.pow(0.001, dt);
    } else {
      boardBounceY = 0;
    }

    for (let i = trails.length - 1; i >= 0; i--) {
      trails[i].life -= dt;
      if (trails[i].life <= 0) trails.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.life -= dt;
      ft.y -= 34 * dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }

    if (state !== 'playing') return;

    // タイマー進行
    elapsedTime += dt;
    if (mode === 'sprint2m') {
      timeLeft -= dt;
      if (timeLeft <= 0) {
        timeLeft = 0;
        updateHud();
        finishGame('timeup');
        return;
      }
    }
    updateHud();

    // ライン消去アニメーション中
    if (clearingRows.length > 0) {
      clearTimer -= dt;
      if (clearTimer <= 0) {
        completeLineClear();
      }
      return;
    }

    // 左右DAS/ARR入力処理
    const desiredDir = (heldDirs.right ? 1 : 0) - (heldDirs.left ? 1 : 0);
    if (desiredDir !== moveDir) {
      moveDir = desiredDir;
      dasTimer = 0;
      arrTimer = 0;
    } else if (moveDir !== 0) {
      dasTimer += dt;
      if (dasTimer >= DAS_DELAY) {
        arrTimer += dt;
        while (arrTimer >= ARR_INTERVAL) {
          arrTimer -= ARR_INTERVAL;
          if (!moveHorizontal(moveDir)) break;
        }
      }
    }

    // ソフトドロップ長押し
    if (heldDirs.down) {
      softDropTimer += dt;
      while (softDropTimer >= SOFT_DROP_INTERVAL) {
        softDropTimer -= SOFT_DROP_INTERVAL;
        if (!softDropStep()) break;
      }
    } else {
      softDropTimer = 0;
    }

    if (!active) return;

    // 重力落下とロックディレイ
    const gravity = getGravityInterval(level);
    fallTimer += dt;
    while (fallTimer >= gravity) {
      fallTimer -= gravity;
      if (canPlace(active.type, active.rot, active.x, active.y + 1)) {
        active.y += 1;
        lastActionWasRotate = false;
        checkGrounded();
      } else {
        checkGrounded();
        break;
      }
    }

    if (isGrounded) {
      lockTimer += dt;
      if (lockTimer >= LOCK_DELAY) {
        playSfx('drop');
        lockActivePiece();
      }
    }
  }

  function renderBoard() {
    bCtx.save();
    bCtx.clearRect(0, 0, BOARD_W, BOARD_H);

    // 画面シェイク＆着地バウンス
    let ox = 0;
    let oy = boardBounceY;
    if (shakeTime > 0 && shakePower > 0) {
      ox += (Math.random() - 0.5) * shakePower * 2;
      oy += (Math.random() - 0.5) * shakePower * 2;
    }
    bCtx.translate(ox, oy);

    // 明るい盤面背景
    const bgGrad = bCtx.createLinearGradient(0, 0, 0, BOARD_H);
    bgGrad.addColorStop(0, '#ffffff');
    bgGrad.addColorStop(1, '#f1f5f9');
    bCtx.fillStyle = bgGrad;
    bCtx.fillRect(0, 0, BOARD_W, BOARD_H);

    // さわやかなグリッド線（10×20）
    bCtx.strokeStyle = 'rgba(99, 102, 241, 0.11)';
    bCtx.lineWidth = 1;
    bCtx.beginPath();
    for (let c = 1; c < COLS; c++) {
      const x = c * CELL_SIZE + 0.5;
      bCtx.moveTo(x, 0);
      bCtx.lineTo(x, BOARD_H);
    }
    for (let r = 1; r < VISIBLE_ROWS; r++) {
      const y = r * CELL_SIZE + 0.5;
      bCtx.moveTo(0, y);
      bCtx.lineTo(BOARD_W, y);
    }
    bCtx.stroke();

    // ハードドロップ光のトレイル
    for (const tr of trails) {
      const ratio = tr.life / tr.maxLife;
      const tGrad = bCtx.createLinearGradient(tr.x, tr.y, tr.x, tr.y + tr.h);
      tGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      tGrad.addColorStop(1, tr.color);
      bCtx.save();
      bCtx.globalAlpha = ratio * 0.42;
      bCtx.fillStyle = tGrad;
      bCtx.fillRect(tr.x, tr.y, tr.w, tr.h);
      bCtx.restore();
    }

    // 固定済みブロックの描画
    const clearSet = new Set(clearingRows);
    for (let r = HIDDEN_ROWS; r < TOTAL_ROWS; r++) {
      const py = (r - HIDDEN_ROWS) * CELL_SIZE;
      const isClearing = clearSet.has(r);
      for (let c = 0; c < COLS; c++) {
        const type = board[r][c];
        if (!type) continue;
        if (isClearing) {
          const progress = 1 - Math.max(0, clearTimer) / CLEAR_ANIM_DURATION;
          drawGlossyBlock(bCtx, c * CELL_SIZE, py, CELL_SIZE, type, 1 - progress * 0.5);
          bCtx.save();
          bCtx.fillStyle = `rgba(255, 255, 255, ${0.85 * (1 - progress * 0.3)})`;
          bCtx.fillRect(c * CELL_SIZE, py, CELL_SIZE, CELL_SIZE);
          bCtx.restore();
        } else {
          drawGlossyBlock(bCtx, c * CELL_SIZE, py, CELL_SIZE, type);
        }
      }
    }

    // ゴースト＆操作中テトリミノ
    if (active && clearingRows.length === 0) {
      const ghostY = getGhostY();
      if (ghostY > active.y) {
        const ghostCells = getPieceCells(active.type, active.rot, active.x, ghostY);
        for (const [cx, cy] of ghostCells) {
          if (cy >= HIDDEN_ROWS) {
            drawGhostBlock(bCtx, cx * CELL_SIZE, (cy - HIDDEN_ROWS) * CELL_SIZE, CELL_SIZE, active.type);
          }
        }
      }

      const activeCells = getPieceCells(active.type, active.rot, active.x, active.y);
      // ロック直前のほんのり明るさフィードバック
      const lockPulse = isGrounded ? 0.85 + Math.sin(lockTimer * 28) * 0.15 : 1;
      for (const [cx, cy] of activeCells) {
        if (cy >= HIDDEN_ROWS - 1) {
          drawGlossyBlock(bCtx, cx * CELL_SIZE, (cy - HIDDEN_ROWS) * CELL_SIZE, CELL_SIZE, active.type, lockPulse);
        }
      }
    }

    // パーティクル描画
    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      bCtx.save();
      bCtx.globalAlpha = alpha;
      bCtx.fillStyle = p.color;
      drawRoundedRect(bCtx, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size, 2);
      bCtx.fill();
      bCtx.restore();
    }

    // フローティングテキスト（QUAD! / REN! など）
    for (const ft of floatTexts) {
      const ratio = Math.max(0, ft.life / ft.maxLife);
      bCtx.save();
      bCtx.globalAlpha = Math.min(1, ratio * 1.4);
      bCtx.font = `900 ${ft.size}px 'Hiragino Kaku Gothic ProN', 'Segoe UI', sans-serif`;
      bCtx.textAlign = 'center';
      bCtx.textBaseline = 'middle';
      bCtx.lineWidth = 4;
      bCtx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      bCtx.strokeText(ft.text, ft.x, ft.y);
      bCtx.fillStyle = ft.color;
      bCtx.fillText(ft.text, ft.x, ft.y);
      bCtx.restore();
    }

    bCtx.restore();
  }

  function loop(ts) {
    if (destroyed) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    update(dt);
    renderBoard();
    rafId = requestAnimationFrame(loop);
  }

  // ============================================================================
  // イベントリスナー登録（キーボード・ボタン・タッチパッド・盤面スワイプ）
  // ============================================================================
  function addListener(target, type, handler, opts) {
    target.addEventListener(type, handler, opts);
    cleanups.push(() => target.removeEventListener(type, handler, opts));
  }

  // キーボード操作
  function onKeyDown(e) {
    if (state === 'title') {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        startGame('sprint2m');
      }
      return;
    }

    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (state === 'playing' || state === 'paused') {
        e.preventDefault();
        togglePause();
      }
      return;
    }

    if (state !== 'playing') return;

    const handledCodes = [
      'ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp',
      'Space', 'KeyA', 'KeyD', 'KeyS', 'KeyX', 'KeyZ', 'KeyC',
      'ShiftLeft', 'ShiftRight',
    ];
    if (handledCodes.includes(e.code)) {
      e.preventDefault();
    }

    if (e.repeat) return;

    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        heldDirs.left = true;
        moveHorizontal(-1);
        break;
      case 'ArrowRight':
      case 'KeyD':
        heldDirs.right = true;
        moveHorizontal(1);
        break;
      case 'ArrowDown':
      case 'KeyS':
        heldDirs.down = true;
        softDropStep();
        break;
      case 'ArrowUp':
      case 'KeyX':
        rotatePiece(1);
        break;
      case 'KeyZ':
        rotatePiece(-1);
        break;
      case 'Space':
        hardDrop();
        break;
      case 'KeyC':
      case 'ShiftLeft':
      case 'ShiftRight':
        doHold();
        break;
    }
  }

  function onKeyUp(e) {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        heldDirs.left = false;
        break;
      case 'ArrowRight':
      case 'KeyD':
        heldDirs.right = false;
        break;
      case 'ArrowDown':
      case 'KeyS':
        heldDirs.down = false;
        break;
    }
  }

  function onWindowBlur() {
    heldDirs.left = false;
    heldDirs.right = false;
    heldDirs.down = false;
  }

  addListener(window, 'keydown', onKeyDown);
  addListener(window, 'keyup', onKeyUp);
  addListener(window, 'blur', onWindowBlur);

  // 専用タッチパッドボタン（長押し対応）
  const padButtons = container.querySelectorAll('[data-pad]');
  padButtons.forEach((btn) => {
    const pad = btn.getAttribute('data-pad');

    const pressStart = (e) => {
      e.preventDefault();
      btn.classList.add('bdr-active');
      if (state !== 'playing') return;
      if (pad === 'left') {
        heldDirs.left = true;
        moveHorizontal(-1);
      } else if (pad === 'right') {
        heldDirs.right = true;
        moveHorizontal(1);
      } else if (pad === 'down') {
        heldDirs.down = true;
        softDropStep();
      } else if (pad === 'rotate') {
        rotatePiece(1);
      } else if (pad === 'drop') {
        hardDrop();
      } else if (pad === 'hold') {
        doHold();
      }
    };

    const pressEnd = (e) => {
      if (e) e.preventDefault();
      btn.classList.remove('bdr-active');
      if (pad === 'left') heldDirs.left = false;
      if (pad === 'right') heldDirs.right = false;
      if (pad === 'down') heldDirs.down = false;
    };

    addListener(btn, 'pointerdown', pressStart);
    addListener(btn, 'pointerup', pressEnd);
    addListener(btn, 'pointercancel', pressEnd);
    addListener(btn, 'pointerleave', pressEnd);
  });

  // 盤面スワイプ＆タップ操作
  addListener(elBoardCanvas, 'pointerdown', (e) => {
    if (state !== 'playing') return;
    e.preventDefault();
    const rect = elBoardCanvas.getBoundingClientRect();
    const cellPx = Math.max(18, rect.width / COLS);
    swipeState = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      startTime: performance.now(),
      cellPx,
      moved: false,
      droppedDownSteps: 0,
    };
    try { elBoardCanvas.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  });

  addListener(elBoardCanvas, 'pointermove', (e) => {
    if (!swipeState || e.pointerId !== swipeState.id || state !== 'playing') return;
    e.preventDefault();
    const dx = e.clientX - swipeState.lastX;
    const dy = e.clientY - swipeState.lastY;
    const stepX = swipeState.cellPx * 0.88;
    const stepY = swipeState.cellPx * 0.85;

    if (Math.abs(dx) >= stepX) {
      const steps = Math.trunc(dx / stepX);
      const dir = steps > 0 ? 1 : -1;
      for (let i = 0; i < Math.abs(steps); i++) {
        moveHorizontal(dir);
      }
      swipeState.lastX += steps * stepX;
      swipeState.moved = true;
    }

    if (dy >= stepY) {
      const steps = Math.trunc(dy / stepY);
      for (let i = 0; i < steps; i++) {
        softDropStep();
        swipeState.droppedDownSteps++;
      }
      swipeState.lastY += steps * stepY;
      swipeState.moved = true;
    }
  });

  function onBoardPointerEnd(e) {
    if (!swipeState || e.pointerId !== swipeState.id) return;
    const totalDx = e.clientX - swipeState.startX;
    const totalDy = e.clientY - swipeState.startY;
    const elapsed = performance.now() - swipeState.startTime;
    const wasMoved = swipeState.moved;
    const downSteps = swipeState.droppedDownSteps;
    swipeState = null;

    if (state !== 'playing') return;

    // 素早い下フリック → ハードドロップ
    if (totalDy > 54 && elapsed < 240 && Math.abs(totalDy) > Math.abs(totalDx) * 1.4 && downSteps <= 3) {
      hardDrop();
      return;
    }
    // 素早い上フリック → HOLD
    if (totalDy < -48 && elapsed < 260 && Math.abs(totalDy) > Math.abs(totalDx) * 1.4) {
      doHold();
      return;
    }
    // タップ → 右回転
    if (!wasMoved && Math.hypot(totalDx, totalDy) < 16 && elapsed < 280) {
      rotatePiece(1);
    }
  }

  addListener(elBoardCanvas, 'pointerup', onBoardPointerEnd);
  addListener(elBoardCanvas, 'pointercancel', () => { swipeState = null; });

  // UIボタン（モード選択・ヘッダー・リザルト・シェア）
  container.querySelectorAll('[data-start]').forEach((btn) => {
    addListener(btn, 'click', () => {
      startGame(btn.getAttribute('data-start'));
    });
  });

  addListener(elMuteBtn, 'click', () => {
    try {
      if (ctx && ctx.sound && typeof ctx.sound.toggleMute === 'function') {
        ctx.sound.toggleMute();
      }
    } catch (_) { /* ignore */ }
    syncMuteIcon();
  });

  addListener(q('[data-action="pause"]'), 'click', () => {
    if (state === 'playing' || state === 'paused') togglePause();
  });

  addListener(q('[data-action="exit"]'), 'click', () => {
    playSfx('click');
    if (ctx && typeof ctx.onExit === 'function') {
      ctx.onExit();
    }
  });

  addListener(q('[data-action="resume"]'), 'click', () => togglePause());

  container.querySelectorAll('[data-action="restart"]').forEach((btn) => {
    addListener(btn, 'click', () => startGame(mode));
  });

  container.querySelectorAll('[data-action="toTitle"]').forEach((btn) => {
    addListener(btn, 'click', () => {
      playSfx('click');
      showTitle();
    });
  });

  addListener(elShareBtn, 'click', async () => {
    const rankInfo = getRank(score);
    const modeLabel = mode === 'sprint2m' ? '⏱️ 2分間スコアアタック' : '♾️ エンドレスモード';
    let copied = false;
    try {
      if (ctx && ctx.share && typeof ctx.share.copyResult === 'function') {
        copied = await ctx.share.copyResult({
          gameTitle: meta.title,
          scoreText: `${score.toLocaleString()} pts`,
          rank: rankInfo.rank,
          extra: `${modeLabel} / ${lines}ライン消去 / 最大${maxCombo} REN / QUAD ${quadCount}回`,
        });
      }
    } catch (_) {
      copied = false;
    }
    elShareBtn.textContent = copied ? '✅ Discord用にコピーしました！' : '📋 コピー完了！';
    playSfx('correct');
  });

  // 初期描画＆ループ開始
  renderPreviews();
  updateHud();
  renderBoard();
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      for (const fn of cleanups) {
        try { fn(); } catch (_) { /* ignore */ }
      }
      cleanups.length = 0;
      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl && styleEl.parentNode) {
        styleEl.parentNode.removeChild(styleEl);
      }
      container.innerHTML = '';
    },
  };
}
