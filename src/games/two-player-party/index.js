/**
 * HackerGames アーケードゲーム
 * 28本目『1台で2人対戦！指相撲パーティー』
 *
 * タブレット1台で休み時間に即バトル！3つのミニ対戦ゲーム集
 * - 外部ライブラリ依存なし（Vanilla JS + Canvas 2D + Scoped CSS `tpp-`）
 * - 明るく元気な赤（1P）vs 青（2P）のパーティーデザイン（脱ネオン・ポップ＆クリーン）
 * - 「👥 2人で対戦（同一画面）」と「🤖 1人でCPUと対戦（3段階難易度）」をワンタップ切替
 * - 3つの白熱ミニゲーム収録：
 *   ① 🏒 スピード・エアホッケー（5点先取・マルチタッチ＆WASD/矢印両対応）
 *   ② ⚡ どきどき早押し対決（3本先取・フライング判定・反応速度ms計測）
 *   ③ 💪 爆速・押し合い連打バトル（10秒勝負・KOあり・マルチタッチ同時連打対応）
 * - 月間ハイスコア・Discord結果コピー・効果音・完全クリーンアップ対応
 */

export const meta = {
  id: 'two-player-party',
  title: '1台で2人対戦！指相撲パーティー',
  subtitle: 'タブレット1台で休み時間に即バトル！3つのミニ対戦ゲーム集',
  category: 'arcade',
  grade: ['all'],
  playTime: 'short',
  tags: ['2人対戦', 'パーティー', 'エアホッケー', '反射神経'],
  controls: '2P分割タッチ / WASD vs 矢印',
  accent: '#ef4444',
  emoji: '🥊',
  concierge: {
    isStudy: false,
    isAction: true,
    isThinking: false,
    isQuick: true,
  },
};

const STYLE_ID = 'tpp-styles';

const MINI_GAMES = [
  {
    id: 'hockey',
    num: '01',
    emoji: '🏒',
    title: 'スピード・エアホッケー',
    rule: '5点先取',
    desc: '指ドラッグやキーでパックを打ち合え！スマッシュでゴールを決めろ！',
    controls2p: 'タッチ分割 / 1P:WASD vs 2P:矢印',
    color: '#ef4444',
    bg: 'linear-gradient(135deg, #fff1f2 0%, #eff6ff 100%)',
  },
  {
    id: 'reaction',
    num: '02',
    emoji: '⚡',
    title: 'どきどき早押し対決',
    rule: '3本先取',
    desc: '「今だ！！🟢」に変わったら即タップ！フライングはお手つき！',
    controls2p: 'エリアタップ / 1P:Space vs 2P:Enter',
    color: '#f59e0b',
    bg: 'linear-gradient(135deg, #fefce8 0%, #ecfdf5 100%)',
  },
  {
    id: 'mash',
    num: '03',
    emoji: '💪',
    title: '爆速・押し合い連打バトル',
    rule: '10秒勝負',
    desc: 'ボタンを超連打して相手を押し切れ！KO決着も狙える爽快バトル！',
    controls2p: '同時連打 / 1P:A・Space vs 2P:L・Enter',
    color: '#2563eb',
    bg: 'linear-gradient(135deg, #eff6ff 0%, #fdf2f8 100%)',
  },
];

const CPU_LEVELS = [
  { id: 'easy', label: 'かんたん', emoji: '🐣' },
  { id: 'normal', label: 'ふつう', emoji: '🔥' },
  { id: 'hard', label: 'つよい', emoji: '👑' },
];

