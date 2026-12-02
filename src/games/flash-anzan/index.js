/**
 * HackerGames 学習・脳トレゲーム
 * 『フラッシュ暗算チャレンジ』
 *
 * 明るく爽やかなライト＆ポップデザインの本格フラッシュ暗算バトル
 * - 外部ライブラリ依存なし（Vanilla JS + Scoped CSS）
 * - 2モード搭載：段位チャレンジ（10級〜十段・名人、ライフ3制）/ カスタム特訓モード
 * - プロ仕様のフラッシュ演出（3→2→1→START!、数字間ブランク90〜110ms、進捗ドット、リズム音）
 * - スマホ（大型画面内テンキー）＆ PC（0-9・Backspace・Delete/Escape・Enter/Space）完全両対応
 * - 回答直後に全数字の式（例：14 + 27 + 9 = 50）とスピードボーナスを表示
 * - 月間ハイスコア記録 & Discord用結果コピー対応
 */

export const meta = {
  id: 'flash-anzan',
  title: 'フラッシュ暗算チャレンジ',
  subtitle: '一瞬で光る数字を足し算！中学生も大人もハマる脳トレ段位戦',
  category: 'study',
  grade: ['all'],
  playTime: 'short',
  tags: ['フラッシュ暗算', '計算', '脳トレ', '段位戦'],
  controls: 'テンキータップ / 数字キー＋Enter',
  accent: '#f97316',
  emoji: '⚡',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-flash-anzan-styles';

/**
 * 段位チャレンジの階級テーブル（10級〜名人：全21段階）
 * speedMs は1口あたりのリズム時間（内部で表示時間 + ブランク90〜110ms に分割）
 */
const DAN_LEVELS = [
  { rankName: '10級', digits: 1, count: 3, speedMs: 900, basePts: 150, badge: '入門' },
  { rankName: '9級',  digits: 1, count: 4, speedMs: 850, basePts: 180, badge: '入門' },
  { rankName: '8級',  digits: 1, count: 5, speedMs: 800, basePts: 220, badge: '初級' },
  { rankName: '7級',  digits: 1, count: 6, speedMs: 750, basePts: 260, badge: '初級' },
  { rankName: '6級',  digits: 2, count: 3, speedMs: 850, basePts: 320, badge: '中級' },
  { rankName: '5級',  digits: 2, count: 4, speedMs: 800, basePts: 380, badge: '中級' },
  { rankName: '4級',  digits: 2, count: 5, speedMs: 720, basePts: 450, badge: '中級' },
  { rankName: '3級',  digits: 2, count: 6, speedMs: 660, basePts: 530, badge: '上級' },
  { rankName: '2級',  digits: 2, count: 7, speedMs: 600, basePts: 620, badge: '上級' },
  { rankName: '1級',  digits: 2, count: 8, speedMs: 540, basePts: 720, badge: '上級' },
  { rankName: '初段', digits: 2, count: 9, speedMs: 500, basePts: 850, badge: '有段' },
  { rankName: '二段', digits: 2, count: 10, speedMs: 460, basePts: 980, badge: '有段' },
  { rankName: '三段', digits: 2, count: 12, speedMs: 420, basePts: 1120, badge: '有段' },
  { rankName: '四段', digits: 3, count: 4, speedMs: 760, basePts: 1280, badge: '高段' },
  { rankName: '五段', digits: 3, count: 5, speedMs: 680, basePts: 1450, badge: '高段' },
  { rankName: '六段', digits: 3, count: 6, speedMs: 600, basePts: 1640, badge: '高段' },
  { rankName: '七段', digits: 3, count: 8, speedMs: 520, basePts: 1850, badge: '師範' },
  { rankName: '八段', digits: 3, count: 10, speedMs: 450, basePts: 2100, badge: '師範' },
  { rankName: '九段', digits: 3, count: 12, speedMs: 390, basePts: 2400, badge: '達人' },
  { rankName: '十段', digits: 3, count: 14, speedMs: 340, basePts: 2750, badge: '達人' },
  { rankName: '名人', digits: 3, count: 15, speedMs: 290, basePts: 3200, badge: '最高位' },
];

const CUSTOM_DIGITS = [
  { value: 1, label: '1桁', desc: '1〜9' },
  { value: 2, label: '2桁', desc: '10〜99' },
  { value: 3, label: '3桁', desc: '100〜999' },
];

const CUSTOM_COUNTS = [3, 5, 8, 10];

const CUSTOM_SPEEDS = [
  { id: 'slow',   label: 'ゆっくり', speedMs: 1000, sub: '1.0s' },
  { id: 'normal', label: 'ふつう',   speedMs: 650,  sub: '0.65s' },
  { id: 'fast',   label: 'はやい',   speedMs: 420,  sub: '0.42s' },
  { id: 'hyper',  label: '超速',     speedMs: 280,  sub: '0.28s' },
];

const MAX_LIVES = 3;
const MAX_ANSWER_LENGTH = 6;

const CSS = `
.faz-root {
  position: relative;
  width: 100%;
  min-height: 100%;
  background: linear-gradient(155deg, #fffdf7 0%, #f0f9ff 52%, #fff7ed 100%);
  color: #0f172a;
  font-family: 'Inter', 'Hiragino Kaku Gothic ProN', 'Yu Gothic UI', system-ui, -apple-system, sans-serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow-x: hidden;
  overflow-y: auto;
  user-select: none;
  -webkit-user-select: none;
  box-sizing: border-box;
}
.faz-root *, .faz-root *::before, .faz-root *::after {
  box-sizing: border-box;
}
.faz-bg-deco {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    radial-gradient(circle at 12% 16%, rgba(249, 115, 22, 0.10) 0%, transparent 34%),
    radial-gradient(circle at 88% 20%, rgba(14, 165, 233, 0.12) 0%, transparent 36%),
    radial-gradient(circle at 50% 90%, rgba(250, 204, 21, 0.10) 0%, transparent 40%);
}
.faz-root.faz-flash-ok::before {
  content: '';
  position: fixed;
  inset: 0;
  background: radial-gradient(circle at center, rgba(16, 185, 129, 0.22), transparent 70%);
  pointer-events: none;
  z-index: 40;
  animation: faz-fade-out 0.42s ease-out forwards;
}
.faz-root.faz-flash-ng::before {
  content: '';
  position: fixed;
  inset: 0;
  background: radial-gradient(circle at center, rgba(239, 68, 68, 0.22), transparent 70%);
  pointer-events: none;
  z-index: 40;
  animation: faz-fade-out 0.45s ease-out forwards;
}
@keyframes faz-fade-out {
  from { opacity: 1; }
  to { opacity: 0; }
}

.faz-wrap {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 720px;
  padding: 12px 14px 22px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

/* Top bar */
.faz-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.faz-brand {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-weight: 900;
  font-size: 0.96rem;
  color: #ea580c;
  letter-spacing: 0.02em;
}
.faz-brand-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: linear-gradient(135deg, #f97316, #fb923c);
  color: #ffffff;
  font-size: 0.95rem;
  box-shadow: 0 3px 8px rgba(249, 115, 22, 0.28);
}
.faz-top-actions {
  display: flex;
  align-items: center;
  gap: 7px;
}
.faz-pill-btn {
  appearance: none;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 0.78rem;
  font-weight: 800;
  padding: 6px 12px;
  border-radius: 999px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
  touch-action: manipulation;
  transition: transform 0.1s, border-color 0.15s, color 0.15s, background 0.15s;
}
.faz-pill-btn:hover {
  border-color: #f97316;
  color: #ea580c;
}
.faz-pill-btn:active {
  transform: scale(0.95);
}
.faz-pill-btn.faz-btn-exit {
  border-color: #bae6fd;
  background: #f0f9ff;
  color: #0369a1;
}
.faz-pill-btn.faz-btn-exit:hover {
  border-color: #0ea5e9;
  background: #e0f2fe;
}
.faz-pill-btn.faz-btn-abort {
  border-color: #fecaca;
  background: #fef2f2;
  color: #dc2626;
}

/* Title Card */
.faz-card {
  background: #ffffff;
  border: 2px solid #fed7aa;
  border-radius: 24px;
  padding: 20px 18px;
  box-shadow: 0 14px 34px rgba(249, 115, 22, 0.10), 0 4px 12px rgba(14, 165, 233, 0.06);
}
.faz-title-card {
  margin: auto 0;
  text-align: center;
}
.faz-badge-row {
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.faz-badge {
  font-size: 0.74rem;
  font-weight: 800;
  padding: 4px 11px;
  border-radius: 999px;
  background: #ffedd5;
  border: 1px solid #fdba74;
  color: #c2410c;
}
.faz-badge.sky {
  background: #e0f2fe;
  border-color: #7dd3fc;
  color: #0369a1;
}
.faz-title {
  margin: 0 0 6px;
  font-size: clamp(1.55rem, 4.6vw, 2.25rem);
  font-weight: 900;
  letter-spacing: 0.02em;
  background: linear-gradient(90deg, #ea580c 0%, #f97316 48%, #0284c7 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.faz-subtitle {
  margin: 0 0 14px;
  font-size: 0.9rem;
  font-weight: 600;
  color: #475569;
  line-height: 1.5;
}
.faz-best-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 15px;
  border-radius: 12px;
  background: #fef9c3;
  border: 1.5px solid #fde047;
  color: #a16207;
  font-size: 0.85rem;
  font-weight: 800;
  margin-bottom: 16px;
}

.faz-mode-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  text-align: left;
}
@media (max-width: 600px) {
  .faz-mode-grid {
    grid-template-columns: 1fr;
  }
}
.faz-mode-panel {
  border-radius: 18px;
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.faz-mode-panel.dan {
  background: linear-gradient(180deg, #fff7ed 0%, #ffffff 100%);
  border: 2px solid #fdba74;
}
.faz-mode-panel.custom {
  background: linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%);
  border: 2px solid #7dd3fc;
}
.faz-mode-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.faz-mode-title {
  font-size: 1.05rem;
  font-weight: 900;
  color: #0f172a;
}
.faz-mode-tag {
  font-size: 0.7rem;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
}
.faz-mode-tag.orange {
  background: #f97316;
  color: #ffffff;
}
.faz-mode-tag.sky {
  background: #0ea5e9;
  color: #ffffff;
}
.faz-mode-desc {
  margin: 0;
  font-size: 0.82rem;
  font-weight: 600;
  color: #475569;
  line-height: 1.48;
}
.faz-dan-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 2px;
}
.faz-dan-chip {
  font-size: 0.72rem;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 8px;
  background: #ffedd5;
  color: #c2410c;
  border: 1px solid #fed7aa;
}

/* Custom selector chips */
.faz-opt-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.faz-opt-label {
  font-size: 0.74rem;
  font-weight: 800;
  color: #0369a1;
}
.faz-opt-row {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.faz-chip-btn {
  appearance: none;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  border-radius: 10px;
  padding: 5px 9px;
  font-size: 0.76rem;
  font-weight: 800;
  cursor: pointer;
  touch-action: manipulation;
  transition: transform 0.1s, border-color 0.14s, background 0.14s, color 0.14s;
}
.faz-chip-btn:hover {
  border-color: #0ea5e9;
}
.faz-chip-btn.active {
  background: #0ea5e9;
  border-color: #0284c7;
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(14, 165, 233, 0.28);
}
.faz-chip-btn:active {
  transform: scale(0.95);
}

.faz-btn-start {
  appearance: none;
  border: none;
  border-radius: 14px;
  padding: 12px 16px;
  font-size: 0.96rem;
  font-weight: 900;
  cursor: pointer;
  margin-top: auto;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  touch-action: manipulation;
  transition: transform 0.12s, box-shadow 0.15s, filter 0.15s;
}
.faz-btn-start.orange {
  background: linear-gradient(135deg, #f97316, #ea580c);
  box-shadow: 0 6px 18px rgba(249, 115, 22, 0.34);
}
.faz-btn-start.sky {
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  box-shadow: 0 6px 18px rgba(14, 165, 233, 0.30);
}
.faz-btn-start:hover {
  filter: brightness(1.05);
}
.faz-btn-start:active {
  transform: scale(0.97);
}

.faz-hint-bar {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px dashed #e2e8f0;
  font-size: 0.78rem;
  font-weight: 600;
  color: #64748b;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
}

/* HUD */
.faz-hud {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 10px;
}
@media (max-width: 480px) {
  .faz-hud {
    grid-template-columns: repeat(2, 1fr);
    gap: 6px;
  }
}
.faz-stat {
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  padding: 7px 10px;
  text-align: center;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.04);
}
.faz-stat.highlight {
  border-color: #fdba74;
  background: #fff7ed;
}
.faz-stat-k {
  font-size: 0.67rem;
  font-weight: 800;
  color: #64748b;
  letter-spacing: 0.03em;
}
.faz-stat-v {
  font-size: 1.05rem;
  font-weight: 900;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  line-height: 1.25;
}
.faz-stat-v.orange {
  color: #ea580c;
}
.faz-stat-v.sky {
  color: #0284c7;
}
.faz-lives {
  letter-spacing: 2px;
  font-size: 0.96rem;
}

/* Flash Board (High-contrast Deep Navy #0f172a) */
.faz-board-shell {
  background: #ffffff;
  border: 2px solid #cbd5e1;
  border-radius: 22px;
  padding: 10px;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
  margin-bottom: 10px;
}
.faz-board {
  position: relative;
  background: #0f172a;
  border-radius: 16px;
  min-height: clamp(148px, 24vh, 200px);
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 2px solid #1e293b;
}
.faz-board-top {
  position: absolute;
  top: 10px;
  left: 14px;
  right: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.faz-spec-pill {
  font-size: 0.72rem;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.10);
  color: #cbd5e1;
  border: 1px solid rgba(255, 255, 255, 0.14);
}
.faz-status-pill {
  font-size: 0.72rem;
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(249, 115, 22, 0.22);
  color: #fdba74;
  border: 1px solid rgba(251, 146, 60, 0.38);
}
.faz-status-pill.sky {
  background: rgba(14, 165, 233, 0.22);
  color: #7dd3fc;
  border-color: rgba(56, 189, 248, 0.42);
}
.faz-status-pill.ok {
  background: rgba(16, 185, 129, 0.24);
  color: #6ee7b7;
  border-color: rgba(52, 211, 153, 0.45);
}
.faz-status-pill.ng {
  background: rgba(239, 68, 68, 0.24);
  color: #fca5a5;
  border-color: rgba(248, 113, 113, 0.45);
}

.faz-flash-display {
  margin-top: 16px;
  margin-bottom: 12px;
  min-height: 1.2em;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-family: ui-monospace, 'SF Mono', 'Menlo', 'Consolas', monospace;
  font-variant-numeric: tabular-nums;
  font-weight: 900;
  line-height: 1.05;
}
.faz-flash-num {
  font-size: clamp(3.3rem, 11vw, 5.2rem);
  color: #ffffff;
  letter-spacing: 0.04em;
  animation: faz-num-pop 0.11s ease-out;
}
.faz-flash-num.alt-yellow {
  color: #fde047;
}
.faz-flash-countdown {
  font-size: clamp(2.4rem, 8vw, 3.8rem);
  color: #fde047;
  letter-spacing: 0.06em;
  animation: faz-num-pop 0.18s ease-out;
}
.faz-flash-countdown.go {
  color: #38bdf8;
  font-size: clamp(2rem, 6.5vw, 3rem);
}
.faz-flash-blank {
  display: inline-block;
  width: 1ch;
  height: 1em;
}
.faz-flash-prompt {
  font-family: inherit;
  font-size: clamp(1.1rem, 3.5vw, 1.45rem);
  font-weight: 800;
  color: #e2e8f0;
}
@keyframes faz-num-pop {
  0% { transform: scale(0.86); opacity: 0.55; }
  100% { transform: scale(1); opacity: 1; }
}

.faz-dots {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px;
  max-width: 100%;
  padding-top: 2px;
}
.faz-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(148, 163, 184, 0.28);
  border: 1.5px solid rgba(148, 163, 184, 0.45);
  transition: transform 0.12s, background 0.12s, border-color 0.12s;
}
.faz-dot.done {
  background: #38bdf8;
  border-color: #7dd3fc;
}
.faz-dot.current {
  background: #fde047;
  border-color: #ffffff;
  transform: scale(1.28);
}

/* Answer Display + Feedback */
.faz-answer-box {
  background: #ffffff;
  border: 2px solid #cbd5e1;
  border-radius: 16px;
  padding: 10px 14px;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 60px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
}
.faz-answer-box.active {
  border-color: #f97316;
  box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.14);
}
.faz-answer-box.ok {
  border-color: #10b981;
  background: #ecfdf5;
}
.faz-answer-box.ng {
  border-color: #ef4444;
  background: #fef2f2;
  animation: faz-shake 0.34s ease;
}
@keyframes faz-shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-7px); }
  45% { transform: translateX(6px); }
  70% { transform: translateX(-4px); }
}
.faz-answer-label {
  font-size: 0.76rem;
  font-weight: 800;
  color: #64748b;
  white-space: nowrap;
}
.faz-answer-val {
  font-family: ui-monospace, 'SF Mono', 'Menlo', 'Consolas', monospace;
  font-size: clamp(1.65rem, 5.5vw, 2.25rem);
  font-weight: 900;
  color: #0f172a;
  letter-spacing: 0.06em;
  font-variant-numeric: tabular-nums;
  text-align: right;
  flex: 1;
  min-height: 1.2em;
}
.faz-answer-placeholder {
  color: #94a3b8;
  font-family: inherit;
  font-size: 0.92rem;
  font-weight: 700;
  letter-spacing: 0;
}

/* Feedback Panel (equation & bonuses) */
.faz-feedback-card {
  background: #ffffff;
  border: 2px solid #cbd5e1;
  border-radius: 18px;
  padding: 14px;
  margin-bottom: 10px;
  text-align: center;
  animation: faz-num-pop 0.18s ease-out;
}
.faz-feedback-card.ok {
  border-color: #6ee7b7;
  background: linear-gradient(180deg, #ecfdf5 0%, #ffffff 100%);
}
.faz-feedback-card.ng {
  border-color: #fca5a5;
  background: linear-gradient(180deg, #fef2f2 0%, #ffffff 100%);
}
.faz-fb-headline {
  font-size: 1.18rem;
  font-weight: 900;
  margin-bottom: 6px;
}
.faz-fb-headline.ok { color: #059669; }
.faz-fb-headline.ng { color: #dc2626; }
.faz-fb-sub {
  font-size: 0.84rem;
  font-weight: 700;
  color: #475569;
  margin-bottom: 10px;
}
.faz-equation-box {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px 12px;
  font-family: ui-monospace, 'SF Mono', 'Menlo', 'Consolas', monospace;
  font-size: 0.96rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.6;
  word-break: break-word;
  margin-bottom: 12px;
}
.faz-equation-ans {
  display: inline-block;
  padding: 1px 8px;
  border-radius: 8px;
  background: #ffedd5;
  color: #c2410c;
  font-weight: 900;
}
.faz-fb-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
}

/* Custom Keypad (No <input>!) */
.faz-keypad-wrap {
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: opacity 0.15s;
}
.faz-keypad-wrap.disabled {
  opacity: 0.45;
  pointer-events: none;
}
.faz-keypad-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.faz-key {
  appearance: none;
  border: 2px solid #cbd5e1;
  border-bottom-width: 4px;
  background: #ffffff;
  color: #0f172a;
  border-radius: 14px;
  min-height: clamp(48px, 7.6vh, 62px);
  font-size: 1.38rem;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: manipulation;
  box-shadow: 0 3px 8px rgba(15, 23, 42, 0.05);
  transition: transform 0.06s, background 0.1s, border-color 0.1s;
}
.faz-key:hover {
  border-color: #38bdf8;
  background: #f0f9ff;
}
.faz-key:active {
  transform: translateY(2px);
  border-bottom-width: 2px;
}
.faz-key.fn-clear {
  background: #fef2f2;
  border-color: #fecaca;
  color: #dc2626;
  font-size: 1.05rem;
}
.faz-key.fn-clear:hover {
  background: #fee2e2;
  border-color: #f87171;
}
.faz-key.fn-back {
  background: #f8fafc;
  border-color: #cbd5e1;
  color: #334155;
  font-size: 1.15rem;
}
.faz-key-submit {
  appearance: none;
  width: 100%;
  border: none;
  border-bottom: 4px solid #c2410c;
  background: linear-gradient(135deg, #f97316, #ea580c);
  color: #ffffff;
  border-radius: 15px;
  min-height: clamp(50px, 7.8vh, 62px);
  font-size: 1.12rem;
  font-weight: 900;
  letter-spacing: 0.04em;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  touch-action: manipulation;
  box-shadow: 0 6px 16px rgba(249, 115, 22, 0.28);
  transition: transform 0.06s, filter 0.12s;
}
.faz-key-submit:hover {
  filter: brightness(1.05);
}
.faz-key-submit:active {
  transform: translateY(2px);
  border-bottom-width: 2px;
}
.faz-key-submit:disabled {
  background: #cbd5e1;
  border-bottom-color: #94a3b8;
  box-shadow: none;
  cursor: not-allowed;
}

/* Result Screen */
.faz-result-card {
  margin: auto 0;
  text-align: center;
}
.faz-rank-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 78px;
  height: 78px;
  border-radius: 22px;
  font-size: 2.3rem;
  font-weight: 900;
  color: #ffffff;
  margin-bottom: 10px;
  box-shadow: 0 10px 24px rgba(249, 115, 22, 0.25);
}
.faz-rank-S { background: linear-gradient(135deg, #f59e0b, #f97316); }
.faz-rank-A { background: linear-gradient(135deg, #0ea5e9, #0284c7); }
.faz-rank-B { background: linear-gradient(135deg, #10b981, #059669); }
.faz-rank-C { background: linear-gradient(135deg, #64748b, #475569); }

.faz-new-record {
  display: inline-block;
  margin-bottom: 8px;
  padding: 4px 12px;
  border-radius: 999px;
  background: #fef08a;
  border: 1.5px solid #eab308;
  color: #854d0e;
  font-size: 0.8rem;
  font-weight: 900;
}
.faz-result-dan {
  font-size: 1.5rem;
  font-weight: 900;
  color: #0f172a;
  margin: 0 0 4px;
}
.faz-result-score {
  font-size: clamp(1.9rem, 6vw, 2.5rem);
  font-weight: 900;
  color: #ea580c;
  font-variant-numeric: tabular-nums;
  margin-bottom: 14px;
}
.faz-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 16px;
}
@media (max-width: 480px) {
  .faz-metrics {
    grid-template-columns: repeat(2, 1fr);
  }
}
.faz-metric {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  padding: 10px 8px;
}
.faz-metric-k {
  font-size: 0.72rem;
  font-weight: 800;
  color: #64748b;
  margin-bottom: 2px;
}
.faz-metric-v {
  font-size: 1.1rem;
  font-weight: 900;
  color: #0f172a;
}

.faz-action-row {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 9px;
}
.faz-btn-main {
  appearance: none;
  border: none;
  border-radius: 13px;
  padding: 11px 18px;
  font-size: 0.92rem;
  font-weight: 900;
  cursor: pointer;
  color: #ffffff;
  background: linear-gradient(135deg, #f97316, #ea580c);
  box-shadow: 0 5px 14px rgba(249, 115, 22, 0.28);
  touch-action: manipulation;
}
.faz-btn-discord {
  appearance: none;
  border: none;
  border-radius: 13px;
  padding: 11px 16px;
  font-size: 0.9rem;
  font-weight: 900;
  cursor: pointer;
  color: #ffffff;
  background: linear-gradient(135deg, #5865f2, #4752c4);
  box-shadow: 0 5px 14px rgba(88, 101, 242, 0.25);
  touch-action: manipulation;
}
.faz-btn-sub {
  appearance: none;
  border: 1.5px solid #cbd5e1;
  border-radius: 13px;
  padding: 11px 15px;
  font-size: 0.88rem;
  font-weight: 800;
  cursor: pointer;
  color: #334155;
  background: #ffffff;
  touch-action: manipulation;
}
.faz-btn-main:active, .faz-btn-discord:active, .faz-btn-sub:active {
  transform: scale(0.96);
}
`;

function injectStyles() {
  if (typeof document === 'undefined') return null;
  let el = document.getElementById(STYLE_ID);
  if (!el) {
    el = document.createElement('style');
    el.id = STYLE_ID;
    el.textContent = CSS;
    document.head.appendChild(el);
  }
  return el;
}

function getDanSpec(levelIndex) {
  if (levelIndex < DAN_LEVELS.length) {
    return DAN_LEVELS[levelIndex];
  }
  // 名人到達後もさらに奥深く挑戦できるマスター防衛戦
  const extra = levelIndex - DAN_LEVELS.length + 1;
  const base = DAN_LEVELS[DAN_LEVELS.length - 1];
  return {
    rankName: `名人+${extra}`,
    digits: 3,
    count: base.count + extra,
    speedMs: Math.max(220, base.speedMs - extra * 10),
    basePts: base.basePts + extra * 350,
    badge: '伝説',
  };
}

function generateNumbers(digits, count) {
  const min = digits === 1 ? 1 : digits === 2 ? 10 : 100;
  const max = digits === 1 ? 9 : digits === 2 ? 99 : 999;
  const nums = [];
  for (let i = 0; i < count; i++) {
    const val = Math.floor(Math.random() * (max - min + 1)) + min;
    nums.push(val);
  }
  return nums;
}

function getComboMultiplier(combo) {
  if (combo >= 12) return 2.5;
  if (combo >= 8) return 2.0;
  if (combo >= 5) return 1.6;
  if (combo >= 3) return 1.3;
  if (combo >= 2) return 1.15;
  return 1.0;
}

function computeRank(mode, maxLevelIdx, score, accuracy) {
  if (mode === 'dan') {
    if (maxLevelIdx >= 10 || score >= 8000) return 'S';
    if (maxLevelIdx >= 6 || score >= 3500) return 'A';
    if (maxLevelIdx >= 3 || score >= 1200) return 'B';
    return 'C';
  }
  if (accuracy >= 90) return 'S';
  if (accuracy >= 70) return 'A';
  if (accuracy >= 50) return 'B';
  return 'C';
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function mount(container, ctx = {}) {
  injectStyles();

  let destroyed = false;
  const timers = new Set();

  const root = document.createElement('div');
  root.className = 'faz-root';
  root.innerHTML = `<div class="faz-bg-deco"></div><div class="faz-wrap"></div>`;
  container.innerHTML = '';
  container.appendChild(root);

  const wrap = root.querySelector('.faz-wrap');

  const state = {
    screen: 'title',       // 'title' | 'playing' | 'result'
    mode: 'dan',           // 'dan' | 'custom'
    phase: 'countdown',    // 'countdown' | 'flashing' | 'blank' | 'input' | 'feedback'

    // Custom mode settings
    customDigits: 2,
    customCount: 5,
    customSpeedId: 'normal',

    // Game progress
    levelIdx: 0,           // Current DAN_LEVELS index (0 = 10級)
    maxLevelIdx: 0,        // Highest cleared or reached
    lives: MAX_LIVES,
    score: 0,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    totalAnswered: 0,

    // Current problem
    numbers: [],
    expectedSum: 0,
    currentSpec: null,
    flashIndex: -1,
    countdownText: '',
    answerStr: '',
    inputStartedAt: 0,

    // Feedback
    lastResult: null,      // { ok, userVal, expected, speedBonus, gained, promotedTo, isMasterClear }

    // Result submission
    scoreRecord: null,     // { isNewRecord, best, seasonKey }
  };

  let inputMode = ctx.input?.getMode?.() || 'touch';

  function getInputPlaceholder() {
    if (state.phase !== 'input') return '数字をよく見て暗算しよう… 👀';
    return inputMode === 'keyboard'
      ? '数字キー(0-9)＋Enterで入力'
      : '下のテンキーで答えを入力';
  }

  const unsubInput = ctx.input?.onModeChange?.((m) => {
    inputMode = m;
    if (!destroyed && state.screen === 'playing' && state.phase === 'input' && !state.answerStr) {
      updateInputDisplayOnly();
    }
  });

  function playSfx(name) {
    try {
      ctx.sound?.play?.(name);
    } catch (_) {
      // Ignore audio errors
    }
  }

  function addTimer(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (!destroyed) fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function clearAllTimers() {
    for (const id of timers) {
      clearTimeout(id);
    }
    timers.clear();
  }

  function triggerScreenFlash(type) {
    root.classList.remove('faz-flash-ok', 'faz-flash-ng');
    // Force reflow to retrigger animation
    void root.offsetWidth;
    root.classList.add(type === 'ok' ? 'faz-flash-ok' : 'faz-flash-ng');
    addTimer(() => {
      root.classList.remove('faz-flash-ok', 'faz-flash-ng');
    }, 460);
  }

  function getActiveSpec() {
    if (state.mode === 'dan') {
      return getDanSpec(state.levelIdx);
    }
    const speedObj = CUSTOM_SPEEDS.find((s) => s.id === state.customSpeedId) || CUSTOM_SPEEDS[1];
    return {
      rankName: '特訓',
      digits: state.customDigits,
      count: state.customCount,
      speedMs: speedObj.speedMs,
      speedLabel: speedObj.label,
      basePts: 0,
      badge: 'カスタム',
    };
  }

  function renderTopBar() {
    const muted = Boolean(ctx.sound?.isMuted?.());
    const muteLabel = muted ? '🔇 音OFF' : '🔊 音ON';

    if (state.screen === 'playing') {
      return `
        <div class="faz-topbar">
          <div class="faz-brand">
            <span class="faz-brand-icon">⚡</span>
            <span>フラッシュ暗算チャレンジ</span>
          </div>
          <div class="faz-top-actions">
            <button type="button" class="faz-pill-btn" data-action="toggle-mute">${muteLabel}</button>
            <button type="button" class="faz-pill-btn faz-btn-abort" data-action="abort">やめる</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="faz-topbar">
        <div class="faz-brand">
          <span class="faz-brand-icon">⚡</span>
          <span>フラッシュ暗算チャレンジ</span>
        </div>
        <div class="faz-top-actions">
          <button type="button" class="faz-pill-btn" data-action="toggle-mute">${muteLabel}</button>
          <button type="button" class="faz-pill-btn faz-btn-exit" data-action="exit">ポータルへ戻る</button>
        </div>
      </div>
    `;
  }

  function renderTitle() {
    clearAllTimers();
    state.screen = 'title';
    const best = Number(ctx.score?.getBest?.(meta.id) || 0);
    const seasonInfo = ctx.score?.getSeasonInfo?.();
    const seasonLabel = seasonInfo?.label ? `${seasonInfo.label} ` : '';

    const digitBtns = CUSTOM_DIGITS.map((d) => `
      <button type="button" class="faz-chip-btn ${state.customDigits === d.value ? 'active' : ''}" data-custom-digits="${d.value}">
        ${d.label}
      </button>
    `).join('');

    const countBtns = CUSTOM_COUNTS.map((c) => `
      <button type="button" class="faz-chip-btn ${state.customCount === c ? 'active' : ''}" data-custom-count="${c}">
        ${c}口
      </button>
    `).join('');

    const speedBtns = CUSTOM_SPEEDS.map((s) => `
      <button type="button" class="faz-chip-btn ${state.customSpeedId === s.id ? 'active' : ''}" data-custom-speed="${s.id}">
        ${s.label} (${s.sub})
      </button>
    `).join('');

    wrap.innerHTML = `
      ${renderTopBar()}
      <div class="faz-card faz-title-card">
        <div class="faz-badge-row">
          <span class="faz-badge">⚡ 脳トレ計算バトル</span>
          <span class="faz-badge sky">📱 テンキー / ⌨️ キーボード両対応</span>
        </div>
        <h1 class="faz-title">${escapeHtml(meta.title)}</h1>
        <p class="faz-subtitle">${escapeHtml(meta.subtitle)}</p>

        <div class="faz-best-pill">
          <span>🏆 ${escapeHtml(seasonLabel)}月間ハイスコア:</span>
          <strong>${best.toLocaleString()} pts</strong>
        </div>

        <div class="faz-mode-grid">
          <div class="faz-mode-panel dan">
            <div class="faz-mode-head">
              <div class="faz-mode-title">🏅 段位チャレンジ</div>
              <span class="faz-mode-tag orange">スコア計測</span>
            </div>
            <p class="faz-mode-desc">
              <strong>10級</strong>（1桁・3口・0.9秒）からスタート！正解するたびに昇級・昇段し、夢の<strong>十段・名人</strong>を目指そう！ライフ3制・連続コンボ＆スピードボーナス付き。
            </p>
            <div class="faz-dan-preview">
              <span class="faz-dan-chip">10級 → 1級</span>
              <span class="faz-dan-chip">初段 → 十段</span>
              <span class="faz-dan-chip">👑 名人</span>
            </div>
            <button type="button" class="faz-btn-start orange" data-action="start-dan">
              ⚡ 段位チャレンジ開始
            </button>
          </div>

          <div class="faz-mode-panel custom">
            <div class="faz-mode-head">
              <div class="faz-mode-title">🎯 カスタム特訓モード</div>
              <span class="faz-mode-tag sky">自由設定</span>
            </div>
            <div class="faz-opt-group">
              <div class="faz-opt-label">桁数</div>
              <div class="faz-opt-row">${digitBtns}</div>
            </div>
            <div class="faz-opt-group">
              <div class="faz-opt-label">口数</div>
              <div class="faz-opt-row">${countBtns}</div>
            </div>
            <div class="faz-opt-group">
              <div class="faz-opt-label">速度</div>
              <div class="faz-opt-row">${speedBtns}</div>
            </div>
            <button type="button" class="faz-btn-start sky" data-action="start-custom">
              🔥 この設定で特訓開始
            </button>
          </div>
        </div>

        <div class="faz-hint-bar">
          <span>💡 スマホは画面内テンキーで入力</span>
          <span>⌨️ PCは 0〜9・Backspace・Delete/Esc(クリア)・Enter(決定)</span>
        </div>
      </div>
    `;
  }

  function startMode(mode) {
    clearAllTimers();
    state.mode = mode;
    state.screen = 'playing';
    state.levelIdx = 0;
    state.maxLevelIdx = 0;
    state.lives = MAX_LIVES;
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.correctCount = 0;
    state.totalAnswered = 0;
    state.scoreRecord = null;
    state.lastResult = null;
    playSfx('click');
    startProblem();
  }

  function startProblem() {
    clearAllTimers();
    const spec = getActiveSpec();
    const numbers = generateNumbers(spec.digits, spec.count);
    const expectedSum = numbers.reduce((acc, n) => acc + n, 0);

    state.currentSpec = spec;
    state.numbers = numbers;
    state.expectedSum = expectedSum;
    state.flashIndex = -1;
    state.answerStr = '';
    state.lastResult = null;
    state.phase = 'countdown';
    state.countdownText = '3';

    renderPlaying();
    playSfx('click');

    addTimer(() => {
      state.countdownText = '2';
      renderPlaying();
      playSfx('click');
    }, 440);

    addTimer(() => {
      state.countdownText = '1';
      renderPlaying();
      playSfx('click');
    }, 880);

    addTimer(() => {
      state.countdownText = 'START!';
      renderPlaying();
      playSfx('powerup');
    }, 1320);

    addTimer(() => {
      runFlashStep(0);
    }, 1780);
  }

  function runFlashStep(idx) {
    if (destroyed || state.screen !== 'playing') return;
    const spec = state.currentSpec;
    if (idx >= state.numbers.length) {
      state.phase = 'input';
      state.flashIndex = state.numbers.length;
      state.inputStartedAt = Date.now();
      renderPlaying();
      return;
    }

    const totalSlotMs = spec.speedMs;
    const blankMs = totalSlotMs <= 350 ? 90 : 105;
    const showMs = Math.max(170, totalSlotMs - blankMs);

    state.phase = 'flashing';
    state.flashIndex = idx;
    renderPlaying();
    playSfx('move');

    addTimer(() => {
      if (destroyed || state.screen !== 'playing') return;
      state.phase = 'blank';
      renderPlaying();

      addTimer(() => {
        runFlashStep(idx + 1);
      }, blankMs);
    }, showMs);
  }

  function appendDigit(digit) {
    if (state.screen !== 'playing' || state.phase !== 'input') return;
    if (state.answerStr.length >= MAX_ANSWER_LENGTH) return;
    if (state.answerStr === '0') {
      state.answerStr = digit;
    } else {
      state.answerStr += digit;
    }
    playSfx('click');
    updateInputDisplayOnly();
  }

  function backspaceAnswer() {
    if (state.screen !== 'playing' || state.phase !== 'input') return;
    if (!state.answerStr) return;
    state.answerStr = state.answerStr.slice(0, -1);
    playSfx('click');
    updateInputDisplayOnly();
  }

  function clearAnswer() {
    if (state.screen !== 'playing' || state.phase !== 'input') return;
    if (!state.answerStr) return;
    state.answerStr = '';
    playSfx('click');
    updateInputDisplayOnly();
  }

  function updateInputDisplayOnly() {
    const ansValEl = wrap.querySelector('[data-role="answer-val"]');
    const submitBtn = wrap.querySelector('[data-action="submit"]');
    if (ansValEl) {
      if (state.answerStr) {
        ansValEl.innerHTML = escapeHtml(state.answerStr);
      } else {
        ansValEl.innerHTML = `<span class="faz-answer-placeholder">${getInputPlaceholder()}</span>`;
      }
    }
    if (submitBtn) {
      submitBtn.disabled = state.answerStr.length === 0;
    }
  }

  function submitAnswer() {
    if (state.screen !== 'playing' || state.phase !== 'input') return;
    if (state.answerStr.length === 0) return;

    const userVal = Number(state.answerStr);
    const expected = state.expectedSum;
    const ok = userVal === expected;
    const elapsedMs = Math.max(0, Date.now() - state.inputStartedAt);

    state.phase = 'feedback';
    state.totalAnswered += 1;

    if (ok) {
      state.correctCount += 1;
      state.combo += 1;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;

      let speedBonus = 0;
      let gained = 0;
      let promotedTo = null;
      let isMasterClear = false;

      if (state.mode === 'dan') {
        const spec = state.currentSpec;
        const mult = getComboMultiplier(state.combo);
        // 3.5秒以内の素早い回答にスピードボーナス（最大+280pt）
        speedBonus = Math.max(0, Math.round((3500 - Math.min(3500, elapsedMs)) / 12.5));
        gained = Math.round(spec.basePts * mult) + speedBonus;
        state.score += gained;

        if (state.levelIdx > state.maxLevelIdx) {
          state.maxLevelIdx = state.levelIdx;
        }
        const prevName = spec.rankName;
        state.levelIdx += 1;
        if (state.levelIdx > state.maxLevelIdx) {
          state.maxLevelIdx = state.levelIdx;
        }
        const nextSpec = getDanSpec(state.levelIdx);
        promotedTo = nextSpec.rankName;
        if (prevName === '十段' && nextSpec.rankName === '名人') {
          isMasterClear = true;
          state.score += 1500;
          gained += 1500;
        }
      }

      state.lastResult = {
        ok: true,
        userVal,
        expected,
        speedBonus,
        gained,
        promotedTo,
        isMasterClear,
      };

      triggerScreenFlash('ok');
      playSfx(isMasterClear ? 'fanfare' : state.mode === 'dan' && state.combo >= 3 ? 'powerup' : 'correct');
      renderPlaying();
    } else {
      state.combo = 0;
      if (state.mode === 'dan') {
        state.lives -= 1;
      }

      state.lastResult = {
        ok: false,
        userVal,
        expected,
        speedBonus: 0,
        gained: 0,
        promotedTo: null,
        isMasterClear: false,
      };

      triggerScreenFlash('ng');
      playSfx('wrong');
      renderPlaying();
    }
  }

  function nextAfterFeedback() {
    if (state.screen !== 'playing' || state.phase !== 'feedback') return;
    playSfx('click');
    if (state.mode === 'dan' && state.lives <= 0) {
      finishGame();
      return;
    }
    startProblem();
  }

  function finishGame() {
    clearAllTimers();
    state.screen = 'result';

    if (state.mode === 'dan') {
      state.scoreRecord = ctx.score?.submit?.(meta.id, state.score) || {
        isNewRecord: false,
        best: state.score,
      };
      playSfx(state.maxLevelIdx >= 10 || state.scoreRecord?.isNewRecord ? 'fanfare' : 'win');
    } else {
      state.scoreRecord = null;
      playSfx('win');
    }

    renderResult();
  }

  function renderHud() {
    const spec = state.currentSpec || getActiveSpec();
    if (state.mode === 'dan') {
      const hearts = '❤️'.repeat(Math.max(0, state.lives)) + '🤍'.repeat(Math.max(0, MAX_LIVES - state.lives));
      const mult = getComboMultiplier(state.combo);
      return `
        <div class="faz-hud">
          <div class="faz-stat highlight">
            <div class="faz-stat-k">現在の段位</div>
            <div class="faz-stat-v orange">${escapeHtml(spec.rankName)}</div>
          </div>
          <div class="faz-stat">
            <div class="faz-stat-k">スコア</div>
            <div class="faz-stat-v">${state.score.toLocaleString()}</div>
          </div>
          <div class="faz-stat">
            <div class="faz-stat-k">連続コンボ</div>
            <div class="faz-stat-v sky">${state.combo} <span style="font-size:0.75rem;color:#64748b">(×${mult})</span></div>
          </div>
          <div class="faz-stat">
            <div class="faz-stat-k">ライフ</div>
            <div class="faz-stat-v faz-lives">${hearts}</div>
          </div>
        </div>
      `;
    }

    const acc = state.totalAnswered > 0 ? Math.round((state.correctCount / state.totalAnswered) * 100) : 0;
    return `
      <div class="faz-hud">
        <div class="faz-stat highlight">
          <div class="faz-stat-k">モード</div>
          <div class="faz-stat-v sky">カスタム特訓</div>
        </div>
        <div class="faz-stat">
          <div class="faz-stat-k">設定</div>
          <div class="faz-stat-v">${spec.digits}桁・${spec.count}口</div>
        </div>
        <div class="faz-stat">
          <div class="faz-stat-k">正答数</div>
          <div class="faz-stat-v">${state.correctCount}/${state.totalAnswered} (${acc}%)</div>
        </div>
        <div class="faz-stat">
          <div class="faz-stat-k">連続正解</div>
          <div class="faz-stat-v orange">${state.combo}</div>
        </div>
      </div>
    `;
  }

  function renderBoard() {
    const spec = state.currentSpec || getActiveSpec();
    const secLabel = `${(spec.speedMs / 1000).toFixed(2).replace(/0$/, '')}秒/口`;
    const specLabel = `${spec.digits}桁 × ${spec.count}口 ｜ ${secLabel}`;

    let statusText = '準備中';
    let statusCls = '';
    let centerHtml = '';

    if (state.phase === 'countdown') {
      statusText = 'カウントダウン';
      const isGo = state.countdownText === 'START!';
      centerHtml = `<div class="faz-flash-countdown ${isGo ? 'go' : ''}">${escapeHtml(state.countdownText)}</div>`;
    } else if (state.phase === 'flashing') {
      statusText = `${state.flashIndex + 1} / ${state.numbers.length} 口目`;
      statusCls = 'sky';
      const num = state.numbers[state.flashIndex];
      const useYellow = state.flashIndex % 2 === 1;
      centerHtml = `<div class="faz-flash-num ${useYellow ? 'alt-yellow' : ''}">${num}</div>`;
    } else if (state.phase === 'blank') {
      statusText = `${state.flashIndex + 1} / ${state.numbers.length} 口目`;
      statusCls = 'sky';
      centerHtml = `<div class="faz-flash-num"><span class="faz-flash-blank">&nbsp;</span></div>`;
    } else if (state.phase === 'input') {
      statusText = '回答タイム ⚡';
      centerHtml = `<div class="faz-flash-prompt">合計はいくつ？ テンキーで答えを入力！</div>`;
    } else if (state.phase === 'feedback') {
      const ok = Boolean(state.lastResult?.ok);
      statusText = ok ? '⭕ 正解！' : '❌ 不正解';
      statusCls = ok ? 'ok' : 'ng';
      centerHtml = `<div class="faz-flash-num ${ok ? 'alt-yellow' : ''}">${state.expectedSum}</div>`;
    }

    const dotsHtml = state.numbers.map((_, i) => {
      let cls = 'faz-dot';
      if (state.phase === 'input' || state.phase === 'feedback') {
        cls += ' done';
      } else if (state.phase === 'flashing' || state.phase === 'blank') {
        if (i < state.flashIndex) cls += ' done';
        else if (i === state.flashIndex) cls += ' current';
      }
      return `<span class="${cls}"></span>`;
    }).join('');

    return `
      <div class="faz-board-shell">
        <div class="faz-board">
          <div class="faz-board-top">
            <span class="faz-spec-pill">${escapeHtml(specLabel)}</span>
            <span class="faz-status-pill ${statusCls}">${escapeHtml(statusText)}</span>
          </div>
          <div class="faz-flash-display">
            ${centerHtml}
          </div>
          <div class="faz-dots" aria-label="進捗">${dotsHtml}</div>
        </div>
      </div>
    `;
  }

  function renderFeedbackOrKeypad() {
    if (state.phase === 'feedback' && state.lastResult) {
      const r = state.lastResult;
      const eqStr = state.numbers.join(' + ');
      let headline = r.ok ? '⭕ ナイス計算！大正解！' : '❌ おしい！計算ミス！';
      let subHtml = '';

      if (r.ok) {
        if (state.mode === 'dan') {
          const bonusTxt = r.speedBonus > 0 ? `（スピードボーナス +${r.speedBonus}）` : '';
          const promoTxt = r.isMasterClear
            ? `👑 <strong>名人</strong>に昇格！！（達成ボーナス +1,500）`
            : `🆙 <strong>${escapeHtml(r.promotedTo)}</strong> へ昇段！`;
          subHtml = `+${r.gained.toLocaleString()} pts ${bonusTxt} ／ ${promoTxt}`;
        } else {
          subHtml = `あなたの回答: <strong>${r.userVal}</strong> ／ 連続正解: <strong>${state.combo}</strong>`;
        }
      } else {
        if (state.mode === 'dan') {
          const lifeTxt = state.lives > 0
            ? `残りライフ ❤️×${state.lives}（同じ段位に再挑戦！）`
            : 'ライフが 0 になりました！結果発表へ進みます';
          subHtml = `あなたの回答: <strong>${r.userVal}</strong> ／ 正解: <strong>${r.expected}</strong><br>${lifeTxt}`;
        } else {
          subHtml = `あなたの回答: <strong>${r.userVal}</strong> ／ 正解: <strong>${r.expected}</strong>`;
        }
      }

      const nextLabel = (state.mode === 'dan' && state.lives <= 0)
        ? '🏆 結果を見る (Enter)'
        : '⚡ 次の問題へ (Enter)';

      const extraBtns = state.mode === 'custom'
        ? `<button type="button" class="faz-btn-sub" data-action="finish-custom">📊 特訓を終了して結果を見る</button>`
        : '';

      return `
        <div class="faz-feedback-card ${r.ok ? 'ok' : 'ng'}">
          <div class="faz-fb-headline ${r.ok ? 'ok' : 'ng'}">${headline}</div>
          <div class="faz-fb-sub">${subHtml}</div>
          <div class="faz-equation-box">
            ${escapeHtml(eqStr)} = <span class="faz-equation-ans">${r.expected}</span>
          </div>
          <div class="faz-fb-actions">
            <button type="button" class="faz-btn-main" data-action="next-problem">${nextLabel}</button>
            ${extraBtns}
          </div>
        </div>
      `;
    }

    const isInput = state.phase === 'input';
    const boxCls = isInput ? 'active' : '';
    const answerHtml = state.answerStr
      ? escapeHtml(state.answerStr)
      : `<span class="faz-answer-placeholder">${getInputPlaceholder()}</span>`;

    return `
      <div class="faz-answer-box ${boxCls}">
        <span class="faz-answer-label">こたえ</span>
        <div class="faz-answer-val" data-role="answer-val">${answerHtml}</div>
      </div>

      <div class="faz-keypad-wrap ${isInput ? '' : 'disabled'}">
        <div class="faz-keypad-grid">
          <button type="button" class="faz-key" data-digit="7">7</button>
          <button type="button" class="faz-key" data-digit="8">8</button>
          <button type="button" class="faz-key" data-digit="9">9</button>
          <button type="button" class="faz-key" data-digit="4">4</button>
          <button type="button" class="faz-key" data-digit="5">5</button>
          <button type="button" class="faz-key" data-digit="6">6</button>
          <button type="button" class="faz-key" data-digit="1">1</button>
          <button type="button" class="faz-key" data-digit="2">2</button>
          <button type="button" class="faz-key" data-digit="3">3</button>
          <button type="button" class="faz-key fn-clear" data-action="clear">C</button>
          <button type="button" class="faz-key" data-digit="0">0</button>
          <button type="button" class="faz-key fn-back" data-action="backspace" aria-label="1文字消す">⌫</button>
        </div>
        <button type="button" class="faz-key-submit" data-action="submit" ${state.answerStr.length === 0 ? 'disabled' : ''}>
          ⚡ 決定 (Enter)
        </button>
      </div>
    `;
  }

  function renderPlaying() {
    wrap.innerHTML = `
      ${renderTopBar()}
      ${renderHud()}
      ${renderBoard()}
      ${renderFeedbackOrKeypad()}
    `;
  }

  function renderResult() {
    const accuracy = state.totalAnswered > 0
      ? Math.round((state.correctCount / state.totalAnswered) * 100)
      : 0;

    const reachedSpec = state.mode === 'dan' ? getDanSpec(state.maxLevelIdx) : null;
    const danLabel = state.mode === 'dan' ? reachedSpec.rankName : 'カスタム特訓';
    const rank = computeRank(state.mode, state.maxLevelIdx, state.score, accuracy);
    const isNewRecord = Boolean(state.scoreRecord?.isNewRecord);
    const bestScore = Number(state.scoreRecord?.best ?? ctx.score?.getBest?.(meta.id) ?? 0);

    const scoreHtml = state.mode === 'dan'
      ? `<div class="faz-result-score">${state.score.toLocaleString()} pts</div>`
      : `<div class="faz-result-score" style="color:#0284c7">${state.correctCount} / ${state.totalAnswered} 問正解</div>`;

    const danSubHtml = state.mode === 'dan'
      ? `到達段位: <strong>${escapeHtml(danLabel)}</strong>（月間ベスト: ${bestScore.toLocaleString()} pts）`
      : `${state.customDigits}桁 × ${state.customCount}口（${(CUSTOM_SPEEDS.find((s) => s.id === state.customSpeedId)?.label || 'ふつう')}）`;

    const newRecBadge = (state.mode === 'dan' && isNewRecord)
      ? `<div class="faz-new-record">🎉 今月のハイスコア更新！</div>`
      : '';

    wrap.innerHTML = `
      ${renderTopBar()}
      <div class="faz-card faz-result-card">
        <div class="faz-rank-badge faz-rank-${rank}">${rank}</div>
        <div>${newRecBadge}</div>
        <h2 class="faz-result-dan">${state.mode === 'dan' ? `到達段位：${escapeHtml(danLabel)}` : 'カスタム特訓 まとめ'}</h2>
        <p class="faz-subtitle" style="margin-bottom:8px">${danSubHtml}</p>
        ${scoreHtml}

        <div class="faz-metrics">
          <div class="faz-metric">
            <div class="faz-metric-k">正答数</div>
            <div class="faz-metric-v">${state.correctCount}問 <span style="font-size:0.78rem;color:#64748b">(${accuracy}%)</span></div>
          </div>
          <div class="faz-metric">
            <div class="faz-metric-k">最大コンボ</div>
            <div class="faz-metric-v">${state.maxCombo} 連続</div>
          </div>
          <div class="faz-metric">
            <div class="faz-metric-k">${state.mode === 'dan' ? '到達段位' : 'ランク'}</div>
            <div class="faz-metric-v">${state.mode === 'dan' ? escapeHtml(danLabel) : `Rank ${rank}`}</div>
          </div>
        </div>

        <div class="faz-action-row">
          <button type="button" class="faz-btn-main" data-action="retry">⚡ もう1回挑戦</button>
          <button type="button" class="faz-btn-discord" data-action="copy-discord" data-rank="${rank}" data-dan="${escapeHtml(danLabel)}" data-accuracy="${accuracy}">📋 Discord用結果コピー</button>
          <button type="button" class="faz-btn-sub" data-action="to-title">モード選択へ</button>
        </div>
      </div>
    `;
  }

  async function handleCopyDiscord(btn) {
    playSfx('click');
    const rank = btn.getAttribute('data-rank') || 'C';
    const dan = btn.getAttribute('data-dan') || '10級';
    const accuracy = btn.getAttribute('data-accuracy') || '0';

    const scoreText = state.mode === 'dan'
      ? `${state.score.toLocaleString()} pts`
      : `${state.correctCount}/${state.totalAnswered}問正解 (${accuracy}%)`;

    const rankText = state.mode === 'dan'
      ? `Rank ${rank}（到達段位: ${dan}）`
      : `Rank ${rank}（カスタム特訓）`;

    const extraText = state.mode === 'dan'
      ? `正答 ${state.correctCount}問 (${accuracy}%) / 最大コンボ ${state.maxCombo}`
      : `${state.customDigits}桁×${state.customCount}口 / 最大コンボ ${state.maxCombo}`;

    const ok = await ctx.share?.copyResult?.({
      gameTitle: meta.title,
      scoreText,
      rank: rankText,
      extra: extraText,
    });

    const orig = '📋 Discord用結果コピー';
    btn.textContent = ok !== false ? '✅ コピー完了！' : '⚠️ コピー失敗';
    addTimer(() => {
      if (btn.isConnected) btn.textContent = orig;
    }, 2000);
  }

  function onRootClick(e) {
    const btn = e.target.closest('button');
    if (!btn || !root.contains(btn)) return;

    const digitAttr = btn.getAttribute('data-digit');
    if (digitAttr !== null) {
      appendDigit(digitAttr);
      return;
    }

    const customDigitsAttr = btn.getAttribute('data-custom-digits');
    if (customDigitsAttr !== null) {
      state.customDigits = Number(customDigitsAttr);
      playSfx('click');
      renderTitle();
      return;
    }

    const customCountAttr = btn.getAttribute('data-custom-count');
    if (customCountAttr !== null) {
      state.customCount = Number(customCountAttr);
      playSfx('click');
      renderTitle();
      return;
    }

    const customSpeedAttr = btn.getAttribute('data-custom-speed');
    if (customSpeedAttr !== null) {
      state.customSpeedId = customSpeedAttr;
      playSfx('click');
      renderTitle();
      return;
    }

    const action = btn.getAttribute('data-action');
    switch (action) {
      case 'toggle-mute':
        ctx.sound?.toggleMute?.();
        playSfx('click');
        if (state.screen === 'title') renderTitle();
        else if (state.screen === 'playing') renderPlaying();
        else if (state.screen === 'result') renderResult();
        break;
      case 'exit':
        playSfx('click');
        ctx.onExit?.();
        break;
      case 'abort':
      case 'to-title':
        playSfx('click');
        renderTitle();
        break;
      case 'start-dan':
        startMode('dan');
        break;
      case 'start-custom':
        startMode('custom');
        break;
      case 'clear':
        clearAnswer();
        break;
      case 'backspace':
        backspaceAnswer();
        break;
      case 'submit':
        submitAnswer();
        break;
      case 'next-problem':
        nextAfterFeedback();
        break;
      case 'finish-custom':
        playSfx('click');
        finishGame();
        break;
      case 'retry':
        startMode(state.mode);
        break;
      case 'copy-discord':
        handleCopyDiscord(btn);
        break;
      default:
        break;
    }
  }

  function onKeyDown(e) {
    if (destroyed) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const key = e.key;

    if (state.screen === 'playing') {
      if (state.phase === 'input') {
        if (key >= '0' && key <= '9') {
          e.preventDefault();
          appendDigit(key);
        } else if (key === 'Backspace') {
          e.preventDefault();
          backspaceAnswer();
        } else if (key === 'Delete' || key === 'Escape' || key === 'c' || key === 'C') {
          e.preventDefault();
          clearAnswer();
        } else if (key === 'Enter' || key === ' ') {
          e.preventDefault();
          submitAnswer();
        }
      } else if (state.phase === 'feedback') {
        if (key === 'Enter' || key === ' ') {
          e.preventDefault();
          nextAfterFeedback();
        } else if (key === 'Escape') {
          e.preventDefault();
          playSfx('click');
          renderTitle();
        }
      } else if (key === 'Escape') {
        e.preventDefault();
        playSfx('click');
        renderTitle();
      }
      return;
    }

    if (state.screen === 'title') {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        startMode('dan');
      }
      return;
    }

    if (state.screen === 'result') {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        startMode(state.mode);
      } else if (key === 'Escape') {
        e.preventDefault();
        playSfx('click');
        renderTitle();
      }
    }
  }

  root.addEventListener('click', onRootClick);
  window.addEventListener('keydown', onKeyDown);

  renderTitle();

  return {
    destroy() {
      destroyed = true;
      clearAllTimers();
      root.removeEventListener('click', onRootClick);
      window.removeEventListener('keydown', onKeyDown);
      if (typeof unsubInput === 'function') {
        try {
          unsubInput();
        } catch (_) {
          // Ignore unsubscribe errors
        }
      }
      if (typeof document !== 'undefined') {
        const styleEl = document.getElementById(STYLE_ID);
        if (styleEl && styleEl.parentNode) {
          styleEl.parentNode.removeChild(styleEl);
        }
      }
      container.innerHTML = '';
    },
  };
}
