/**
 * ============================================================================
 * HackerGames アーケードゲーム
 * 『コイン落とし！メダルパーク』 (src/games/coin-pusher/index.js)
 * ============================================================================
 *
 * - 落ち着いた待機状態 (READY) で起動し、スタートまたは L/R 投入で開始
 * - 開始後にコイン未投入で放置しても自然落下ゼロの完全物理平衡
 * - 狙って増やす現実的なアーケード収支・希少オーブ・リアル確率スロット＆JP
 * - 盤面を覆わない洗練されたUI・PC 1280x820 で下部まで見切れずに収まるコンパクト設計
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
  startPhysicsWorld,
  stepPhysicsWorld,
} from './physics.js';
import { project, RAIL_LAYOUT, renderCabinet, screenYToAim } from './renderer.js';
import {
  addJackpotGauge,
  collectOrb,
  createSlotAndJackpot,
  showHeaderEvent,
  stepSlotAndJackpot,
  triggerChackerEntry,
} from './slot.js';
import { createCoinSoundEngine } from './sound.js';

export const meta = {
  id: 'coin-pusher',
  title: 'コイン落とし！メダルパーク',
  subtitle: 'L/Rで銀メダルを狙い撃ち！2段プッシャー・オーブ抽選・スロット搭載の本格メダルゲーム',
  category: 'arcade',
  grade: ['all'],
  playTime: 'short',
  tags: ['コイン落とし', 'プッシャー', 'メダル', 'スロット', '物理'],
  controls: 'スタート / L・Rボタン / クリック・タップ / A・D・Space',
  accent: '#b45309',
  emoji: '🪙',
  concierge: {
    isStudy: false,
    isAction: true,
    isThinking: false,
    isQuick: true,
  },
};

const GAME_ID = 'coin-pusher';
const STYLE_ID = 'hg-coin-pusher-styles-v3';
const MAX_POPUPS = 2;
const MAX_PARTICLES = 24;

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
      background: linear-gradient(165deg, #f1f5f9 0%, #f8fafc 55%, #f3f1ea 100%);
      color: #0f172a;
      font-family: "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif;
      padding: 6px 10px 10px;
      box-sizing: border-box;
      user-select: none;
      -webkit-user-select: none;
    }

    .cp-layout {
      max-width: 1020px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: minmax(320px, min(556px, calc((100vh - 236px) * ${STAGE.WIDTH} / ${STAGE.HEIGHT}))) minmax(290px, 340px);
      justify-content: center;
      gap: 16px;
      align-items: start;
    }

    /* ---------------- 左カラム：コンパクトなアーケード筐体 ---------------- */
    .cp-cabinet-col {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
    }

    .cp-cabinet-frame {
      min-width: 0;
      background: linear-gradient(180deg, #9d8a64 0%, #c7b896 12%, #8c98a8 52%, #5b6778 100%);
      border: 2.5px solid #857350;
      border-radius: 16px;
      padding: 6px;
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.55);
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    /* 上部液晶ヘッダー（スロット・保留・オーブ・JPゲージ・イベント通知） */
    .cp-marquee {
      background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
      border: 2px solid #cbd5e1;
      border-radius: 11px;
      padding: 5px 8px;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      gap: 4px;
      box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.45);
    }

    .cp-marquee.is-fever {
      background: linear-gradient(180deg, #1e293b 0%, #3b2f1e 100%);
      border-color: #d4af37;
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
      gap: 3px;
      background: #020617;
      padding: 3px 4px;
      border-radius: 8px;
      border: 1.5px solid #475569;
      flex-shrink: 0;
    }

    .cp-reels.is-reach { border-color: #d97706; }
    .cp-reels.is-win { border-color: #10b981; }

    .cp-reel {
      width: 31px;
      height: 29px;
      border-radius: 6px;
      background: linear-gradient(180deg, #f8fafc 0%, #ffffff 55%, #dce3ec 100%);
      display: grid;
      place-items: center;
      font-size: 17px;
      line-height: 1;
      transition: transform 0.06s ease;
    }

    .cp-reel.is-spinning {
      background: linear-gradient(180deg, #e2e8f0 0%, #ffffff 55%, #cbd5e1 100%);
      transform: scale(0.95);
    }

    .cp-slot-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .cp-slot-status {
      font-size: 11px;
      font-weight: 800;
      color: #cbd5e1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .cp-slot-status.is-win { color: #f6e7be; }
    .cp-slot-status.is-reach { color: #fbbf24; }
    .cp-slot-status.is-ready { color: #94a3b8; }

    .cp-mini-indicators {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      flex-wrap: wrap;
      font-size: 10px;
      font-weight: 700;
      color: #94a3b8;
    }

    .cp-dots-group {
      display: inline-flex;
      align-items: center;
      gap: 3px;
    }

    .cp-stock-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #334155;
      border: 1px solid #64748b;
    }

    .cp-stock-dot.is-filled {
      background: #e11d48;
      border-color: #fda4af;
    }

    .cp-orb-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #334155;
      border: 1px solid #64748b;
    }

    .cp-orb-dot.is-filled {
      background: radial-gradient(circle at 35% 35%, #fef9c3, #ca8a04);
      border-color: #f6e7be;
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
      font-size: 10px;
      font-weight: 800;
      color: #cbd5e1;
    }

    .cp-jp-track {
      height: 7px;
      border-radius: 999px;
      background: #020617;
      border: 1px solid #475569;
      overflow: hidden;
    }

    .cp-jp-fill {
      height: 100%;
      width: 0%;
      border-radius: 999px;
      background: linear-gradient(90deg, #64748b 0%, #c99a3a 70%, #e6c77a 100%);
      transition: width 0.22s ease;
    }

    /* 3D 盤面 Canvas */
    .cp-canvas-wrap {
      position: relative;
      width: 100%;
      aspect-ratio: ${STAGE.WIDTH} / ${STAGE.HEIGHT};
      border-radius: 10px;
      overflow: hidden;
      background: #334155;
      border: 1.5px solid rgba(255, 255, 255, 0.42);
      cursor: pointer;
    }

    .cp-canvas {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: none;
    }

    /* 待機状態 (READY) の落ち着いた開始カード（盤面下部へコンパクト配置しコイン群を隠さない） */
    .cp-ready-overlay {
      position: absolute;
      left: 50%;
      bottom: 16px;
      transform: translateX(-50%);
      width: min(232px, calc(100% - 48px));
      background: rgba(15, 23, 42, 0.82);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      border: 1.5px solid rgba(226, 232, 240, 0.45);
      border-radius: 11px;
      padding: 7px 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      text-align: center;
      z-index: 3;
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.35);
    }

    .cp-ready-overlay[hidden] { display: none; }

    .cp-ready-badge {
      font-size: 9.5px;
      font-weight: 800;
      letter-spacing: 0.14em;
      color: #cbd5e1;
    }

    .cp-start-btn {
      width: 100%;
      border: 1.5px solid #e6c77a;
      border-radius: 8px;
      padding: 6px 14px;
      background: linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%);
      color: #0f172a;
      font-size: 13px;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 0 2px 0 #475569;
      transition: transform 0.08s ease, background 0.12s ease;
    }

    .cp-start-btn:hover { background: #ffffff; }
    .cp-start-btn:active { transform: translateY(1px); }

    .cp-ready-hint {
      font-size: 10px;
      font-weight: 600;
      color: #cbd5e1;
      line-height: 1.3;
    }

    /* クレジット切れオーバーレイ */
    .cp-empty-banner {
      position: absolute;
      left: 16px;
      right: 16px;
      bottom: 14px;
      background: rgba(255, 255, 255, 0.96);
      border: 1.5px solid #94a3b8;
      border-radius: 11px;
      padding: 9px 12px;
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.28);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      text-align: center;
      z-index: 4;
    }

    .cp-empty-banner[hidden] { display: none; }

    .cp-empty-title {
      margin: 0;
      font-size: 12px;
      font-weight: 800;
      color: #334155;
    }

    /* 下部アーケード操作バー：[ L ] クレジット 00100 [ R ] */
    .cp-arcade-bar {
      display: grid;
      grid-template-columns: 66px minmax(0, 1fr) 66px;
      align-items: center;
      gap: 7px;
      background: linear-gradient(180deg, #dfd5bb 0%, #bfa97c 58%, #988357 100%);
      border: 1.5px solid #75633e;
      border-radius: 12px;
      padding: 5px 7px;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
      min-width: 0;
    }

    .cp-lr-btn {
      height: 44px;
      border-radius: 999px;
      border: 2px solid #75633e;
      background: radial-gradient(circle at 32% 28%, #ffffff 0%, #ede4cc 50%, #c3ae80 100%);
      box-shadow: 0 3px 0 #594a2c, inset 0 1px 1px #ffffff;
      display: grid;
      place-items: center;
      cursor: pointer;
      touch-action: manipulation;
      transition: transform 0.06s ease, box-shadow 0.06s ease;
    }

    .cp-lr-btn span {
      font-size: 22px;
      font-weight: 900;
      line-height: 1;
      color: #ffffff;
      -webkit-text-stroke: 1.8px #881337;
      text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35);
    }

    .cp-lr-btn:active,
    .cp-lr-btn.is-pressed {
      transform: translateY(2px);
      box-shadow: 0 1px 0 #594a2c;
    }
    .cp-lr-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .cp-credit-panel {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      background: linear-gradient(180deg, #ede5cf 0%, #d8caa5 100%);
      border: 1.5px solid #8a764c;
      border-radius: 9px;
      padding: 4px 8px;
      min-width: 0;
    }

    .cp-credit-label {
      font-size: 12px;
      font-weight: 800;
      color: #1e293b;
      white-space: nowrap;
    }

    .cp-credit-digits {
      background: #0f172a;
      color: #f8fafc;
      border: 1.5px solid #475569;
      border-radius: 6px;
      padding: 3px 9px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 17px;
      font-weight: 800;
      letter-spacing: 0.08em;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      transition: color 0.14s ease, border-color 0.14s ease;
    }

    .cp-credit-digits.is-gain {
      color: #f6e7be;
      border-color: #d4af37;
    }

    /* 補助操作行（ヒント＋控えめな無料補充 +30） */
    .cp-sub-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      min-width: 0;
    }

    .cp-hint-pill {
      flex: 1;
      min-width: 0;
      font-size: 11px;
      font-weight: 700;
      color: #475569;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 9px;
      padding: 5px 9px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .cp-refill-btn {
      border: 1.5px solid #0f766e;
      border-radius: 9px;
      padding: 5px 10px;
      background: #0f766e;
      color: #ffffff;
      font-size: 11.5px;
      font-weight: 800;
      cursor: pointer;
      white-space: nowrap;
      transition: opacity 0.12s ease, background 0.12s ease;
    }

    .cp-refill-btn:hover:not(:disabled) { background: #115e59; }
    .cp-refill-btn:disabled {
      background: #e2e8f0;
      border-color: #cbd5e1;
      color: #64748b;
      cursor: not-allowed;
    }

    /* ---------------- 右カラム：ステータス＆ガイド＆カスタム設定 ---------------- */
    .cp-side-col {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
    }

    .cp-card {
      background: #ffffff;
      border: 1.5px solid #cbd5e1;
      border-radius: 13px;
      padding: 9px 11px;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
    }

    .cp-stats-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 6px;
    }

    .cp-stat-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 9px;
      padding: 6px 8px;
      display: flex;
      flex-direction: column;
      gap: 1px;
    }

    .cp-stat-label {
      font-size: 10.5px;
      font-weight: 700;
      color: #64748b;
      white-space: nowrap;
    }

    .cp-stat-val {
      font-size: 17px;
      font-weight: 800;
      color: #0f172a;
      font-variant-numeric: tabular-nums;
      line-height: 1.2;
    }

    .cp-toolbar {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      margin-top: 7px;
    }

    .cp-tool-btn {
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 6px 6px;
      background: #ffffff;
      color: #1e293b;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.12s ease, border-color 0.12s ease;
    }

    .cp-tool-btn:hover { background: #f8fafc; border-color: #94a3b8; }
    .cp-tool-btn.is-muted { background: #fff1f2; border-color: #fecdd3; color: #9f1239; }

    .cp-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 5px;
      margin-bottom: 8px;
      background: #f1f5f9;
      padding: 3px;
      border-radius: 9px;
    }

    .cp-tab-btn {
      border: none;
      border-radius: 7px;
      padding: 6px 8px;
      background: transparent;
      color: #475569;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
    }

    .cp-tab-btn.is-active {
      background: #ffffff;
      color: #0f172a;
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.08);
    }

    .cp-panel[hidden] { display: none; }

    .cp-steps {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .cp-step {
      display: flex;
      align-items: flex-start;
      gap: 7px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 5px 8px;
      font-size: 11.2px;
      line-height: 1.4;
      color: #334155;
    }

    .cp-step-num {
      flex: 0 0 auto;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: #334155;
      color: #ffffff;
      font-weight: 800;
      font-size: 10.5px;
      display: grid;
      place-items: center;
      margin-top: 1px;
    }

    .cp-payout-title {
      margin: 8px 0 4px;
      font-size: 11.5px;
      font-weight: 800;
      color: #0f172a;
    }

    .cp-payout-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 3px;
    }

    .cp-payout-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11px;
      font-weight: 700;
      padding: 3.5px 7px;
      border-radius: 7px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
    }

    .cp-keys-note {
      margin: 7px 0 0;
      padding: 6px 8px;
      border-radius: 8px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      font-size: 10.8px;
      color: #475569;
      line-height: 1.4;
    }

    .cp-setting-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .cp-setting-row {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .cp-setting-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11.5px;
      font-weight: 700;
      color: #1e293b;
    }

    .cp-setting-val {
      color: #0f172a;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
    }

    .cp-range {
      width: 100%;
      accent-color: #334155;
      cursor: pointer;
    }

    .cp-select {
      width: 100%;
      padding: 5px 8px;
      border-radius: 8px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      font-size: 12px;
      font-weight: 700;
    }

    .cp-check-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 9px;
      border-radius: 8px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
    }

    .cp-check-row input {
      width: 16px;
      height: 16px;
      accent-color: #334155;
      cursor: pointer;
    }

    .cp-toast-inline {
      font-size: 11.5px;
      font-weight: 700;
      color: #1e293b;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-radius: 9px;
      padding: 5px 9px;
      text-align: center;
    }

    .cp-toast-inline[hidden] { display: none; }

    /* スマホ・タブレット縦画面レスポンシブ（390pxでも横はみ出しゼロ＆親指操作しやすいサイズ） */
    @media (max-width: 879px) {
      .cp-root {
        padding: 6px 7px 18px;
      }
      .cp-layout {
        grid-template-columns: 1fr;
        max-width: 480px;
        gap: 9px;
      }
      .cp-stats-grid {
        grid-template-columns: repeat(4, 1fr);
        gap: 5px;
      }
      .cp-stat-box {
        padding: 5px 4px;
        text-align: center;
      }
      .cp-stat-label { font-size: 9.5px; }
      .cp-stat-val { font-size: 14.5px; }
      .cp-reel { width: 29px; height: 27px; font-size: 16px; }
    }

    @media (max-width: 430px) {
      .cp-arcade-bar {
        grid-template-columns: 62px minmax(0, 1fr) 62px;
        gap: 6px;
        padding: 5px 6px;
      }
      .cp-lr-btn { height: 46px; }
      .cp-lr-btn span { font-size: 22px; }
      .cp-credit-panel { padding: 4px 6px; gap: 5px; }
      .cp-credit-label { font-size: 10.5px; }
      .cp-credit-digits { font-size: 15.5px; padding: 3px 7px; }
      .cp-hint-pill { font-size: 10px; padding: 5px 7px; }
      .cp-refill-btn { font-size: 10.5px; padding: 5px 8px; }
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
  // ゲーム状態（初期状態は静かな READY 待機状態）
  // ==========================================================================
  const settings = { ...DEFAULT_SETTINGS };
  let world = createPhysicsWorld();
  let sj = createSlotAndJackpot();
  let isStarted = false;

  let medals = ECONOMY.INITIAL_MEDALS;
  let totalWon = 0;
  let towersCollapsed = 0;
  let leftCooldown = 0;
  let rightCooldown = 0;
  let creditFlashTimer = 0;
  let bestScore = scoreApi.getBest(GAME_ID) || 0;

  const effects = { particles: [], popups: [] };

  const hold = { leftBtn: false, rightBtn: false, space: false, aimUp: false, aimDown: false };
  let draggingRailSide = null;
  let canvasHoldSide = null;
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
      ? '＋大型タワー'
      : s.spawnTower === 'bonus'
        ? '＋タワー'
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
        <!-- 左：コンパクトアーケード筐体 -->
        <section class="cp-cabinet-col" aria-label="アーケードコイン落とし筐体">
          <div class="cp-cabinet-frame">
            <!-- 上部液晶ヘッダー -->
            <div class="cp-marquee" data-el="marquee">
              <div class="cp-slot-row">
                <div class="cp-reels" data-el="reelsBox" aria-label="スロットリール">
                  <div class="cp-reel" data-reel="0">${SLOT_SYMBOLS[0].icon}</div>
                  <div class="cp-reel" data-reel="1">${SLOT_SYMBOLS[1].icon}</div>
                  <div class="cp-reel" data-reel="2">${SLOT_SYMBOLS[2].icon}</div>
                </div>
                <div class="cp-slot-info">
                  <div class="cp-slot-status is-ready" data-el="slotStatus">待機中 — スタートまたは L / R で開始</div>
                  <div class="cp-mini-indicators">
                    <span class="cp-dots-group">保留 <span class="cp-dots-group" data-el="stockDots">${stockDotsHtml}</span></span>
                    <span class="cp-dots-group">オーブ <span class="cp-dots-group" data-el="orbDots">${orbDotsHtml}</span></span>
                  </div>
                </div>
              </div>

              <div class="cp-jp-wrap">
                <div class="cp-jp-head">
                  <span>JACKPOT ゲージ</span>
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

              <div class="cp-ready-overlay" data-el="readyOverlay">
                <span class="cp-ready-badge">READY</span>
                <button type="button" class="cp-start-btn" data-el="startBtn">▶ スタート</button>
                <span class="cp-ready-hint">L / R 投入でもそのまま開始できます</span>
              </div>

              <div class="cp-empty-banner" data-el="emptyBanner" hidden>
                <p class="cp-empty-title">クレジットがなくなりました</p>
                <button type="button" class="cp-refill-btn" data-action="refill">
                  無料補充 +${ECONOMY.REFILL_AMOUNT}枚
                </button>
              </div>
            </div>

            <!-- 下部アーケード操作バー -->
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

          <!-- 補助操作＆控えめな無料補充バー -->
          <div class="cp-sub-bar">
            <span class="cp-hint-pill">左右矢印レール↕をドラッグで狙い調整 / L・Rで発射</span>
            <button type="button" class="cp-refill-btn" data-el="refillBtn" title="残高${ECONOMY.REFILL_THRESHOLD}枚以下のときに補充できます">
              無料補充 +${ECONOMY.REFILL_AMOUNT}
            </button>
          </div>
        </section>

        <!-- 右：ステータス・遊び方・カスタム設定 -->
        <aside class="cp-side-col" aria-label="ステータスと設定">
          <div class="cp-card">
            <div class="cp-stats-grid">
              <div class="cp-stat-box">
                <span class="cp-stat-label">累計獲得</span>
                <span class="cp-stat-val" data-el="wonVal">0</span>
              </div>
              <div class="cp-stat-box">
                <span class="cp-stat-label">オーブ獲得</span>
                <span class="cp-stat-val" data-el="orbVal">0</span>
              </div>
              <div class="cp-stat-box">
                <span class="cp-stat-label">タワー崩壊</span>
                <span class="cp-stat-val" data-el="towerVal">0</span>
              </div>
              <div class="cp-stat-box">
                <span class="cp-stat-label">今月ベスト</span>
                <span class="cp-stat-val" data-el="bestVal">${bestScore}</span>
              </div>
            </div>

            <div class="cp-toolbar">
              <button type="button" class="cp-tool-btn" data-el="muteBtn">🔊 効果音ON</button>
              <button type="button" class="cp-tool-btn" data-el="resetBtn">リセット</button>
              <button type="button" class="cp-tool-btn" data-el="shareBtn">シェア</button>
            </div>
          </div>

          <div class="cp-toast-inline" data-el="inlineNotice" hidden role="status" aria-live="polite"></div>

          <div class="cp-card">
            <div class="cp-tabs" role="tablist">
              <button type="button" class="cp-tab-btn is-active" role="tab" aria-selected="true" data-tab="guide">あそびかた</button>
              <button type="button" class="cp-tab-btn" role="tab" aria-selected="false" data-tab="settings">カスタム設定</button>
            </div>

            <div class="cp-panel" data-panel="guide">
              <ol class="cp-steps">
                <li class="cp-step">
                  <span class="cp-step-num">1</span>
                  <span><strong>スタート</strong>または <strong>[ L ] / [ R ]</strong> で開始。2段プッシャーで手前へ落としたメダルが獲得クレジットになります（左右の溝は OUT）。</span>
                </li>
                <li class="cp-step">
                  <span class="cp-step-num">2</span>
                  <span>左右の矢印レールを合わせて奥の<strong>LUCKY! リング</strong>へ通すとスロットが回転。当選で払い出し＆JPゲージが進みます。</span>
                </li>
                <li class="cp-step">
                  <span class="cp-step-num">3</span>
                  <span>盤面奥の<strong>オーブ（2個）</strong>をじっくり押し落とすとボーナス＆JPゲージ上昇。3個集めるとオーブ抽選が発生します。</span>
                </li>
                <li class="cp-step">
                  <span class="cp-step-num">4</span>
                  <span>スロット当選とオーブ獲得を積み重ねて<strong>JACKPOT ゲージ</strong>を満たすと、大量払い出し＆メダルタワーが出現します。</span>
                </li>
              </ol>

              <p class="cp-payout-title">スロット役と払い出し</p>
              <div class="cp-payout-grid">${payoutRowsHtml}</div>

              <p class="cp-keys-note">
                <strong>キーボード：</strong>A / ← / L＝左発射、D / → / R＝右発射、Space＝交互発射、W / S＝狙い上下、M＝ミュート
              </p>
            </div>

            <div class="cp-panel" data-panel="settings" hidden>
              <div class="cp-setting-list">
                <label class="cp-setting-row">
                  <span class="cp-setting-head">
                    <span>プッシャー速度</span>
                    <span class="cp-setting-val" data-el="speedVal">${settings.pusherSpeed.toFixed(1)}x</span>
                  </span>
                  <input type="range" class="cp-range" data-setting="pusherSpeed"
                    min="${SETTING_LIMITS.pusherSpeed.min}" max="${SETTING_LIMITS.pusherSpeed.max}" step="${SETTING_LIMITS.pusherSpeed.step}" value="${settings.pusherSpeed}" />
                </label>

                <label class="cp-setting-row">
                  <span class="cp-setting-head">
                    <span>JP必要ゲージ量</span>
                    <span class="cp-setting-val" data-el="jpTargetVal">${settings.jpTarget}</span>
                  </span>
                  <input type="range" class="cp-range" data-setting="jpTarget"
                    min="${SETTING_LIMITS.jpTarget.min}" max="${SETTING_LIMITS.jpTarget.max}" step="${SETTING_LIMITS.jpTarget.step}" value="${settings.jpTarget}" />
                </label>

                <label class="cp-setting-row">
                  <span class="cp-setting-head">
                    <span>JP払い出し枚数</span>
                    <span class="cp-setting-val" data-el="jpPayoutVal">${settings.jpPayout}枚</span>
                  </span>
                  <input type="range" class="cp-range" data-setting="jpPayout"
                    min="${SETTING_LIMITS.jpPayout.min}" max="${SETTING_LIMITS.jpPayout.max}" step="${SETTING_LIMITS.jpPayout.step}" value="${settings.jpPayout}" />
                </label>

                <label class="cp-setting-row">
                  <span class="cp-setting-head">
                    <span>スロット確率</span>
                  </span>
                  <select class="cp-select" data-setting="slotLuck">
                    ${luckOptionsHtml}
                  </select>
                </label>

                <label class="cp-check-row">
                  <span>左右シューターの自動スイング</span>
                  <input type="checkbox" data-setting="autoSwing" ${settings.autoSwing ? 'checked' : ''} />
                </label>

                <button type="button" class="cp-tool-btn" data-el="resetSettingsBtn">初期設定に戻す</button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `;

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
    readyOverlay: q('[data-el="readyOverlay"]'),
    startBtn: q('[data-el="startBtn"]'),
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
    resetSettingsBtn: q('[data-el="resetSettingsBtn"]'),
    tabs: Array.from(container.querySelectorAll('[data-tab]')),
    panels: Array.from(container.querySelectorAll('[data-panel]')),
    settingInputs: Array.from(container.querySelectorAll('[data-setting]')),
  };

  const ctx2d = dom.canvas.getContext('2d');

  function resizeCanvas() {
    if (!dom.canvas || !ctx2d) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dom.canvas.width = Math.round(STAGE.WIDTH * dpr);
    dom.canvas.height = Math.round(STAGE.HEIGHT * dpr);
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();

  // ==========================================================================
  // 控えめなパーティクル・最大2個までのポップアップ・通知
  // ==========================================================================
  function spawnGlints(sx, sy, count, palette, speedScale = 0.7) {
    for (let i = 0; i < count; i++) {
      if (effects.particles.length >= MAX_PARTICLES) break;
      const angle = Math.random() * Math.PI * 2;
      const speed = (32 + Math.random() * 68) * speedScale;
      const life = 0.32 + Math.random() * 0.28;
      effects.particles.push({
        x: sx,
        y: sy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35 * speedScale,
        size: 3 + Math.random() * 2.5,
        color: palette[i % palette.length],
        life,
        maxLife: life,
      });
    }
  }

  function spawnPopup(sx, sy, text, color = '#f6e7be', size = 12) {
    while (effects.popups.length >= MAX_POPUPS) {
      effects.popups.shift();
    }
    effects.popups.push({
      x: clamp(sx, 64, STAGE.WIDTH - 64),
      y: clamp(sy, 72, STAGE.HEIGHT - 54),
      vy: -28,
      text,
      color,
      size,
      life: 0.75,
      maxLife: 0.75,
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
    }, 2600);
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
    if (dom.creditDigits) {
      dom.creditDigits.textContent = formatCredit(medals);
      dom.creditDigits.classList.toggle('is-gain', creditFlashTimer > 0);
    }
    if (dom.wonVal) dom.wonVal.textContent = totalWon.toLocaleString();
    if (dom.orbVal) dom.orbVal.textContent = sj.orbsCollected.toLocaleString();
    if (dom.towerVal) dom.towerVal.textContent = towersCollapsed.toLocaleString();
    if (dom.bestVal) dom.bestVal.textContent = bestScore.toLocaleString();

    if (dom.readyOverlay) dom.readyOverlay.hidden = isStarted;

    const isEmpty = isStarted && medals <= 0 && world.payoutQueue.length === 0;
    if (dom.emptyBanner) dom.emptyBanner.hidden = !isEmpty;

    if (dom.btnL) {
      dom.btnL.disabled = medals <= 0;
      dom.btnL.classList.toggle('is-pressed', hold.leftBtn || world.leftFlash > 0.1);
    }
    if (dom.btnR) {
      dom.btnR.disabled = medals <= 0;
      dom.btnR.classList.toggle('is-pressed', hold.rightBtn || world.rightFlash > 0.1);
    }
    if (dom.refillBtn) {
      const canRefill = medals <= ECONOMY.REFILL_THRESHOLD;
      dom.refillBtn.disabled = !canRefill;
      dom.refillBtn.title = canRefill
        ? `クレジットを +${ECONOMY.REFILL_AMOUNT} 補充する`
        : `残高${ECONOMY.REFILL_THRESHOLD}枚以下のときに補充できます`;
    }

    const jpTarget = settings.jpTarget;
    const jpPct = Math.min(100, Math.round((sj.jpGauge / jpTarget) * 100));
    if (dom.jpLabel) dom.jpLabel.textContent = `${Math.floor(sj.jpGauge)} / ${jpTarget} (JP ${sj.jpCount}回)`;
    if (dom.jpFill) dom.jpFill.style.width = `${sj.jpCelebrationTimer > 0 ? 100 : jpPct}%`;
    if (dom.jpBar) {
      dom.jpBar.setAttribute('aria-valuemax', String(jpTarget));
      dom.jpBar.setAttribute('aria-valuenow', String(Math.floor(sj.jpGauge)));
    }
    if (dom.marquee) dom.marquee.classList.toggle('is-fever', sj.jpCelebrationTimer > 0);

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
      dom.slotStatus.classList.remove('is-win', 'is-reach', 'is-ready');
      if (!isStarted) {
        dom.slotStatus.textContent = '待機中 — スタートまたは L / R で開始';
        dom.slotStatus.classList.add('is-ready');
      } else if (sj.jpCelebrationTimer > 0) {
        dom.slotStatus.textContent = `JACKPOT 達成（${sj.jpCount}回目）— ${settings.jpPayout}枚払い出し中`;
        dom.slotStatus.classList.add('is-win');
      } else if (sj.headerEventTimer > 0 && sj.headerEventText) {
        dom.slotStatus.textContent = sj.headerEventText;
        dom.slotStatus.classList.add('is-win');
      } else if (reachActive) {
        dom.slotStatus.textContent = 'リーチ！';
        dom.slotStatus.classList.add('is-reach');
      } else if (sj.isSpinning) {
        dom.slotStatus.textContent = 'スロット回転中…';
      } else if (winActive) {
        const sym = sj.lastResult.symbol;
        dom.slotStatus.textContent = `${sym.name}：+${sym.payout}枚 払い出し`;
        dom.slotStatus.classList.add('is-win');
      } else if (sj.resultTimer > 0 && sj.lastResult && !sj.lastResult.win) {
        dom.slotStatus.textContent = sj.lastResult.isReach ? 'リーチハズレ（JP +1）' : 'ハズレ';
      } else {
        dom.slotStatus.textContent = 'LUCKY! を狙って L / R で発射';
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
  // ゲームアクション
  // ==========================================================================
  function ensureStarted() {
    if (isStarted) return;
    isStarted = true;
    startPhysicsWorld(world);
    syncHud();
  }

  function triggerTowerSpawn(sizeKind = 'bonus', headerLabel = 'メダルタワー出現') {
    const coins = sizeKind === 'mega' ? TOWER.MEGA_COINS : TOWER.BONUS_COINS;
    const res = spawnMedalTower(world, coins, sizeKind === 'mega' ? '大型タワー' : 'ボーナスタワー');
    sfx.playTowerEmerge();
    const p = project(0, 0.56, 36);
    spawnGlints(p.sx, p.sy, 8, ['#e2e8f0', '#e6c77a'], 0.8);
    showHeaderEvent(sj, res.upgraded ? `タワー増築（${res.tower.remainingCoins}枚）` : `${headerLabel}（${res.tower.remainingCoins}枚）`, 2.6);
  }

  function handleJackpotGain(amount, options = {}) {
    const blocked = Boolean(options.blocked) || world.jpLockTimer > 0;
    const jpEvent = addJackpotGauge(sj, amount, settings, { blocked });
    if (jpEvent.triggered) {
      enqueuePayout(world, jpEvent.payout, jpEvent.starCoins, { source: 'jp' });
      spawnMedalTower(world, TOWER.MEGA_COINS, 'JPタワー');
      sfx.playJackpot();
      spawnGlints(STAGE.CENTER_X, 120, 12, ['#e6c77a', '#f8fafc'], 0.9);
      showHeaderEvent(sj, `JACKPOT 達成（${jpEvent.jpCount}回目）+${jpEvent.payout}枚`, 3.6);
      showNotice(`JACKPOT 達成（${jpEvent.jpCount}回目）：${jpEvent.payout}枚払い出し＆タワー出現`);
    }
  }

  function tryShoot(side) {
    ensureStarted();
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
    if (ECONOMY.JP_GAIN_SHOOT > 0) {
      handleJackpotGain(ECONOMY.JP_GAIN_SHOOT);
    }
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
    if (medals > ECONOMY.REFILL_THRESHOLD) return;
    medals += ECONOMY.REFILL_AMOUNT;
    creditFlashTimer = 0.3;
    sfx.playRefill();
    showNotice(`クレジットを +${ECONOMY.REFILL_AMOUNT} 枚補充しました`);
    syncHud();
  }

  function resetGame() {
    sfx.playClick();
    world = createPhysicsWorld();
    sj = createSlotAndJackpot();
    isStarted = false;
    medals = ECONOMY.INITIAL_MEDALS;
    totalWon = 0;
    towersCollapsed = 0;
    leftCooldown = 0;
    rightCooldown = 0;
    creditFlashTimer = 0;
    effects.particles.length = 0;
    effects.popups.length = 0;
    showNotice('初期の待機状態にリセットしました');
    syncHud();
  }

  async function handleShare() {
    sfx.playClick();
    const rank = getPlayerRank(totalWon, sj.jpCount, towersCollapsed);
    const ok = await shareApi.copyResult({
      gameTitle: meta.title,
      scoreText: `${totalWon.toLocaleString()}枚 獲得`,
      rank: `${rank.grade} ${rank.label}`,
      extra: `JP ${sj.jpCount}回 / オーブ ${sj.orbsCollected}個 / タワー崩壊 ${towersCollapsed}回`,
    });
    showNotice(ok ? '結果をコピーしました' : 'コピーに失敗しました');
  }

  // ==========================================================================
  // ポインター＆キーボード入力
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

    const inRailY = pos.y >= RAIL_LAYOUT.TOP_Y - 14 && pos.y <= RAIL_LAYOUT.BOTTOM_Y + 14;
    if (inRailY && pos.x <= 64) {
      draggingRailSide = 'L';
      world.leftAim = screenYToAim(pos.y);
      tryShoot('L');
    } else if (inRailY && pos.x >= STAGE.WIDTH - 64) {
      draggingRailSide = 'R';
      world.rightAim = screenYToAim(pos.y);
      tryShoot('R');
    } else {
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
      if (e.detail === 0) tryShoot(side);
    });
  }
  bindHoldButton(dom.btnL, 'L');
  bindHoldButton(dom.btnR, 'R');

  if (dom.startBtn) {
    dom.startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      sfx.playClick();
      ensureStarted();
    });
  }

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

  dom.resetSettingsBtn.addEventListener('click', () => {
    Object.assign(settings, DEFAULT_SETTINGS);
    sfx.playClick();
    syncSettingsUI();
    syncHud();
    showNotice('カスタム設定を初期値に戻しました');
  });

  // ==========================================================================
  // メインゲームループ（待機状態では物理・効果音・イベントを一切動かさない）
  // ==========================================================================
  function updateFixed(dt) {
    if (creditFlashTimer > 0) creditFlashTimer = Math.max(0, creditFlashTimer - dt);

    const currentMuted = Boolean(coreSound.isMuted());
    if (currentMuted !== lastSyncedMuted) syncMuteButton();

    // 待機状態 (READY) ではプッシャー・落下・スロット・効果音を完全に停止
    if (!isStarted) return;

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

    const physSettings = {
      ...settings,
      autoSwing: settings.autoSwing && !draggingRailSide && !hold.aimUp && !hold.aimDown,
    };
    const physEvents = stepPhysicsWorld(world, dt, physSettings);

    if (physEvents.ledgeDrops.length > 0) sfx.playLedgeTip();
    if (physEvents.landings.length > 0) {
      const strongest = physEvents.landings.reduce((a, b) => (b.strength > a.strength ? b : a));
      sfx.playCoinLand(strongest.strength, strongest.kind);
    }
    if (physEvents.clinks > 0) sfx.playClink();
    if (physEvents.payoutSpawned > 0) sfx.playShoot(Math.random() < 0.5 ? 'L' : 'R');

    // LUCKY! チャッカー入賞
    for (const _hit of physEvents.chackerHits) {
      sfx.playChacker();
      spawnGlints(STAGE.CENTER_X, 46, 5, ['#e6c77a', '#f8fafc'], 0.7);
      triggerChackerEntry(sj, settings);
      handleJackpotGain(ECONOMY.JP_GAIN_CHACKER);
    }

    // 手前エッジからのメダル獲得（通常+1はクレジット表示のさりげないハイライトのみ）
    for (const win of physEvents.wonCoins) {
      medals += win.value;
      totalWon += win.value;
      creditFlashTimer = 0.22;
      const isStar = win.kind === 'star';
      sfx.playWinCoin(isStar);

      if (isStar) {
        const p = project(win.x, win.y, 4);
        spawnGlints(p.sx, p.sy, 4, ['#e6c77a', '#f8fafc'], 0.6);
        spawnPopup(p.sx, p.sy - 12, `+${win.value}`, '#f6e7be', 12.5);
        if (win.jpEligible && ECONOMY.JP_GAIN_WIN_STAR > 0) {
          handleJackpotGain(ECONOMY.JP_GAIN_WIN_STAR);
        }
      } else if (win.jpEligible && ECONOMY.JP_GAIN_WIN_COIN > 0) {
        handleJackpotGain(ECONOMY.JP_GAIN_WIN_COIN);
      }

      const res = scoreApi.submit(GAME_ID, totalWon);
      if (res && Number.isFinite(res.best)) bestScore = res.best;
    }

    // 左右アウト溝への落下（音のみ控えめに、画面テキストは出さない）
    if (physEvents.outCoins.length > 0) {
      sfx.playOutCoin();
    }

    // 希少オーブ獲得
    for (const orbWin of physEvents.wonOrbs) {
      const p = project(orbWin.x, orbWin.y, 8);
      const orbRes = collectOrb(sj);
      sfx.playOrbWin(orbRes.triggeredChance);
      spawnGlints(p.sx, p.sy, orbRes.triggeredChance ? 10 : 6, ['#e6c77a', '#f8fafc'], 0.8);
      spawnPopup(p.sx, p.sy - 14, orbRes.triggeredChance ? 'オーブ抽選' : 'オーブ獲得', '#f6e7be', 12);
      enqueuePayout(world, orbRes.payout, orbRes.starCoins, { source: 'orb' });
      showHeaderEvent(sj, orbRes.label, 2.8);
      showNotice(orbRes.label);
      if (orbRes.spawnTower) {
        triggerTowerSpawn(orbRes.spawnTower, 'オーブ特典 タワー出現');
      }
      // JP演出中・タワー崩壊由来のオーブ落下ではJPゲージを増やさない
      if (orbWin.jpEligible) {
        handleJackpotGain(orbRes.jpGain);
      }
    }

    // メダルタワーイベント
    for (const te of physEvents.towerEvents) {
      if (te.type === 'collapse_start') {
        const p = project(te.x, te.y, 26);
        sfx.playTowerCollapse();
        spawnGlints(p.sx, p.sy, 10, ['#e2e8f0', '#e6c77a'], 0.9);
        showHeaderEvent(sj, `タワー崩壊（${te.coins}枚）`, 2.6);
        showNotice(`メダルタワー（${te.coins}枚）が崩壊しました`);
      } else if (te.type === 'collapsed') {
        towersCollapsed += 1;
      }
    }

    // スロット＆JP更新
    const slotEvents = stepSlotAndJackpot(sj, dt, settings);
    for (const reelIdx of slotEvents.reelStopped) sfx.playReelStop(reelIdx);
    if (slotEvents.reachStarted) sfx.playReach();
    if (slotEvents.spinResult) {
      const r = slotEvents.spinResult;
      if (r.win && r.symbol) {
        sfx.playSlotWin();
        enqueuePayout(world, r.payout, r.starCoins, { source: 'slot' });
        spawnGlints(STAGE.CENTER_X, 76, 8, ['#e6c77a', '#f8fafc'], 0.8);
        showHeaderEvent(sj, `${r.symbol.name}：+${r.payout}枚 払い出し`, 2.4);
        if (r.spawnTower) {
          triggerTowerSpawn(r.spawnTower, `${r.symbol.name} タワー出現`);
        }
        handleJackpotGain(r.jpGain);
      } else if (r.jpGain > 0) {
        handleJackpotGain(r.jpGain);
      }
    }

    // パーティクル＆ポップアップ更新
    for (let i = effects.particles.length - 1; i >= 0; i--) {
      const pt = effects.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        effects.particles.splice(i, 1);
        continue;
      }
      pt.vy += 180 * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }

    for (let i = effects.popups.length - 1; i >= 0; i--) {
      const pop = effects.popups[i];
      pop.life -= dt;
      if (pop.life <= 0) {
        effects.popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= 0.95;
    }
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
      renderCabinet(ctx2d, world, sj, effects, { medals, started: isStarted });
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
