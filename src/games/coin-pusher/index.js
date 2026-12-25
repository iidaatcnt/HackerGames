/**
 * ============================================================================
 * HackerGames アーケードゲーム
 * 『コイン落とし！メダルパーク』 (src/games/coin-pusher/index.js)
 * ============================================================================
 *
 * 【ゲームの特徴】
 * 1) 1段プッシャー：前後に動くプッシャーテーブルでコインが自然に押し合い＆重なり、
 *    手前に落ちるとメダル獲得（左右に落ちるとアウト）。
 * 2) 動くチャッカー＆3リールスロット：チャッカーにコインが入るとスロットが回転！
 *    リーチ演出・保留ストック（最大5個）・揃った役に応じた大量払い出し付き。
 * 3) ジャックポットゲージ：プレイや当たりでゲージが溜まり、満タンでJP演出＆大量払い出し！
 * 4) 初心者＆改造フレンドリー：日本語ガイド、狙いやすいガイド、無料補充、
 *    UIから触れるカスタム設定、config.js への丁寧なコメントを完備。
 */

import {
  CHACKER,
  DEFAULT_SETTINGS,
  ECONOMY,
  getPlayerRank,
  PHYSICS,
  SETTING_LIMITS,
  SLOT_LUCK_PRESETS,
  SLOT_SYMBOLS,
  STAGE,
} from './config.js';
import {
  clamp,
  createPhysicsWorld,
  enqueuePayout,
  getAimBounds,
  spawnDroppedCoin,
  stepPhysicsWorld,
} from './physics.js';
import { renderCabinet } from './renderer.js';
import {
  addJackpotGauge,
  createSlotAndJackpot,
  stepSlotAndJackpot,
  triggerChackerEntry,
} from './slot.js';
import { createCoinSoundEngine } from './sound.js';

