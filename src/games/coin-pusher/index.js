/**
 * ============================================================================
 * HackerGames アーケードゲーム
 * 『コイン落とし！メダルパーク』 (src/games/coin-pusher/index.js)
 * ============================================================================
 *
 * 【大型アーケード筐体風アップデート版】
 * 1) 本格3D遠近パース筐体＆山盛りシルバーメダル（空間グリッド＋スプライトで60fps快適）
 * 2) 2段金属プッシャー台 ＆ 中央アーチから出現し豪快に崩壊するメダルタワー演出
 * 3) 左右 [ L ] / [ R ] 大型アーケード操作バー＆上下矢印レール（自動スイング＋ドラッグ狙い調整）
 * 4) フィールド上の光る黄色いボール（オーブ）落とし＆オーブ大抽選
 * 5) 中央 LUCKY! リングチャッカー・3リールスロット・保留ストック・ジャックポットゲージ
 * 6) 初心者向け日本語ガイド・無料クレジット補充・Web Audio効果音・カスタム設定UI
 */

import {
  CHACKER,
  DEFAULT_SETTINGS,
  ECONOMY,
  getPlayerRank,
  ORB,
  PHYSICS,
  SETTING_LIMITS,
  SHOOTER,
  SLOT_LUCK_PRESETS,
  SLOT_SYMBOLS,
  STAGE,
  TOWER,
} from './config.js';
import {
  clamp,
  createPhysicsWorld,
  enqueuePayout,
  shootCoinFromSide,
  spawnMedalTower,
  stepPhysicsWorld,
} from './physics.js';
import { project, RAIL_LAYOUT, renderCabinet, screenYToAim } from './renderer.js';
import {
  addJackpotGauge,
  collectOrb,
  createSlotAndJackpot,
  showCabinetBanner,
  stepSlotAndJackpot,
  triggerChackerEntry,
} from './slot.js';
import { createCoinSoundEngine } from './sound.js';

export const meta = {
  id: 'coin-pusher',
  title: 'コイン落とし！メダルパーク',
  subtitle: 'L/Rボタンで銀メダルを撃ち込め！2段プッシャー・メダルタワー・オーブ抽選＆スロット搭載',
  category: 'arcade',
  grade: ['all'],
  playTime: 'short',
  tags: ['コイン落とし', 'プッシャー', 'メダルタワー', 'スロット', '物理'],
  controls: 'L/Rボタン / クリック・タップ / A・D・Space',
  accent: '#f59e0b',
  emoji: '🪙',
  concierge: {
    isStudy: false,
    isAction: true,
    isThinking: false,
    isQuick: true,
  },
};

const GAME_ID = 'coin-pusher';
const STYLE_ID = 'hg-coin-pusher-styles-v2';

