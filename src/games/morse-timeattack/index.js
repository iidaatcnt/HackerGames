/**
 * HackerGames 学習・トレーニングゲーム（URL直叩き専用プロトタイプ）
 * 『モールス2分間タイムアタック（無線通信士トレーニング版）』
 *
 * - ポータル非表示（meta.hidden = true）、#play/morse-timeattack 直叩き起動専用
 * - 既存の src/games/morse-learn/ には一切依存・干渉しない完全独立モジュール
 * - 3段階コース（初級: 1文字4択 / 中級: 3文字単語＆数字まじり類似4択 / 上級: 実戦ワード＆数字入り綴り入力）
 * - 5 / 10 / 15 / 20 WPM（デフォルト 15 WPM・変更後維持）
 * - 勝手に始まらない待機画面 → 「▶ スタート」で 2:00 カウントダウン開始
 * - 3段階評価（⭕正解 / ❓パス -20 / ❌誤答 -150）＋ 上級リアル通信「?」混ぜ部分受信（+40〜+70）
 * - 終了時通信品質評価（ノーミス ×1.25 / 正答率95%以上 ×1.1 / 正答率80%未満 精度見直しゲート）
 * - 同期 AudioContext 初期化・ポータルミュート即時追従・5msクリックレス停止・ゴースト再生完全防止
 */

import {
  GAME_DURATION_SEC,
  DEFAULT_WPM,
  WPM_OPTIONS,
  COURSES,
  SCORE_RULES,
  getWpmMultiplier,
  formatMorseDots,
  formatMorseBreakdown,
  buildTimeline,
  normalizeMorseInput,
  generateBeginnerQuestion,
  generateIntermediateQuestion,
  createAdvancedDeck,
  generateAdvancedQuestion,
  evaluateAdvancedAnswer,
  scoreAnswer,
  evaluateSessionResult,
  buildSharePayload,
  shouldIgnoreKeyEvent,
} from './logic.js';

export * from './logic.js';