const STYLES = `
.tpp-root {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 540px;
  background: linear-gradient(160deg, #fff7ed 0%, #f8fafc 48%, #eff6ff 100%);
  color: #0f172a;
  font-family: 'Hiragino Kaku Gothic ProN', 'Yu Gothic', 'Noto Sans JP', system-ui, -apple-system, sans-serif;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  box-sizing: border-box;
}
.tpp-root *, .tpp-root *::before, .tpp-root *::after {
  box-sizing: border-box;
}

/* ===== トップバー ===== */
.tpp-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.92);
  border-bottom: 2px solid #e2e8f0;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
  z-index: 20;
  flex-shrink: 0;
}
.tpp-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.tpp-brand-badge {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: linear-gradient(135deg, #ef4444 0%, #f97316 50%, #2563eb 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  box-shadow: 0 3px 8px rgba(239, 68, 68, 0.25);
  flex-shrink: 0;
}
.tpp-brand-title {
  font-size: 16px;
  font-weight: 900;
  color: #0f172a;
  line-height: 1.15;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tpp-brand-sub {
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
}
.tpp-top-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.tpp-icon-btn {
  appearance: none;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 13px;
  font-weight: 800;
  padding: 6px 11px;
  border-radius: 10px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: transform 0.1s ease, background 0.15s ease, border-color 0.15s ease;
}
.tpp-icon-btn:hover {
  background: #f1f5f9;
  border-color: #94a3b8;
}
.tpp-icon-btn:active {
  transform: scale(0.95);
}

/* ===== メニュー画面 ===== */
.tpp-menu {
  flex: 1;
  overflow-y: auto;
  padding: 16px 14px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}
.tpp-menu-inner {
  width: 100%;
  max-width: 760px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* モード切替カード */
.tpp-mode-panel {
  background: #ffffff;
  border: 2px solid #e2e8f0;
  border-radius: 20px;
  padding: 12px;
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.tpp-mode-switch {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  background: #f1f5f9;
  padding: 5px;
  border-radius: 14px;
}
.tpp-mode-btn {
  appearance: none;
  border: 2px solid transparent;
  background: transparent;
  color: #475569;
  font-size: 14px;
  font-weight: 900;
  padding: 11px 10px;
  border-radius: 11px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.18s ease;
}
.tpp-mode-btn.is-active-2p {
  background: linear-gradient(135deg, #ef4444 0%, #f97316 50%, #2563eb 100%);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.28);
}
.tpp-mode-btn.is-active-cpu {
  background: linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.28);
}
.tpp-sub-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0 4px;
}
.tpp-cpu-levels {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.tpp-cpu-label {
  font-size: 12px;
  font-weight: 800;
  color: #475569;
}
.tpp-pill-btn {
  appearance: none;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #475569;
  font-size: 12px;
  font-weight: 800;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.15s ease;
}
.tpp-pill-btn.is-active {
  border-color: #2563eb;
  background: #eff6ff;
  color: #1d4ed8;
}
.tpp-stats-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 12px;
  font-weight: 800;
}
.tpp-stat-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 999px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  color: #334155;
}
.tpp-stat-chip.is-red {
  background: #fef2f2;
  border-color: #fecaca;
  color: #dc2626;
}
.tpp-stat-chip.is-blue {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #2563eb;
}
.tpp-stat-chip.is-gold {
  background: #fffbeb;
  border-color: #fde68a;
  color: #b45309;
}

/* ミニゲーム選択グリッド */
.tpp-game-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}
.tpp-game-card {
  position: relative;
  border: 2.5px solid #e2e8f0;
  border-radius: 20px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  cursor: pointer;
  text-align: left;
  background: #ffffff;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.06);
  transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
}
.tpp-game-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 26px rgba(15, 23, 42, 0.11);
  border-color: #ef4444;
}
.tpp-game-card:active {
  transform: translateY(0) scale(0.98);
}
.tpp-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.tpp-card-emoji {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: #ffffff;
  border: 2px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.06);
}
.tpp-card-rule {
  font-size: 12px;
  font-weight: 900;
  padding: 4px 10px;
  border-radius: 999px;
  background: #0f172a;
  color: #ffffff;
}
.tpp-card-title {
  font-size: 17px;
  font-weight: 900;
  color: #0f172a;
  line-height: 1.25;
}
.tpp-card-desc {
  font-size: 12.5px;
  font-weight: 600;
  color: #475569;
  line-height: 1.45;
  flex: 1;
}
.tpp-card-ctrl {
  font-size: 11px;
  font-weight: 800;
  color: #64748b;
  background: rgba(255, 255, 255, 0.85);
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 5px 8px;
}
.tpp-card-play {
  width: 100%;
  padding: 10px;
  border-radius: 12px;
  background: linear-gradient(135deg, #ef4444 0%, #f97316 100%);
  color: #ffffff;
  font-size: 14px;
  font-weight: 900;
  text-align: center;
  box-shadow: 0 4px 10px rgba(239, 68, 68, 0.25);
}

/* 遊び方バナー */
.tpp-tip-box {
  background: rgba(255, 255, 255, 0.88);
  border: 2px dashed #cbd5e1;
  border-radius: 16px;
  padding: 11px 14px;
  font-size: 12px;
  font-weight: 700;
  color: #475569;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}
.tpp-flip-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 800;
  color: #1e293b;
  cursor: pointer;
}

/* ===== ゲームプレイ共通ステージ ===== */
.tpp-stage {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  touch-action: none;
}

/* ===== ① エアホッケー ===== */
.tpp-hockey-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px 10px;
  gap: 6px;
  background: linear-gradient(180deg, #dbeafe 0%, #f8fafc 50%, #fee2e2 100%);
  overflow: hidden;
  touch-action: none;
}
.tpp-hockey-hud {
  width: 100%;
  max-width: 480px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(255, 255, 255, 0.94);
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  padding: 6px 12px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
  flex-shrink: 0;
}
.tpp-score-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 900;
  font-size: 14px;
}
.tpp-score-pill.p1 { color: #dc2626; }
.tpp-score-pill.p2 { color: #2563eb; }
.tpp-score-num {
  font-size: 22px;
  font-weight: 900;
  min-width: 24px;
  text-align: center;
}
.tpp-hockey-goal-tag {
  font-size: 11px;
  font-weight: 900;
  color: #64748b;
  background: #f1f5f9;
  padding: 4px 10px;
  border-radius: 999px;
}
.tpp-canvas-box {
  position: relative;
  flex: 1;
  width: 100%;
  max-width: 480px;
  min-height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: none;
}
.tpp-hockey-canvas {
  display: block;
  border-radius: 22px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.14);
  border: 4px solid #ffffff;
  touch-action: none;
  background: #ffffff;
}
.tpp-hockey-hint {
  font-size: 11.5px;
  font-weight: 800;
  color: #475569;
  text-align: center;
  flex-shrink: 0;
}

/* ===== ② 早押し対決 ===== */
.tpp-react-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  touch-action: none;
}
.tpp-react-pad {
  flex: 1;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  padding: 14px;
  transition: background 0.12s ease, transform 0.08s ease;
  touch-action: none;
}
.tpp-react-pad.p2 {
  background: linear-gradient(180deg, #dbeafe 0%, #eff6ff 100%);
  border-bottom: 3px solid #93c5fd;
}
.tpp-react-pad.p1 {
  background: linear-gradient(180deg, #fef2f2 0%, #fee2e2 100%);
  border-top: 3px solid #fca5a5;
}
.tpp-react-pad.is-wait {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%) !important;
}
.tpp-react-pad.is-go {
  background: linear-gradient(135deg, #22c55e 0%, #10b981 100%) !important;
  color: #ffffff !important;
}
.tpp-react-pad.is-foul {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%) !important;
  color: #ffffff !important;
}
.tpp-react-pad.is-win-round {
  background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%) !important;
  color: #ffffff !important;
}
.tpp-react-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  text-align: center;
  pointer-events: none;
}
.tpp-rotated {
  transform: rotate(180deg);
}
.tpp-react-tag {
  font-size: 13px;
  font-weight: 900;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
}
.tpp-react-tag.p1 { color: #dc2626; }
.tpp-react-tag.p2 { color: #2563eb; }
.tpp-react-main {
  font-size: clamp(26px, 6vw, 42px);
  font-weight: 900;
  letter-spacing: 0.02em;
  line-height: 1.15;
}
.tpp-react-sub {
  font-size: 13px;
  font-weight: 800;
  opacity: 0.9;
}
.tpp-react-center {
  background: #ffffff;
  border-top: 2px solid #e2e8f0;
  border-bottom: 2px solid #e2e8f0;
  padding: 8px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  z-index: 5;
  flex-shrink: 0;
}
.tpp-dots {
  display: flex;
  align-items: center;
  gap: 6px;
}
.tpp-dot {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2.5px solid #cbd5e1;
  background: #f8fafc;
  transition: all 0.2s ease;
}
.tpp-dot.p1.is-on {
  background: #ef4444;
  border-color: #b91c1c;
  transform: scale(1.15);
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.2);
}
.tpp-dot.p2.is-on {
  background: #2563eb;
  border-color: #1d4ed8;
  transform: scale(1.15);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.2);
}
.tpp-round-badge {
  font-size: 13px;
  font-weight: 900;
  color: #0f172a;
  background: #f1f5f9;
  padding: 5px 12px;
  border-radius: 999px;
}

/* ===== ③ 連打押し合いバトル ===== */
.tpp-mash-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: linear-gradient(180deg, #eff6ff 0%, #ffffff 50%, #fef2f2 100%);
  padding: 10px 12px;
  gap: 10px;
  overflow: hidden;
  touch-action: none;
}
.tpp-mash-btn {
  position: relative;
  flex: 1;
  max-height: 180px;
  min-height: 96px;
  border: none;
  border-radius: 24px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: #ffffff;
  font-weight: 900;
  touch-action: none;
  transition: transform 0.06s ease, box-shadow 0.08s ease;
  overflow: hidden;
}
.tpp-mash-btn.p2 {
  background: linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%);
  box-shadow: 0 8px 0 #1d4ed8, 0 12px 24px rgba(37, 99, 235, 0.28);
}
.tpp-mash-btn.p1 {
  background: linear-gradient(135deg, #ef4444 0%, #f97316 100%);
  box-shadow: 0 8px 0 #b91c1c, 0 12px 24px rgba(239, 68, 68, 0.28);
}
.tpp-mash-btn.is-pressed {
  transform: translateY(5px) scale(0.98);
}
.tpp-mash-btn.p2.is-pressed {
  box-shadow: 0 3px 0 #1d4ed8, 0 6px 12px rgba(37, 99, 235, 0.22);
}
.tpp-mash-btn.p1.is-pressed {
  box-shadow: 0 3px 0 #b91c1c, 0 6px 12px rgba(239, 68, 68, 0.22);
}
.tpp-mash-btn.is-cpu-locked {
  cursor: default;
  opacity: 0.92;
}
.tpp-mash-btn-title {
  font-size: clamp(22px, 5vw, 30px);
  font-weight: 900;
  letter-spacing: 0.04em;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.18);
}
.tpp-mash-btn-sub {
  font-size: 13px;
  font-weight: 800;
  background: rgba(255, 255, 255, 0.22);
  padding: 3px 12px;
  border-radius: 999px;
}
.tpp-mash-arena {
  position: relative;
  flex: 1.25;
  min-height: 170px;
  background: #ffffff;
  border: 3px solid #e2e8f0;
  border-radius: 22px;
  box-shadow: inset 0 2px 12px rgba(15, 23, 42, 0.05), 0 6px 20px rgba(15, 23, 42, 0.07);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px 14px;
  gap: 8px;
  overflow: hidden;
}
.tpp-mash-timer {
  font-size: 28px;
  font-weight: 900;
  color: #0f172a;
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  padding: 3px 16px;
  border-radius: 999px;
  font-variant-numeric: tabular-nums;
}
.tpp-mash-timer.is-urgent {
  color: #dc2626;
  border-color: #fca5a5;
  background: #fef2f2;
}
.tpp-mash-canvas {
  width: 100%;
  height: 110px;
  display: block;
}
.tpp-mash-counts {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 900;
}

/* ===== オーバーレイ（カウントダウン・結果） ===== */
.tpp-overlay {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 30;
}
.tpp-countdown-pop {
  font-size: clamp(56px, 14vw, 96px);
  font-weight: 900;
  color: #ffffff;
  text-shadow: 0 6px 24px rgba(15, 23, 42, 0.45);
  animation: tpp-pop 0.55s ease;
}
@keyframes tpp-pop {
  0% { transform: scale(0.4); opacity: 0; }
  45% { transform: scale(1.18); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}

.tpp-result-card {
  position: relative;
  width: 100%;
  max-width: 440px;
  background: #ffffff;
  border-radius: 26px;
  border: 3px solid #e2e8f0;
  padding: 20px 18px;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.25);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
  animation: tpp-pop 0.3s ease;
  max-height: 92%;
  overflow-y: auto;
}
.tpp-result-trophy {
  font-size: 52px;
  line-height: 1;
}
.tpp-result-winner {
  font-size: 24px;
  font-weight: 900;
  line-height: 1.2;
}
.tpp-result-winner.p1 { color: #dc2626; }
.tpp-result-winner.p2 { color: #2563eb; }
.tpp-result-winner.draw { color: #d97706; }
.tpp-new-record {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%);
  color: #ffffff;
  font-size: 12px;
  font-weight: 900;
  padding: 4px 12px;
  border-radius: 999px;
}
.tpp-result-grid {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.tpp-result-box {
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  padding: 10px 8px;
}
.tpp-result-box-label {
  font-size: 11px;
  font-weight: 800;
  color: #64748b;
}
.tpp-result-box-val {
  font-size: 20px;
  font-weight: 900;
  color: #0f172a;
  margin-top: 2px;
}
.tpp-result-detail {
  width: 100%;
  background: #fffbeb;
  border: 1.5px solid #fde68a;
  border-radius: 12px;
  padding: 8px 12px;
  font-size: 12.5px;
  font-weight: 800;
  color: #92400e;
}
.tpp-result-actions {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 4px;
}
.tpp-btn-primary {
  width: 100%;
  appearance: none;
  border: none;
  border-radius: 14px;
  padding: 12px 16px;
  font-size: 15px;
  font-weight: 900;
  color: #ffffff;
  background: linear-gradient(135deg, #ef4444 0%, #f97316 100%);
  box-shadow: 0 5px 14px rgba(239, 68, 68, 0.3);
  cursor: pointer;
  transition: transform 0.1s ease;
}
.tpp-btn-primary:active { transform: scale(0.97); }
.tpp-btn-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.tpp-btn-secondary {
  appearance: none;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #1e293b;
  border-radius: 12px;
  padding: 10px 10px;
  font-size: 13px;
  font-weight: 900;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.1s ease;
}
.tpp-btn-secondary:hover { background: #f1f5f9; }
.tpp-btn-secondary:active { transform: scale(0.97); }
.tpp-btn-share {
  border-color: #93c5fd;
  background: #eff6ff;
  color: #1d4ed8;
}
.tpp-btn-share:hover { background: #dbeafe; }

.tpp-confetti-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 29;
}

@media (max-width: 520px) {
  .tpp-topbar { padding: 8px 10px; }
  .tpp-brand-title { font-size: 14px; }
  .tpp-brand-sub { display: none; }
  .tpp-mode-btn { font-size: 13px; padding: 9px 6px; }
  .tpp-game-grid { grid-template-columns: 1fr; }
}
`;