export const meta = {
  id: 'coin-pusher',
  title: 'コイン落とし！メダルパーク',
  subtitle: '狙って落として大連鎖！スロット＆ジャックポット搭載の1段プッシャーメダルゲーム',
  category: 'arcade',
  grade: ['all'],
  playTime: 'short',
  tags: ['コイン落とし', 'プッシャー', '物理', 'スロット', 'メダル'],
  controls: 'クリック / タップ / Spaceキー',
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
const STYLE_ID = 'hg-coin-pusher-styles';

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
        radial-gradient(circle at 12% 10%, rgba(56, 189, 248, 0.18), transparent 36%),
        radial-gradient(circle at 88% 12%, rgba(251, 191, 36, 0.2), transparent 38%),
        linear-gradient(165deg, #f0f9ff 0%, #fffbeb 55%, #eef2ff 100%);
      color: #0f172a;
      font-family: "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif;
      padding: 10px 12px 18px;
      box-sizing: border-box;
      user-select: none;
      -webkit-user-select: none;
    }

    .cp-layout {
      max-width: 920px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: minmax(290px, 444px) minmax(260px, 1fr);
      gap: 14px;
      align-items: start;
    }

    /* ---------------- 左カラム：アーケード筐体 ---------------- */
    .cp-cabinet-col {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
    }

    .cp-cabinet-frame {
      min-width: 0;
      background: linear-gradient(180deg, #0ea5e9 0%, #0284c7 100%);
      border: 3px solid #38bdf8;
      border-radius: 20px;
      padding: 9px;
      box-shadow: 0 12px 28px rgba(2, 132, 199, 0.2), inset 0 2px 0 rgba(255, 255, 255, 0.45);
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    /* スロット＆ジャックポット上部パネル */
    .cp-marquee {
      background: linear-gradient(180deg, #ffffff 0%, #f0f9ff 100%);
      border: 2px solid #7dd3fc;
      border-radius: 14px;
      padding: 7px 9px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .cp-marquee.is-fever {
      background: linear-gradient(135deg, #fef9c3 0%, #ffe4e6 50%, #e0f2fe 100%);
      border-color: #f59e0b;
      box-shadow: 0 0 16px rgba(245, 158, 11, 0.45);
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
      gap: 5px;
      background: #0f172a;
      padding: 4px 6px;
      border-radius: 11px;
      border: 2px solid #38bdf8;
      box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.45);
    }

    .cp-reels.is-reach {
      border-color: #f59e0b;
      box-shadow: 0 0 12px rgba(245, 158, 11, 0.65);
    }

    .cp-reels.is-win {
      border-color: #22c55e;
      box-shadow: 0 0 14px rgba(34, 197, 94, 0.7);
    }

    .cp-reel {
      width: 40px;
      height: 38px;
      border-radius: 8px;
      background: linear-gradient(180deg, #f8fafc 0%, #ffffff 50%, #e2e8f0 100%);
      display: grid;
      place-items: center;
      font-size: 22px;
      line-height: 1;
      transition: transform 0.08s ease;
    }

    .cp-reel.is-spinning {
      background: linear-gradient(180deg, #e0f2fe 0%, #ffffff 50%, #bae6fd 100%);
      transform: scale(0.95);
    }

    .cp-slot-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .cp-slot-status {
      font-size: 12px;
      font-weight: 900;
      color: #0369a1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .cp-slot-status.is-win { color: #15803d; }
    .cp-slot-status.is-reach { color: #d97706; }

    .cp-stock-row {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      font-weight: 800;
      color: #475569;
    }

    .cp-stock-dots {
      display: inline-flex;
      gap: 3px;
    }

    .cp-stock-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #e2e8f0;
      border: 1.5px solid #cbd5e1;
      transition: transform 0.15s ease, background 0.15s ease;
    }

    .cp-stock-dot.is-filled {
      background: radial-gradient(circle at 35% 35%, #fef08a, #f59e0b);
      border-color: #d97706;
      transform: scale(1.1);
    }

    /* ジャックポットゲージ */
    .cp-jp-wrap {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .cp-jp-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11px;
      font-weight: 900;
      color: #92400e;
    }

    .cp-jp-track {
      height: 12px;
      border-radius: 999px;
      background: #e2e8f0;
      border: 1.5px solid #cbd5e1;
      overflow: hidden;
      position: relative;
    }

    .cp-jp-fill {
      height: 100%;
      width: 0%;
      border-radius: 999px;
      background: linear-gradient(90deg, #38bdf8 0%, #f59e0b 60%, #f43f5e 100%);
      transition: width 0.2s ease;
    }

    /* Canvas コンテナ */
    .cp-canvas-wrap {
      position: relative;
      width: 100%;
      aspect-ratio: ${STAGE.WIDTH} / ${STAGE.HEIGHT};
      border-radius: 13px;
      overflow: hidden;
      background: #0284c7;
      border: 2px solid rgba(255, 255, 255, 0.55);
      cursor: crosshair;
    }

    .cp-canvas {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: none;
    }

    /* メダル切れ時の親切オーバーレイ */
    .cp-empty-banner {
      position: absolute;
      left: 12px;
      right: 12px;
      bottom: 14px;
      background: rgba(255, 255, 255, 0.96);
      border: 2.5px solid #f59e0b;
      border-radius: 16px;
      padding: 12px 14px;
      box-shadow: 0 10px 26px rgba(15, 23, 42, 0.25);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      text-align: center;
      z-index: 4;
    }

    .cp-empty-banner[hidden] { display: none; }

    .cp-empty-title {
      margin: 0;
      font-size: 14px;
      font-weight: 900;
      color: #92400e;
    }

    /* 下部メイン操作ボタン行 */
    .cp-controls-bar {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 8px;
      min-width: 0;
    }

    .cp-drop-btn {
      border: none;
      border-radius: 14px;
      padding: 12px 14px;
      background: linear-gradient(180deg, #fbbf24 0%, #f59e0b 100%);
      color: #451a03;
      font-size: 15px;
      font-weight: 900;
      box-shadow: 0 4px 0 #b45309, 0 8px 18px rgba(245, 158, 11, 0.28);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: transform 0.08s ease, filter 0.14s ease;
    }

    .cp-drop-btn:hover { filter: brightness(1.05); }
    .cp-drop-btn:active { transform: translateY(2px); box-shadow: 0 2px 0 #b45309; }
    .cp-drop-btn:disabled {
      opacity: 0.55;
      cursor: not-allowed;
      filter: grayscale(0.4);
    }

    .cp-refill-btn {
      border: 2px solid #10b981;
      border-radius: 14px;
      padding: 10px 13px;
      background: linear-gradient(180deg, #34d399 0%, #10b981 100%);
      color: #ffffff;
      font-size: 13px;
      font-weight: 900;
      box-shadow: 0 4px 0 #047857;
      cursor: pointer;
      white-space: nowrap;
      transition: transform 0.08s ease, filter 0.14s ease;
    }

    .cp-refill-btn:hover { filter: brightness(1.06); }
    .cp-refill-btn:active { transform: translateY(2px); box-shadow: 0 2px 0 #047857; }
    .cp-refill-btn.is-urgent {
      animation: cpPulse 1.1s infinite ease-in-out;
    }

    @keyframes cpPulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.04); box-shadow: 0 4px 0 #047857, 0 0 18px rgba(16, 185, 129, 0.55); }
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
      padding: 12px 13px;
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
    }

    .cp-stats-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }

    .cp-stat-box {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .cp-stat-box.is-medals {
      background: #fffbeb;
      border-color: #fcd34d;
    }

    .cp-stat-box.is-won {
      background: #f0f9ff;
      border-color: #7dd3fc;
    }

    .cp-stat-label {
      font-size: 11px;
      font-weight: 800;
      color: #64748b;
    }

    .cp-stat-val {
      font-size: 20px;
      font-weight: 900;
      color: #0f172a;
      font-variant-numeric: tabular-nums;
      line-height: 1.2;
    }

    .cp-stat-box.is-medals .cp-stat-val { color: #b45309; }
    .cp-stat-box.is-won .cp-stat-val { color: #0284c7; }

    .cp-toolbar {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 7px;
      margin-top: 9px;
    }

    .cp-tool-btn {
      border: 1.5px solid #cbd5e1;
      border-radius: 11px;
      padding: 7px 6px;
      background: #ffffff;
      color: #1e293b;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 2px 0 #e2e8f0;
      transition: background 0.14s ease, border-color 0.14s ease, transform 0.08s ease;
    }

    .cp-tool-btn:hover { background: #f0f9ff; border-color: #38bdf8; }
    .cp-tool-btn:active { transform: translateY(1px); }
    .cp-tool-btn.is-muted { background: #fff1f2; border-color: #fda4af; color: #be123c; }

    /* タブ切替（あそびかた / カスタム設定） */
    .cp-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      margin-bottom: 10px;
      background: #f1f5f9;
      padding: 4px;
      border-radius: 12px;
    }

    .cp-tab-btn {
      border: none;
      border-radius: 9px;
      padding: 7px 8px;
      background: transparent;
      color: #475569;
      font-size: 12.5px;
      font-weight: 900;
      cursor: pointer;
      transition: background 0.14s ease, color 0.14s ease;
    }

    .cp-tab-btn.is-active {
      background: #ffffff;
      color: #0284c7;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
    }

    .cp-panel[hidden] { display: none; }

    /* 遊び方ガイド */
    .cp-steps {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .cp-step {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 11px;
      padding: 7px 9px;
      font-size: 12px;
      line-height: 1.45;
      color: #334155;
    }

    .cp-step-num {
      flex: 0 0 auto;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #0ea5e9;
      color: #ffffff;
      font-weight: 900;
      font-size: 12px;
      display: grid;
      place-items: center;
    }

    .cp-payout-title {
      margin: 10px 0 6px;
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
      font-size: 11.5px;
      font-weight: 800;
      padding: 4px 8px;
      border-radius: 8px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
    }

    .cp-keys-note {
      margin: 9px 0 0;
      padding: 7px 9px;
      border-radius: 10px;
      background: #f0f9ff;
      border: 1px solid #bae6fd;
      font-size: 11.5px;
      color: #0369a1;
      line-height: 1.45;
    }

    /* 初心者向けカスタム設定フォーム */
    .cp-setting-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .cp-setting-row {
      display: flex;
      flex-direction: column;
      gap: 4px;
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
      padding: 7px 10px;
      border-radius: 10px;
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      font-size: 12.5px;
      font-weight: 800;
    }

    .cp-mod-tip {
      margin: 2px 0 0;
      padding: 8px 10px;
      border-radius: 10px;
      background: #fffbeb;
      border: 1.5px dashed #fbbf24;
      font-size: 11.5px;
      color: #78350f;
      line-height: 1.45;
    }

    .cp-mod-tip code {
      background: rgba(251, 191, 36, 0.25);
      padding: 1px 4px;
      border-radius: 4px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11px;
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

    /* スマホ・タブレット縦画面レスポンシブ */
    @media (max-width: 859px) {
      .cp-root {
        padding: 8px 8px 22px;
      }
      .cp-layout {
        grid-template-columns: 1fr;
        max-width: 460px;
        gap: 10px;
      }
      .cp-stats-grid {
        grid-template-columns: repeat(4, 1fr);
        gap: 5px;
      }
      .cp-stat-box {
        padding: 6px 5px;
        text-align: center;
      }
      .cp-stat-label { font-size: 10px; white-space: nowrap; }
      .cp-stat-val { font-size: 16px; }
      .cp-reel { width: 35px; height: 34px; font-size: 19px; }
      .cp-drop-btn { font-size: 14px; padding: 11px 10px; min-width: 0; }
      .cp-refill-btn { font-size: 12px; padding: 10px 10px; }
    }

    @media (max-width: 440px) {
      .cp-drop-btn small { display: none; }
      .cp-drop-btn { font-size: 14px; padding: 11px 8px; }
      .cp-refill-btn { font-size: 12px; padding: 10px 9px; }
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
  let totalDropped = 0;
  let dropCooldown = 0;
  let bestScore = scoreApi.getBest(GAME_ID) || 0;

  /** 描画用エフェクト（紙吹雪・ポップアップ） */
  const effects = {
    particles: [],
    popups: [],
  };

  /** キーボード押下状態＆長押し連続投入状態 */
  const keys = { left: false, right: false, drop: false };
  let pointerHolding = false;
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
    const starNote = s.starCoins > 0 ? `＋★${s.starCoins}` : '';
    return `
      <div class="cp-payout-item">
        <span>${s.icon}${s.icon}${s.icon} ${s.name}</span>
        <span style="color:${s.color}">+${s.payout}枚${starNote} / JP+${s.jpBonus}</span>
      </div>
    `;
  }).join('');

  const stockDotsHtml = Array.from({ length: CHACKER.MAX_STOCK }, (_, i) => (
    `<span class="cp-stock-dot" data-stock-idx="${i}"></span>`
  )).join('');

  const luckOptionsHtml = Object.entries(SLOT_LUCK_PRESETS)
    .map(([key, item]) => `<option value="${key}" ${key === settings.slotLuck ? 'selected' : ''}>${item.label}</option>`)
    .join('');

  container.innerHTML = `
    <div class="cp-root">
      <div class="cp-layout">
        <!-- 左：アーケード筐体 -->
        <section class="cp-cabinet-col" aria-label="コイン落とし筐体">
          <div class="cp-cabinet-frame">
            <!-- 上部スロット＆ジャックポットバー -->
            <div class="cp-marquee" data-el="marquee">
              <div class="cp-slot-row">
                <div class="cp-reels" data-el="reelsBox" aria-label="スロットリール">
                  <div class="cp-reel" data-reel="0">${SLOT_SYMBOLS[0].icon}</div>
                  <div class="cp-reel" data-reel="1">${SLOT_SYMBOLS[1].icon}</div>
                  <div class="cp-reel" data-reel="2">${SLOT_SYMBOLS[2].icon}</div>
                </div>
                <div class="cp-slot-info">
                  <div class="cp-slot-status" data-el="slotStatus">🎯 チャッカーを狙ってスロット回転！</div>
                  <div class="cp-stock-row">
                    <span>保留</span>
                    <span class="cp-stock-dots" data-el="stockDots">${stockDotsHtml}</span>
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

            <!-- 盤面 Canvas -->
            <div class="cp-canvas-wrap" data-el="canvasWrap">
              <canvas class="cp-canvas" data-el="canvas" aria-label="コイン落とし盤面"></canvas>

              <!-- メダル切れ時の無料補充オーバーレイ -->
              <div class="cp-empty-banner" data-el="emptyBanner" hidden>
                <p class="cp-empty-title">🪙 メダルがなくなったよ！無料で補充して続けよう</p>
                <button type="button" class="cp-refill-btn is-urgent" data-action="refill">
                  🎁 無料メダル +${ECONOMY.REFILL_AMOUNT}枚 をもらう
                </button>
              </div>
            </div>
          </div>

          <!-- メイン操作ボタン -->
          <div class="cp-controls-bar">
            <button type="button" class="cp-drop-btn" data-el="dropBtn">
              🪙 コイン投入 <small>(Space / タップ)</small>
            </button>
            <button type="button" class="cp-refill-btn" data-el="refillBtn" title="メダルを無料で補充">
              🎁 無料補充 +${ECONOMY.REFILL_AMOUNT}
            </button>
          </div>
        </section>

        <!-- 右：ステータス・遊び方ガイド・初心者カスタム設定 -->
        <aside class="cp-side-col" aria-label="ステータスと設定">
          <div class="cp-card">
            <div class="cp-stats-grid">
              <div class="cp-stat-box is-medals">
                <span class="cp-stat-label">🪙 手持ちメダル</span>
                <span class="cp-stat-val" data-el="medalsVal">${medals}</span>
              </div>
              <div class="cp-stat-box is-won">
                <span class="cp-stat-label">✨ 累計獲得</span>
                <span class="cp-stat-val" data-el="wonVal">0</span>
              </div>
              <div class="cp-stat-box">
                <span class="cp-stat-label">🎰 当り回数</span>
                <span class="cp-stat-val" data-el="slotWinVal">0</span>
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
                  <span>盤面を<strong>クリック／タップ</strong>（または <strong>Spaceキー</strong>）でコイン投入！手前に落ちるとメダル獲得、左右に落ちるとアウト。</span>
                </li>
                <li class="cp-step">
                  <span class="cp-step-num">2</span>
                  <span>左右に動く<strong>「🎯 SLOT」チャッカー</strong>にコインが入るとスロット回転！3つ揃うとボーナスメダルが盤面へ一斉払い出し！</span>
                </li>
                <li class="cp-step">
                  <span class="cp-step-num">3</span>
                  <span>プレイや当たりで<strong>JACKPOTゲージ</strong>が満タンになると、大迫力のジャックポットシャワーが発動！</span>
                </li>
              </ol>

              <p class="cp-payout-title">🎰 スロット役と払い出し</p>
              <div class="cp-payout-grid">${payoutRowsHtml}</div>

              <p class="cp-keys-note">
                <strong>操作ガイド：</strong>マウス／指で狙ってクリック・タップ（長押し連射OK！）<br />
                キーボード：<strong>← → / A D</strong> で照準、<strong>Space / Enter</strong> で投入、<strong>R</strong> リセット、<strong>M</strong> ミュート
              </p>
            </div>

            <!-- カスタム設定パネル（初心者向け改造体験UI） -->
            <div class="cp-panel" data-panel="settings" hidden>
              <div class="cp-setting-list">
                <label class="cp-setting-row">
                  <span class="cp-setting-head">
                    <span>⏩ プッシャー速度</span>
                    <span class="cp-setting-val" data-el="speedVal">${settings.pusherSpeed.toFixed(1)}x</span>
                  </span>
                  <input
                    type="range"
                    class="cp-range"
                    data-setting="pusherSpeed"
                    min="${SETTING_LIMITS.pusherSpeed.min}"
                    max="${SETTING_LIMITS.pusherSpeed.max}"
                    step="${SETTING_LIMITS.pusherSpeed.step}"
                    value="${settings.pusherSpeed}"
                  />
                </label>

                <label class="cp-setting-row">
                  <span class="cp-setting-head">
                    <span>🌟 JP必要ゲージ量</span>
                    <span class="cp-setting-val" data-el="jpTargetVal">${settings.jpTarget}</span>
                  </span>
                  <input
                    type="range"
                    class="cp-range"
                    data-setting="jpTarget"
                    min="${SETTING_LIMITS.jpTarget.min}"
                    max="${SETTING_LIMITS.jpTarget.max}"
                    step="${SETTING_LIMITS.jpTarget.step}"
                    value="${settings.jpTarget}"
                  />
                </label>

                <label class="cp-setting-row">
                  <span class="cp-setting-head">
                    <span>🪙 JP払い出し枚数</span>
                    <span class="cp-setting-val" data-el="jpPayoutVal">${settings.jpPayout}枚</span>
                  </span>
                  <input
                    type="range"
                    class="cp-range"
                    data-setting="jpPayout"
                    min="${SETTING_LIMITS.jpPayout.min}"
                    max="${SETTING_LIMITS.jpPayout.max}"
                    step="${SETTING_LIMITS.jpPayout.step}"
                    value="${settings.jpPayout}"
                  />
                </label>

                <label class="cp-setting-row">
                  <span class="cp-setting-head">
                    <span>🎰 スロット当たりやすさ</span>
                  </span>
                  <select class="cp-select" data-setting="slotLuck">
                    ${luckOptionsHtml}
                  </select>
                </label>

                <button type="button" class="cp-tool-btn" data-el="resetSettingsBtn">↩️ 初期設定に戻す</button>

                <p class="cp-mod-tip">
                  <strong>🛠️ コード改造のヒント：</strong><br />
                  <code>src/games/coin-pusher/config.js</code> の定数（<code>INITIAL_MEDALS</code> や <code>SLOT_SYMBOLS</code>、<code>CHACKER.WIDTH</code>）を変えると、オリジナルのメダルゲームを作れます！
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `;

  // DOM 参照を取得
  const q = (sel) => container.querySelector(sel);
  const dom = {
    marquee: q('[data-el="marquee"]'),
    reelsBox: q('[data-el="reelsBox"]'),
    reels: [q('[data-reel="0"]'), q('[data-reel="1"]'), q('[data-reel="2"]')],
    slotStatus: q('[data-el="slotStatus"]'),
    stockDots: Array.from(container.querySelectorAll('[data-stock-idx]')),
    jpLabel: q('[data-el="jpLabel"]'),
    jpBar: q('[data-el="jpBar"]'),
    jpFill: q('[data-el="jpFill"]'),
    canvasWrap: q('[data-el="canvasWrap"]'),
    canvas: q('[data-el="canvas"]'),
    emptyBanner: q('[data-el="emptyBanner"]'),
    dropBtn: q('[data-el="dropBtn"]'),
    refillBtn: q('[data-el="refillBtn"]'),
    medalsVal: q('[data-el="medalsVal"]'),
    wonVal: q('[data-el="wonVal"]'),
    slotWinVal: q('[data-el="slotWinVal"]'),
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
    bannerRefillBtn: q('[data-action="refill"]'),
  };

  const ctx2d = dom.canvas.getContext('2d');

  // ==========================================================================
  // Canvas 解像度スケーリング（Retina / 高DPI対応）
  // ==========================================================================
  function resizeCanvas() {
    if (!dom.canvas || !ctx2d) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dom.canvas.width = Math.round(STAGE.WIDTH * dpr);
    dom.canvas.height = Math.round(STAGE.HEIGHT * dpr);
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();

  // ==========================================================================
  // 演出ヘルパー（パーティクル・フロート文字・お知らせ）
  // ==========================================================================
  function spawnParticles(x, y, count, palette, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      if (effects.particles.length > 180) break;
      const angle = Math.random() * Math.PI * 2;
      const speed = (50 + Math.random() * 140) * speedScale;
      const life = 0.45 + Math.random() * 0.55;
      effects.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 65 * speedScale,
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

  function spawnPopup(x, y, text, color = '#d97706', size = 15) {
    if (effects.popups.length > 26) effects.popups.shift();
    effects.popups.push({
      x,
      y,
      vy: -42,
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
    }, 2600);
  }

  // ==========================================================================
  // HUD・UI 同期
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
    if (dom.medalsVal) dom.medalsVal.textContent = medals.toLocaleString();
    if (dom.wonVal) dom.wonVal.textContent = totalWon.toLocaleString();
    if (dom.slotWinVal) dom.slotWinVal.textContent = sj.winCount.toLocaleString();
    if (dom.bestVal) dom.bestVal.textContent = bestScore.toLocaleString();

    const isEmpty = medals <= 0 && world.payoutQueue.length === 0;
    if (dom.emptyBanner) dom.emptyBanner.hidden = !isEmpty;
    if (dom.dropBtn) dom.dropBtn.disabled = medals <= 0;
    if (dom.refillBtn) dom.refillBtn.classList.toggle('is-urgent', medals <= 5);

    // ジャックポットゲージ更新
    const jpTarget = settings.jpTarget;
    const jpPct = Math.min(100, Math.round((sj.jpGauge / jpTarget) * 100));
    if (dom.jpLabel) {
      dom.jpLabel.textContent = `${Math.floor(sj.jpGauge)} / ${jpTarget} (JP ${sj.jpCount}回)`;
    }
    if (dom.jpFill) {
      dom.jpFill.style.width = `${sj.jpCelebrationTimer > 0 ? 100 : jpPct}%`;
    }
    if (dom.jpBar) {
      dom.jpBar.setAttribute('aria-valuemax', String(jpTarget));
      dom.jpBar.setAttribute('aria-valuenow', String(Math.floor(sj.jpGauge)));
    }
    if (dom.marquee) {
      dom.marquee.classList.toggle('is-fever', sj.jpCelebrationTimer > 0);
    }

    // スロットリール・保留ストック更新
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

    if (dom.slotStatus) {
      dom.slotStatus.classList.remove('is-win', 'is-reach');
      if (sj.jpCelebrationTimer > 0) {
        dom.slotStatus.textContent = '🎉 JACKPOT FEVER! 大量払い出し中！';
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
          ? `💦 おしいリーチ！JPゲージ +${sj.lastResult.jpGain}`
          : `🪙 もう一回チャッカーを狙おう！JP+${sj.lastResult.jpGain}`;
      } else {
        dom.slotStatus.textContent = '🎯 チャッカーを狙ってスロット回転！';
      }
    }
  }

  function syncSettingsUI() {
    if (dom.speedVal) dom.speedVal.textContent = `${settings.pusherSpeed.toFixed(1)}x`;
    if (dom.jpTargetVal) dom.jpTargetVal.textContent = String(settings.jpTarget);
    if (dom.jpPayoutVal) dom.jpPayoutVal.textContent = `${settings.jpPayout}枚`;

    for (const input of dom.settingInputs) {
      const key = input.dataset.setting;
      if (key in settings) {
        input.value = String(settings[key]);
      }
    }
  }

  // ==========================================================================
  // アクション（投入・無料補充・リセット・JP加算・シェア）
  // ==========================================================================
  function handleJackpotGain(amount) {
    const jpEvent = addJackpotGauge(sj, amount, settings);
    if (jpEvent.triggered) {
      enqueuePayout(world, jpEvent.payout, jpEvent.starCoins);
      sfx.playJackpot();
      spawnParticles(
        STAGE.WIDTH * 0.5,
        140,
        55,
        ['#f59e0b', '#f43f5e', '#38bdf8', '#10b981', '#a855f7', '#fde047'],
        1.5
      );
      spawnPopup(STAGE.WIDTH * 0.5, 195, `🎉 JACKPOT! +${jpEvent.payout}枚!`, '#e11d48', 20);
      showNotice(`🎉 ジャックポット達成（${jpEvent.jpCount}回目）！メダル${jpEvent.payout}枚を一斉払い出し！`);
    }
  }

  function tryDropCoin() {
    if (dropCooldown > 0 || medals <= 0) return false;
    medals -= 1;
    totalDropped += 1;
    dropCooldown = PHYSICS.DROP_COOLDOWN;

    spawnDroppedCoin(world, world.aimX, { kind: 'normal', chackerEligible: true });
    sfx.playDrop();
    handleJackpotGain(ECONOMY.JP_GAIN_DROP);
    syncHud();
    return true;
  }

  function refillMedals() {
    medals += ECONOMY.REFILL_AMOUNT;
    sfx.playRefill();
    spawnPopup(STAGE.WIDTH * 0.5, 92, `🎁 +${ECONOMY.REFILL_AMOUNT}枚 補充!`, '#059669', 16);
    showNotice(`🎁 無料メダルを +${ECONOMY.REFILL_AMOUNT}枚 補充しました！`);
    syncHud();
  }

  function resetGame() {
    sfx.playClick();
    world = createPhysicsWorld();
    sj = createSlotAndJackpot();
    medals = ECONOMY.INITIAL_MEDALS;
    totalWon = 0;
    totalDropped = 0;
    dropCooldown = 0;
    effects.particles.length = 0;
    effects.popups.length = 0;
    showNotice('🔄 盤面とメダルを初期状態にリセットしました！');
    syncHud();
  }

  async function handleShare() {
    sfx.playClick();
    const rank = getPlayerRank(totalWon, sj.jpCount);
    const ok = await shareApi.copyResult({
      gameTitle: meta.title,
      scoreText: `${totalWon.toLocaleString()}枚 獲得`,
      rank: `${rank.grade} ${rank.label}`,
      extra: `JP達成 ${sj.jpCount}回 / スロット当り ${sj.winCount}回 / 手持ち ${medals}枚`,
    });
    showNotice(ok ? '📋 Discord用の結果をコピーしました！' : '⚠️ コピーに失敗しました');
  }

  // ==========================================================================
  // 入力イベント（マウス / タッチ / キーボード）
  // ==========================================================================
  function updateAimFromClientX(clientX) {
    const rect = dom.canvas.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = ((clientX - rect.left) / rect.width) * STAGE.WIDTH;
    const bounds = getAimBounds();
    world.aimX = clamp(relX, bounds.minX, bounds.maxX);
  }

  function onCanvasPointerDown(e) {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    updateAimFromClientX(e.clientX);
    pointerHolding = true;
    tryDropCoin();
    if (dom.canvas.setPointerCapture) {
      try {
        dom.canvas.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  }

  function onCanvasPointerMove(e) {
    if (e.pointerType === 'mouse' || pointerHolding) {
      updateAimFromClientX(e.clientX);
    }
  }

  function onPointerEnd() {
    pointerHolding = false;
  }

  function isEditableTarget(target) {
    if (!target || !target.tagName) return false;
    const tag = target.tagName.toLowerCase();
    return tag === 'input' || tag === 'select' || tag === 'textarea';
  }

  function onKeyDown(e) {
    // macOS スクショ等の修飾キーショートカットは邪魔しない
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isEditableTarget(e.target)) return;

    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      keys.left = true;
      e.preventDefault();
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      keys.right = true;
      e.preventDefault();
    } else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') {
      keys.drop = true;
      e.preventDefault();
      tryDropCoin();
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      resetGame();
    } else if (e.key === 'm' || e.key === 'M') {
      e.preventDefault();
      coreSound.toggleMute();
      syncMuteButton();
    }
  }

  function onKeyUp(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') keys.drop = false;
  }

  // ボタン＆フォームリスナー登録
  dom.canvas.addEventListener('pointerdown', onCanvasPointerDown);
  dom.canvas.addEventListener('pointermove', onCanvasPointerMove);
  window.addEventListener('pointerup', onPointerEnd);
  window.addEventListener('pointercancel', onPointerEnd);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', resizeCanvas);

  dom.dropBtn.addEventListener('click', () => {
    tryDropCoin();
  });

  dom.refillBtn.addEventListener('click', refillMedals);
  if (dom.bannerRefillBtn) {
    dom.bannerRefillBtn.addEventListener('click', refillMedals);
  }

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

  // カスタム設定入力のリアルタイム反映
  dom.settingInputs.forEach((input) => {
    input.addEventListener('input', () => {
      const key = input.dataset.setting;
      if (key === 'slotLuck') {
        settings.slotLuck = input.value;
      } else {
        settings[key] = Number(input.value);
      }
      syncSettingsUI();
      syncHud();
    });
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
    // 1) キーボードによる照準移動
    const aimSpeed = 230;
    const bounds = getAimBounds();
    if (keys.left) world.aimX = clamp(world.aimX - aimSpeed * dt, bounds.minX, bounds.maxX);
    if (keys.right) world.aimX = clamp(world.aimX + aimSpeed * dt, bounds.minX, bounds.maxX);

    // 2) クールダウン＆長押し連射
    if (dropCooldown > 0) {
      dropCooldown = Math.max(0, dropCooldown - dt);
    }
    if ((pointerHolding || keys.drop) && dropCooldown <= 0 && medals > 0) {
      tryDropCoin();
    }

    // 3) 物理エンジン更新
    const physEvents = stepPhysicsWorld(world, dt, settings);

    if (physEvents.clinks > 0) {
      sfx.playClink();
    }
    if (physEvents.payoutSpawned > 0) {
      sfx.playDrop();
    }

    // チャッカー入賞！
    for (const hit of physEvents.chackerHits) {
      sfx.playChacker();
      spawnParticles(hit.x, hit.y, 18, ['#fde047', '#34d399', '#38bdf8', '#fb7185'], 1.0);
      spawnPopup(hit.x, hit.y - 12, '🎯 CHACKER!', '#059669', 15);
      triggerChackerEntry(sj, settings);
      handleJackpotGain(ECONOMY.JP_GAIN_CHACKER);
    }

    // 手前からのメダル獲得！
    for (const win of physEvents.wonCoins) {
      medals += win.value;
      totalWon += win.value;
      const isStar = win.kind === 'star';
      sfx.playWinCoin(isStar);
      spawnParticles(
        win.x,
        STAGE.FRONT_EDGE_Y,
        isStar ? 16 : 7,
        isStar ? ['#fde047', '#f97316', '#f43f5e'] : ['#fde047', '#facc15', '#38bdf8'],
        isStar ? 1.15 : 0.85
      );
      spawnPopup(
        win.x,
        STAGE.FRONT_EDGE_Y - 8,
        isStar ? `★+${win.value}` : `+${win.value}`,
        isStar ? '#ea580c' : '#d97706',
        isStar ? 18 : 14
      );

      handleJackpotGain(isStar ? ECONOMY.JP_GAIN_WIN_COIN + 2 : ECONOMY.JP_GAIN_WIN_COIN);

      // 今月のハイスコア更新
      const res = scoreApi.submit(GAME_ID, totalWon);
      if (res && Number.isFinite(res.best)) {
        bestScore = res.best;
      }
    }

    // 左右アウト溝への落下
    for (const out of physEvents.outCoins) {
      sfx.playOutCoin();
      spawnPopup(
        out.side === 'left' ? STAGE.PLAY_LEFT - 14 : STAGE.PLAY_RIGHT + 14,
        out.y,
        'OUT',
        '#64748b',
        11
      );
    }

    // 4) スロット＆ジャックポット更新
    const slotEvents = stepSlotAndJackpot(sj, dt, settings);
    for (const reelIdx of slotEvents.reelStopped) {
      sfx.playReelStop(reelIdx);
    }
    if (slotEvents.reachStarted) {
      sfx.playReach();
    }
    if (slotEvents.spinResult) {
      const r = slotEvents.spinResult;
      if (r.win && r.symbol) {
        sfx.playSlotWin();
        enqueuePayout(world, r.payout, r.starCoins);
        spawnParticles(
          STAGE.WIDTH * 0.5,
          90,
          30,
          ['#fde047', r.symbol.color, '#38bdf8', '#10b981'],
          1.25
        );
        spawnPopup(
          STAGE.WIDTH * 0.5,
          126,
          `${r.symbol.icon} +${r.payout}枚 払い出し!`,
          r.symbol.color,
          17
        );
        handleJackpotGain(r.jpGain);
      } else {
        handleJackpotGain(r.jpGain);
      }
    }

    // JPフィーバー中は画面上部からキラキラ紙吹雪を継続演出
    if (sj.jpCelebrationTimer > 0 && Math.random() < 0.35) {
      spawnParticles(
        STAGE.PLAY_LEFT + Math.random() * (STAGE.PLAY_RIGHT - STAGE.PLAY_LEFT),
        40,
        2,
        ['#fde047', '#f43f5e', '#38bdf8', '#34d399', '#a855f7'],
        0.9
      );
    }

    // 5) パーティクル＆ポップアップ更新
    for (let i = effects.particles.length - 1; i >= 0; i--) {
      const p = effects.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        effects.particles.splice(i, 1);
        continue;
      }
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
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

    // ポータルヘッダー側のミュート操作とも同期
    const currentMuted = Boolean(coreSound.isMuted());
    if (currentMuted !== lastSyncedMuted) {
      syncMuteButton();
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
      renderCabinet(ctx2d, world, sj, effects, { medals, dropCooldown });
    }

    rafId = window.requestAnimationFrame(frame);
  }

  syncMuteButton();
  syncSettingsUI();
  syncHud();
  rafId = window.requestAnimationFrame(frame);

  // ==========================================================================
  // クリーンアップ関数（ポータルへ戻ったときにゴースト状態を残さない）
  // ==========================================================================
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
      window.removeEventListener('pointerup', onPointerEnd);
      window.removeEventListener('pointercancel', onPointerEnd);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', resizeCanvas);
      sfx.destroy();
      container.innerHTML = '';
    },
  };
}