export const meta = {
  id: 'morse-timeattack',
  hidden: true,
  title: 'モールス2分間タイムアタック',
  subtitle: '無線通信士トレーニング版：2分間で正確に何問受信できるか挑戦！',
  category: 'study',
  grade: ['all'],
  playTime: 'short',
  tags: ['モールス信号', 'タイムアタック', '無線通信士', 'トレーニング'],
  controls: 'タップ / キーボード',
  accent: '#0ea5e9',
  emoji: '📻',
  concierge: {
    isStudy: true,
    isAction: true,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-morse-timeattack-styles';
const CW_FREQ = 700;
const CW_RAMP_SEC = 0.005;
const CW_GAIN = 0.24;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatClock(ms) {
  const clamped = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(clamped / 60);
  const sec = clamped % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function renderHighlightedPartial(userAnswer, target) {
  const u = String(userAnswer || '');
  const t = String(target || '');
  let html = '';
  for (let i = 0; i < t.length; i++) {
    if (u[i] === '?') {
      html += `<span class="mta-hl-miss">${escapeHtml(t[i])}</span>`;
    } else {
      html += escapeHtml(t[i]);
    }
  }
  return html;
}

const STYLES = `
.mta-root {
  position: relative;
  width: 100%;
  max-width: 100%;
  min-height: 100%;
  background:
    radial-gradient(circle at 10% 8%, rgba(14, 165, 233, 0.14), transparent 44%),
    radial-gradient(circle at 90% 90%, rgba(139, 92, 246, 0.12), transparent 46%),
    linear-gradient(155deg, #f0f9ff 0%, #ffffff 54%, #f8fafc 100%);
  color: #0f172a;
  font-family: 'Segoe UI', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', system-ui, -apple-system, sans-serif;
  overflow-x: hidden;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  touch-action: manipulation;
}
.mta-root *, .mta-root *::before, .mta-root *::after {
  box-sizing: border-box;
}
.mta-wrap {
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  padding: 10px 12px 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

/* Top Bar */
.mta-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  background: rgba(255, 255, 255, 0.94);
  border: 2px solid #e0f2fe;
  border-radius: 16px;
  padding: 10px 12px;
  box-shadow: 0 6px 18px rgba(14, 165, 233, 0.08);
}
.mta-brand {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}
.mta-brand-icon {
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  border-radius: 12px;
  background: linear-gradient(135deg, #0284c7, #38bdf8);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  box-shadow: 0 4px 10px rgba(2, 132, 199, 0.25);
}
.mta-brand-text {
  min-width: 0;
}
.mta-brand-title {
  font-size: 15.5px;
  font-weight: 900;
  color: #0f172a;
  line-height: 1.2;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.mta-proto-pill {
  font-size: 10px;
  font-weight: 800;
  color: #0369a1;
  background: #e0f2fe;
  border-radius: 999px;
  padding: 2px 7px;
  white-space: nowrap;
}
.mta-brand-sub {
  font-size: 11px;
  color: #64748b;
  margin-top: 2px;
}

.mta-wpm-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.mta-wpm-group {
  display: inline-flex;
  background: #f1f5f9;
  border-radius: 12px;
  padding: 3px;
  gap: 2px;
  max-width: 100%;
}
.mta-wpm-btn {
  border: none;
  background: transparent;
  color: #475569;
  font-size: 11.5px;
  font-weight: 800;
  padding: 5px 8px;
  border-radius: 9px;
  cursor: pointer;
  transition: all 0.14s ease;
  white-space: nowrap;
}
.mta-wpm-btn:hover {
  color: #0f172a;
  background: rgba(255, 255, 255, 0.7);
}
.mta-wpm-btn.is-active {
  background: #0284c7;
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(2, 132, 199, 0.32);
}
.mta-wpm-mult {
  font-size: 11px;
  font-weight: 800;
  color: #0369a1;
  background: #e0f2fe;
  border-radius: 999px;
  padding: 4px 8px;
  white-space: nowrap;
}

/* Cards */
.mta-card {
  background: rgba(255, 255, 255, 0.96);
  border: 2px solid #e2e8f0;
  border-radius: 18px;
  padding: 14px;
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.05);
}

/* Ready / Standby Screen */
.mta-section-label {
  font-size: 12px;
  font-weight: 900;
  color: #475569;
  letter-spacing: 0.03em;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mta-course-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.mta-course-card {
  text-align: left;
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  border-radius: 15px;
  padding: 12px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: all 0.15s ease;
  color: inherit;
  font: inherit;
  min-width: 0;
}
.mta-course-card:hover {
  border-color: var(--course-color, #0ea5e9);
  background: #ffffff;
  transform: translateY(-1px);
}
.mta-course-card.is-active {
  border-color: var(--course-color, #0ea5e9);
  background: #ffffff;
  box-shadow: 0 6px 18px rgba(14, 165, 233, 0.16);
}
.mta-course-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.mta-course-badge {
  font-size: 11px;
  font-weight: 900;
  color: #ffffff;
  background: var(--course-color, #0ea5e9);
  padding: 2px 9px;
  border-radius: 999px;
}
.mta-course-check {
  font-size: 12px;
  font-weight: 900;
  color: var(--course-color, #0ea5e9);
}
.mta-course-title {
  font-size: 14px;
  font-weight: 900;
  color: #0f172a;
  line-height: 1.3;
}
.mta-course-desc {
  font-size: 11.5px;
  color: #475569;
  line-height: 1.45;
}

.mta-option-bar {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 13px;
  background: #ecfdf5;
  border: 1.5px solid #a7f3d0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.mta-toggle-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 800;
  color: #065f46;
  cursor: pointer;
}
.mta-toggle-input {
  width: 18px;
  height: 18px;
  accent-color: #10b981;
  cursor: pointer;
}
.mta-option-hint {
  font-size: 11.5px;
  font-weight: 700;
  color: #047857;
}

.mta-rules-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.mta-rule-pill {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 8px 10px;
  font-size: 11.5px;
  line-height: 1.45;
  color: #334155;
}
.mta-rule-pill strong {
  color: #0f172a;
}

.mta-start-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 6px 0 2px;
}
.mta-start-btn {
  width: 100%;
  max-width: 420px;
  border: none;
  border-radius: 16px;
  padding: 15px 22px;
  background: linear-gradient(135deg, #0284c7 0%, #0ea5e9 55%, #2563eb 100%);
  color: #ffffff;
  font-size: 17px;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(2, 132, 199, 0.34);
  transition: transform 0.12s ease, box-shadow 0.12s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.mta-start-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(2, 132, 199, 0.42);
}
.mta-start-btn:active {
  transform: translateY(1px);
}
.mta-start-note {
  font-size: 11.5px;
  color: #64748b;
  font-weight: 700;
  text-align: center;
}

/* Playing HUD */
.mta-hud {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 10px;
  background: #0f172a;
  color: #f8fafc;
  border-radius: 16px;
  padding: 10px 14px;
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.18);
}
.mta-timer-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: rgba(255, 255, 255, 0.08);
  border: 1.5px solid rgba(56, 189, 248, 0.35);
  border-radius: 12px;
  padding: 5px 12px;
  min-width: 92px;
}
.mta-timer-box.is-warn {
  border-color: #fbbf24;
  background: rgba(251, 191, 36, 0.16);
}
.mta-timer-box.is-danger {
  border-color: #fb7185;
  background: rgba(244, 63, 94, 0.22);
  animation: mta-pulse 0.8s ease-in-out infinite;
}
@keyframes mta-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.03); }
}
.mta-timer-label {
  font-size: 9.5px;
  font-weight: 800;
  color: #94a3b8;
  letter-spacing: 0.06em;
}
.mta-timer-val {
  font-size: 22px;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
  color: #38bdf8;
}
.mta-timer-box.is-warn .mta-timer-val { color: #fde047; }
.mta-timer-box.is-danger .mta-timer-val { color: #fda4af; }

.mta-hud-stats {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
}
.mta-hud-chip {
  font-size: 12px;
  font-weight: 800;
  background: rgba(255, 255, 255, 0.09);
  border-radius: 10px;
  padding: 5px 9px;
  white-space: nowrap;
}
.mta-hud-chip.is-combo {
  background: rgba(245, 158, 11, 0.22);
  color: #fde68a;
}

.mta-score-box {
  text-align: right;
  min-width: 84px;
}
.mta-score-label {
  font-size: 10px;
  font-weight: 800;
  color: #94a3b8;
}
.mta-score-val {
  font-size: 20px;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  color: #ffffff;
  line-height: 1.15;
}

/* Signal Console */
.mta-console {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.mta-console-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mta-q-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.mta-q-num {
  font-size: 12px;
  font-weight: 900;
  color: #0369a1;
  background: #e0f2fe;
  padding: 3px 9px;
  border-radius: 999px;
}
.mta-q-course {
  font-size: 12px;
  font-weight: 800;
  color: #475569;
}
.mta-abort-btn {
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #475569;
  font-size: 11.5px;
  font-weight: 800;
  padding: 5px 10px;
  border-radius: 9px;
  cursor: pointer;
}
.mta-abort-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.mta-led-stage {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  border-radius: 16px;
  padding: 14px 16px;
  color: #f8fafc;
}
.mta-led-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.mta-led-lamp {
  width: 34px;
  height: 34px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #475569, #1e293b);
  border: 2.5px solid #64748b;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.5);
  transition: background 0.04s linear, box-shadow 0.04s linear, border-color 0.04s linear;
}
.mta-led-lamp.is-on {
  background: radial-gradient(circle at 35% 35%, #fef08a, #f59e0b 65%, #d97706);
  border-color: #fef08a;
  box-shadow: 0 0 18px #f59e0b, 0 0 34px rgba(251, 191, 36, 0.65);
}
.mta-led-status {
  font-size: 14px;
  font-weight: 900;
  color: #f8fafc;
}
.mta-led-sub {
  font-size: 11px;
  color: #94a3b8;
  margin-top: 2px;
}

.mta-signal-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.mta-action-btn {
  border: none;
  border-radius: 12px;
  padding: 10px 14px;
  font-size: 13px;
  font-weight: 900;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: transform 0.1s ease, filter 0.1s ease;
  white-space: nowrap;
}
.mta-action-btn:active {
  transform: scale(0.97);
}
.mta-action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.mta-btn-replay {
  background: #38bdf8;
  color: #082f49;
}
.mta-btn-replay:hover:not(:disabled) {
  filter: brightness(1.06);
}
.mta-btn-pass {
  background: #fde68a;
  color: #78350f;
}
.mta-btn-pass:hover:not(:disabled) {
  filter: brightness(1.04);
}
.mta-kbd {
  font-size: 10px;
  font-weight: 900;
  padding: 1px 5px;
  border-radius: 5px;
  background: rgba(15, 23, 42, 0.15);
}

/* Feedback Banner */
.mta-feedback {
  min-height: 44px;
  border-radius: 12px;
  padding: 9px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 800;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  color: #475569;
  flex-wrap: wrap;
}
.mta-feedback.is-correct {
  background: #ecfdf5;
  border-color: #34d399;
  color: #065f46;
}
.mta-feedback.is-pass {
  background: #fffbeb;
  border-color: #fbbf24;
  color: #92400e;
}
.mta-feedback.is-partial {
  background: #fefce8;
  border-color: #eab308;
  color: #854d0e;
}
.mta-feedback.is-wrong {
  background: #fff1f2;
  border-color: #fb7185;
  color: #9f1239;
}
.mta-feedback-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  opacity: 0.9;
}
.mta-hl-miss {
  display: inline-block;
  padding: 0 3px;
  border-radius: 4px;
  background: #fde047;
  color: #713f12;
}

/* 4-Choice Grid */
.mta-choices {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.mta-choice-btn {
  position: relative;
  border: 2.5px solid #cbd5e1;
  background: #ffffff;
  color: #0f172a;
  border-radius: 16px;
  padding: 18px 12px;
  font-size: 24px;
  font-weight: 900;
  letter-spacing: 0.08em;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 0 #e2e8f0;
  transition: transform 0.08s ease, border-color 0.12s ease, background 0.12s ease;
  min-width: 0;
}
.mta-choice-btn:hover:not(:disabled) {
  border-color: #0ea5e9;
  background: #f0f9ff;
}
.mta-choice-btn:active:not(:disabled) {
  transform: translateY(2px);
}
.mta-choice-btn:disabled {
  cursor: default;
}
.mta-choice-key {
  position: absolute;
  top: 7px;
  left: 9px;
  font-size: 11px;
  font-weight: 900;
  color: #64748b;
  background: #f1f5f9;
  border-radius: 6px;
  padding: 2px 6px;
  letter-spacing: 0;
}
.mta-choice-btn.is-correct {
  border-color: #10b981;
  background: #d1fae5;
  color: #065f46;
  box-shadow: 0 4px 0 #6ee7b7;
}
.mta-choice-btn.is-wrong {
  border-color: #f43f5e;
  background: #ffe4e6;
  color: #9f1239;
  box-shadow: 0 4px 0 #fda4af;
}

/* Advanced Text Input */
.mta-adv-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.mta-guide-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mta-guide-label {
  font-size: 12.5px;
  font-weight: 900;
  color: #5b21b6;
  background: #f3e8ff;
  border-radius: 999px;
  padding: 4px 10px;
}
.mta-guide-slots {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.mta-slot {
  width: 34px;
  height: 38px;
  border-radius: 10px;
  border: 2px dashed #cbd5e1;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  font-weight: 900;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color: #94a3b8;
}
.mta-slot.is-filled {
  border-style: solid;
  border-color: #0ea5e9;
  background: #e0f2fe;
  color: #0c4a6e;
}
.mta-slot.is-unknown {
  border-style: solid;
  border-color: #f59e0b;
  background: #fef3c7;
  color: #92400e;
}

.mta-adv-form {
  display: flex;
  align-items: stretch;
  gap: 8px;
  width: 100%;
}
.mta-adv-input {
  flex: 1 1 auto;
  min-width: 0;
  border: 2.5px solid #cbd5e1;
  border-radius: 14px;
  padding: 12px 14px;
  font-size: 20px;
  font-weight: 900;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color: #0f172a;
  background: #ffffff;
  outline: none;
}
.mta-adv-input:focus {
  border-color: #8b5cf6;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.18);
}
.mta-adv-qmark-btn {
  flex: 0 0 auto;
  border: 2px solid #f59e0b;
  background: #fef3c7;
  color: #92400e;
  font-size: 18px;
  font-weight: 900;
  padding: 0 14px;
  border-radius: 14px;
  cursor: pointer;
}
.mta-adv-qmark-btn:hover {
  background: #fde68a;
}
.mta-adv-submit-btn {
  flex: 0 0 auto;
  border: none;
  background: linear-gradient(135deg, #7c3aed, #6366f1);
  color: #ffffff;
  font-size: 14px;
  font-weight: 900;
  padding: 0 18px;
  border-radius: 14px;
  cursor: pointer;
  white-space: nowrap;
}
.mta-adv-submit-btn:hover:not(:disabled) {
  filter: brightness(1.06);
}
.mta-adv-hint {
  font-size: 11.5px;
  color: #64748b;
  line-height: 1.45;
}

/* Result Screen */
.mta-result-hero {
  border-radius: 18px;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  border: 2px solid #bae6fd;
  background: linear-gradient(135deg, #f0f9ff 0%, #ffffff 60%, #fefce8 100%);
}
.mta-result-hero.is-fail {
  border-color: #fda4af;
  background: linear-gradient(135deg, #fff1f2 0%, #ffffff 60%, #fffbeb 100%);
}
.mta-rank-cluster {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.mta-rank-badge {
  width: 66px;
  height: 66px;
  flex: 0 0 auto;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: 900;
  color: #ffffff;
  background: linear-gradient(135deg, #0284c7, #38bdf8);
  box-shadow: 0 6px 16px rgba(2, 132, 199, 0.28);
}
.mta-rank-badge.tone-s { background: linear-gradient(135deg, #f59e0b, #eab308); }
.mta-rank-badge.tone-a { background: linear-gradient(135deg, #0284c7, #6366f1); }
.mta-rank-badge.tone-b { background: linear-gradient(135deg, #10b981, #059669); }
.mta-rank-badge.tone-c { background: linear-gradient(135deg, #64748b, #475569); }
.mta-rank-badge.tone-fail {
  background: linear-gradient(135deg, #e11d48, #f43f5e);
  font-size: 20px;
}
.mta-rank-title {
  font-size: 18px;
  font-weight: 900;
  color: #0f172a;
}
.mta-rank-sub {
  font-size: 12px;
  color: #475569;
  font-weight: 700;
  margin-top: 2px;
}
.mta-badges-row {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 6px;
}
.mta-quality-badge {
  font-size: 11.5px;
  font-weight: 900;
  padding: 3px 9px;
  border-radius: 999px;
  background: #fef3c7;
  color: #92400e;
  border: 1.5px solid #fcd34d;
}
.mta-final-score-wrap {
  text-align: right;
}
.mta-final-score-label {
  font-size: 11px;
  font-weight: 800;
  color: #64748b;
}
.mta-final-score-num {
  font-size: 30px;
  font-weight: 900;
  color: #0284c7;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}
.mta-final-score-sub {
  font-size: 11px;
  font-weight: 800;
  color: #059669;
  margin-top: 2px;
}

.mta-gate-alert {
  background: #fff1f2;
  border: 2px solid #fda4af;
  border-radius: 14px;
  padding: 11px 13px;
  font-size: 12.5px;
  font-weight: 800;
  color: #9f1239;
  line-height: 1.5;
}

.mta-stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.mta-stat-box {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 13px;
  padding: 10px 8px;
  text-align: center;
}
.mta-stat-label {
  font-size: 11px;
  font-weight: 800;
  color: #64748b;
}
.mta-stat-value {
  font-size: 18px;
  font-weight: 900;
  color: #0f172a;
  margin-top: 2px;
  font-variant-numeric: tabular-nums;
}

.mta-result-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.mta-btn-primary {
  flex: 1 1 160px;
  border: none;
  border-radius: 13px;
  padding: 12px 14px;
  background: linear-gradient(135deg, #0284c7, #0ea5e9);
  color: #ffffff;
  font-size: 14px;
  font-weight: 900;
  cursor: pointer;
}
.mta-btn-secondary {
  flex: 1 1 140px;
  border: 2px solid #cbd5e1;
  border-radius: 13px;
  padding: 11px 14px;
  background: #ffffff;
  color: #0f172a;
  font-size: 13.5px;
  font-weight: 800;
  cursor: pointer;
}
.mta-btn-discord {
  flex: 1 1 160px;
  border: none;
  border-radius: 13px;
  padding: 12px 14px;
  background: #5865f2;
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 900;
  cursor: pointer;
}
.mta-btn-primary:hover, .mta-btn-discord:hover { filter: brightness(1.06); }
.mta-btn-secondary:hover { background: #f8fafc; }

/* Review List */
.mta-review-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}
.mta-review-title {
  font-size: 14px;
  font-weight: 900;
  color: #0f172a;
}
.mta-review-led-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 800;
  color: #475569;
  background: #f1f5f9;
  padding: 4px 10px;
  border-radius: 999px;
}
.mta-review-led-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #94a3b8;
}
.mta-review-led-dot.is-on {
  background: #f59e0b;
  box-shadow: 0 0 8px #f59e0b;
}
.mta-review-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.mta-review-item {
  width: 100%;
  text-align: left;
  border: 1.5px solid #e2e8f0;
  background: #f8fafc;
  border-radius: 12px;
  padding: 10px 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font: inherit;
  color: inherit;
  transition: border-color 0.12s ease, background 0.12s ease;
}
.mta-review-item:hover {
  border-color: #0ea5e9;
  background: #f0f9ff;
}
.mta-review-item.is-playing {
  border-color: #f59e0b;
  background: #fffbeb;
}
.mta-review-left {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
  min-width: 0;
}
.mta-review-tag {
  font-size: 10.5px;
  font-weight: 900;
  padding: 2px 7px;
  border-radius: 999px;
  white-space: nowrap;
}
.mta-review-tag.is-wrong { background: #ffe4e6; color: #9f1239; }
.mta-review-tag.is-pass { background: #fef3c7; color: #92400e; }
.mta-review-tag.is-partial { background: #fef9c3; color: #854d0e; }
.mta-review-target {
  font-size: 16px;
  font-weight: 900;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color: #0f172a;
}
.mta-review-user {
  font-size: 11.5px;
  color: #64748b;
  font-weight: 700;
}
.mta-review-code {
  font-size: 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color: #0369a1;
  font-weight: 700;
  word-break: break-all;
}
.mta-review-play {
  flex: 0 0 auto;
  font-size: 12px;
  font-weight: 900;
  color: #0284c7;
  background: #e0f2fe;
  padding: 5px 10px;
  border-radius: 999px;
  white-space: nowrap;
}
.mta-review-perfect {
  text-align: center;
  padding: 14px;
  border-radius: 13px;
  background: #ecfdf5;
  border: 1.5px solid #a7f3d0;
  color: #065f46;
  font-size: 13.5px;
  font-weight: 900;
}

.mta-toast {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: #0f172a;
  color: #ffffff;
  font-size: 13px;
  font-weight: 800;
  padding: 10px 18px;
  border-radius: 999px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.28);
  z-index: 999;
  pointer-events: none;
  max-width: calc(100vw - 24px);
  text-align: center;
}

/* Responsive */
@media (max-width: 720px) {
  .mta-course-grid {
    grid-template-columns: 1fr;
  }
  .mta-rules-grid {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 520px) {
  .mta-wrap {
    padding: 8px 8px 20px;
    gap: 8px;
  }
  .mta-topbar {
    padding: 9px 10px;
  }
  .mta-brand-title {
    font-size: 14px;
  }
  .mta-wpm-btn {
    font-size: 11px;
    padding: 5px 6px;
  }
  .mta-hud {
    grid-template-columns: auto 1fr;
    padding: 9px 10px;
    gap: 8px;
  }
  .mta-timer-box {
    grid-row: 1;
    grid-column: 1;
  }
  .mta-score-box {
    grid-row: 1;
    grid-column: 2;
    text-align: right;
  }
  .mta-hud-stats {
    grid-row: 2;
    grid-column: 1 / -1;
    justify-content: flex-start;
  }
  .mta-led-stage {
    padding: 11px 12px;
  }
  .mta-signal-actions {
    width: 100%;
  }
  .mta-action-btn {
    flex: 1 1 0;
    justify-content: center;
    padding: 10px 8px;
    font-size: 12.5px;
  }
  .mta-choice-btn {
    font-size: 21px;
    padding: 15px 8px;
  }
  .mta-adv-form {
    flex-wrap: wrap;
  }
  .mta-adv-input {
    width: 100%;
    flex: 1 1 100%;
    font-size: 18px;
    padding: 10px 12px;
  }
  .mta-adv-qmark-btn {
    padding: 10px 16px;
  }
  .mta-adv-submit-btn {
    flex: 1 1 auto;
    padding: 11px 14px;
  }
  .mta-stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .mta-final-score-wrap {
    width: 100%;
    text-align: left;
  }
}
`;

export function mount(container, ctx = {}) {
  let styleEl = document.getElementById(STYLE_ID);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = STYLES;
    document.head.appendChild(styleEl);
  }

  let destroyed = false;
  let countdownInterval = null;
  let advanceTimer = null;
  let toastTimer = null;

  function playSfx(name) {
    try {
      ctx.sound?.play?.(name);
    } catch (_) {
      // ignore
    }
  }

  function isMuted() {
    try {
      return Boolean(ctx.sound?.isMuted?.());
    } catch (_) {
      return false;
    }
  }

  // =========================================================
  // Web Audio API 700Hz CW Engine
  // - 同期 AudioContext 初期化
  // - ポータルミュート即時追従
  // - 5ms クリックレスフェード停止
  // - トークン管理によるゴースト再生完全防止
  // =========================================================
  let audioCtx = null;
  let cwMasterGain = null;
  let scheduledNodes = [];
  let playbackTimers = [];
  let playSeqToken = 0;

  function ensureAudioCtx() {
    if (destroyed) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      cwMasterGain = audioCtx.createGain();
      cwMasterGain.gain.setValueAtTime(isMuted() ? 0 : 1, audioCtx.currentTime);
      cwMasterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function setLedDom(isOn, sendingLabel = null) {
    const lamps = container.querySelectorAll('.mta-led-lamp, .mta-review-led-dot');
    lamps.forEach((el) => el.classList.toggle('is-on', isOn));
    if (sendingLabel !== null) {
      const statusEl = container.querySelector('.mta-led-status');
      if (statusEl) statusEl.textContent = sendingLabel;
    }
  }

  function stopScheduledCw() {
    playSeqToken += 1;
    playbackTimers.forEach((id) => clearTimeout(id));
    playbackTimers = [];
    const ac = audioCtx;
    const now = ac ? ac.currentTime : 0;
    scheduledNodes.forEach(({ osc, gain }) => {
      try {
        if (ac && gain) {
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
          gain.gain.linearRampToValueAtTime(0.0001, now + CW_RAMP_SEC);
          osc.stop(now + CW_RAMP_SEC + 0.015);
        } else {
          osc.stop();
        }
      } catch (_) {
        try {
          osc.stop();
        } catch (__) {}
      }
    });
    scheduledNodes = [];
    state.isSending = false;
    state.playingReviewIndex = -1;
    setLedDom(false);
    updateReviewPlayingDom(-1);
  }

  function syncCwMute(nowMuted) {
    if (cwMasterGain && audioCtx) {
      const now = audioCtx.currentTime;
      cwMasterGain.gain.cancelScheduledValues(now);
      cwMasterGain.gain.setTargetAtTime(nowMuted ? 0 : 1, now, 0.006);
    }
    if (nowMuted) {
      stopScheduledCw();
    }
  }

  const unsubMute =
    typeof ctx.sound?.onMuteChange === 'function'
      ? ctx.sound.onMuteChange(syncCwMute)
      : null;

  function playMorseCode(code, wpm, { reviewIndex = -1 } = {}) {
    stopScheduledCw();
    if (destroyed || !code) return;
    const token = playSeqToken;
    const { segments, totalSec } = buildTimeline(code, wpm);
    const muted = isMuted();
    const ac = muted ? null : ensureAudioCtx();

    state.isSending = true;
    state.playingReviewIndex = reviewIndex;
    updateReviewPlayingDom(reviewIndex);
    setLedDom(false, muted ? '🔇 ミュート中（LED点滅）' : '📡 モールス送信中...');

    if (ac && cwMasterGain) {
      const baseTime = ac.currentTime + 0.02;
      segments.forEach((seg) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(CW_FREQ, baseTime + seg.startSec);

        const t0 = baseTime + seg.startSec;
        const t1 = t0 + seg.durSec;
        const ramp = Math.min(CW_RAMP_SEC, seg.durSec * 0.35);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(CW_GAIN, t0 + ramp);
        gain.gain.setValueAtTime(CW_GAIN, Math.max(t0 + ramp, t1 - ramp));
        gain.gain.linearRampToValueAtTime(0.0001, t1);

        osc.connect(gain);
        gain.connect(cwMasterGain);
        osc.start(t0);
        osc.stop(t1 + 0.015);
        scheduledNodes.push({ osc, gain });
      });
    }

    segments.forEach((seg) => {
      const onId = setTimeout(() => {
        if (destroyed || token !== playSeqToken) return;
        setLedDom(true);
      }, Math.round(seg.startSec * 1000) + 15);
      playbackTimers.push(onId);

      const offId = setTimeout(() => {
        if (destroyed || token !== playSeqToken) return;
        setLedDom(false);
      }, Math.round((seg.startSec + seg.durSec) * 1000) + 15);
      playbackTimers.push(offId);
    });

    const endId = setTimeout(() => {
      if (destroyed || token !== playSeqToken) return;
      state.isSending = false;
      state.playingReviewIndex = -1;
      setLedDom(false, state.phase === 'playing' ? '🎧 回答しよう（もう1回聴く可）' : null);
      updateReviewPlayingDom(-1);
    }, Math.round(totalSec * 1000) + 55);
    playbackTimers.push(endId);
  }

  // =========================================================
  // State
  // =========================================================
  const state = {
    phase: 'ready', // 'ready' | 'playing' | 'result'
    courseId: 'beginner',
    includeDigits: false,
    wpm: DEFAULT_WPM,
    isSending: false,
    playingReviewIndex: -1,
    toastText: '',

    // Active session
    endAtMs: 0,
    remainingMs: GAME_DURATION_SEC * 1000,
    questionNumber: 0,
    currentQuestion: null,
    advancedDeck: [],
    locked: false,
    selectedChoice: null,
    advDraft: '',
    feedback: null, // { tone: 'correct'|'pass'|'partial'|'wrong', text: string, codeHtml?: string }

    // Metrics
    rawScore: 0,
    combo: 0,
    maxCombo: 0,
    correct: 0,
    partial: 0,
    partialCreditSum: 0,
    pass: 0,
    wrong: 0,
    reviewItems: [], // { reason: 'wrong'|'pass'|'partial', target, code, userAnswer }

    // Final result
    result: null,
    submitRes: null,
  };

  function getCourse() {
    return COURSES.find((c) => c.id === state.courseId) || COURSES[0];
  }

  function clearSessionTimers() {
    if (countdownInterval !== null) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
    if (advanceTimer !== null) {
      clearTimeout(advanceTimer);
      advanceTimer = null;
    }
  }

  function showToast(msg) {
    state.toastText = msg;
    renderToastOnly();
    if (toastTimer !== null) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastTimer = null;
      if (!destroyed && state.toastText === msg) {
        state.toastText = '';
        renderToastOnly();
      }
    }, 2200);
  }

  function renderToastOnly() {
    const existing = container.querySelector('.mta-toast');
    if (state.toastText) {
      if (existing) {
        existing.textContent = state.toastText;
      } else {
        const el = document.createElement('div');
        el.className = 'mta-toast';
        el.textContent = state.toastText;
        container.appendChild(el);
      }
    } else if (existing) {
      existing.remove();
    }
  }

  function updateReviewPlayingDom(activeIdx) {
    container.querySelectorAll('.mta-review-item[data-review-idx]').forEach((btn) => {
      const idx = Number(btn.dataset.reviewIdx);
      btn.classList.toggle('is-playing', idx === activeIdx);
    });
  }

  function updateTimerDom() {
    const timerVal = container.querySelector('.mta-timer-val');
    const timerBox = container.querySelector('.mta-timer-box');
    if (!timerVal || !timerBox) return;
    timerVal.textContent = formatClock(state.remainingMs);
    timerBox.classList.toggle('is-warn', state.remainingMs <= 30000 && state.remainingMs > 15000);
    timerBox.classList.toggle('is-danger', state.remainingMs <= 15000);
  }

  function updateAdvancedGuideDom(rawVal) {
    const slotsWrap = container.querySelector('.mta-guide-slots');
    if (!slotsWrap || !state.currentQuestion) return;
    const normalized = normalizeMorseInput(rawVal);
    const len = state.currentQuestion.target.length;
    const slots = slotsWrap.querySelectorAll('.mta-slot');
    slots.forEach((slotEl, idx) => {
      const ch = normalized[idx] || '';
      slotEl.textContent = ch || '・';
      slotEl.classList.toggle('is-filled', Boolean(ch && ch !== '?'));
      slotEl.classList.toggle('is-unknown', ch === '?');
    });
  }

  // =========================================================
  // Session Lifecycle
  // =========================================================
  function nextQuestion() {
    if (destroyed || state.phase !== 'playing') return;
    const prevTarget = state.currentQuestion ? state.currentQuestion.target : null;
    let q = null;

    if (state.courseId === 'beginner') {
      q = generateBeginnerQuestion({
        includeDigits: state.includeDigits,
        prevTarget,
      });
    } else if (state.courseId === 'intermediate') {
      q = generateIntermediateQuestion({
        mode: 'auto',
        prevTarget,
        questionIndex: state.questionNumber,
      });
    } else {
      const generated = generateAdvancedQuestion({
        deck: state.advancedDeck,
        prevTarget,
      });
      q = generated.question;
      state.advancedDeck = generated.nextDeck;
    }

    state.questionNumber += 1;
    state.currentQuestion = q;
    state.locked = false;
    state.selectedChoice = null;
    state.advDraft = '';
    state.feedback = null;

    render();
    playMorseCode(q.code, state.wpm);

    if (q.inputType === 'text') {
      const inputEl = container.querySelector('#mtaAdvInput');
      if (inputEl && window.innerWidth >= 700) {
        try {
          inputEl.focus({ preventScroll: true });
        } catch (_) {
          inputEl.focus();
        }
      }
    }
  }

  function startSession() {
    // ユーザージェスチャ内で同期的に AudioContext を初期化
    ensureAudioCtx();
    stopScheduledCw();
    clearSessionTimers();

    state.phase = 'playing';
    state.endAtMs = Date.now() + GAME_DURATION_SEC * 1000;
    state.remainingMs = GAME_DURATION_SEC * 1000;
    state.questionNumber = 0;
    state.currentQuestion = null;
    state.advancedDeck = state.courseId === 'advanced' ? createAdvancedDeck() : [];
    state.locked = false;
    state.selectedChoice = null;
    state.advDraft = '';
    state.feedback = null;
    state.rawScore = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.correct = 0;
    state.partial = 0;
    state.partialCreditSum = 0;
    state.pass = 0;
    state.wrong = 0;
    state.reviewItems = [];
    state.result = null;
    state.submitRes = null;

    playSfx('click');
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
    const rootEl = container.querySelector('.mta-root');
    if (rootEl) rootEl.scrollTop = 0;

    countdownInterval = setInterval(() => {
      if (destroyed || state.phase !== 'playing') return;
      state.remainingMs = Math.max(0, state.endAtMs - Date.now());
      updateTimerDom();
      if (state.remainingMs <= 0) {
        finishSession();
      }
    }, 100);

    nextQuestion();
  }

  function abortToStandby() {
    stopScheduledCw();
    clearSessionTimers();
    state.phase = 'ready';
    state.currentQuestion = null;
    state.locked = false;
    state.feedback = null;
    playSfx('click');
    render();
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
    const rootEl = container.querySelector('.mta-root');
    if (rootEl) rootEl.scrollTop = 0;
  }

  function finishSession() {
    if (state.phase !== 'playing') return;
    stopScheduledCw();
    clearSessionTimers();

    state.phase = 'result';
    state.remainingMs = 0;
    state.locked = true;

    const evalRes = evaluateSessionResult({
      rawScore: state.rawScore,
      correct: state.correct,
      partial: state.partial,
      partialCreditSum: state.partialCreditSum,
      pass: state.pass,
      wrong: state.wrong,
      maxCombo: state.maxCombo,
      wpm: state.wpm,
    });
    state.result = evalRes;

    if (evalRes.finalScore > 0 && ctx.score && typeof ctx.score.submit === 'function') {
      try {
        state.submitRes = ctx.score.submit(meta.id, evalRes.finalScore);
      } catch (_) {
        state.submitRes = null;
      }
    }

    playSfx(evalRes.passedAccuracyGate ? 'fanfare' : 'gameover');
    render();
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
    const rootEl = container.querySelector('.mta-root');
    if (rootEl) rootEl.scrollTop = 0;
  }

  function recordReview(reason, target, code, userAnswer) {
    state.reviewItems.push({ reason, target, code, userAnswer });
  }

  function scheduleAdvance(delayMs) {
    if (advanceTimer !== null) clearTimeout(advanceTimer);
    advanceTimer = setTimeout(() => {
      advanceTimer = null;
      if (!destroyed && state.phase === 'playing') {
        nextQuestion();
      }
    }, delayMs);
  }

  function handleChoiceAnswer(choice) {
    if (state.phase !== 'playing' || state.locked || !state.currentQuestion) return;
    ensureAudioCtx();
    stopScheduledCw();

    const q = state.currentQuestion;
    state.locked = true;
    state.selectedChoice = choice;

    if (choice === q.target) {
      const scored = scoreAnswer({ outcome: 'correct', combo: state.combo, wpm: state.wpm });
      state.rawScore += scored.delta;
      state.combo = scored.nextCombo;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      state.correct += 1;
      state.feedback = {
        tone: 'correct',
        text: `⭕ 正解！ +${scored.delta}点${state.combo >= 2 ? `（${state.combo}連続コンボ！）` : ''}`,
      };
      playSfx('coin');
      render();
      scheduleAdvance(180);
    } else {
      const scored = scoreAnswer({ outcome: 'wrong', combo: state.combo, wpm: state.wpm });
      state.rawScore += scored.delta;
      state.combo = 0;
      state.wrong += 1;
      recordReview('wrong', q.target, q.code, choice);
      state.feedback = {
        tone: 'wrong',
        text: `❌ 誤答（${scored.delta}点） 正解: ${q.target}`,
        codeHtml: escapeHtml(formatMorseBreakdown(q.target)),
      };
      playSfx('hit');
      render();
      scheduleAdvance(800);
    }
  }

  function handlePass() {
    if (state.phase !== 'playing' || state.locked || !state.currentQuestion) return;
    ensureAudioCtx();
    stopScheduledCw();

    const q = state.currentQuestion;
    state.locked = true;

    const scored = scoreAnswer({ outcome: 'pass', combo: state.combo, wpm: state.wpm });
    state.rawScore += scored.delta;
    state.combo = 0;
    state.pass += 1;
    recordReview('pass', q.target, q.code, '?');

    state.feedback = {
      tone: 'pass',
      text: `❓ パス（${scored.delta}点） 正解: ${q.target} — 復習へ記録`,
      codeHtml: escapeHtml(formatMorseDots(q.code)),
    };
    playSfx('click');
    render();
    scheduleAdvance(280);
  }

  function handleAdvancedSubmit(rawValue) {
    if (state.phase !== 'playing' || state.locked || !state.currentQuestion) return;
    const q = state.currentQuestion;
    const evalAns = evaluateAdvancedAnswer(rawValue, q.target);

    if (evalAns.status === 'empty') {
      showToast('文字を入力するか「❓ パス（?）」を押してください');
      return;
    }

    ensureAudioCtx();
    stopScheduledCw();
    state.locked = true;

    if (evalAns.status === 'correct') {
      const scored = scoreAnswer({ outcome: 'correct', combo: state.combo, wpm: state.wpm });
      state.rawScore += scored.delta;
      state.combo = scored.nextCombo;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      state.correct += 1;
      state.feedback = {
        tone: 'correct',
        text: `⭕ 正解！ ${q.target}（+${scored.delta}点）${state.combo >= 2 ? ` 🔥${state.combo}連続` : ''}`,
      };
      playSfx('coin');
      render();
      scheduleAdvance(220);
      return;
    }

    if (evalAns.status === 'pass') {
      const scored = scoreAnswer({ outcome: 'pass', combo: state.combo, wpm: state.wpm });
      state.rawScore += scored.delta;
      state.combo = 0;
      state.pass += 1;
      recordReview('pass', q.target, q.code, '?');
      state.feedback = {
        tone: 'pass',
        text: `❓ パス（${scored.delta}点） 正解: ${q.target}`,
        codeHtml: escapeHtml(formatMorseDots(q.code)),
      };
      playSfx('click');
      render();
      scheduleAdvance(300);
      return;
    }

    if (evalAns.status === 'partial') {
      const scored = scoreAnswer({
        outcome: 'partial',
        combo: state.combo,
        wpm: state.wpm,
        partialPoints: evalAns.partialPoints,
      });
      state.rawScore += scored.delta;
      state.combo = 0;
      state.partial += 1;
      state.partialCreditSum += evalAns.matchRatio;
      recordReview('partial', q.target, q.code, evalAns.normalized);
      state.feedback = {
        tone: 'partial',
        text: `🟨 部分受信（?申告） +${scored.delta}点！ 誤答回避（${evalAns.matchedCount}/${q.target.length}文字一致）`,
        codeHtml: `正解: ${renderHighlightedPartial(evalAns.normalized, q.target)}`,
        rawCodeHtml: true,
      };
      playSfx('powerup');
      render();
      scheduleAdvance(650);
      return;
    }

    // wrong
    const scored = scoreAnswer({ outcome: 'wrong', combo: state.combo, wpm: state.wpm });
    state.rawScore += scored.delta;
    state.combo = 0;
    state.wrong += 1;
    recordReview('wrong', q.target, q.code, evalAns.normalized);
    state.feedback = {
      tone: 'wrong',
      text: `❌ 誤答（${scored.delta}点） 入力: ${evalAns.normalized} → 正解: ${q.target}`,
      codeHtml: escapeHtml(formatMorseBreakdown(q.target)),
    };
    playSfx('hit');
    render();
    scheduleAdvance(800);
  }

  function handleReplay() {
    if (state.phase !== 'playing' || !state.currentQuestion) return;
    ensureAudioCtx();
    playMorseCode(state.currentQuestion.code, state.wpm);
  }

  function handleSetWpm(newWpm) {
    const val = Number(newWpm);
    if (!WPM_OPTIONS.some((o) => o.wpm === val)) return;
    if (state.wpm === val) return;
    state.wpm = val;
    playSfx('click');
    render();
  }

  async function handleCopyDiscord() {
    if (!state.result) return;
    const payload = buildSharePayload({
      course: getCourse(),
      result: state.result,
      includeDigits: state.includeDigits,
    });
    try {
      const ok = ctx.share && typeof ctx.share.copyResult === 'function'
        ? await ctx.share.copyResult(payload)
        : false;
      playSfx(ok ? 'coin' : 'click');
      showToast(ok ? '📋 Discord用の結果をコピーしました！' : '⚠️ コピーできませんでした');
    } catch (_) {
      showToast('⚠️ コピーできませんでした');
    }
  }

  // =========================================================
  // Rendering
  // =========================================================
  function renderTopBar() {
    const mult = getWpmMultiplier(state.wpm);
    const wpmBtns = WPM_OPTIONS.map(
      (opt) => `
        <button
          type="button"
          class="mta-wpm-btn ${state.wpm === opt.wpm ? 'is-active' : ''}"
          data-action="set-wpm"
          data-wpm="${opt.wpm}"
          aria-pressed="${state.wpm === opt.wpm}"
          title="${escapeHtml(opt.desc)}"
        >${opt.wpm} WPM</button>
      `
    ).join('');

    return `
      <div class="mta-topbar">
        <div class="mta-brand">
          <div class="mta-brand-icon" aria-hidden="true">📻</div>
          <div class="mta-brand-text">
            <div class="mta-brand-title">
              <span>モールス2分間タイムアタック</span>
              <span class="mta-proto-pill">無線通信士トレーニング版</span>
            </div>
            <div class="mta-brand-sub">速さ×正確さ！勘の誤答を避けて2分間で高スコアを狙え</div>
          </div>
        </div>
        <div class="mta-wpm-wrap">
          <div class="mta-wpm-group" role="group" aria-label="送信速度 WPM 切替">
            ${wpmBtns}
          </div>
          <span class="mta-wpm-mult" title="現在の速度倍率">倍率 ×${mult.toFixed(1)}</span>
        </div>
      </div>
    `;
  }

  function renderReadyScreen() {
    const course = getCourse();
    const courseCards = COURSES.map(
      (c) => `
        <button
          type="button"
          class="mta-course-card ${state.courseId === c.id ? 'is-active' : ''}"
          data-action="select-course"
          data-course="${c.id}"
          style="--course-color: ${c.color}"
          aria-pressed="${state.courseId === c.id}"
        >
          <div class="mta-course-head">
            <span class="mta-course-badge">${escapeHtml(c.badge)}</span>
            <span class="mta-course-check">${state.courseId === c.id ? '✓ 選択中' : ''}</span>
          </div>
          <div class="mta-course-title">${escapeHtml(c.title)}</div>
          <div class="mta-course-desc">${escapeHtml(c.desc)}</div>
        </button>
      `
    ).join('');

    const beginnerToggleHtml =
      state.courseId === 'beginner'
        ? `
          <div class="mta-option-bar">
            <label class="mta-toggle-label">
              <input
                type="checkbox"
                id="mtaDigitsToggle"
                class="mta-toggle-input"
                ${state.includeDigits ? 'checked' : ''}
              />
              <span>数字 0〜9 も混ぜる</span>
            </label>
            <span class="mta-option-hint">
              ${state.includeDigits ? '現在: A〜Z + 0〜9（全36文字）' : '現在: A〜Z のみ（全26文字）'}
            </span>
          </div>
        `
        : '';

    return `
      <section class="mta-card" aria-label="コース選択">
        <div class="mta-section-label">
          <span>① コースを選ぶ</span>
          <span>制限時間 2:00（120秒）</span>
        </div>
        <div class="mta-course-grid">
          ${courseCards}
        </div>
        ${beginnerToggleHtml}
      </section>

      <section class="mta-card" aria-label="無線試験ベースの採点ルール">
        <div class="mta-section-label">
          <span>② 無線通信士トレーニング採点ルール</span>
          <span>合格基準：正答率 80% 以上</span>
        </div>
        <div class="mta-rules-grid">
          <div class="mta-rule-pill">
            <strong>⭕ 正解</strong>：+100点＋コンボボーナス × WPM倍率（5=0.8x / 10=1.0x / 15=1.3x / 20=1.6x）
          </div>
          <div class="mta-rule-pill">
            <strong>❓ パス（?）</strong>：−20点（コンボリセットのみ）。勘で間違えるより安全に次へ＆復習記録！
          </div>
          <div class="mta-rule-pill">
            <strong>❌ 誤答（勘でミス）</strong>：−150点＋コンボリセット。正解を0.8秒確認して次へ＆復習記録。
          </div>
          <div class="mta-rule-pill">
            <strong>🟨 上級「?」部分受信</strong>：MARIO→<code>MA?IO</code> のように ? 以外が全一致なら +40〜+70点で −150点回避！
          </div>
        </div>
      </section>

      <div class="mta-start-box">
        <button type="button" class="mta-start-btn" data-action="start">
          <span aria-hidden="true">▶</span>
          <span>スタート（2:00 カウントダウン開始）</span>
        </button>
        <div class="mta-start-note">
          選択中：<strong>${escapeHtml(course.shortTitle)}</strong>${state.courseId === 'beginner' && state.includeDigits ? '（0〜9入り）' : ''} ／ <strong>${state.wpm} WPM</strong>（ボタンを押すまで勝手に始まりません）
        </div>
      </div>
    `;
  }

  function renderPlayingScreen() {
    const course = getCourse();
    const q = state.currentQuestion;
    const totalAnswered = state.correct + state.partial + state.pass + state.wrong;
    const liveAcc =
      totalAnswered > 0
        ? Math.round(((state.correct + state.partialCreditSum) / totalAnswered) * 100)
        : 100;

    const timerCls =
      state.remainingMs <= 15000
        ? 'is-danger'
        : state.remainingMs <= 30000
          ? 'is-warn'
          : '';

    const feedbackHtml = state.feedback
      ? `
        <div class="mta-feedback is-${state.feedback.tone}" role="status" aria-live="polite">
          <span>${escapeHtml(state.feedback.text)}</span>
          ${
            state.feedback.codeHtml
              ? `<span class="mta-feedback-code">${
                  state.feedback.rawCodeHtml ? state.feedback.codeHtml : state.feedback.codeHtml
                }</span>`
              : ''
          }
        </div>
      `
      : `
        <div class="mta-feedback" role="status">
          <span>🎧 音とLEDに集中！迷ったら「❓ パス（?）」で −150点ミスを回避しよう</span>
        </div>
      `;

    let answerUiHtml = '';
    if (q && q.inputType === 'choice') {
      const choiceBtns = q.choices
        .map((ch, idx) => {
          let cls = '';
          if (state.locked) {
            if (ch === q.target) cls = 'is-correct';
            else if (ch === state.selectedChoice) cls = 'is-wrong';
          }
          return `
            <button
              type="button"
              class="mta-choice-btn ${cls}"
              data-action="choose"
              data-choice="${escapeHtml(ch)}"
              ${state.locked ? 'disabled' : ''}
            >
              <span class="mta-choice-key">${idx + 1}</span>
              <span>${escapeHtml(ch)}</span>
            </button>
          `;
        })
        .join('');
      answerUiHtml = `<div class="mta-choices" role="group" aria-label="回答の4択">${choiceBtns}</div>`;
    } else if (q && q.inputType === 'text') {
      const normalizedDraft = normalizeMorseInput(state.advDraft);
      const slotsHtml = q.target
        .split('')
        .map((_, idx) => {
          const ch = normalizedDraft[idx] || '';
          const cls = ch === '?' ? 'is-unknown' : ch ? 'is-filled' : '';
          return `<span class="mta-slot ${cls}">${escapeHtml(ch || '・')}</span>`;
        })
        .join('');

      answerUiHtml = `
        <div class="mta-adv-panel">
          <div class="mta-guide-row">
            <span class="mta-guide-label">📏 文字数ガイド：${q.target.length}文字${q.isAlnum ? '（英数字）' : '（英字）'}</span>
            <div class="mta-guide-slots" aria-label="入力文字数ガイド">${slotsHtml}</div>
          </div>
          <form id="mtaAdvForm" class="mta-adv-form" autocomplete="off">
            <input
              type="text"
              id="mtaAdvInput"
              class="mta-adv-input"
              value="${escapeHtml(state.advDraft)}"
              maxlength="${Math.max(10, q.target.length + 2)}"
              placeholder="綴りを入力（例: MA?IO）"
              autocomplete="off"
              autocorrect="off"
              autocapitalize="characters"
              spellcheck="false"
              ${state.locked ? 'disabled' : ''}
            />
            <button
              type="button"
              class="mta-adv-qmark-btn"
              data-action="insert-qmark"
              title="聴き逃した文字に「?」を挿入"
              ${state.locked ? 'disabled' : ''}
            >?</button>
            <button
              type="submit"
              class="mta-adv-submit-btn"
              ${state.locked ? 'disabled' : ''}
            >送信 ↵</button>
          </form>
          <div class="mta-adv-hint">
            💡 小文字・全角英数字・全角？も自動変換！聴き逃した1文字は <strong>?</strong> を混ぜて送信すると誤答(−150点)を回避し部分点をもらえます。
          </div>
        </div>
      `;
    }

    return `
      <div class="mta-hud">
        <div class="mta-timer-box ${timerCls}">
          <span class="mta-timer-label">TIME LEFT</span>
          <span class="mta-timer-val">${formatClock(state.remainingMs)}</span>
        </div>

        <div class="mta-hud-stats">
          <span class="mta-hud-chip">⭕ ${state.correct}${state.partial > 0 ? ` / 🟨 ${state.partial}` : ''}</span>
          <span class="mta-hud-chip">❓ ${state.pass}</span>
          <span class="mta-hud-chip">❌ ${state.wrong}</span>
          <span class="mta-hud-chip">正答率 ${liveAcc}%</span>
          ${state.combo >= 2 ? `<span class="mta-hud-chip is-combo">🔥 ${state.combo}連続</span>` : ''}
        </div>

        <div class="mta-score-box">
          <div class="mta-score-label">SCORE</div>
          <div class="mta-score-val">${state.rawScore.toLocaleString()}</div>
        </div>
      </div>

      <section class="mta-card mta-console" aria-label="受信コンソール">
        <div class="mta-console-top">
          <div class="mta-q-meta">
            <span class="mta-q-num">Q.${state.questionNumber}</span>
            <span class="mta-q-course">${escapeHtml(course.shortTitle)}</span>
          </div>
          <button type="button" class="mta-abort-btn" data-action="abort">⏹ 中止して設定へ</button>
        </div>

        <div class="mta-led-stage">
          <div class="mta-led-left">
            <div class="mta-led-lamp" aria-hidden="true"></div>
            <div>
              <div class="mta-led-status">${state.isSending ? '📡 モールス送信中...' : '🎧 回答しよう（もう1回聴く可）'}</div>
              <div class="mta-led-sub">700Hz CW ・ ${state.wpm} WPM（倍率 ×${getWpmMultiplier(state.wpm).toFixed(1)}）</div>
            </div>
          </div>

          <div class="mta-signal-actions">
            <button
              type="button"
              class="mta-action-btn mta-btn-replay"
              data-action="replay"
              ${state.locked ? 'disabled' : ''}
            >
              <span>🔊 もう1回聴く</span>
              <span class="mta-kbd">R</span>
            </button>
            <button
              type="button"
              class="mta-action-btn mta-btn-pass"
              data-action="pass"
              ${state.locked ? 'disabled' : ''}
            >
              <span>❓ パス（?）</span>
              <span class="mta-kbd">?</span>
            </button>
          </div>
        </div>

        ${feedbackHtml}
        ${answerUiHtml}
      </section>
    `;
  }

  function renderResultScreen() {
    const course = getCourse();
    const res = state.result;
    if (!res) return '';

    const badgesHtml = res.badges
      .map((b) => `<span class="mta-quality-badge">${escapeHtml(b.label)}</span>`)
      .join('');

    const bestNote =
      state.submitRes && state.submitRes.isNewBest
        ? '🎉 今月ベスト更新！'
        : res.qualityMultiplier > 1
          ? `素点 ${res.rawScore.toLocaleString()} × ${res.qualityMultiplier}`
          : `最大コンボ ${res.maxCombo}連続`;

    const gateAlertHtml = !res.passedAccuracyGate
      ? `
        <div class="mta-gate-alert" role="alert">
          ⚠️ 正答率 ${res.accuracy}%（80% 未満）のため<strong>合格ランク未達（精度見直し）</strong>です。
          無線通信では速さだけでなく正確な受信が必須！確信がないときは勘の誤答（−150点）を避け、「❓ パス（?）」や上級の「?混ぜ受信」を積極活用しましょう。
        </div>
      `
      : '';

    const reviewHtml =
      state.reviewItems.length === 0
        ? `<div class="mta-review-perfect">🎉 復習リストはゼロ！ミスもパスもない完璧な受信でした！</div>`
        : `
          <div class="mta-review-list">
            ${state.reviewItems
              .map((item, idx) => {
                const tagCls =
                  item.reason === 'wrong'
                    ? 'is-wrong'
                    : item.reason === 'partial'
                      ? 'is-partial'
                      : 'is-pass';
                const tagText =
                  item.reason === 'wrong'
                    ? '❌ ミス'
                    : item.reason === 'partial'
                      ? '🟨 ?部分受信'
                      : '❓ パス';
                const userNote =
                  item.reason === 'wrong' || item.reason === 'partial'
                    ? `<span class="mta-review-user">あなたの回答: ${escapeHtml(item.userAnswer)}</span>`
                    : '';
                return `
                  <button
                    type="button"
                    class="mta-review-item ${state.playingReviewIndex === idx ? 'is-playing' : ''}"
                    data-action="play-review"
                    data-review-idx="${idx}"
                  >
                    <div class="mta-review-left">
                      <span class="mta-review-tag ${tagCls}">${tagText}</span>
                      <span class="mta-review-target">${escapeHtml(item.target)}</span>
                      ${userNote}
                      <span class="mta-review-code">${escapeHtml(formatMorseBreakdown(item.target))}</span>
                    </div>
                    <span class="mta-review-play">🔊 聴く</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        `;

    return `
      <section class="mta-result-hero ${res.passedAccuracyGate ? '' : 'is-fail'}" aria-label="2分間タイムアタック結果">
        <div class="mta-rank-cluster">
          <div class="mta-rank-badge tone-${res.rankTone}">${escapeHtml(res.rank)}</div>
          <div>
            <div class="mta-rank-title">${escapeHtml(res.rankLabel)}</div>
            <div class="mta-rank-sub">${escapeHtml(course.shortTitle)}${state.courseId === 'beginner' && state.includeDigits ? '（0〜9入り）' : ''} ／ ${res.wpm} WPM</div>
            ${badgesHtml ? `<div class="mta-badges-row">${badgesHtml}</div>` : ''}
          </div>
        </div>

        <div class="mta-final-score-wrap">
          <div class="mta-final-score-label">総合スコア</div>
          <div class="mta-final-score-num">${res.finalScore.toLocaleString()}<span style="font-size:15px;font-weight:800"> 点</span></div>
          <div class="mta-final-score-sub">${escapeHtml(bestNote)}</div>
        </div>
      </section>

      ${gateAlertHtml}

      <section class="mta-card" aria-label="通信品質レポート">
        <div class="mta-stats-grid">
          <div class="mta-stat-box">
            <div class="mta-stat-label">⭕ 正解</div>
            <div class="mta-stat-value">${res.correct}問</div>
          </div>
          ${
            res.partial > 0 || state.courseId === 'advanced'
              ? `
                <div class="mta-stat-box">
                  <div class="mta-stat-label">🟨 部分受信(?)</div>
                  <div class="mta-stat-value">${res.partial}問</div>
                </div>
              `
              : ''
          }
          <div class="mta-stat-box">
            <div class="mta-stat-label">❓ パス</div>
            <div class="mta-stat-value">${res.pass}問</div>
          </div>
          <div class="mta-stat-box">
            <div class="mta-stat-label">❌ ミス</div>
            <div class="mta-stat-value">${res.wrong}問</div>
          </div>
          <div class="mta-stat-box">
            <div class="mta-stat-label">🎯 正答率</div>
            <div class="mta-stat-value">${res.accuracy}%</div>
          </div>
          <div class="mta-stat-box">
            <div class="mta-stat-label">📡 受信速度</div>
            <div class="mta-stat-value">${res.wpm} WPM</div>
          </div>
        </div>
      </section>

      <div class="mta-result-actions">
        <button type="button" class="mta-btn-primary" data-action="retry">🔄 同じ条件で再挑戦（2:00）</button>
        <button type="button" class="mta-btn-discord" data-action="copy-discord">📋 Discord結果コピー</button>
        <button type="button" class="mta-btn-secondary" data-action="back-ready">🎛️ コース設定へ</button>
      </div>

      <section class="mta-card" aria-label="復習リスト">
        <div class="mta-review-head">
          <div class="mta-review-title">📚 復習しよう（タップで音を聴く・全${state.reviewItems.length}件）</div>
          <span class="mta-review-led-pill">
            <span class="mta-review-led-dot" aria-hidden="true"></span>
            <span>LED同期再生</span>
          </span>
        </div>
        ${reviewHtml}
      </section>
    `;
  }

  function render() {
    if (destroyed) return;
    let bodyHtml = '';
    if (state.phase === 'ready') {
      bodyHtml = renderReadyScreen();
    } else if (state.phase === 'playing') {
      bodyHtml = renderPlayingScreen();
    } else {
      bodyHtml = renderResultScreen();
    }

    container.innerHTML = `
      <div class="mta-root">
        <div class="mta-wrap">
          ${renderTopBar()}
          ${bodyHtml}
        </div>
      </div>
    `;
    renderToastOnly();
  }

  // =========================================================
  // Event Handlers
  // =========================================================
  function handleClick(e) {
    if (destroyed) return;
    const btn = e.target.closest('[data-action]');
    if (!btn || !container.contains(btn)) return;

    const action = btn.dataset.action;

    if (action === 'set-wpm') {
      handleSetWpm(btn.dataset.wpm);
      return;
    }

    if (action === 'select-course') {
      const nextId = btn.dataset.course;
      if (COURSES.some((c) => c.id === nextId)) {
        state.courseId = nextId;
        playSfx('click');
        render();
      }
      return;
    }

    if (action === 'start' || action === 'retry') {
      startSession();
      return;
    }

    if (action === 'abort' || action === 'back-ready') {
      abortToStandby();
      return;
    }

    if (action === 'replay') {
      handleReplay();
      return;
    }

    if (action === 'pass') {
      handlePass();
      return;
    }

    if (action === 'choose') {
      handleChoiceAnswer(btn.dataset.choice);
      return;
    }

    if (action === 'insert-qmark') {
      const inputEl = container.querySelector('#mtaAdvInput');
      if (inputEl && !state.locked) {
        const start = inputEl.selectionStart ?? inputEl.value.length;
        const end = inputEl.selectionEnd ?? inputEl.value.length;
        const nextVal = `${inputEl.value.slice(0, start)}?${inputEl.value.slice(end)}`;
        inputEl.value = nextVal;
        state.advDraft = nextVal;
        updateAdvancedGuideDom(nextVal);
        inputEl.focus();
        const caret = start + 1;
        try {
          inputEl.setSelectionRange(caret, caret);
        } catch (_) {}
      }
      return;
    }

    if (action === 'copy-discord') {
      handleCopyDiscord();
      return;
    }

    if (action === 'play-review') {
      const idx = Number(btn.dataset.reviewIdx);
      const item = state.reviewItems[idx];
      if (item) {
        ensureAudioCtx();
        playMorseCode(item.code, state.wpm, { reviewIndex: idx });
      }
    }
  }

  function handleChange(e) {
    if (destroyed) return;
    if (e.target && e.target.id === 'mtaDigitsToggle') {
      state.includeDigits = Boolean(e.target.checked);
      playSfx('click');
      render();
    }
  }

  function handleInput(e) {
    if (destroyed) return;
    if (e.target && e.target.id === 'mtaAdvInput') {
      state.advDraft = e.target.value;
      updateAdvancedGuideDom(e.target.value);
    }
  }

  function handleSubmit(e) {
    if (destroyed) return;
    if (e.target && e.target.id === 'mtaAdvForm') {
      e.preventDefault();
      const inputEl = container.querySelector('#mtaAdvInput');
      handleAdvancedSubmit(inputEl ? inputEl.value : state.advDraft);
    }
  }

  function handleKeyDown(e) {
    if (destroyed) return;
    // Cmd/Ctrl/Alt や INPUT/TEXTAREA/SELECT フォーカス時はショートカット完全保護
    if (shouldIgnoreKeyEvent(e)) return;

    if (state.phase !== 'playing' || !state.currentQuestion) return;

    if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      handleReplay();
      return;
    }

    if (e.key === '?' || e.key === '/' || e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      handlePass();
      return;
    }

    if (state.currentQuestion.inputType === 'choice' && !state.locked) {
      const num = Number(e.key);
      if (num >= 1 && num <= state.currentQuestion.choices.length) {
        const picked = state.currentQuestion.choices[num - 1];
        if (picked) {
          e.preventDefault();
          handleChoiceAnswer(picked);
        }
      }
    }
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      stopScheduledCw();
    }
  }

  function handlePageHide() {
    stopScheduledCw();
  }

  container.addEventListener('click', handleClick);
  container.addEventListener('change', handleChange);
  container.addEventListener('input', handleInput);
  container.addEventListener('submit', handleSubmit);
  window.addEventListener('keydown', handleKeyDown);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('pagehide', handlePageHide);

  render();

  return {
    destroy() {
      destroyed = true;
      stopScheduledCw();
      clearSessionTimers();
      if (toastTimer !== null) {
        clearTimeout(toastTimer);
        toastTimer = null;
      }
      if (unsubMute) {
        try {
          unsubMute();
        } catch (_) {}
      }

      container.removeEventListener('click', handleClick);
      container.removeEventListener('change', handleChange);
      container.removeEventListener('input', handleInput);
      container.removeEventListener('submit', handleSubmit);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);

      if (audioCtx) {
        try {
          audioCtx.close();
        } catch (_) {}
        audioCtx = null;
        cwMasterGain = null;
      }

      const st = document.getElementById(STYLE_ID);
      if (st) st.remove();

      container.innerHTML = '';
    },
  };
}