export function mount(container, ctx) {
  const sound = ctx?.sound;
  const scoreApi = ctx?.score;
  const shareApi = ctx?.share;

  // スタイル注入
  let styleEl = document.getElementById(STYLE_ID);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = STYLES;
    document.head.appendChild(styleEl);
  }

  // 状態管理
  const state = {
    view: 'menu', // 'menu' | 'hockey' | 'reaction' | 'mash'
    mode: '2p', // '2p' | 'cpu'
    cpuLevel: 'normal', // 'easy' | 'normal' | 'hard'
    faceToFace: true, // 2P対戦時に上側(2P)のテキストを180度回転
    sessionWins: { p1: 0, p2: 0 },
    destroyed: false,
  };

  // リソース管理（destroy時に全解放）
  const activeTimers = new Set();
  const activeIntervals = new Set();
  const activeRafs = new Set();
  const cleanupCallbacks = [];

  function setManagedTimeout(fn, ms) {
    const id = setTimeout(() => {
      activeTimers.delete(id);
      if (!state.destroyed) fn();
    }, ms);
    activeTimers.add(id);
    return id;
  }

  function setManagedInterval(fn, ms) {
    const id = setInterval(() => {
      if (!state.destroyed) fn();
    }, ms);
    activeIntervals.add(id);
    return id;
  }

  function requestManagedFrame(fn) {
    const id = requestAnimationFrame((ts) => {
      activeRafs.delete(id);
      if (!state.destroyed) fn(ts);
    });
    activeRafs.add(id);
    return id;
  }

  function clearGameRuntime() {
    for (const id of activeTimers) clearTimeout(id);
    activeTimers.clear();
    for (const id of activeIntervals) clearInterval(id);
    activeIntervals.clear();
    for (const id of activeRafs) cancelAnimationFrame(id);
    activeRafs.clear();
    while (cleanupCallbacks.length > 0) {
      const fn = cleanupCallbacks.pop();
      try {
        fn();
      } catch (_) {
        // ignore cleanup error
      }
    }
  }

  function playSfx(name) {
    try {
      sound?.play?.(name);
    } catch (_) {
      // ignore
    }
  }

  function getOpponentName() {
    return state.mode === 'cpu' ? 'CPU（あお）' : '2P（あお）';
  }

  function isRotated2P() {
    return state.mode === '2p' && state.faceToFace;
  }

  // ルートDOM構築
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'tpp-root';
  container.appendChild(root);

  // トップバー
  const topbar = document.createElement('div');
  topbar.className = 'tpp-topbar';
  root.appendChild(topbar);

  const stageHost = document.createElement('div');
  stageHost.className = 'tpp-stage';
  root.appendChild(stageHost);

  function renderTopbar() {
    const isMuted = sound?.isMuted?.() ?? false;
    const currentGame = MINI_GAMES.find((g) => g.id === state.view);
    const titleText = currentGame
      ? `${currentGame.emoji} ${currentGame.title}`
      : '1台で2人対戦！指相撲パーティー';
    const subText = currentGame
      ? `${state.mode === '2p' ? '👥 2人で対戦' : '🤖 CPU対戦'} ・ ${currentGame.rule}`
      : 'タブレット1台で休み時間に即バトル！';

    topbar.innerHTML = `
      <div class="tpp-brand">
        <div class="tpp-brand-badge">${currentGame ? currentGame.emoji : '🥊'}</div>
        <div style="min-width:0">
          <div class="tpp-brand-title">${titleText}</div>
          <div class="tpp-brand-sub">${subText}</div>
        </div>
      </div>
      <div class="tpp-top-actions">
        ${state.view !== 'menu' ? '<button type="button" class="tpp-icon-btn" data-action="menu">🏠 メニュー</button>' : ''}
        <button type="button" class="tpp-icon-btn" data-action="mute">${isMuted ? '🔇' : '🔊'}</button>
        <button type="button" class="tpp-icon-btn" data-action="exit">✕ 終了</button>
      </div>
    `;

    const menuBtn = topbar.querySelector('[data-action="menu"]');
    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        playSfx('click');
        openMenu();
      });
    }
    topbar.querySelector('[data-action="mute"]').addEventListener('click', () => {
      sound?.toggleMute?.();
      renderTopbar();
    });
    topbar.querySelector('[data-action="exit"]').addEventListener('click', () => {
      playSfx('click');
      ctx?.onExit?.();
    });
  }

  /* =========================================================
   *  メニュー画面
   * ========================================================= */
  function openMenu() {
    clearGameRuntime();
    state.view = 'menu';
    renderTopbar();

    const best = scoreApi?.getBest?.(meta.id) ?? 0;
    const seasonInfo = scoreApi?.getSeasonInfo?.() ?? { label: '今月' };

    stageHost.innerHTML = `
      <div class="tpp-menu">
        <div class="tpp-menu-inner">
          <div class="tpp-mode-panel">
            <div class="tpp-mode-switch">
              <button type="button" class="tpp-mode-btn ${state.mode === '2p' ? 'is-active-2p' : ''}" data-mode="2p">
                👥 2人で対戦（同一画面）
              </button>
              <button type="button" class="tpp-mode-btn ${state.mode === 'cpu' ? 'is-active-cpu' : ''}" data-mode="cpu">
                🤖 1人でCPUと対戦
              </button>
            </div>
            <div class="tpp-sub-row">
              ${
                state.mode === 'cpu'
                  ? `<div class="tpp-cpu-levels">
                      <span class="tpp-cpu-label">CPUつよさ:</span>
                      ${CPU_LEVELS.map(
                        (lv) =>
                          `<button type="button" class="tpp-pill-btn ${state.cpuLevel === lv.id ? 'is-active' : ''}" data-cpu="${lv.id}">${lv.emoji} ${lv.label}</button>`
                      ).join('')}
                    </div>`
                  : `<label class="tpp-flip-toggle">
                      <input type="checkbox" id="tpp-flip-cb" ${state.faceToFace ? 'checked' : ''} />
                      📱 対面モード（上側2P表示を180°回転）
                    </label>`
              }
              <div class="tpp-stats-bar">
                <span class="tpp-stat-chip is-red">🔴 1P: ${state.sessionWins.p1}勝</span>
                <span class="tpp-stat-chip is-blue">🔵 ${state.mode === 'cpu' ? 'CPU' : '2P'}: ${state.sessionWins.p2}勝</span>
                <span class="tpp-stat-chip is-gold">🏆 ${seasonInfo.label}BEST: ${best.toLocaleString()}pt</span>
              </div>
            </div>
          </div>

          <div class="tpp-game-grid">
            ${MINI_GAMES.map(
              (g) => `
              <button type="button" class="tpp-game-card" data-game="${g.id}" style="background:${g.bg}">
                <div class="tpp-card-head">
                  <div class="tpp-card-emoji">${g.emoji}</div>
                  <span class="tpp-card-rule">${g.rule}</span>
                </div>
                <div class="tpp-card-title">${g.title}</div>
                <div class="tpp-card-desc">${g.desc}</div>
                <div class="tpp-card-ctrl">🎮 ${g.controls2p}</div>
                <div class="tpp-card-play">▶ このゲームで勝負！</div>
              </button>
            `
            ).join('')}
          </div>

          <div class="tpp-tip-box">
            <span>💡 ヒント：タブレットやスマホなら机に置いて、上下で2人同時マルチタッチ対戦ができるよ！PCならキーボードで2人対戦OK！</span>
          </div>
        </div>
      </div>
    `;

    stageHost.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playSfx('click');
        state.mode = btn.dataset.mode;
        openMenu();
      });
    });

    stageHost.querySelectorAll('[data-cpu]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playSfx('click');
        state.cpuLevel = btn.dataset.cpu;
        openMenu();
      });
    });

    const flipCb = stageHost.querySelector('#tpp-flip-cb');
    if (flipCb) {
      flipCb.addEventListener('change', () => {
        playSfx('click');
        state.faceToFace = flipCb.checked;
      });
    }

    stageHost.querySelectorAll('[data-game]').forEach((card) => {
      card.addEventListener('click', () => {
        playSfx('click');
        startMiniGame(card.dataset.game);
      });
    });
  }

  function startMiniGame(gameId) {
    clearGameRuntime();
    state.view = gameId;
    renderTopbar();
    if (gameId === 'hockey') {
      launchHockey();
    } else if (gameId === 'reaction') {
      launchReaction();
    } else if (gameId === 'mash') {
      launchMash();
    }
  }

  /* =========================================================
   *  共通：結果モーダル＆紙吹雪演出
   * ========================================================= */
  function showResult({
    gameId,
    winner, // 'p1' | 'p2' | 'draw'
    partyScore,
    stat1Label,
    stat1Val,
    stat2Label,
    stat2Val,
    detailText,
    shareExtra,
  }) {
    if (winner === 'p1') state.sessionWins.p1 += 1;
    else if (winner === 'p2') state.sessionWins.p2 += 1;

    const submitRes = scoreApi?.submit?.(meta.id, partyScore) ?? {
      isNewRecord: false,
      best: partyScore,
    };

    if (winner === 'p1') playSfx('fanfare');
    else if (winner === 'p2') playSfx(state.mode === 'cpu' ? 'lose' : 'fanfare');
    else playSfx('win');

    const winnerTitle =
      winner === 'p1'
        ? '🏆 1P（あか）のかち！'
        : winner === 'p2'
        ? state.mode === 'cpu'
          ? '🤖 CPU（あお）のかち！'
          : '🏆 2P（あお）のかち！'
        : '🤝 ひきわけ！';

    const winnerClass = winner === 'p1' ? 'p1' : winner === 'p2' ? 'p2' : 'draw';
    const gameMeta = MINI_GAMES.find((g) => g.id === gameId);

    const confettiCanvas = document.createElement('canvas');
    confettiCanvas.className = 'tpp-confetti-canvas';
    stageHost.appendChild(confettiCanvas);

    const overlay = document.createElement('div');
    overlay.className = 'tpp-overlay';
    overlay.innerHTML = `
      <div class="tpp-result-card">
        <div class="tpp-result-trophy">${winner === 'draw' ? '🤝' : '🏆'}</div>
        <div class="tpp-result-winner ${winnerClass}">${winnerTitle}</div>
        ${submitRes.isNewRecord ? '<div class="tpp-new-record">🎉 今月のハイスコア更新！</div>' : ''}
        <div class="tpp-result-grid">
          <div class="tpp-result-box">
            <div class="tpp-result-box-label">${stat1Label}</div>
            <div class="tpp-result-box-val">${stat1Val}</div>
          </div>
          <div class="tpp-result-box">
            <div class="tpp-result-box-label">${stat2Label}</div>
            <div class="tpp-result-box-val">${stat2Val}</div>
          </div>
        </div>
        <div class="tpp-result-detail">
          ${detailText}<br/>
          ⭐ パーティースコア：<strong>${partyScore.toLocaleString()} pt</strong>（今月BEST: ${(submitRes.best || partyScore).toLocaleString()} pt）
        </div>
        <div class="tpp-result-actions">
          <button type="button" class="tpp-btn-primary" data-res="retry">🔁 もう1戦！</button>
          <div class="tpp-btn-row">
            <button type="button" class="tpp-btn-secondary" data-res="menu">🎮 別のゲーム</button>
            <button type="button" class="tpp-btn-secondary tpp-btn-share" data-res="share">📋 結果をコピー</button>
          </div>
        </div>
      </div>
    `;
    stageHost.appendChild(overlay);

    // 紙吹雪アニメーション
    const cCtx = confettiCanvas.getContext('2d');
    const cw = (confettiCanvas.width = stageHost.clientWidth || 480);
    const ch = (confettiCanvas.height = stageHost.clientHeight || 600);
    const colors = ['#ef4444', '#2563eb', '#f59e0b', '#22c55e', '#ec4899', '#0ea5e9'];
    const pieces = Array.from({ length: 65 }, () => ({
      x: Math.random() * cw,
      y: -20 - Math.random() * ch * 0.6,
      vx: (Math.random() - 0.5) * 3.2,
      vy: 2.2 + Math.random() * 3.5,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    function drawConfetti() {
      cCtx.clearRect(0, 0, cw, ch);
      let alive = false;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y < ch + 30) alive = true;
        cCtx.save();
        cCtx.translate(p.x, p.y);
        cCtx.rotate(p.rot);
        cCtx.fillStyle = p.color;
        cCtx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
        cCtx.restore();
      }
      if (alive && !state.destroyed) {
        requestManagedFrame(drawConfetti);
      }
    }
    requestManagedFrame(drawConfetti);

    overlay.querySelector('[data-res="retry"]').addEventListener('click', () => {
      playSfx('click');
      startMiniGame(gameId);
    });
    overlay.querySelector('[data-res="menu"]').addEventListener('click', () => {
      playSfx('click');
      openMenu();
    });
    const shareBtn = overlay.querySelector('[data-res="share"]');
    shareBtn.addEventListener('click', async () => {
      playSfx('click');
      const ok = await shareApi?.copyResult?.({
        gameTitle: `${meta.title}（${gameMeta?.title || ''}）`,
        scoreText: `${partyScore.toLocaleString()} pt`,
        rank: winner === 'p1' ? '1P勝利🏆' : winner === 'p2' ? `${getOpponentName()}勝利🏆` : '引き分け🤝',
        extra: shareExtra || detailText,
      });
      shareBtn.textContent = ok ? '✅ コピーしました！' : '📋 コピー完了';
      setManagedTimeout(() => {
        if (shareBtn.isConnected) shareBtn.textContent = '📋 結果をコピー';
      }, 2000);
    });
  }

  /* =========================================================
   *  ① スピード・エアホッケー（5点先取）
   * ========================================================= */
  function launchHockey() {
    const WIN_GOALS = 5;
    const W = 400;
    const H = 620;
    const GOAL_W = 148;
    const MALLET_R = 28;
    const PUCK_R = 17;
    const MAX_PUCK_SPEED = 14.5;

    stageHost.innerHTML = `
      <div class="tpp-hockey-wrap">
        <div class="tpp-hockey-hud">
          <div class="tpp-score-pill p1">
            <span>🔴 1P</span>
            <span class="tpp-score-num" id="tpp-hk-s1">0</span>
          </div>
          <div class="tpp-hockey-goal-tag">🏒 ${WIN_GOALS}点先取</div>
          <div class="tpp-score-pill p2">
            <span class="tpp-score-num" id="tpp-hk-s2">0</span>
            <span>${state.mode === 'cpu' ? 'CPU 🔵' : '2P 🔵'}</span>
          </div>
        </div>
        <div class="tpp-canvas-box" id="tpp-hk-box">
          <canvas class="tpp-hockey-canvas" id="tpp-hk-canvas" width="${W}" height="${H}"></canvas>
        </div>
        <div class="tpp-hockey-hint">
          ${
            state.mode === '2p'
              ? '📱 上(青)と下(赤)を指で同時ドラッグ！ ／ 💻 1P: WASD ・ 2P: 矢印キー'
              : '📱 下エリア(赤)を指ドラッグまたはマウスで操作！ ／ 💻 WASD・矢印キーもOK'
          }
        </div>
      </div>
    `;

    const box = stageHost.querySelector('#tpp-hk-box');
    const canvas = stageHost.querySelector('#tpp-hk-canvas');
    const ctx2d = canvas.getContext('2d');
    const s1El = stageHost.querySelector('#tpp-hk-s1');
    const s2El = stageHost.querySelector('#tpp-hk-s2');

    function fitCanvas() {
      const bw = Math.max(220, box.clientWidth - 8);
      const bh = Math.max(260, box.clientHeight - 4);
      const scale = Math.min(bw / W, bh / H);
      canvas.style.width = `${Math.floor(W * scale)}px`;
      canvas.style.height = `${Math.floor(H * scale)}px`;
    }
    fitCanvas();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fitCanvas) : null;
    if (ro) {
      ro.observe(box);
      cleanupCallbacks.push(() => ro.disconnect());
    }

    const p1 = { x: W / 2, y: H - 90, vx: 0, vy: 0, px: W / 2, py: H - 90 };
    const p2 = { x: W / 2, y: 90, vx: 0, vy: 0, px: W / 2, py: 90 };
    const puck = { x: W / 2, y: H / 2, vx: 0, vy: 0, trail: [] };

    let score1 = 0;
    let score2 = 0;
    let totalHits = 0;
    let maxPuckSpeedSeen = 0;
    let pauseTimer = 55; // 開始演出・ゴール後待機フレーム
    let bannerText = 'READY!';
    let bannerColor = '#0f172a';
    let shake = 0;
    let finished = false;
    const particles = [];
    const rings = [];

    // マルチタッチ管理（pointerId -> 'p1' | 'p2'）
    const activePointers = new Map();
    const keys = new Set();

    function spawnParticles(x, y, color, count = 14) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2 + Math.random() * 5.5;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          size: 3 + Math.random() * 4,
          color,
        });
      }
    }

    function spawnRing(x, y, color) {
      rings.push({ x, y, r: 14, maxR: 54, life: 1, color });
    }

    function resetRound(serveTo) {
      p1.x = W / 2;
      p1.y = H - 90;
      p1.px = p1.x;
      p1.py = p1.y;
      p2.x = W / 2;
      p2.y = 90;
      p2.px = p2.x;
      p2.py = p2.y;
      puck.x = W / 2;
      puck.y = serveTo === 'p1' ? H / 2 + 52 : serveTo === 'p2' ? H / 2 - 52 : H / 2;
      puck.vx = (Math.random() - 0.5) * 2.4;
      puck.vy = serveTo === 'p1' ? 2.5 : serveTo === 'p2' ? -2.5 : (Math.random() < 0.5 ? 2.8 : -2.8);
      puck.trail = [];
    }

    function toCourtPos(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * W,
        y: ((e.clientY - rect.top) / rect.height) * H,
      };
    }

    function clampP1(x, y) {
      return {
        x: Math.max(MALLET_R + 6, Math.min(W - MALLET_R - 6, x)),
        y: Math.max(H / 2 + MALLET_R + 4, Math.min(H - MALLET_R - 6, y)),
      };
    }

    function clampP2(x, y) {
      return {
        x: Math.max(MALLET_R + 6, Math.min(W - MALLET_R - 6, x)),
        y: Math.max(MALLET_R + 6, Math.min(H / 2 - MALLET_R - 4, y)),
      };
    }

    const onPointerDown = (e) => {
      e.preventDefault();
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (_) {}
      const pos = toCourtPos(e);
      if (state.mode === 'cpu') {
        activePointers.set(e.pointerId, 'p1');
        const c = clampP1(pos.x, pos.y);
        p1.x = c.x;
        p1.y = c.y;
      } else {
        const who = pos.y >= H / 2 ? 'p1' : 'p2';
        activePointers.set(e.pointerId, who);
        if (who === 'p1') {
          const c = clampP1(pos.x, pos.y);
          p1.x = c.x;
          p1.y = c.y;
        } else {
          const c = clampP2(pos.x, pos.y);
          p2.x = c.x;
          p2.y = c.y;
        }
      }
    };

    const onPointerMove = (e) => {
      if (!activePointers.has(e.pointerId)) return;
      e.preventDefault();
      const who = activePointers.get(e.pointerId);
      const pos = toCourtPos(e);
      if (who === 'p1') {
        const c = clampP1(pos.x, pos.y);
        p1.x = c.x;
        p1.y = c.y;
      } else {
        const c = clampP2(pos.x, pos.y);
        p2.x = c.x;
        p2.y = c.y;
      }
    };

    const onPointerUp = (e) => {
      activePointers.delete(e.pointerId);
    };

    const onKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      keys.add(e.code);
    };
    const onKeyUp = (e) => keys.delete(e.code);

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    cleanupCallbacks.push(() => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    });

    function collideMallet(mallet, color) {
      const dx = puck.x - mallet.x;
      const dy = puck.y - mallet.y;
      const dist = Math.hypot(dx, dy);
      const minDist = MALLET_R + PUCK_R;
      if (dist < minDist && dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;
        // めり込み解消
        puck.x = mallet.x + nx * (minDist + 1);
        puck.y = mallet.y + ny * (minDist + 1);

        // 相対速度で反射＋マレットの勢いを加算
        const rvx = puck.vx - mallet.vx;
        const rvy = puck.vy - mallet.vy;
        const relNormal = rvx * nx + rvy * ny;

        if (relNormal < 0) {
          const bounce = 1.08;
          puck.vx -= (1 + bounce) * relNormal * nx;
          puck.vy -= (1 + bounce) * relNormal * ny;
        }
        puck.vx += mallet.vx * 0.55;
        puck.vy += mallet.vy * 0.55;

        // 最低速度保証＋最大速度制限
        let spd = Math.hypot(puck.vx, puck.vy);
        if (spd < 6.2) {
          puck.vx = nx * 6.5;
          puck.vy = ny * 6.5;
          spd = 6.5;
        } else if (spd > MAX_PUCK_SPEED) {
          puck.vx = (puck.vx / spd) * MAX_PUCK_SPEED;
          puck.vy = (puck.vy / spd) * MAX_PUCK_SPEED;
          spd = MAX_PUCK_SPEED;
        }

        totalHits += 1;
        if (spd > maxPuckSpeedSeen) maxPuckSpeedSeen = spd;
        shake = Math.min(8, spd * 0.45);
        spawnParticles(puck.x - nx * PUCK_R, puck.y - ny * PUCK_R, color, 12);
        spawnRing(puck.x, puck.y, color);
        playSfx(spd > 11 ? 'powerup' : 'hit');
      }
    }

    function updateCpu() {
      const cfg =
        state.cpuLevel === 'easy'
          ? { speed: 4.5, attackY: 165, jitter: 22 }
          : state.cpuLevel === 'hard'
          ? { speed: 8.6, attackY: 255, jitter: 4 }
          : { speed: 6.4, attackY: 215, jitter: 12 };

      let targetX = W / 2;
      let targetY = 85;

      if (puck.y < H / 2 + 40) {
        // パックが自陣〜中央付近なら打ちに行く
        targetX = puck.x + puck.vx * 4;
        if (puck.y < p2.y - 10) {
          // 後ろに回り込まれたらゴール前へ戻る
          targetY = Math.max(46, puck.y - 24);
          targetX = puck.x < W / 2 ? puck.x + 36 : puck.x - 36;
        } else {
          targetY = Math.min(cfg.attackY, puck.y - 8);
        }
      } else {
        // 守備待機
        targetX = W / 2 + (puck.x - W / 2) * 0.52;
        targetY = 78;
      }

      const dx = targetX - p2.x;
      const dy = targetY - p2.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 2) {
        const step = Math.min(cfg.speed, dist);
        const next = clampP2(p2.x + (dx / dist) * step, p2.y + (dy / dist) * step);
        p2.x = next.x;
        p2.y = next.y;
      }
    }

    function update() {
      // キーボード操作
      const kbSpeed = 8.2;
      let dx1 = 0,
        dy1 = 0;
      if (keys.has('KeyA') || (state.mode === 'cpu' && keys.has('ArrowLeft'))) dx1 -= kbSpeed;
      if (keys.has('KeyD') || (state.mode === 'cpu' && keys.has('ArrowRight'))) dx1 += kbSpeed;
      if (keys.has('KeyW') || (state.mode === 'cpu' && keys.has('ArrowUp'))) dy1 -= kbSpeed;
      if (keys.has('KeyS') || (state.mode === 'cpu' && keys.has('ArrowDown'))) dy1 += kbSpeed;
      if (dx1 || dy1) {
        const c = clampP1(p1.x + dx1, p1.y + dy1);
        p1.x = c.x;
        p1.y = c.y;
      }

      if (state.mode === '2p') {
        let dx2 = 0,
          dy2 = 0;
        if (keys.has('ArrowLeft')) dx2 -= kbSpeed;
        if (keys.has('ArrowRight')) dx2 += kbSpeed;
        if (keys.has('ArrowUp')) dy2 -= kbSpeed;
        if (keys.has('ArrowDown')) dy2 += kbSpeed;
        if (dx2 || dy2) {
          const c = clampP2(p2.x + dx2, p2.y + dy2);
          p2.x = c.x;
          p2.y = c.y;
        }
      } else if (pauseTimer <= 0 && !finished) {
        updateCpu();
      }

      // マレット速度算出
      p1.vx = p1.x - p1.px;
      p1.vy = p1.y - p1.py;
      p1.px = p1.x;
      p1.py = p1.y;

      p2.vx = p2.x - p2.px;
      p2.vy = p2.y - p2.py;
      p2.px = p2.x;
      p2.py = p2.y;

      if (shake > 0.1) shake *= 0.84;
      else shake = 0;

      // パーティクル＆リング更新
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vx *= 0.94;
        pt.vy *= 0.94;
        pt.life -= 0.04;
        if (pt.life <= 0) particles.splice(i, 1);
      }
      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i];
        rg.r += (rg.maxR - rg.r) * 0.2;
        rg.life -= 0.06;
        if (rg.life <= 0) rings.splice(i, 1);
      }

      if (finished) return;

      if (pauseTimer > 0) {
        pauseTimer -= 1;
        if (pauseTimer === 20) bannerText = 'GO!!';
        if (pauseTimer === 0) bannerText = '';
        return;
      }

      // パック移動
      puck.x += puck.vx;
      puck.y += puck.vy;
      puck.vx *= 0.996;
      puck.vy *= 0.996;

      puck.trail.push({ x: puck.x, y: puck.y });
      if (puck.trail.length > 9) puck.trail.shift();

      // 左右壁反射
      if (puck.x - PUCK_R < 6) {
        puck.x = 6 + PUCK_R;
        puck.vx = Math.abs(puck.vx) * 0.96;
        spawnParticles(puck.x - PUCK_R, puck.y, '#94a3b8', 6);
        playSfx('move');
      } else if (puck.x + PUCK_R > W - 6) {
        puck.x = W - 6 - PUCK_R;
        puck.vx = -Math.abs(puck.vx) * 0.96;
        spawnParticles(puck.x + PUCK_R, puck.y, '#94a3b8', 6);
        playSfx('move');
      }

      // 上下壁・ゴール判定
      const goalLeft = (W - GOAL_W) / 2;
      const goalRight = (W + GOAL_W) / 2;
      const inGoalX = puck.x > goalLeft + PUCK_R * 0.4 && puck.x < goalRight - PUCK_R * 0.4;

      if (puck.y - PUCK_R < 6) {
        if (inGoalX) {
          // 1Pのゴール！
          score1 += 1;
          s1El.textContent = String(score1);
          playSfx('win');
          shake = 10;
          spawnParticles(puck.x, 16, '#ef4444', 28);
          if (score1 >= WIN_GOALS) {
            finishHockey('p1');
            return;
          }
          bannerText = '🔴 1P GOAL!!';
          bannerColor = '#ef4444';
          pauseTimer = 65;
          resetRound('p2');
          return;
        } else {
          puck.y = 6 + PUCK_R;
          puck.vy = Math.abs(puck.vy) * 0.96;
          playSfx('move');
        }
      } else if (puck.y + PUCK_R > H - 6) {
        if (inGoalX) {
          // 2Pのゴール！
          score2 += 1;
          s2El.textContent = String(score2);
          playSfx(state.mode === 'cpu' ? 'wrong' : 'win');
          shake = 10;
          spawnParticles(puck.x, H - 16, '#2563eb', 28);
          if (score2 >= WIN_GOALS) {
            finishHockey('p2');
            return;
          }
          bannerText = state.mode === 'cpu' ? '🤖 CPU GOAL!' : '🔵 2P GOAL!!';
          bannerColor = '#2563eb';
          pauseTimer = 65;
          resetRound('p1');
          return;
        } else {
          puck.y = H - 6 - PUCK_R;
          puck.vy = -Math.abs(puck.vy) * 0.96;
          playSfx('move');
        }
      }

      // マレット衝突
      collideMallet(p1, '#ef4444');
      collideMallet(p2, '#2563eb');
    }

    function finishHockey(winner) {
      finished = true;
      const diff = Math.abs(score1 - score2);
      const speedBonus = Math.round(maxPuckSpeedSeen * 35);
      const partyScore =
        (winner === 'p1' ? 1200 : 800) + diff * 220 + totalHits * 25 + speedBonus;
      showResult({
        gameId: 'hockey',
        winner,
        partyScore,
        stat1Label: 'スコア',
        stat1Val: `🔴 ${score1} - ${score2} 🔵`,
        stat2Label: 'ラリー打数',
        stat2Val: `${totalHits} ヒット`,
        detailText: `🔥 最高スマッシュ速度：${Math.round(maxPuckSpeedSeen * 12)} km/h`,
        shareExtra: `🏒 スピード・エアホッケー ${score1}-${score2}（${totalHits}ラリー）`,
      });
    }

    function draw() {
      ctx2d.save();
      if (shake > 0) {
        ctx2d.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      }

      // 明るいアリーナコート背景
      ctx2d.fillStyle = '#f8fafc';
      ctx2d.fillRect(0, 0, W, H);

      // 上半分（2P淡ブルー）・下半分（1P淡レッド）
      ctx2d.fillStyle = '#eff6ff';
      ctx2d.fillRect(6, 6, W - 12, H / 2 - 6);
      ctx2d.fillStyle = '#fef2f2';
      ctx2d.fillRect(6, H / 2, W - 12, H / 2 - 6);

      // センターライン＆サークル
      ctx2d.strokeStyle = '#cbd5e1';
      ctx2d.lineWidth = 4;
      ctx2d.beginPath();
      ctx2d.moveTo(8, H / 2);
      ctx2d.lineTo(W - 8, H / 2);
      ctx2d.stroke();

      ctx2d.beginPath();
      ctx2d.arc(W / 2, H / 2, 58, 0, Math.PI * 2);
      ctx2d.stroke();

      ctx2d.fillStyle = '#ffffff';
      ctx2d.beginPath();
      ctx2d.arc(W / 2, H / 2, 12, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.stroke();

      // ゴールエリア半円
      const goalLeft = (W - GOAL_W) / 2;
      ctx2d.strokeStyle = '#93c5fd';
      ctx2d.lineWidth = 3;
      ctx2d.beginPath();
      ctx2d.arc(W / 2, 6, GOAL_W / 2, 0, Math.PI);
      ctx2d.stroke();

      ctx2d.strokeStyle = '#fca5a5';
      ctx2d.beginPath();
      ctx2d.arc(W / 2, H - 6, GOAL_W / 2, Math.PI, Math.PI * 2);
      ctx2d.stroke();

      // 外枠
      ctx2d.strokeStyle = '#94a3b8';
      ctx2d.lineWidth = 6;
      ctx2d.strokeRect(3, 3, W - 6, H - 6);

      // ゴール開口部（色付きバー）
      ctx2d.fillStyle = '#2563eb';
      ctx2d.fillRect(goalLeft, 0, GOAL_W, 9);
      ctx2d.fillStyle = '#ef4444';
      ctx2d.fillRect(goalLeft, H - 9, GOAL_W, 9);

      // インパクトリング
      for (const rg of rings) {
        ctx2d.save();
        ctx2d.globalAlpha = Math.max(0, rg.life);
        ctx2d.strokeStyle = rg.color;
        ctx2d.lineWidth = 4;
        ctx2d.beginPath();
        ctx2d.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx2d.stroke();
        ctx2d.restore();
      }

      // パック残像トレイル
      for (let i = 0; i < puck.trail.length; i++) {
        const t = puck.trail[i];
        const ratio = (i + 1) / puck.trail.length;
        ctx2d.fillStyle = `rgba(245, 158, 11, ${ratio * 0.28})`;
        ctx2d.beginPath();
        ctx2d.arc(t.x, t.y, PUCK_R * (0.5 + ratio * 0.45), 0, Math.PI * 2);
        ctx2d.fill();
      }

      // パック本体
      ctx2d.save();
      ctx2d.shadowColor = 'rgba(245, 158, 11, 0.45)';
      ctx2d.shadowBlur = 10;
      ctx2d.fillStyle = '#f59e0b';
      ctx2d.beginPath();
      ctx2d.arc(puck.x, puck.y, PUCK_R, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.lineWidth = 3;
      ctx2d.strokeStyle = '#ffffff';
      ctx2d.stroke();
      ctx2d.fillStyle = '#fef3c7';
      ctx2d.beginPath();
      ctx2d.arc(puck.x - 4, puck.y - 4, 5, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.restore();

      // マレット描画関数
      function drawMallet(m, mainColor, darkColor, label) {
        ctx2d.save();
        ctx2d.shadowColor = 'rgba(15, 23, 42, 0.2)';
        ctx2d.shadowBlur = 10;
        ctx2d.shadowOffsetY = 4;
        ctx2d.fillStyle = mainColor;
        ctx2d.beginPath();
        ctx2d.arc(m.x, m.y, MALLET_R, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.lineWidth = 4;
        ctx2d.strokeStyle = '#ffffff';
        ctx2d.stroke();
        ctx2d.restore();

        // 内側ノブ
        ctx2d.fillStyle = darkColor;
        ctx2d.beginPath();
        ctx2d.arc(m.x, m.y, MALLET_R * 0.54, 0, Math.PI * 2);
        ctx2d.fill();

        ctx2d.fillStyle = '#ffffff';
        ctx2d.font = '900 11px sans-serif';
        ctx2d.textAlign = 'center';
        ctx2d.textBaseline = 'middle';
        ctx2d.fillText(label, m.x, m.y + 0.5);
      }

      drawMallet(p2, '#2563eb', '#1d4ed8', state.mode === 'cpu' ? 'CPU' : '2P');
      drawMallet(p1, '#ef4444', '#b91c1c', '1P');

      // パーティクル
      for (const pt of particles) {
        ctx2d.save();
        ctx2d.globalAlpha = Math.max(0, pt.life);
        ctx2d.fillStyle = pt.color;
        ctx2d.beginPath();
        ctx2d.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.restore();
      }

      // バナーテキスト
      if (bannerText) {
        ctx2d.save();
        ctx2d.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx2d.beginPath();
        ctx2d.roundRect(W / 2 - 120, H / 2 - 30, 240, 60, 18);
        ctx2d.fill();
        ctx2d.strokeStyle = bannerColor;
        ctx2d.lineWidth = 3;
        ctx2d.stroke();
        ctx2d.fillStyle = bannerColor;
        ctx2d.font = '900 28px sans-serif';
        ctx2d.textAlign = 'center';
        ctx2d.textBaseline = 'middle';
        ctx2d.fillText(bannerText, W / 2, H / 2 + 2);
        ctx2d.restore();
      }

      ctx2d.restore();
    }

    resetRound('none');

    function loop() {
      update();
      draw();
      if (!finished && !state.destroyed) {
        requestManagedFrame(loop);
      }
    }
    requestManagedFrame(loop);
  }

  /* =========================================================
   *  ② どきどき早押し対決（3本先取）
   * ========================================================= */
  function launchReaction() {
    const WIN_ROUNDS = 3;
    let pts1 = 0;
    let pts2 = 0;
    let round = 1;
    let phase = 'ready'; // 'ready' | 'wait' | 'go' | 'between' | 'done'
    let goTime = 0;
    let bestMs = Infinity;
    let waitTimerId = null;
    let cpuTimerId = null;
    const roundLogs = [];

    stageHost.innerHTML = `
      <div class="tpp-react-wrap">
        <div class="tpp-react-pad p2" id="tpp-rc-p2">
          <div class="tpp-react-inner ${isRotated2P() ? 'tpp-rotated' : ''}">
            <span class="tpp-react-tag p2">🔵 ${getOpponentName()} ${state.mode === '2p' ? '（Enter / タップ）' : ''}</span>
            <div class="tpp-react-main" id="tpp-rc-m2">じゅんびちゅう…</div>
            <div class="tpp-react-sub" id="tpp-rc-s2">緑になったら即プッシュ！</div>
          </div>
        </div>
        <div class="tpp-react-center">
          <div class="tpp-dots" id="tpp-rc-d1">
            ${Array.from({ length: WIN_ROUNDS }, () => '<span class="tpp-dot p1"></span>').join('')}
          </div>
          <div class="tpp-round-badge" id="tpp-rc-round">ROUND 1 ・ 3本先取</div>
          <div class="tpp-dots" id="tpp-rc-d2">
            ${Array.from({ length: WIN_ROUNDS }, () => '<span class="tpp-dot p2"></span>').join('')}
          </div>
        </div>
        <div class="tpp-react-pad p1" id="tpp-rc-p1">
          <div class="tpp-react-inner">
            <span class="tpp-react-tag p1">🔴 1P（あか）（Space / タップ）</span>
            <div class="tpp-react-main" id="tpp-rc-m1">じゅんびちゅう…</div>
            <div class="tpp-react-sub" id="tpp-rc-s1">緑になったら即プッシュ！</div>
          </div>
        </div>
      </div>
    `;

    const pad1 = stageHost.querySelector('#tpp-rc-p1');
    const pad2 = stageHost.querySelector('#tpp-rc-p2');
    const m1 = stageHost.querySelector('#tpp-rc-m1');
    const m2 = stageHost.querySelector('#tpp-rc-m2');
    const s1 = stageHost.querySelector('#tpp-rc-s1');
    const s2 = stageHost.querySelector('#tpp-rc-s2');
    const d1 = stageHost.querySelector('#tpp-rc-d1');
    const d2 = stageHost.querySelector('#tpp-rc-d2');
    const roundEl = stageHost.querySelector('#tpp-rc-round');

    function updateDots() {
      d1.querySelectorAll('.tpp-dot').forEach((el, idx) => {
        el.classList.toggle('is-on', idx < pts1);
      });
      d2.querySelectorAll('.tpp-dot').forEach((el, idx) => {
        el.classList.toggle('is-on', idx < pts2);
      });
      roundEl.textContent = `ROUND ${round} ・ ${WIN_ROUNDS}本先取`;
    }

    function clearRoundTimers() {
      if (waitTimerId) {
        clearTimeout(waitTimerId);
        activeTimers.delete(waitTimerId);
        waitTimerId = null;
      }
      if (cpuTimerId) {
        clearTimeout(cpuTimerId);
        activeTimers.delete(cpuTimerId);
        cpuTimerId = null;
      }
    }

    function setPadState(cls) {
      for (const pad of [pad1, pad2]) {
        pad.classList.remove('is-wait', 'is-go', 'is-foul', 'is-win-round');
        if (cls) pad.classList.add(cls);
      }
    }

    function startRound() {
      clearRoundTimers();
      phase = 'ready';
      updateDots();
      setPadState('');
      m1.textContent = `ROUND ${round}`;
      m2.textContent = `ROUND ${round}`;
      s1.textContent = '指を構えて…';
      s2.textContent = '指を構えて…';

      waitTimerId = setManagedTimeout(() => {
        phase = 'wait';
        setPadState('is-wait');
        m1.textContent = 'まて… ✋';
        m2.textContent = 'まて… ✋';
        s1.textContent = 'まだ押しちゃダメ！';
        s2.textContent = 'まだ押しちゃダメ！';
        playSfx('click');

        const delay = 1400 + Math.random() * 2700;
        waitTimerId = setManagedTimeout(() => {
          phase = 'go';
          goTime = performance.now();
          setPadState('is-go');
          m1.textContent = '今だ！！🟢';
          m2.textContent = '今だ！！🟢';
          s1.textContent = 'タップ！！';
          s2.textContent = 'タップ！！';
          playSfx('powerup');

          if (state.mode === 'cpu') {
            const cpuMs =
              state.cpuLevel === 'easy'
                ? 420 + Math.random() * 240
                : state.cpuLevel === 'hard'
                ? 200 + Math.random() * 110
                : 290 + Math.random() * 155;
            cpuTimerId = setManagedTimeout(() => {
              if (phase === 'go') handlePress('p2');
            }, cpuMs);
          }
        }, delay);
      }, 900);
    }

    function getSpeedComment(ms) {
      if (ms < 190) return '⚡ 神速！！';
      if (ms < 250) return '🔥 超はやい！';
      if (ms < 330) return '✨ ナイス反応！';
      return '👍 グッド！';
    }

    function handlePress(who) {
      if (phase === 'done' || phase === 'between' || phase === 'ready') return;
      clearRoundTimers();

      if (phase === 'wait') {
        // フライング（お手つき）
        phase = 'between';
        playSfx('wrong');
        const winner = who === 'p1' ? 'p2' : 'p1';
        if (winner === 'p1') pts1 += 1;
        else pts2 += 1;
        roundLogs.push(`${who === 'p1' ? '1P' : '2P'}お手つき`);
        updateDots();

        setPadState('');
        if (who === 'p1') {
          pad1.classList.add('is-foul');
          pad2.classList.add('is-win-round');
          m1.textContent = '❌ お手つき！';
          s1.textContent = 'フライングで相手に1点…';
          m2.textContent = '⭕ 1点ゲット！';
          s2.textContent = '相手のフライング！';
        } else {
          pad2.classList.add('is-foul');
          pad1.classList.add('is-win-round');
          m2.textContent = '❌ お手つき！';
          s2.textContent = 'フライングで相手に1点…';
          m1.textContent = '⭕ 1点ゲット！';
          s1.textContent = '相手のフライング！';
        }
      } else if (phase === 'go') {
        phase = 'between';
        const ms = Math.max(1, Math.round(performance.now() - goTime));
        if (who === 'p1' || state.mode === '2p') {
          if (ms < bestMs) bestMs = ms;
        }
        roundLogs.push(`${who === 'p1' ? '1P' : getOpponentName()} ${ms}ms`);
        if (who === 'p1') pts1 += 1;
        else pts2 += 1;
        playSfx(who === 'p1' || state.mode === '2p' ? 'correct' : 'wrong');
        updateDots();

        setPadState('');
        if (who === 'p1') {
          pad1.classList.add('is-win-round');
          m1.textContent = `⚡ ${ms} ms！`;
          s1.textContent = `${getSpeedComment(ms)} 1Pの勝ち！`;
          m2.textContent = 'おそかった…';
          s2.textContent = `1Pの記録：${ms} ms`;
        } else {
          pad2.classList.add('is-win-round');
          m2.textContent = `⚡ ${ms} ms！`;
          s2.textContent = `${getSpeedComment(ms)} ${getOpponentName()}の勝ち！`;
          m1.textContent = 'おそかった…';
          s1.textContent = `${getOpponentName()}の記録：${ms} ms`;
        }
      }

      if (pts1 >= WIN_ROUNDS || pts2 >= WIN_ROUNDS) {
        phase = 'done';
        const winner = pts1 >= WIN_ROUNDS ? 'p1' : 'p2';
        const validBest = Number.isFinite(bestMs) ? bestMs : 450;
        const speedScore = Math.max(400, Math.round(3200 - validBest * 5.2));
        const partyScore = speedScore + (winner === 'p1' ? 600 : 250);
        setManagedTimeout(() => {
          showResult({
            gameId: 'reaction',
            winner,
            partyScore,
            stat1Label: 'ラウンド結果',
            stat1Val: `🔴 ${pts1} - ${pts2} 🔵`,
            stat2Label: '最速反応速度',
            stat2Val: Number.isFinite(bestMs) ? `${bestMs} ms` : '---',
            detailText: `⚡ ラウンド履歴：${roundLogs.join(' ／ ')}`,
            shareExtra: `⚡ どきどき早押し対決 ${pts1}-${pts2}（最速 ${Number.isFinite(bestMs) ? `${bestMs}ms` : 'お手つき決着'}）`,
          });
        }, 950);
      } else {
        round += 1;
        setManagedTimeout(startRound, 1350);
      }
    }

    const onPad1Down = (e) => {
      e.preventDefault();
      handlePress('p1');
    };
    const onPad2Down = (e) => {
      e.preventDefault();
      if (state.mode === '2p') handlePress('p2');
    };
    const onKeyDown = (e) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'KeyA' || e.code === 'KeyW') {
        e.preventDefault();
        handlePress('p1');
      } else if (
        state.mode === '2p' &&
        (e.code === 'Enter' || e.code === 'ArrowUp' || e.code === 'KeyL')
      ) {
        e.preventDefault();
        handlePress('p2');
      }
    };

    pad1.addEventListener('pointerdown', onPad1Down);
    pad2.addEventListener('pointerdown', onPad2Down);
    window.addEventListener('keydown', onKeyDown);
    cleanupCallbacks.push(() => {
      pad1.removeEventListener('pointerdown', onPad1Down);
      pad2.removeEventListener('pointerdown', onPad2Down);
      window.removeEventListener('keydown', onKeyDown);
    });

    startRound();
  }

  /* =========================================================
   *  ③ 爆速・押し合い連打バトル（10秒勝負）
   * ========================================================= */
  function launchMash() {
    const DURATION = 10.0;
    const KO_LIMIT = 100; // +100で1PのKO勝ち、-100で2PのKO勝ち
    const PUSH_POWER = 6.2;

    stageHost.innerHTML = `
      <div class="tpp-mash-wrap">
        <button type="button" class="tpp-mash-btn p2 ${state.mode === 'cpu' ? 'is-cpu-locked' : ''}" id="tpp-ms-b2">
          <div class="${isRotated2P() ? 'tpp-rotated' : ''}" style="display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none;">
            <span class="tpp-mash-btn-title">${state.mode === 'cpu' ? '🤖 CPU パワー' : '⚡ おせ！連打！！'}</span>
            <span class="tpp-mash-btn-sub">🔵 ${getOpponentName()} ${state.mode === '2p' ? '（タップ / L・Enter）' : ''}</span>
          </div>
        </button>

        <div class="tpp-mash-arena">
          <div class="tpp-mash-timer" id="tpp-ms-timer">10.0s</div>
          <canvas class="tpp-mash-canvas" id="tpp-ms-canvas" width="440" height="110"></canvas>
          <div class="tpp-mash-counts">
            <span style="color:#dc2626;" id="tpp-ms-c1">🔴 1P: 0打</span>
            <span style="color:#64748b;font-size:11.5px;">端まで押し切るとKO勝ち！</span>
            <span style="color:#2563eb;" id="tpp-ms-c2">🔵 ${state.mode === 'cpu' ? 'CPU' : '2P'}: 0打</span>
          </div>
        </div>

        <button type="button" class="tpp-mash-btn p1" id="tpp-ms-b1">
          <span class="tpp-mash-btn-title" style="pointer-events:none;">🔥 おせ！連打！！</span>
          <span class="tpp-mash-btn-sub" style="pointer-events:none;">🔴 1P（あか）（タップ / A・Space）</span>
        </button>
      </div>
    `;

    const b1 = stageHost.querySelector('#tpp-ms-b1');
    const b2 = stageHost.querySelector('#tpp-ms-b2');
    const timerEl = stageHost.querySelector('#tpp-ms-timer');
    const c1El = stageHost.querySelector('#tpp-ms-c1');
    const c2El = stageHost.querySelector('#tpp-ms-c2');
    const canvas = stageHost.querySelector('#tpp-ms-canvas');
    const ctx2d = canvas.getContext('2d');

    let gauge = 0; // -100 (2P勝) .. +100 (1P勝)
    let visualGauge = 0;
    let taps1 = 0;
    let taps2 = 0;
    let timeLeft = DURATION;
    let started = false;
    let finished = false;
    let lastTs = 0;
    let cpuAccum = 0;
    let clashShake = 0;
    const sparks = [];

    // 3・2・1カウントダウンオーバーレイ
    const cdOverlay = document.createElement('div');
    cdOverlay.className = 'tpp-overlay';
    cdOverlay.innerHTML = '<div class="tpp-countdown-pop" id="tpp-cd-num">3</div>';
    stageHost.appendChild(cdOverlay);

    function runCountdown(n) {
      if (state.destroyed) return;
      if (n <= 0) {
        cdOverlay.innerHTML = '<div class="tpp-countdown-pop" style="color:#fde047;">GO!! 💪</div>';
        playSfx('powerup');
        started = true;
        lastTs = performance.now();
        setManagedTimeout(() => {
          cdOverlay.remove();
        }, 420);
        return;
      }
      cdOverlay.innerHTML = `<div class="tpp-countdown-pop">${n}</div>`;
      playSfx('click');
      setManagedTimeout(() => runCountdown(n - 1), 650);
    }
    setManagedTimeout(() => runCountdown(3), 120);

    function spawnSparks(x, y, color) {
      for (let i = 0; i < 6; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2 + Math.random() * 4.5;
        sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          color,
        });
      }
    }

    function flashButton(btn) {
      btn.classList.add('is-pressed');
      setManagedTimeout(() => btn.classList.remove('is-pressed'), 65);
    }

    function push(who) {
      if (!started || finished) return;
      const cx = canvas.width / 2 + (visualGauge / KO_LIMIT) * (canvas.width * 0.36);
      if (who === 'p1') {
        taps1 += 1;
        gauge = Math.min(KO_LIMIT, gauge + PUSH_POWER);
        c1El.textContent = `🔴 1P: ${taps1}打`;
        flashButton(b1);
        spawnSparks(cx, 55, '#ef4444');
      } else {
        taps2 += 1;
        gauge = Math.max(-KO_LIMIT, gauge - PUSH_POWER);
        c2El.textContent = `🔵 ${state.mode === 'cpu' ? 'CPU' : '2P'}: ${taps2}打`;
        flashButton(b2);
        spawnSparks(cx, 55, '#2563eb');
      }
      clashShake = 5;
      playSfx('hit');

      if (gauge >= KO_LIMIT) {
        finishMash('p1', true);
      } else if (gauge <= -KO_LIMIT) {
        finishMash('p2', true);
      }
    }

    function finishMash(winner, isKO) {
      if (finished) return;
      finished = true;
      const elapsed = Math.max(0.5, DURATION - timeLeft);
      const cps1 = (taps1 / elapsed).toFixed(1);
      const cps2 = (taps2 / elapsed).toFixed(1);
      const partyScore =
        taps1 * 38 + (winner === 'p1' ? 750 : 250) + (isKO && winner === 'p1' ? 500 : 0);

      showResult({
        gameId: 'mash',
        winner,
        partyScore,
        stat1Label: '連打数（1P vs 相手）',
        stat1Val: `${taps1} vs ${taps2}`,
        stat2Label: '1P 連打スピード',
        stat2Val: `${cps1} 打/秒`,
        detailText: `${isKO ? '💥 押し切りKO決着！' : '⏱️ 10秒フルタイム決着！'}（相手: ${cps2} 打/秒）`,
        shareExtra: `💪 爆速押し合い連打 ${taps1}打 vs ${taps2}打（${cps1}打/秒${isKO ? '・KO!' : ''}）`,
      });
    }

    const onB1Down = (e) => {
      e.preventDefault();
      push('p1');
    };
    const onB2Down = (e) => {
      e.preventDefault();
      if (state.mode === '2p') push('p2');
    };
    const onKeyDown = (e) => {
      if (e.repeat) return;
      if (e.code === 'KeyA' || e.code === 'Space') {
        e.preventDefault();
        push('p1');
      } else if (state.mode === '2p' && (e.code === 'KeyL' || e.code === 'Enter')) {
        e.preventDefault();
        push('p2');
      }
    };

    b1.addEventListener('pointerdown', onB1Down);
    b2.addEventListener('pointerdown', onB2Down);
    window.addEventListener('keydown', onKeyDown);
    cleanupCallbacks.push(() => {
      b1.removeEventListener('pointerdown', onB1Down);
      b2.removeEventListener('pointerdown', onB2Down);
      window.removeEventListener('keydown', onKeyDown);
    });

    function drawMashArena() {
      const w = canvas.width;
      const h = canvas.height;
      ctx2d.clearRect(0, 0, w, h);

      const barX = 24;
      const barW = w - 48;
      const barY = 36;
      const barH = 38;
      const ratio = (visualGauge + KO_LIMIT) / (KO_LIMIT * 2); // 0=2P全勝, 1=1P全勝
      const splitX = barX + barW * ratio;

      // バー背景
      ctx2d.save();
      ctx2d.beginPath();
      ctx2d.roundRect(barX, barY, barW, barH, 19);
      ctx2d.clip();

      // 左（1P赤）
      const redGrad = ctx2d.createLinearGradient(barX, 0, splitX, 0);
      redGrad.addColorStop(0, '#dc2626');
      redGrad.addColorStop(1, '#f97316');
      ctx2d.fillStyle = redGrad;
      ctx2d.fillRect(barX, barY, Math.max(0, splitX - barX), barH);

      // 右（2P青）
      const blueGrad = ctx2d.createLinearGradient(splitX, 0, barX + barW, 0);
      blueGrad.addColorStop(0, '#0ea5e9');
      blueGrad.addColorStop(1, '#2563eb');
      ctx2d.fillStyle = blueGrad;
      ctx2d.fillRect(splitX, barY, Math.max(0, barX + barW - splitX), barH);
      ctx2d.restore();

      // バー枠＆センター線
      ctx2d.strokeStyle = '#cbd5e1';
      ctx2d.lineWidth = 3;
      ctx2d.beginPath();
      ctx2d.roundRect(barX, barY, barW, barH, 19);
      ctx2d.stroke();

      ctx2d.strokeStyle = '#0f172a';
      ctx2d.lineWidth = 2.5;
      ctx2d.setLineDash([4, 4]);
      ctx2d.beginPath();
      ctx2d.moveTo(w / 2, barY - 12);
      ctx2d.lineTo(w / 2, barY + barH + 12);
      ctx2d.stroke();
      ctx2d.setLineDash([]);

      // 押し合いグローブ（衝突点）
      const sx = splitX + (Math.random() - 0.5) * clashShake;
      const sy = barY + barH / 2 + (Math.random() - 0.5) * clashShake;
      ctx2d.font = '34px sans-serif';
      ctx2d.textAlign = 'center';
      ctx2d.textBaseline = 'middle';
      ctx2d.fillText('🥊', sx - 16, sy);
      ctx2d.save();
      ctx2d.translate(sx + 16, sy);
      ctx2d.scale(-1, 1);
      ctx2d.fillText('🥊', 0, 0);
      ctx2d.restore();

      // 端のKOラベル
      ctx2d.font = '900 11px sans-serif';
      ctx2d.fillStyle = '#dc2626';
      ctx2d.fillText('1P KO→', barX + barW - 26, 20);
      ctx2d.fillStyle = '#2563eb';
      ctx2d.fillText('←2P KO', barX + 26, 20);

      // 火花パーティクル
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.06;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx2d.save();
        ctx2d.globalAlpha = sp.life;
        ctx2d.fillStyle = sp.color;
        ctx2d.beginPath();
        ctx2d.arc(sp.x, sp.y, 4 * sp.life + 1.5, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.restore();
      }
    }

    function loop(ts) {
      if (started && !finished) {
        const dt = Math.min(0.1, (ts - lastTs) / 1000);
        lastTs = ts;
        timeLeft = Math.max(0, timeLeft - dt);
        timerEl.textContent = `${timeLeft.toFixed(1)}s`;
        timerEl.classList.toggle('is-urgent', timeLeft <= 3.0);

        if (state.mode === 'cpu') {
          const cpuCps =
            state.cpuLevel === 'easy' ? 4.4 : state.cpuLevel === 'hard' ? 8.8 : 6.5;
          cpuAccum += dt * (cpuCps * (0.85 + Math.random() * 0.3));
          while (cpuAccum >= 1 && !finished) {
            cpuAccum -= 1;
            push('p2');
          }
        }

        if (timeLeft <= 0 && !finished) {
          const winner = gauge > 0 ? 'p1' : gauge < 0 ? 'p2' : 'draw';
          finishMash(winner, false);
        }
      }

      visualGauge += (gauge - visualGauge) * 0.25;
      if (clashShake > 0.1) clashShake *= 0.8;
      else clashShake = 0;

      drawMashArena();
      if (!finished && !state.destroyed) {
        requestManagedFrame(loop);
      }
    }
    requestManagedFrame(loop);
  }

  // 初期表示：メニュー画面
  openMenu();

  return {
    destroy() {
      state.destroyed = true;
      clearGameRuntime();
      const el = document.getElementById(STYLE_ID);
      if (el) el.remove();
      container.innerHTML = '';
    },
  };
}