function formatCredit(n) {
  return String(Math.max(0, Math.floor(n))).padStart(5, '0');
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .cp-root {
      width: 100%;
      height: 100%;
      overflow-y: auto;
      overflow-x: hidden;
      -webkit-overflow-scrolling: touch;
      touch-action: pan-y;
      background:
        radial-gradient(circle at 12% 10%, rgba(56, 189, 248, 0.16), transparent 36%),
        radial-gradient(circle at 88% 12%, rgba(251, 191, 36, 0.22), transparent 38%),
        linear-gradient(165deg, #f0f9ff 0%, #fffbeb 55%, #f1f5f9 100%);
      color: #0f172a;
      font-family: "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif;
      padding: 8px 10px 18px;
      box-sizing: border-box;
      user-select: none;
      -webkit-user-select: none;
    }

    .cp-layout {
      max-width: 940px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: minmax(290px, 456px) minmax(260px, 1fr);
      gap: 14px;
      align-items: start;
    }

    /* ---------------- 左カラム：大型アーケード筐体 ---------------- */
    .cp-cabinet-col {
      display: flex;
      flex-direction: column;
      gap: 7px;
      min-width: 0;
    }

    .cp-cabinet-frame {
      min-width: 0;
      background: linear-gradient(180deg, #b59d6d 0%, #dfd0aa 12%, #94a3b8 50%, #64748b 100%);
      border: 3px solid #9f8756;
      border-radius: 20px;
      padding: 8px;
      box-shadow: 0 14px 32px rgba(15, 23, 42, 0.22), inset 0 2px 0 rgba(255, 255, 255, 0.65);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    /* 上部アーケード液晶モニター（スロット・保留・オーブ・JPゲージ） */
    .cp-marquee {
      background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
      border: 2.5px solid #e2e8f0;
      border-radius: 13px;
      padding: 7px 9px;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      gap: 5px;
      box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.55);
    }

    .cp-marquee.is-fever {
      background: linear-gradient(135deg, #7c2d12 0%, #9f1239 50%, #1e3a8a 100%);
      border-color: #fde047;
      box-shadow: 0 0 16px rgba(250, 204, 21, 0.55);
    }

    .cp-slot-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .cp-reels {
      display: flex;
      align-items: center;
      gap: 4px;
      background: #020617;
      padding: 4px 5px;
      border-radius: 10px;
      border: 2px solid #38bdf8;
    }

    .cp-reels.is-reach {
      border-color: #f59e0b;
      box-shadow: 0 0 12px rgba(245, 158, 11, 0.7);
    }

    .cp-reels.is-win {
      border-color: #4ade80;
      box-shadow: 0 0 14px rgba(74, 222, 128, 0.75);
    }

    .cp-reel {
      width: 38px;
      height: 36px;
      border-radius: 7px;
      background: linear-gradient(180deg, #f8fafc 0%, #ffffff 50%, #cbd5e1 100%);
      display: grid;
      place-items: center;
      font-size: 21px;
      line-height: 1;
      transition: transform 0.07s ease;
    }

    .cp-reel.is-spinning {
      background: linear-gradient(180deg, #e0f2fe 0%, #ffffff 50%, #bae6fd 100%);
      transform: scale(0.94);
    }

    .cp-slot-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .cp-slot-status {
      font-size: 11.5px;
      font-weight: 900;
      color: #7dd3fc;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .cp-slot-status.is-win { color: #fde047; }
    .cp-slot-status.is-reach { color: #fb923c; }

    .cp-mini-indicators {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      flex-wrap: wrap;
      font-size: 10.5px;
      font-weight: 800;
      color: #cbd5e1;
    }

    .cp-dots-group {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .cp-stock-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #334155;
      border: 1.5px solid #64748b;
    }

    .cp-stock-dot.is-filled {
      background: radial-gradient(circle at 35% 35%, #fef08a, #f43f5e);
      border-color: #fde047;
    }

    .cp-orb-dot {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      background: #334155;
      border: 1.5px solid #64748b;
    }

    .cp-orb-dot.is-filled {
      background: radial-gradient(circle at 30% 30%, #ffffff, #fef08a 45%, #eab308);
      border-color: #fef08a;
      box-shadow: 0 0 6px rgba(250, 204, 21, 0.85);
    }

    /* JP ゲージ */
    .cp-jp-wrap {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .cp-jp-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 10.5px;
      font-weight: 900;
      color: #fde68a;
    }

    .cp-jp-track {
      height: 10px;
      border-radius: 999px;
      background: #020617;
      border: 1.5px solid #475569;
      overflow: hidden;
    }

    .cp-jp-fill {
      height: 100%;
      width: 0%;
      border-radius: 999px;
      background: linear-gradient(90deg, #38bdf8 0%, #facc15 55%, #f43f5e 100%);
      transition: width 0.2s ease;
    }

    /* 3D 盤面 Canvas */
    .cp-canvas-wrap {
      position: relative;
      width: 100%;
      aspect-ratio: ${STAGE.WIDTH} / ${STAGE.HEIGHT};
      border-radius: 12px;
      overflow: hidden;
      background: #475569;
      border: 2px solid rgba(255, 255, 255, 0.55);
      cursor: pointer;
    }

    .cp-canvas {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: none;
    }

    /* クレジット切れオーバーレイ */
    .cp-empty-banner {
      position: absolute;
      left: 12px;
      right: 12px;
      bottom: 12px;
      background: rgba(255, 255, 255, 0.96);
      border: 2.5px solid #f59e0b;
      border-radius: 14px;
      padding: 10px 12px;
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.35);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 7px;
      text-align: center;
      z-index: 4;
    }

    .cp-empty-banner[hidden] { display: none; }

    .cp-empty-title {
      margin: 0;
      font-size: 13px;
      font-weight: 900;
      color: #92400e;
    }

    /* 参考画像そのまま！下部アーケード操作バー [ L ] クレジット 00100 [ R ] */
    .cp-arcade-bar {
      display: grid;
      grid-template-columns: 74px minmax(0, 1fr) 74px;
      align-items: center;
      gap: 8px;
      background: linear-gradient(180deg, #e7dcbe 0%, #c8b689 55%, #9f8a5b 100%);
      border: 2px solid #78663d;
      border-radius: 14px;
      padding: 6px 8px;
      box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.65), 0 4px 10px rgba(15, 23, 42, 0.18);
      min-width: 0;
    }

    .cp-lr-btn {
      height: 52px;
      border-radius: 999px;
      border: 3px solid #78663d;
      background: radial-gradient(circle at 32% 28%, #ffffff 0%, #f3ebd3 45%, #c8b482 100%);
      box-shadow: 0 4px 0 #5c4d2d, 0 6px 12px rgba(15, 23, 42, 0.25), inset 0 2px 2px #ffffff;
      display: grid;
      place-items: center;
      cursor: pointer;
      touch-action: manipulation;
      transition: transform 0.06s ease, box-shadow 0.06s ease, filter 0.1s ease;
    }

    .cp-lr-btn span {
      font-size: 28px;
      font-weight: 900;
      line-height: 1;
      color: #ffffff;
      -webkit-text-stroke: 2.2px #991b1b;
      text-shadow: 0 2px 4px rgba(127, 29, 29, 0.55);
      letter-spacing: 0.02em;
    }

    .cp-lr-btn:hover { filter: brightness(1.05); }
    .cp-lr-btn:active,
    .cp-lr-btn.is-pressed {
      transform: translateY(3px);
      box-shadow: 0 1px 0 #5c4d2d, inset 0 2px 6px rgba(15, 23, 42, 0.25);
    }
    .cp-lr-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .cp-credit-panel {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      background: linear-gradient(180deg, #f3ebd3 0%, #dfd2b0 100%);
      border: 2px solid #8c784c;
      border-radius: 10px;
      padding: 6px 8px;
      min-width: 0;
    }

    .cp-credit-label {
      font-size: 13px;
      font-weight: 900;
      color: #1e293b;
      white-space: nowrap;
    }

    .cp-credit-digits {
      background: #1e293b;
      color: #f8fafc;
      border: 2px solid #475569;
      border-radius: 7px;
      padding: 4px 10px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 19px;
      font-weight: 900;
      letter-spacing: 0.08em;
      font-variant-numeric: tabular-nums;
      box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.55);
      white-space: nowrap;
    }

    /* 補助アクション行（無料補充＋交互発射ヒント） */
    .cp-sub-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-width: 0;
    }

    .cp-hint-pill {
      flex: 1;
      min-width: 0;
      font-size: 11.5px;
      font-weight: 800;
      color: #334155;
      background: #ffffff;
      border: 1.5px solid #cbd5e1;
      border-radius: 11px;
      padding: 7px 10px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .cp-refill-btn {
      border: 2px solid #10b981;
      border-radius: 12px;
      padding: 7px 12px;
      background: linear-gradient(180deg, #34d399 0%, #10b981 100%);
      color: #ffffff;
      font-size: 12.5px;
      font-weight: 900;
      box-shadow: 0 3px 0 #047857;
      cursor: pointer;
      white-space: nowrap;
      transition: transform 0.08s ease, filter 0.12s ease;
    }

    .cp-refill-btn:hover { filter: brightness(1.06); }
    .cp-refill-btn:active { transform: translateY(2px); box-shadow: 0 1px 0 #047857; }
    .cp-refill-btn.is-urgent {
      animation: cpPulse 1.05s infinite ease-in-out;
    }

    @keyframes cpPulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.04); box-shadow: 0 3px 0 #047857, 0 0 16px rgba(16, 185, 129, 0.55); }
    }

    /* ---------------- 右カラム：ステータス＆ガイド＆カスタム設定 ---------------- */
    .cp-side-col {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }

    .cp-card {
      background: #ffffff;
      border: 2px solid #bae6fd;
      border-radius: 16px;
      padding: 11px 12px;
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
    }

    .cp-stats-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 7px;
    }

    .cp-stat-box {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 11px;
      padding: 7px 9px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .cp-stat-box.is-won { background: #f0f9ff; border-color: #7dd3fc; }
    .cp-stat-box.is-orb { background: #fefce8; border-color: #fde047; }

    .cp-stat-label {
      font-size: 11px;
      font-weight: 800;
      color: #64748b;
      white-space: nowrap;
    }

    .cp-stat-val {
      font-size: 19px;
      font-weight: 900;
      color: #0f172a;
      font-variant-numeric: tabular-nums;
      line-height: 1.2;
    }

    .cp-stat-box.is-won .cp-stat-val { color: #0284c7; }
    .cp-stat-box.is-orb .cp-stat-val { color: #a16207; }

    .cp-toolbar {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      margin-top: 8px;
    }

    .cp-tool-btn {
      border: 1.5px solid #cbd5e1;
      border-radius: 10px;
      padding: 7px 6px;
      background: #ffffff;
      color: #1e293b;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 2px 0 #e2e8f0;
      transition: background 0.12s ease, border-color 0.12s ease, transform 0.08s ease;
    }

    .cp-tool-btn:hover { background: #f0f9ff; border-color: #38bdf8; }
    .cp-tool-btn:active { transform: translateY(1px); }
    .cp-tool-btn.is-muted { background: #fff1f2; border-color: #fda4af; color: #be123c; }
    .cp-tool-btn.is-tower {
      background: linear-gradient(180deg, #fffbeb 0%, #fef3c7 100%);
      border-color: #f59e0b;
      color: #92400e;
    }

    .cp-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      margin-bottom: 9px;
      background: #f1f5f9;
      padding: 4px;
      border-radius: 11px;
    }

    .cp-tab-btn {
      border: none;
      border-radius: 8px;
      padding: 7px 8px;
      background: transparent;
      color: #475569;
      font-size: 12.5px;
      font-weight: 900;
      cursor: pointer;
    }

    .cp-tab-btn.is-active {
      background: #ffffff;
      color: #0284c7;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
    }

    .cp-panel[hidden] { display: none; }

    .cp-steps {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .cp-step {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 10px;
      padding: 6px 8px;
      font-size: 11.8px;
      line-height: 1.44;
      color: #334155;
    }

    .cp-step-num {
      flex: 0 0 auto;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #0ea5e9;
      color: #ffffff;
      font-weight: 900;
      font-size: 11px;
      display: grid;
      place-items: center;
    }

    .cp-payout-title {
      margin: 9px 0 5px;
      font-size: 12px;
      font-weight: 900;
      color: #0f172a;
    }

    .cp-payout-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 4px;
    }

    .cp-payout-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11.2px;
      font-weight: 800;
      padding: 4px 8px;
      border-radius: 8px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
    }

    .cp-keys-note {
      margin: 8px 0 0;
      padding: 7px 9px;
      border-radius: 9px;
      background: #f0f9ff;
      border: 1px solid #bae6fd;
      font-size: 11.2px;
      color: #0369a1;
      line-height: 1.45;
    }

    .cp-setting-list {
      display: flex;
      flex-direction: column;
      gap: 9px;
    }

    .cp-setting-row {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .cp-setting-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
      font-weight: 800;
      color: #1e293b;
    }

    .cp-setting-val {
      color: #0284c7;
      font-weight: 900;
      font-variant-numeric: tabular-nums;
    }

    .cp-range {
      width: 100%;
      accent-color: #0ea5e9;
      cursor: pointer;
    }

    .cp-select {
      width: 100%;
      padding: 6px 9px;
      border-radius: 9px;
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      font-size: 12.5px;
      font-weight: 800;
    }

    .cp-check-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 10px;
      border-radius: 10px;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
    }

    .cp-check-row input {
      width: 18px;
      height: 18px;
      accent-color: #0ea5e9;
      cursor: pointer;
    }

    .cp-setting-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 7px;
    }

    .cp-mod-tip {
      margin: 0;
      padding: 8px 9px;
      border-radius: 10px;
      background: #fffbeb;
      border: 1.5px dashed #fbbf24;
      font-size: 11.2px;
      color: #78350f;
      line-height: 1.45;
    }

    .cp-mod-tip code {
      background: rgba(251, 191, 36, 0.28);
      padding: 1px 4px;
      border-radius: 4px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10.8px;
    }

    .cp-toast-inline {
      font-size: 12px;
      font-weight: 800;
      color: #047857;
      background: #d1fae5;
      border: 1.5px solid #6ee7b7;
      border-radius: 10px;
      padding: 6px 10px;
      text-align: center;
    }

    .cp-toast-inline[hidden] { display: none; }

    /* スマホ・タブレット縦画面レスポンシブ（390pxでも横はみ出しゼロ！） */
    @media (max-width: 879px) {
      .cp-root {
        padding: 6px 7px 20px;
      }
      .cp-layout {
        grid-template-columns: 1fr;
        max-width: 460px;
        gap: 9px;
      }
      .cp-stats-grid {
        grid-template-columns: repeat(4, 1fr);
        gap: 5px;
      }
      .cp-stat-box {
        padding: 6px 4px;
        text-align: center;
      }
      .cp-stat-label { font-size: 10px; }
      .cp-stat-val { font-size: 15.5px; }
      .cp-reel { width: 33px; height: 32px; font-size: 18px; }
    }

    @media (max-width: 430px) {
      .cp-arcade-bar {
        grid-template-columns: 62px minmax(0, 1fr) 62px;
        gap: 6px;
        padding: 5px 6px;
      }
      .cp-lr-btn {
        height: 46px;
      }
      .cp-lr-btn span {
        font-size: 24px;
      }
      .cp-credit-panel {
        padding: 5px 6px;
        gap: 5px;
      }
      .cp-credit-label {
        font-size: 11px;
      }
      .cp-credit-digits {
        font-size: 16px;
        padding: 3px 7px;
      }
      .cp-hint-pill {
        font-size: 10.5px;
        padding: 6px 8px;
      }
      .cp-refill-btn {
        font-size: 11.5px;
        padding: 6px 9px;
      }
    }
  `;
  document.head.appendChild(style);
}

/**
 * HackerGames 共通規約 mount(container, ctx)
 */
export function mount(container, ctx = {}) {
  injectStyles();

  const coreSound = ctx.sound || {
    play: () => {},
    isMuted: () => false,
    toggleMute: () => false,
    stopBgm: () => {},
  };
  const scoreApi = ctx.score || {
    getBest: () => 0,
    submit: () => ({ isNewRecord: false, best: 0 }),
  };
  const shareApi = ctx.share || {
    copyResult: async () => false,
  };

  const sfx = createCoinSoundEngine(coreSound);

  // ==========================================================================
  // ゲーム状態
  // ==========================================================================
  const settings = { ...DEFAULT_SETTINGS };
  let world = createPhysicsWorld();
  let sj = createSlotAndJackpot();

  let medals = ECONOMY.INITIAL_MEDALS;
  let totalWon = 0;
  let towersCollapsed = 0;
  let leftCooldown = 0;
  let rightCooldown = 0;
  let bestScore = scoreApi.getBest(GAME_ID) || 0;

  const effects = { particles: [], popups: [] };

  /** 押下状態（L/R ボタン・キーボード・ドラッグ狙い調整） */
  const hold = { leftBtn: false, rightBtn: false, space: false, aimUp: false, aimDown: false };
  let draggingRailSide = null; // 'L' | 'R' | null
  let canvasHoldSide = null; // 'L' | 'R' | null
  let activeTab = 'guide';
  let inlineNoticeTimer = null;
  let destroyed = false;
  let rafId = null;
  let lastFrameTime = performance.now();
  let accumulator = 0;
  let lastSyncedMuted = coreSound.isMuted();

  // ==========================================================================
  // DOM 構築
  // ==========================================================================
  const payoutRowsHtml = SLOT_SYMBOLS.map((s) => {
    const extra = s.spawnTower === 'mega'
      ? '＋MEGAタワー!'
      : s.spawnTower === 'bonus'
        ? '＋タワー出現!'
        : '';
    return `
      <div class="cp-payout-item">
        <span>${s.icon}${s.icon}${s.icon} ${s.name}</span>
        <span style="color:${s.color}">+${s.payout}枚 ${extra}</span>
      </div>
    `;
  }).join('');

  const stockDotsHtml = Array.from({ length: CHACKER.MAX_STOCK }, (_, i) => (
    `<span class="cp-stock-dot" data-stock-idx="${i}"></span>`
  )).join('');

  const orbDotsHtml = Array.from({ length: ORB.TARGET_COUNT }, (_, i) => (
    `<span class="cp-orb-dot" data-orb-idx="${i}"></span>`
  )).join('');

  const luckOptionsHtml = Object.entries(SLOT_LUCK_PRESETS)
    .map(([key, item]) => `<option value="${key}" ${key === settings.slotLuck ? 'selected' : ''}>${item.label}</option>`)
    .join('');

  container.innerHTML = `
    <div class="cp-root">
      <div class="cp-layout">
        <!-- 左：本格アーケード筐体 -->
        <section class="cp-cabinet-col" aria-label="アーケードコイン落とし筐体">
          <div class="cp-cabinet-frame">
            <!-- 上部液晶パネル（スロット・保留・オーブ・JPゲージ） -->
            <div class="cp-marquee" data-el="marquee">
              <div class="cp-slot-row">
                <div class="cp-reels" data-el="reelsBox" aria-label="スロットリール">
                  <div class="cp-reel" data-reel="0">${SLOT_SYMBOLS[0].icon}</div>
                  <div class="cp-reel" data-reel="1">${SLOT_SYMBOLS[1].icon}</div>
                  <div class="cp-reel" data-reel="2">${SLOT_SYMBOLS[2].icon}</div>
                </div>
                <div class="cp-slot-info">
                  <div class="cp-slot-status" data-el="slotStatus">🎯 LUCKY! を狙って L / R で発射！</div>
                  <div class="cp-mini-indicators">
                    <span class="cp-dots-group">保留 <span class="cp-dots-group" data-el="stockDots">${stockDotsHtml}</span></span>
                    <span class="cp-dots-group">🟡オーブ <span class="cp-dots-group" data-el="orbDots">${orbDotsHtml}</span></span>
                  </div>
                </div>
              </div>

              <div class="cp-jp-wrap">
                <div class="cp-jp-head">
                  <span>🌟 JACKPOT ゲージ</span>
                  <span data-el="jpLabel">0 / ${settings.jpTarget} (JP 0回)</span>
                </div>
                <div class="cp-jp-track" role="progressbar" aria-valuemin="0" aria-valuemax="${settings.jpTarget}" aria-valuenow="0" data-el="jpBar">
                  <div class="cp-jp-fill" data-el="jpFill"></div>
                </div>
              </div>
            </div>

            <!-- 3D遠近パース盤面 Canvas -->
            <div class="cp-canvas-wrap">
              <canvas class="cp-canvas" data-el="canvas" aria-label="コイン落とし3D盤面"></canvas>

              <div class="cp-empty-banner" data-el="emptyBanner" hidden>
                <p class="cp-empty-title">🪙 クレジットがなくなったよ！無料で補充しよう</p>
                <button type="button" class="cp-refill-btn is-urgent" data-action="refill">
                  🎁 無料クレジット +${ECONOMY.REFILL_AMOUNT} をもらう
                </button>
              </div>
            </div>

            <!-- 下部アーケード操作バー：[ L ]  クレジット 00100  [ R ] -->
            <div class="cp-arcade-bar" role="group" aria-label="左右メダル投入バー">
              <button type="button" class="cp-lr-btn" data-el="btnL" aria-label="左シューターからメダル投入 (L)">
                <span>L</span>
              </button>
              <div class="cp-credit-panel" aria-label="現在のクレジット残高">
                <span class="cp-credit-label">クレジット</span>
                <span class="cp-credit-digits" data-el="creditDigits">${formatCredit(medals)}</span>
              </div>
              <button type="button" class="cp-lr-btn" data-el="btnR" aria-label="右シューターからメダル投入 (R)">
                <span>R</span>
              </button>
            </div>
          </div>

          <!-- 補助操作＆無料補充バー -->
          <div class="cp-sub-bar">
            <span class="cp-hint-pill">💡 L/R長押しで連射！左右の矢印レール↕をドラッグで狙い調整</span>
            <button type="button" class="cp-refill-btn" data-el="refillBtn" title="クレジットを無料補充">
              🎁 無料補充 +${ECONOMY.REFILL_AMOUNT}
            </button>
          </div>
        </section>

        <!-- 右：ステータス・遊び方ガイド・カスタム設定 -->
        <aside class="cp-side-col" aria-label="ステータスと設定">
          <div class="cp-card">
            <div class="cp-stats-grid">
              <div class="cp-stat-box is-won">
                <span class="cp-stat-label">✨ 累計獲得</span>
                <span class="cp-stat-val" data-el="wonVal">0</span>
              </div>
              <div class="cp-stat-box is-orb">
                <span class="cp-stat-label">🟡 オーブ</span>
                <span class="cp-stat-val" data-el="orbVal">0</span>
              </div>
              <div class="cp-stat-box">
                <span class="cp-stat-label">🗼 タワー崩壊</span>
                <span class="cp-stat-val" data-el="towerVal">0</span>
              </div>
              <div class="cp-stat-box">
                <span class="cp-stat-label">🏆 今月ベスト</span>
                <span class="cp-stat-val" data-el="bestVal">${bestScore}</span>
              </div>
            </div>

            <div class="cp-toolbar">
              <button type="button" class="cp-tool-btn" data-el="muteBtn">🔊 効果音ON</button>
              <button type="button" class="cp-tool-btn" data-el="resetBtn">🔄 リセット</button>
              <button type="button" class="cp-tool-btn" data-el="shareBtn">📣 シェア</button>
            </div>
          </div>

          <div class="cp-toast-inline" data-el="inlineNotice" hidden role="status" aria-live="polite"></div>

          <div class="cp-card">
            <div class="cp-tabs" role="tablist">
              <button type="button" class="cp-tab-btn is-active" role="tab" aria-selected="true" data-tab="guide">📖 あそびかた</button>
              <button type="button" class="cp-tab-btn" role="tab" aria-selected="false" data-tab="settings">⚙️ カスタム設定</button>
            </div>

            <!-- 遊び方パネル -->
            <div class="cp-panel" data-panel="guide">
              <ol class="cp-steps">
                <li class="cp-step">
                  <span class="cp-step-num">1</span>
                  <span>下の <strong>[ L ] / [ R ]</strong>（または <strong>A・D / ←・→ / Space</strong>）で左右から銀メダルを発射！2段プッシャーで手前に落とすとクレジット獲得（左右の溝はアウト）。</span>
                </li>
                <li class="cp-step">
                  <span class="cp-step-num">2</span>
                  <span>左右の矢印レールが上寄りのときに撃つと奥の<strong>「LUCKY!」リング</strong>に入りスロット回転！大当たりで<strong>中央メダルタワー</strong>が出現！</span>
                </li>
                <li class="cp-step">
                  <span class="cp-step-num">3</span>
                  <span>光る<strong>黄色いボール（オーブ）</strong>を手前へ落とすとボーナス抽選！3個集めると<strong>オーブ大抽選</strong>でMEGAタワーや大量JPチャージ！</span>
                </li>
                <li class="cp-step">
                  <span class="cp-step-num">4</span>
                  <span><strong>JACKPOTゲージ</strong>満タンで大迫力のジャックポット発動！大量払い出し＆MEGAタワー崩壊の雪崩を楽しもう！</span>
                </li>
              </ol>

              <p class="cp-payout-title">🎰 スロット役と特典</p>
              <div class="cp-payout-grid">${payoutRowsHtml}</div>

              <p class="cp-keys-note">
                <strong>操作ガイド：</strong><strong>L / R ボタン</strong>長押し連射・盤面左右タップ・左右矢印↕ドラッグで狙い調整<br />
                キーボード：<strong>A / ← / L</strong>＝左発射、<strong>D / → / R</strong>＝右発射、<strong>Space</strong>＝交互発射、<strong>W / S</strong>＝狙い上下、<strong>M</strong>＝ミュート
              </p>
            </div>

            <!-- 初心者向けカスタム設定パネル -->
            <div class="cp-panel" data-panel="settings" hidden>
              <div class="cp-setting-list">
                <label class="cp-setting-row">
                  <span class="cp-setting-head">
                    <span>⏩ プッシャー速度</span>
                    <span class="cp-setting-val" data-el="speedVal">${settings.pusherSpeed.toFixed(1)}x</span>
                  </span>
                  <input type="range" class="cp-range" data-setting="pusherSpeed"
                    min="${SETTING_LIMITS.pusherSpeed.min}" max="${SETTING_LIMITS.pusherSpeed.max}" step="${SETTING_LIMITS.pusherSpeed.step}" value="${settings.pusherSpeed}" />
                </label>

                <label class="cp-setting-row">
                  <span class="cp-setting-head">
                    <span>🌟 JP必要ゲージ量</span>
                    <span class="cp-setting-val" data-el="jpTargetVal">${settings.jpTarget}</span>
                  </span>
                  <input type="range" class="cp-range" data-setting="jpTarget"
                    min="${SETTING_LIMITS.jpTarget.min}" max="${SETTING_LIMITS.jpTarget.max}" step="${SETTING_LIMITS.jpTarget.step}" value="${settings.jpTarget}" />
                </label>

                <label class="cp-setting-row">
                  <span class="cp-setting-head">
                    <span>🪙 JP払い出し枚数</span>
                    <span class="cp-setting-val" data-el="jpPayoutVal">${settings.jpPayout}枚</span>
                  </span>
                  <input type="range" class="cp-range" data-setting="jpPayout"
                    min="${SETTING_LIMITS.jpPayout.min}" max="${SETTING_LIMITS.jpPayout.max}" step="${SETTING_LIMITS.jpPayout.step}" value="${settings.jpPayout}" />
                </label>

                <label class="cp-setting-row">
                  <span class="cp-setting-head">
                    <span>🎰 スロット当たりやすさ</span>
                  </span>
                  <select class="cp-select" data-setting="slotLuck">
                    ${luckOptionsHtml}
                  </select>
                </label>

                <label class="cp-check-row">
                  <span>↕ 左右シューターの自動スイング</span>
                  <input type="checkbox" data-setting="autoSwing" ${settings.autoSwing ? 'checked' : ''} />
                </label>

                <div class="cp-setting-actions">
                  <button type="button" class="cp-tool-btn is-tower" data-el="testTowerBtn">🗼 タワー出現お試し</button>
                  <button type="button" class="cp-tool-btn" data-el="resetSettingsBtn">↩️ 初期設定に戻す</button>
                </div>

                <p class="cp-mod-tip">
                  <strong>🛠️ コード改造のヒント：</strong><br />
                  <code>src/games/coin-pusher/config.js</code> の <code>TOWER.MEGA_COINS</code> や <code>ORB.TARGET_COUNT</code>、<code>PHYSICS.INITIAL_LOWER_COINS</code> を書き換えると自分だけのアーケード台に改造できます！
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `;

  // DOM 参照
  const q = (sel) => container.querySelector(sel);
  const dom = {
    marquee: q('[data-el="marquee"]'),
    reelsBox: q('[data-el="reelsBox"]'),
    reels: [q('[data-reel="0"]'), q('[data-reel="1"]'), q('[data-reel="2"]')],
    slotStatus: q('[data-el="slotStatus"]'),
    stockDots: Array.from(container.querySelectorAll('[data-stock-idx]')),
    orbDots: Array.from(container.querySelectorAll('[data-orb-idx]')),
    jpLabel: q('[data-el="jpLabel"]'),
    jpBar: q('[data-el="jpBar"]'),
    jpFill: q('[data-el="jpFill"]'),
    canvas: q('[data-el="canvas"]'),
    emptyBanner: q('[data-el="emptyBanner"]'),
    btnL: q('[data-el="btnL"]'),
    btnR: q('[data-el="btnR"]'),
    creditDigits: q('[data-el="creditDigits"]'),
    refillBtn: q('[data-el="refillBtn"]'),
    bannerRefillBtn: q('[data-action="refill"]'),
    wonVal: q('[data-el="wonVal"]'),
    orbVal: q('[data-el="orbVal"]'),
    towerVal: q('[data-el="towerVal"]'),
    bestVal: q('[data-el="bestVal"]'),
    muteBtn: q('[data-el="muteBtn"]'),
    resetBtn: q('[data-el="resetBtn"]'),
    shareBtn: q('[data-el="shareBtn"]'),
    inlineNotice: q('[data-el="inlineNotice"]'),
    speedVal: q('[data-el="speedVal"]'),
    jpTargetVal: q('[data-el="jpTargetVal"]'),
    jpPayoutVal: q('[data-el="jpPayoutVal"]'),
    testTowerBtn: q('[data-el="testTowerBtn"]'),
    resetSettingsBtn: q('[data-el="resetSettingsBtn"]'),
    tabs: Array.from(container.querySelectorAll('[data-tab]')),
    panels: Array.from(container.querySelectorAll('[data-panel]')),
    settingInputs: Array.from(container.querySelectorAll('[data-setting]')),
  };

  const ctx2d = dom.canvas.getContext('2d');

  // 高DPI対応
  function resizeCanvas() {
    if (!dom.canvas || !ctx2d) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dom.canvas.width = Math.round(STAGE.WIDTH * dpr);
    dom.canvas.height = Math.round(STAGE.HEIGHT * dpr);
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();

  // ==========================================================================
  // パーティクル・フロートポップアップ・通知
  // ==========================================================================
  function spawnParticles(sx, sy, count, palette, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      if (effects.particles.length > 190) break;
      const angle = Math.random() * Math.PI * 2;
      const speed = (55 + Math.random() * 145) * speedScale;
      const life = 0.45 + Math.random() * 0.55;
      effects.particles.push({
        x: sx,
        y: sy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 70 * speedScale,
        size: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        color: palette[i % palette.length],
        shape: Math.random() < 0.6 ? 'rect' : 'dot',
        life,
        maxLife: life,
      });
    }
  }

  function spawnPopup(sx, sy, text, color = '#d97706', size = 15) {
    if (effects.popups.length > 26) effects.popups.shift();
    effects.popups.push({
      x: sx,
      y: sy,
      vy: -44,
      text,
      color,
      size,
      life: 1.05,
      maxLife: 1.05,
    });
  }

  function showNotice(message) {
    if (!dom.inlineNotice) return;
    dom.inlineNotice.textContent = message;
    dom.inlineNotice.hidden = false;
    if (inlineNoticeTimer !== null) clearTimeout(inlineNoticeTimer);
    inlineNoticeTimer = setTimeout(() => {
      if (dom.inlineNotice) dom.inlineNotice.hidden = true;
      inlineNoticeTimer = null;
    }, 2800);
  }

  // ==========================================================================
  // HUD・UI同期
  // ==========================================================================
  function syncMuteButton() {
    const muted = Boolean(coreSound.isMuted());
    lastSyncedMuted = muted;
    if (!dom.muteBtn) return;
    dom.muteBtn.textContent = muted ? '🔇 ミュート中' : '🔊 効果音ON';
    dom.muteBtn.classList.toggle('is-muted', muted);
    dom.muteBtn.setAttribute('aria-pressed', String(muted));
  }

  function syncHud() {
    if (dom.creditDigits) dom.creditDigits.textContent = formatCredit(medals);
    if (dom.wonVal) dom.wonVal.textContent = totalWon.toLocaleString();
    if (dom.orbVal) dom.orbVal.textContent = sj.orbsCollected.toLocaleString();
    if (dom.towerVal) dom.towerVal.textContent = towersCollapsed.toLocaleString();
    if (dom.bestVal) dom.bestVal.textContent = bestScore.toLocaleString();

    const isEmpty = medals <= 0 && world.payoutQueue.length === 0;
    if (dom.emptyBanner) dom.emptyBanner.hidden = !isEmpty;
    if (dom.btnL) {
      dom.btnL.disabled = medals <= 0;
      dom.btnL.classList.toggle('is-pressed', hold.leftBtn || world.leftFlash > 0.1);
    }
    if (dom.btnR) {
      dom.btnR.disabled = medals <= 0;
      dom.btnR.classList.toggle('is-pressed', hold.rightBtn || world.rightFlash > 0.1);
    }
    if (dom.refillBtn) dom.refillBtn.classList.toggle('is-urgent', medals <= 10);

    // JP ゲージ
    const jpTarget = settings.jpTarget;
    const jpPct = Math.min(100, Math.round((sj.jpGauge / jpTarget) * 100));
    if (dom.jpLabel) dom.jpLabel.textContent = `${Math.floor(sj.jpGauge)} / ${jpTarget} (JP ${sj.jpCount}回)`;
    if (dom.jpFill) dom.jpFill.style.width = `${sj.jpCelebrationTimer > 0 ? 100 : jpPct}%`;
    if (dom.jpBar) {
      dom.jpBar.setAttribute('aria-valuemax', String(jpTarget));
      dom.jpBar.setAttribute('aria-valuenow', String(Math.floor(sj.jpGauge)));
    }
    if (dom.marquee) dom.marquee.classList.toggle('is-fever', sj.jpCelebrationTimer > 0);

    // スロット・保留・オーブドット
    for (let i = 0; i < 3; i++) {
      const sym = SLOT_SYMBOLS[sj.reels[i]] || SLOT_SYMBOLS[0];
      if (dom.reels[i]) {
        dom.reels[i].textContent = sym.icon;
        dom.reels[i].classList.toggle('is-spinning', sj.spinning[i]);
      }
    }

    const reachActive = sj.isSpinning && sj.isReach && !sj.spinning[1] && sj.spinning[2];
    const winActive = !sj.isSpinning && sj.resultTimer > 0 && sj.lastResult && sj.lastResult.win;

    if (dom.reelsBox) {
      dom.reelsBox.classList.toggle('is-reach', reachActive);
      dom.reelsBox.classList.toggle('is-win', Boolean(winActive));
    }

    for (let i = 0; i < dom.stockDots.length; i++) {
      dom.stockDots[i].classList.toggle('is-filled', i < sj.stock);
    }
    for (let i = 0; i < dom.orbDots.length; i++) {
      dom.orbDots[i].classList.toggle('is-filled', i < sj.orbStep);
    }

    if (dom.slotStatus) {
      dom.slotStatus.classList.remove('is-win', 'is-reach');
      if (sj.jpCelebrationTimer > 0) {
        dom.slotStatus.textContent = '🎉 JACKPOT FEVER! 大量払い出し＆MEGAタワー!!';
        dom.slotStatus.classList.add('is-win');
      } else if (reachActive) {
        dom.slotStatus.textContent = '🔥 リーチ！！揃うかドキドキ…！';
        dom.slotStatus.classList.add('is-reach');
      } else if (sj.isSpinning) {
        dom.slotStatus.textContent = '🎰 スロット回転中…！';
      } else if (winActive) {
        const sym = sj.lastResult.symbol;
        dom.slotStatus.textContent = `✨ ${sym.name}！+${sym.payout}枚 払い出し！`;
        dom.slotStatus.classList.add('is-win');
      } else if (sj.resultTimer > 0 && sj.lastResult && !sj.lastResult.win) {
        dom.slotStatus.textContent = sj.lastResult.isReach
          ? `💦 おしいリーチ！JP +${sj.lastResult.jpGain}`
          : `🪙 LUCKY! を狙って再チャレンジ！JP+${sj.lastResult.jpGain}`;
      } else {
        dom.slotStatus.textContent = '🎯 LUCKY! を狙って L / R で発射！';
      }
    }
  }

  function syncSettingsUI() {
    if (dom.speedVal) dom.speedVal.textContent = `${settings.pusherSpeed.toFixed(1)}x`;
    if (dom.jpTargetVal) dom.jpTargetVal.textContent = String(settings.jpTarget);
    if (dom.jpPayoutVal) dom.jpPayoutVal.textContent = `${settings.jpPayout}枚`;

    for (const input of dom.settingInputs) {
      const key = input.dataset.setting;
      if (!(key in settings)) continue;
      if (input.type === 'checkbox') {
        input.checked = Boolean(settings[key]);
      } else {
        input.value = String(settings[key]);
      }
    }
  }

  // ==========================================================================
  // ゲームアクション（発射・タワー出現・JP・補充・リセット・シェア）
  // ==========================================================================
  function triggerTowerSpawn(sizeKind = 'bonus', title = '🗼 メダルタワー出現！') {
    const coins = sizeKind === 'mega' ? TOWER.MEGA_COINS : TOWER.BONUS_COINS;
    const res = spawnMedalTower(world, coins, sizeKind === 'mega' ? 'MEGAタワー' : 'ボーナスタワー');
    sfx.playTowerEmerge();
    const p = project(0, 0.56, 40);
    spawnParticles(p.sx, p.sy, 26, ['#e2e8f0', '#fde047', '#38bdf8', '#f59e0b'], 1.2);
    showCabinetBanner(
      sj,
      res.upgraded ? '🗼 メダルタワー増築パワーアップ！' : title,
      `${res.tower.remainingCoins}枚の銀メダルタワーが中央からせり出す！`,
      2.6
    );
  }

  function handleJackpotGain(amount) {
    const jpEvent = addJackpotGauge(sj, amount, settings);
    if (jpEvent.triggered) {
      enqueuePayout(world, jpEvent.payout, jpEvent.starCoins);
      spawnMedalTower(world, TOWER.MEGA_COINS, 'JP MEGAタワー');
      sfx.playJackpot();
      sfx.playTowerEmerge();
      spawnParticles(
        STAGE.CENTER_X,
        150,
        60,
        ['#fde047', '#f43f5e', '#38bdf8', '#34d399', '#a855f7', '#e2e8f0'],
        1.5
      );
      showNotice(`🎉 ジャックポット達成（${jpEvent.jpCount}回目）！${jpEvent.payout}枚払い出し＆MEGAタワー出現！`);
    }
  }

  function tryShoot(side) {
    if (medals <= 0) return false;
    const isLeft = side === 'L';
    if (isLeft && leftCooldown > 0) return false;
    if (!isLeft && rightCooldown > 0) return false;

    medals -= 1;
    if (isLeft) {
      leftCooldown = PHYSICS.SHOOT_COOLDOWN;
    } else {
      rightCooldown = PHYSICS.SHOOT_COOLDOWN;
    }

    shootCoinFromSide(world, side, { kind: 'silver' });
    sfx.playShoot(side);
    handleJackpotGain(ECONOMY.JP_GAIN_SHOOT);
    syncHud();
    return true;
  }

  function tryShootAlternate() {
    const nextSide = world.lastShotSide === 'L' ? 'R' : 'L';
    if (!tryShoot(nextSide)) {
      tryShoot(nextSide === 'L' ? 'R' : 'L');
    }
  }

  function refillMedals() {
    medals += ECONOMY.REFILL_AMOUNT;
    sfx.playRefill();
    spawnPopup(STAGE.CENTER_X, 410, `🎁 +${ECONOMY.REFILL_AMOUNT} クレジット補充!`, '#059669', 16);
    showNotice(`🎁 無料クレジットを +${ECONOMY.REFILL_AMOUNT} 補充しました！`);
    syncHud();
  }

  function resetGame() {
    sfx.playClick();
    world = createPhysicsWorld();
    sj = createSlotAndJackpot();
    medals = ECONOMY.INITIAL_MEDALS;
    totalWon = 0;
    towersCollapsed = 0;
    leftCooldown = 0;
    rightCooldown = 0;
    effects.particles.length = 0;
    effects.popups.length = 0;
    showNotice('🔄 盤面・山盛りメダル・タワーを初期状態にリセットしました！');
    syncHud();
  }

  async function handleShare() {
    sfx.playClick();
    const rank = getPlayerRank(totalWon, sj.jpCount, towersCollapsed);
    const ok = await shareApi.copyResult({
      gameTitle: meta.title,
      scoreText: `${totalWon.toLocaleString()}枚 獲得`,
      rank: `${rank.grade} ${rank.label}`,
      extra: `JP ${sj.jpCount}回 / タワー崩壊 ${towersCollapsed}回 / オーブ ${sj.orbsCollected}個`,
    });
    showNotice(ok ? '📋 Discord用の結果をコピーしました！' : '⚠️ コピーに失敗しました');
  }

  // ==========================================================================
  // ポインター＆キーボード入力（L/Rボタン長押し・矢印レールドラッグ・盤面タップ）
  // ==========================================================================
  function getCanvasCoords(e) {
    const rect = dom.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return { x: STAGE.CENTER_X, y: STAGE.HEIGHT * 0.5 };
    return {
      x: ((e.clientX - rect.left) / rect.width) * STAGE.WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * STAGE.HEIGHT,
    };
  }

  function onCanvasPointerDown(e) {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    const pos = getCanvasCoords(e);

    // 左右の金色矢印ガイド付近（幅 68px 以内）を触ったら狙い調整ドラッグ！
    const inRailY = pos.y >= RAIL_LAYOUT.TOP_Y - 16 && pos.y <= RAIL_LAYOUT.BOTTOM_Y + 16;
    if (inRailY && pos.x <= 68) {
      draggingRailSide = 'L';
      world.leftAim = screenYToAim(pos.y);
      tryShoot('L');
    } else if (inRailY && pos.x >= STAGE.WIDTH - 68) {
      draggingRailSide = 'R';
      world.rightAim = screenYToAim(pos.y);
      tryShoot('R');
    } else {
      // 盤面の左半分タップで L、右半分タップで R 発射！
      const side = pos.x < STAGE.CENTER_X ? 'L' : 'R';
      canvasHoldSide = side;
      tryShoot(side);
    }

    if (dom.canvas.setPointerCapture) {
      try {
        dom.canvas.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  }

  function onCanvasPointerMove(e) {
    if (!draggingRailSide) return;
    const pos = getCanvasCoords(e);
    const nextAim = screenYToAim(pos.y);
    if (draggingRailSide === 'L') {
      world.leftAim = nextAim;
    } else {
      world.rightAim = nextAim;
    }
  }

  function onGlobalPointerEnd() {
    draggingRailSide = null;
    canvasHoldSide = null;
    hold.leftBtn = false;
    hold.rightBtn = false;
  }

  function bindHoldButton(btn, side) {
    if (!btn) return;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (side === 'L') hold.leftBtn = true;
      else hold.rightBtn = true;
      tryShoot(side);
    });
    btn.addEventListener('click', (e) => {
      // キーボード Enter/Space でのボタンクリックにも対応（ポインター経由の二重発射は cooldown で防止）
      if (e.detail === 0) tryShoot(side);
    });
  }
  bindHoldButton(dom.btnL, 'L');
  bindHoldButton(dom.btnR, 'R');

  function isEditableTarget(target) {
    if (!target || !target.tagName) return false;
    const tag = target.tagName.toLowerCase();
    return tag === 'input' || tag === 'select' || tag === 'textarea';
  }

  function onKeyDown(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isEditableTarget(e.target)) return;

    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'l' || e.key === 'L') {
      hold.leftBtn = true;
      e.preventDefault();
      tryShoot('L');
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === 'r' || e.key === 'R') {
      hold.rightBtn = true;
      e.preventDefault();
      tryShoot('R');
    } else if (e.key === ' ' || e.key === 'Enter') {
      hold.space = true;
      e.preventDefault();
      tryShootAlternate();
    } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      hold.aimUp = true;
      e.preventDefault();
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      hold.aimDown = true;
      e.preventDefault();
    } else if (e.key === 'm' || e.key === 'M') {
      e.preventDefault();
      coreSound.toggleMute();
      syncMuteButton();
    }
  }

  function onKeyUp(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'l' || e.key === 'L') hold.leftBtn = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === 'r' || e.key === 'R') hold.rightBtn = false;
    if (e.key === ' ' || e.key === 'Enter') hold.space = false;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') hold.aimUp = false;
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') hold.aimDown = false;
  }

  dom.canvas.addEventListener('pointerdown', onCanvasPointerDown);
  dom.canvas.addEventListener('pointermove', onCanvasPointerMove);
  window.addEventListener('pointerup', onGlobalPointerEnd);
  window.addEventListener('pointercancel', onGlobalPointerEnd);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', resizeCanvas);

  dom.refillBtn.addEventListener('click', refillMedals);
  if (dom.bannerRefillBtn) dom.bannerRefillBtn.addEventListener('click', refillMedals);

  dom.muteBtn.addEventListener('click', () => {
    const nowMuted = coreSound.toggleMute();
    syncMuteButton();
    if (!nowMuted) sfx.playClick();
  });

  dom.resetBtn.addEventListener('click', resetGame);
  dom.shareBtn.addEventListener('click', handleShare);

  // タブ切り替え
  dom.tabs.forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      activeTab = tabBtn.dataset.tab || 'guide';
      sfx.playClick();
      dom.tabs.forEach((b) => {
        const active = b.dataset.tab === activeTab;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      dom.panels.forEach((p) => {
        p.hidden = p.dataset.panel !== activeTab;
      });
    });
  });

  // カスタム設定のリアルタイム反映
  dom.settingInputs.forEach((input) => {
    const handler = () => {
      const key = input.dataset.setting;
      if (input.type === 'checkbox') {
        settings[key] = input.checked;
      } else if (key === 'slotLuck') {
        settings.slotLuck = input.value;
      } else {
        settings[key] = Number(input.value);
      }
      syncSettingsUI();
      syncHud();
    };
    input.addEventListener('input', handler);
    input.addEventListener('change', handler);
  });

  dom.testTowerBtn.addEventListener('click', () => {
    triggerTowerSpawn('mega', '🗼 MEGAメダルタワー出現！');
    showNotice('🗼 中央アーチからMEGAメダルタワーを出現させました！');
  });

  dom.resetSettingsBtn.addEventListener('click', () => {
    Object.assign(settings, DEFAULT_SETTINGS);
    sfx.playClick();
    syncSettingsUI();
    syncHud();
    showNotice('↩️ カスタム設定を初期値に戻しました');
  });

  // ==========================================================================
  // メインゲームループ（固定ステップ物理 + 60fps 描画）
  // ==========================================================================
  function updateFixed(dt) {
    // 1) クールダウン＆長押し連射・手動狙い微調整
    if (leftCooldown > 0) leftCooldown = Math.max(0, leftCooldown - dt);
    if (rightCooldown > 0) rightCooldown = Math.max(0, rightCooldown - dt);

    if (hold.aimUp) {
      world.leftAim = clamp(world.leftAim - 0.85 * dt, SHOOTER.AIM_MIN, SHOOTER.AIM_MAX);
      world.rightAim = clamp(world.rightAim - 0.85 * dt, SHOOTER.AIM_MIN, SHOOTER.AIM_MAX);
    }
    if (hold.aimDown) {
      world.leftAim = clamp(world.leftAim + 0.85 * dt, SHOOTER.AIM_MIN, SHOOTER.AIM_MAX);
      world.rightAim = clamp(world.rightAim + 0.85 * dt, SHOOTER.AIM_MIN, SHOOTER.AIM_MAX);
    }

    if ((hold.leftBtn || canvasHoldSide === 'L') && leftCooldown <= 0 && medals > 0) {
      tryShoot('L');
    }
    if ((hold.rightBtn || canvasHoldSide === 'R') && rightCooldown <= 0 && medals > 0) {
      tryShoot('R');
    }
    if (hold.space && leftCooldown <= 0 && rightCooldown <= 0 && medals > 0) {
      tryShootAlternate();
    }

    // 2) 物理更新（手動ドラッグ中は自動スイングを一時停止）
    const physSettings = {
      ...settings,
      autoSwing: settings.autoSwing && !draggingRailSide && !hold.aimUp && !hold.aimDown,
    };
    const physEvents = stepPhysicsWorld(world, dt, physSettings);

    if (physEvents.clinks > 0) sfx.playClink();
    if (physEvents.payoutSpawned > 0) sfx.playShoot(Math.random() < 0.5 ? 'L' : 'R');

    // LUCKY! チャッカー入賞
    for (const hit of physEvents.chackerHits) {
      sfx.playChacker();
      spawnParticles(STAGE.CENTER_X, 58, 18, ['#fde047', '#f472b6', '#38bdf8', '#ffffff'], 1.0);
      spawnPopup(STAGE.CENTER_X, 82, '🎯 LUCKY! SLOT!', '#ec4899', 15);
      triggerChackerEntry(sj, settings);
      handleJackpotGain(ECONOMY.JP_GAIN_CHACKER);
    }

    // 手前エッジからのメダル獲得
    for (const win of physEvents.wonCoins) {
      medals += win.value;
      totalWon += win.value;
      const isStar = win.kind === 'star';
      const p = project(win.x, win.y, 4);
      sfx.playWinCoin(isStar);
      spawnParticles(
        p.sx,
        p.sy,
        isStar ? 14 : 6,
        isStar ? ['#fde047', '#f97316', '#f43f5e'] : ['#f8fafc', '#cbd5e1', '#38bdf8'],
        isStar ? 1.1 : 0.8
      );
      spawnPopup(p.sx, p.sy - 8, isStar ? `★+${win.value}` : `+${win.value}`, isStar ? '#ea580c' : '#0284c7', isStar ? 17 : 14);
      handleJackpotGain(isStar ? ECONOMY.JP_GAIN_WIN_STAR : ECONOMY.JP_GAIN_WIN_COIN);

      const res = scoreApi.submit(GAME_ID, totalWon);
      if (res && Number.isFinite(res.best)) bestScore = res.best;
    }

    // 左右アウト溝への落下
    for (const out of physEvents.outCoins) {
      sfx.playOutCoin();
      const p = project(out.x, out.y, 0);
      spawnPopup(out.side === 'left' ? 24 : STAGE.WIDTH - 24, p.sy, 'OUT', '#94a3b8', 10.5);
    }

    // 黄色いボール（オーブ）獲得＆ステップアップ／大抽選！
    for (const orbWin of physEvents.wonOrbs) {
      const p = project(orbWin.x, orbWin.y, 10);
      const orbRes = collectOrb(sj);
      sfx.playOrbWin(orbRes.triggeredChance);
      spawnParticles(p.sx, p.sy, orbRes.triggeredChance ? 42 : 24, ['#fef08a', '#facc15', '#ffffff', '#38bdf8'], 1.3);
      spawnPopup(p.sx, p.sy - 16, orbRes.triggeredChance ? '🟡 オーブ大抽選!!' : '🟡 オーブGET!', '#ca8a04', 17);
      enqueuePayout(world, orbRes.payout, orbRes.starCoins);
      showNotice(orbRes.label);
      if (orbRes.spawnTower) {
        triggerTowerSpawn(orbRes.spawnTower, orbRes.triggeredChance ? '🟡 オーブ大抽選 MEGAタワー！' : '🗼 オーブ特典 タワー出現！');
      }
      handleJackpotGain(orbRes.jpGain);
    }

    // メダルタワー出現＆豪快崩壊イベント！
    for (const te of physEvents.towerEvents) {
      const p = project(te.x, te.y, 32);
      if (te.type === 'collapse_start') {
        sfx.playTowerCollapse();
        spawnParticles(p.sx, p.sy, 40, ['#ffffff', '#cbd5e1', '#fde047', '#38bdf8'], 1.4);
        spawnPopup(p.sx, p.sy - 20, '💥 タワー大崩壊!!', '#ef4444', 19);
        showNotice(`💥 メダルタワー（${te.coins}枚）が豪快に崩壊！雪崩チャンス！！`);
      } else if (te.type === 'collapsed') {
        towersCollapsed += 1;
      }
    }

    // 3) スロット＆JP更新
    const slotEvents = stepSlotAndJackpot(sj, dt, settings);
    for (const reelIdx of slotEvents.reelStopped) sfx.playReelStop(reelIdx);
    if (slotEvents.reachStarted) sfx.playReach();
    if (slotEvents.spinResult) {
      const r = slotEvents.spinResult;
      if (r.win && r.symbol) {
        sfx.playSlotWin();
        enqueuePayout(world, r.payout, r.starCoins);
        spawnParticles(STAGE.CENTER_X, 95, 32, ['#fde047', r.symbol.color, '#38bdf8', '#ffffff'], 1.25);
        spawnPopup(STAGE.CENTER_X, 118, `${r.symbol.icon} +${r.payout}枚 払い出し!`, r.symbol.color, 17);
        if (r.spawnTower) {
          triggerTowerSpawn(r.spawnTower, `${r.symbol.icon} ${r.symbol.name} タワー出現！`);
        }
        handleJackpotGain(r.jpGain);
      } else {
        handleJackpotGain(r.jpGain);
      }
    }

    // JPフィーバー中の紙吹雪演出
    if (sj.jpCelebrationTimer > 0 && Math.random() < 0.38) {
      spawnParticles(
        60 + Math.random() * (STAGE.WIDTH - 120),
        45,
        2,
        ['#fde047', '#f43f5e', '#38bdf8', '#34d399', '#e2e8f0'],
        0.95
      );
    }

    // 4) パーティクル＆ポップアップ更新
    for (let i = effects.particles.length - 1; i >= 0; i--) {
      const pt = effects.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        effects.particles.splice(i, 1);
        continue;
      }
      pt.vy += 260 * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rot += pt.vrot * dt;
    }

    for (let i = effects.popups.length - 1; i >= 0; i--) {
      const pop = effects.popups[i];
      pop.life -= dt;
      if (pop.life <= 0) {
        effects.popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= 0.96;
    }

    const currentMuted = Boolean(coreSound.isMuted());
    if (currentMuted !== lastSyncedMuted) syncMuteButton();
  }

  function frame(now) {
    if (destroyed) return;
    const rawDt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    accumulator += rawDt;

    while (accumulator >= PHYSICS.FIXED_DT) {
      updateFixed(PHYSICS.FIXED_DT);
      accumulator -= PHYSICS.FIXED_DT;
    }

    syncHud();
    if (ctx2d) {
      renderCabinet(ctx2d, world, sj, effects, { medals });
    }

    rafId = window.requestAnimationFrame(frame);
  }

  syncMuteButton();
  syncSettingsUI();
  syncHud();
  rafId = window.requestAnimationFrame(frame);

  return {
    destroy() {
      destroyed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (inlineNoticeTimer !== null) {
        clearTimeout(inlineNoticeTimer);
        inlineNoticeTimer = null;
      }
      dom.canvas.removeEventListener('pointerdown', onCanvasPointerDown);
      dom.canvas.removeEventListener('pointermove', onCanvasPointerMove);
      window.removeEventListener('pointerup', onGlobalPointerEnd);
      window.removeEventListener('pointercancel', onGlobalPointerEnd);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', resizeCanvas);
      sfx.destroy();
      container.innerHTML = '';
    },
  };
}
