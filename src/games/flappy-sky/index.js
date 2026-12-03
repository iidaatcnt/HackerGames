/**
 * HackerGames アーケードゲーム
 * 29本目『フラッピー・スカイ・ダッシュ』
 *
 * ワンタップで空を飛べ！コインと無敵スターで駆け抜ける爽快アクション
 * - 外部ライブラリ依存なし（Vanilla JS + Canvas 2D + Scoped CSS `fsk-`）
 * - 明るく爽やかな青空カートゥーンデザイン（昼の青空 → 通過10で夕焼けオレンジ → 通過20で星空へ変化）
 * - 通過+100pt / 🪙コイン+50pt / ⭐無敵スター（4秒間土管を吹き飛ばす爽快フィーバー +150pt）
 * - PC（Space / ↑ / W / クリック）＆ スマホ・タブレット（画面タップ）完全両対応
 * - 月間ハイスコア・ランク評価（S/A/B/C）・Discord結果コピー・ワンタップ/Space即リトライ
 */

export const meta = {
  id: 'flappy-sky',
  title: 'フラッピー・スカイ・ダッシュ',
  subtitle: 'ワンタップで空を飛べ！コインと無敵スターで駆け抜ける爽快アクション',
  category: 'arcade',
  grade: ['all'],
  playTime: 'short',
  tags: ['フラッピー', 'ワンタップ', 'アクション', '定番'],
  controls: '画面タップ / Space・クリック',
  accent: '#0ea5e9',
  emoji: '🐦',
  concierge: {
    isStudy: false,
    isAction: true,
    isThinking: false,
    isQuick: true,
  },
};

const GAME_ID = 'flappy-sky';
const STYLE_ID = 'fsk-styles';

// 論理キャンバス解像度（3:4 縦長アーケード比率）
const LOGICAL_W = 480;
const LOGICAL_H = 640;
const GROUND_H = 84;
const GROUND_Y = LOGICAL_H - GROUND_H;

// 物理・ゲームバランス定数（フェアで中毒性のある調整）
const BIRD_X = 128;
const BIRD_VISUAL_R = 17;
const BIRD_HITBOX_R = 11; // 当たり判定は見た目より一回り優しく
const GRAVITY = 1080;
const FLAP_VY = -372;
const MAX_FALL_VY = 560;

const PIPE_W = 66;
const PIPE_CAP_OVERHANG = 6;
const PIPE_CAP_H = 28;
const PIPE_SPACING = 248;
const BASE_SPEED = 186;
const MAX_SPEED = 246;
const STAR_DURATION = 4.0;
const STAR_SPEED_MULT = 1.32;
const POST_STAR_GRACE = 0.55;

const POINTS_PIPE = 100;
const POINTS_COIN = 50;
const POINTS_SMASH = 150;

// 3つの空フェーズ（0: 昼の青空, 1: 夕焼けオレンジ, 2: 星空フライト）
const SKY_THEMES = [
  {
    name: '青空デイタイム',
    badge: '☀️ 青空',
    top: [56, 189, 248],     // #38bdf8
    mid: [125, 211, 252],    // #7dd3fc
    bot: [224, 242, 254],    // #e0f2fe
    cloudMain: [255, 255, 255],
    cloudShade: [224, 242, 254],
    hillBack: [134, 239, 172], // #86efac
    hillFront: [74, 222, 128], // #4ade80
    celestial: 'sun',
    starAlpha: 0,
  },
  {
    name: '夕焼けオレンジ',
    badge: '🌅 夕焼け',
    top: [244, 63, 94],      // #f43f5e
    mid: [251, 146, 60],     // #fb923c
    bot: [254, 240, 138],    // #fef08a
    cloudMain: [255, 247, 237],
    cloudShade: [254, 215, 170],
    hillBack: [132, 204, 22],  // #84cc16
    hillFront: [101, 163, 13], // #65a30d
    celestial: 'sunset',
    starAlpha: 0.18,
  },
  {
    name: 'キラキラ星空',
    badge: '🌟 星空',
    top: [30, 58, 138],      // #1e3a8a (明るく澄んだ絵本調の夜空)
    mid: [37, 99, 235],      // #2563eb
    bot: [96, 165, 250],     // #60a5fa
    cloudMain: [226, 232, 240],
    cloudShade: [148, 163, 184],
    hillBack: [20, 184, 166],  // #14b8a6
    hillFront: [13, 148, 136], // #0d9488
    celestial: 'moon',
    starAlpha: 1,
  },
];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRgb(c1, c2, t) {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

function getRank(score) {
  if (score >= 3500) {
    return { grade: 'S', label: 'スカイマスター', color: '#f59e0b', bg: '#fef3c7', border: '#fbbf24' };
  }
  if (score >= 2000) {
    return { grade: 'A', label: 'エースパイロット', color: '#0284c7', bg: '#e0f2fe', border: '#38bdf8' };
  }
  if (score >= 900) {
    return { grade: 'B', label: '青空フライヤー', color: '#059669', bg: '#d1fae5', border: '#34d399' };
  }
  return { grade: 'C', label: 'ルーキーバード', color: '#7c3aed', bg: '#ede9fe', border: '#a78bfa' };
}

function drawRoundedRect(g, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  g.beginPath();
  g.moveTo(x + rr, y);
  g.lineTo(x + w - rr, y);
  g.quadraticCurveTo(x + w, y, x + w, y + rr);
  g.lineTo(x + w, y + h - rr);
  g.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  g.lineTo(x + rr, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - rr);
  g.lineTo(x, y + rr);
  g.quadraticCurveTo(x, y, x + rr, y);
  g.closePath();
}

function drawStarPath(g, cx, cy, outerR, innerR, points = 5) {
  g.beginPath();
  const step = Math.PI / points;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = i * step - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.closePath();
}

function getSkyPhaseIndex(pipesPassed) {
  // 0-9: 青空(0), 10-19: 夕焼け(1), 20-29: 星空(2), 30+: 再び青空→夕焼け→星空サイクル
  return Math.floor(pipesPassed / 10) % 3;
}

/**
 * ゲームをコンテナDOM内にマウントして起動する
 * @param {HTMLElement} container
 * @param {object} ctx
 * @returns {{ destroy: () => void }}
 */
export function mount(container, ctx = {}) {
  const sound = ctx.sound || {
    play: () => {},
    startBgm: () => {},
    stopBgm: () => {},
    isMuted: () => false,
    toggleMute: () => false,
  };
  const scoreApi = ctx.score || {
    getBest: () => 0,
    submit: () => ({ isNewRecord: false, best: 0, seasonKey: '' }),
    getSeasonInfo: () => ({ seasonKey: '', label: '今月', daysLeft: 0 }),
  };
  const shareApi = ctx.share || {
    copyResult: async () => false,
  };
  const inputApi = ctx.input || {
    getMode: () => (
      typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches
        ? 'touch'
        : 'keyboard'
    ),
    onModeChange: () => () => {},
  };
  const onExit = typeof ctx.onExit === 'function' ? ctx.onExit : null;

  const ac = new AbortController();
  const { signal } = ac;

  // スコープ付きスタイル注入（CSSプレフィックス fsk- / 脱ネオン・明るく爽やかポップ）
  const prevStyle = document.getElementById(STYLE_ID);
  if (prevStyle && prevStyle.parentNode) {
    prevStyle.parentNode.removeChild(prevStyle);
  }
  const styleEl = document.createElement('style');
  styleEl.id = STYLE_ID;
  styleEl.textContent = `
    .fsk-root {
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 440px;
      display: flex;
      flex-direction: column;
      background: linear-gradient(170deg, #e0f2fe 0%, #bae6fd 52%, #fef9c3 100%);
      color: #0f172a;
      font-family: 'Hiragino Maru Gothic ProN', 'Rounded Mplus 1c', system-ui, -apple-system, 'Segoe UI', sans-serif;
      overflow: hidden;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
    }
    .fsk-hud {
      flex: 0 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 12px;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(8px);
      border-bottom: 2px solid #bae6fd;
      box-shadow: 0 2px 10px rgba(14, 165, 233, 0.1);
      z-index: 6;
      font-variant-numeric: tabular-nums;
    }
    .fsk-hud-left,
    .fsk-hud-right {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .fsk-hud-stats {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      justify-content: center;
    }
    .fsk-stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      line-height: 1.1;
    }
    .fsk-stat-label {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.04em;
      color: #64748b;
    }
    .fsk-stat-val {
      font-size: 16px;
      font-weight: 900;
      color: #0f172a;
    }
    .fsk-stat-val.is-score {
      color: #0284c7;
    }
    .fsk-stat-val.is-coin {
      color: #d97706;
    }
    .fsk-sky-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 900;
      background: #e0f2fe;
      color: #0369a1;
      border: 2px solid #bae6fd;
      white-space: nowrap;
    }
    .fsk-icon-btn {
      appearance: none;
      border: 2px solid #e2e8f0;
      background: #ffffff;
      color: #334155;
      border-radius: 10px;
      padding: 5px 10px;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
      transition: transform 0.12s ease, border-color 0.12s ease, background 0.12s ease;
    }
    .fsk-icon-btn:hover {
      background: #f8fafc;
      border-color: #38bdf8;
    }
    .fsk-icon-btn:active {
      transform: scale(0.94);
    }
    .fsk-stage-wrap {
      position: relative;
      flex: 1 1 auto;
      width: 100%;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 10px;
      box-sizing: border-box;
      cursor: pointer;
      touch-action: none;
    }
    .fsk-canvas-box {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .fsk-canvas {
      display: block;
      border-radius: 22px;
      background: #7dd3fc;
      box-shadow: 0 14px 34px rgba(14, 165, 233, 0.22), 0 0 0 4px #ffffff, 0 0 0 6px #bae6fd;
      touch-action: none;
      cursor: pointer;
    }
    .fsk-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 5;
      pointer-events: none;
    }
    .fsk-overlay.is-interactive {
      pointer-events: auto;
      background: rgba(15, 23, 42, 0.28);
      backdrop-filter: blur(3px);
    }
    .fsk-card {
      width: min(360px, 92%);
      background: rgba(255, 255, 255, 0.96);
      border-radius: 24px;
      border: 3px solid #bae6fd;
      box-shadow: 0 18px 42px rgba(14, 165, 233, 0.24);
      padding: 18px 18px 16px;
      text-align: center;
      pointer-events: auto;
      animation: fsk-pop-in 0.24s cubic-bezier(0.22, 1.25, 0.36, 1);
    }
    @keyframes fsk-pop-in {
      from { opacity: 0; transform: scale(0.9) translateY(10px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
    .fsk-title-badge {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 999px;
      background: #e0f2fe;
      color: #0284c7;
      font-size: 11px;
      font-weight: 900;
      letter-spacing: 0.05em;
      margin-bottom: 6px;
    }
    .fsk-card-title {
      margin: 0;
      font-size: 21px;
      font-weight: 900;
      color: #0f172a;
      line-height: 1.25;
    }
    .fsk-card-sub {
      margin: 6px 0 12px;
      font-size: 12.5px;
      font-weight: 700;
      color: #475569;
      line-height: 1.45;
    }
    .fsk-rule-row {
      display: flex;
      justify-content: center;
      gap: 6px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }
    .fsk-rule-chip {
      font-size: 11px;
      font-weight: 800;
      padding: 4px 8px;
      border-radius: 10px;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      color: #334155;
    }
    .fsk-best-box {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 12px;
      border-radius: 999px;
      background: #fffbeb;
      border: 2px solid #fde68a;
      color: #b45309;
      font-size: 12px;
      font-weight: 900;
      margin-bottom: 12px;
    }
    .fsk-btn-primary {
      appearance: none;
      width: 100%;
      border: none;
      border-radius: 14px;
      padding: 12px 16px;
      font-size: 16px;
      font-weight: 900;
      color: #ffffff;
      background: linear-gradient(180deg, #38bdf8 0%, #0284c7 100%);
      box-shadow: 0 4px 0 #0369a1, 0 8px 18px rgba(2, 132, 199, 0.28);
      cursor: pointer;
      transition: transform 0.1s ease, box-shadow 0.1s ease;
    }
    .fsk-btn-primary:hover {
      filter: brightness(1.04);
    }
    .fsk-btn-primary:active {
      transform: translateY(3px);
      box-shadow: 0 1px 0 #0369a1, 0 4px 10px rgba(2, 132, 199, 0.24);
    }
    .fsk-btn-secondary {
      appearance: none;
      width: 100%;
      border: 2px solid #cbd5e1;
      border-radius: 12px;
      padding: 9px 14px;
      font-size: 13.5px;
      font-weight: 800;
      color: #1e293b;
      background: #ffffff;
      cursor: pointer;
      transition: transform 0.1s ease, background 0.12s ease, border-color 0.12s ease;
    }
    .fsk-btn-secondary:hover {
      background: #f8fafc;
      border-color: #38bdf8;
    }
    .fsk-btn-secondary:active {
      transform: scale(0.97);
    }
    .fsk-btn-secondary.is-copied {
      background: #ecfdf5;
      border-color: #34d399;
      color: #047857;
    }
    .fsk-rank-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border-radius: 999px;
      font-weight: 900;
      margin-bottom: 6px;
      border: 2px solid transparent;
    }
    .fsk-rank-grade {
      font-size: 22px;
      line-height: 1;
    }
    .fsk-rank-label {
      font-size: 13px;
    }
    .fsk-new-record {
      display: inline-block;
      margin-left: 6px;
      padding: 2px 8px;
      border-radius: 999px;
      background: linear-gradient(90deg, #f97316, #f59e0b);
      color: #ffffff;
      font-size: 11px;
      font-weight: 900;
      vertical-align: middle;
      animation: fsk-pulse 0.8s ease infinite alternate;
    }
    @keyframes fsk-pulse {
      from { transform: scale(1); }
      to { transform: scale(1.08); }
    }
    .fsk-result-score {
      font-size: 32px;
      font-weight: 900;
      color: #0284c7;
      line-height: 1.1;
      margin: 4px 0 10px;
      font-variant-numeric: tabular-nums;
    }
    .fsk-result-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin-bottom: 12px;
    }
    .fsk-result-cell {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 7px 8px;
    }
    .fsk-result-cell-label {
      font-size: 10.5px;
      font-weight: 800;
      color: #64748b;
    }
    .fsk-result-cell-val {
      font-size: 15px;
      font-weight: 900;
      color: #0f172a;
      margin-top: 2px;
      font-variant-numeric: tabular-nums;
    }
    .fsk-btn-stack {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .fsk-tap-hint {
      margin-top: 8px;
      font-size: 11.5px;
      font-weight: 800;
      color: #0369a1;
    }
    @media (max-width: 520px) {
      .fsk-hud {
        padding: 6px 8px;
        gap: 6px;
      }
      .fsk-hud-stats {
        gap: 8px;
      }
      .fsk-stat-val {
        font-size: 14px;
      }
      .fsk-sky-pill {
        display: none;
      }
      .fsk-stage-wrap {
        padding: 6px;
      }
    }
  `;
  document.head.appendChild(styleEl);

  // DOM構築
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'fsk-root';

  const hud = document.createElement('header');
  hud.className = 'fsk-hud';

  const hudLeft = document.createElement('div');
  hudLeft.className = 'fsk-hud-left';

  if (onExit) {
    const exitBtn = document.createElement('button');
    exitBtn.type = 'button';
    exitBtn.className = 'fsk-icon-btn';
    exitBtn.textContent = '← 戻る';
    exitBtn.addEventListener('pointerdown', (e) => e.stopPropagation(), { signal });
    exitBtn.addEventListener(
      'click',
      (e) => {
        e.stopPropagation();
        sound.play('click');
        onExit();
      },
      { signal }
    );
    hudLeft.appendChild(exitBtn);
  }

  const skyPill = document.createElement('span');
  skyPill.className = 'fsk-sky-pill';
  skyPill.textContent = SKY_THEMES[0].badge;
  hudLeft.appendChild(skyPill);

  const hudStats = document.createElement('div');
  hudStats.className = 'fsk-hud-stats';
  hudStats.innerHTML = `
    <div class="fsk-stat">
      <span class="fsk-stat-label">SCORE</span>
      <span class="fsk-stat-val is-score" data-fsk="score">0</span>
    </div>
    <div class="fsk-stat">
      <span class="fsk-stat-label">通過</span>
      <span class="fsk-stat-val" data-fsk="pipes">0</span>
    </div>
    <div class="fsk-stat">
      <span class="fsk-stat-label">🪙 コイン</span>
      <span class="fsk-stat-val is-coin" data-fsk="coins">0</span>
    </div>
    <div class="fsk-stat">
      <span class="fsk-stat-label">BEST</span>
      <span class="fsk-stat-val" data-fsk="best">0</span>
    </div>
  `;

  const hudRight = document.createElement('div');
  hudRight.className = 'fsk-hud-right';
  const muteBtn = document.createElement('button');
  muteBtn.type = 'button';
  muteBtn.className = 'fsk-icon-btn';
  muteBtn.setAttribute('aria-label', 'サウンド切替');
  const syncMuteLabel = () => {
    muteBtn.textContent = sound.isMuted() ? '🔇 OFF' : '🔊 ON';
  };
  syncMuteLabel();
  muteBtn.addEventListener('pointerdown', (e) => e.stopPropagation(), { signal });
  muteBtn.addEventListener(
    'click',
    (e) => {
      e.stopPropagation();
      sound.toggleMute();
      syncMuteLabel();
      if (!sound.isMuted()) {
        sound.play('click');
      }
    },
    { signal }
  );
  hudRight.appendChild(muteBtn);

  hud.appendChild(hudLeft);
  hud.appendChild(hudStats);
  hud.appendChild(hudRight);

  const stageWrap = document.createElement('div');
  stageWrap.className = 'fsk-stage-wrap';

  const canvasBox = document.createElement('div');
  canvasBox.className = 'fsk-canvas-box';

  const canvas = document.createElement('canvas');
  canvas.className = 'fsk-canvas';

  const overlay = document.createElement('div');
  overlay.className = 'fsk-overlay';

  canvasBox.appendChild(canvas);
  canvasBox.appendChild(overlay);
  stageWrap.appendChild(canvasBox);
  root.appendChild(hud);
  root.appendChild(stageWrap);
  container.appendChild(root);

  const scoreValEl = hudStats.querySelector('[data-fsk="score"]');
  const pipesValEl = hudStats.querySelector('[data-fsk="pipes"]');
  const coinsValEl = hudStats.querySelector('[data-fsk="coins"]');
  const bestValEl = hudStats.querySelector('[data-fsk="best"]');

  const g = canvas.getContext('2d');

  // キャンバスレスポンシブサイズ調整
  let canvasDpr = 1;
  function updateCanvasSize() {
    const rect = stageWrap.getBoundingClientRect();
    const pad = window.innerWidth <= 520 ? 12 : 20;
    const availW = Math.max(220, rect.width - pad);
    const availH = Math.max(300, rect.height - pad);
    const aspect = LOGICAL_W / LOGICAL_H;

    let drawW = availW;
    let drawH = drawW / aspect;
    if (drawH > availH) {
      drawH = availH;
      drawW = drawH * aspect;
    }

    canvasDpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(LOGICAL_W * canvasDpr);
    canvas.height = Math.round(LOGICAL_H * canvasDpr);
    canvas.style.width = `${Math.floor(drawW)}px`;
    canvas.style.height = `${Math.floor(drawH)}px`;
    canvasBox.style.width = `${Math.floor(drawW)}px`;
    canvasBox.style.height = `${Math.floor(drawH)}px`;
    g.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
  }

  const resizeObserver = new ResizeObserver(updateCanvasSize);
  resizeObserver.observe(stageWrap);
  updateCanvasSize();

  // 入力モード監視
  let inputMode = inputApi.getMode();
  const unsubscribeInput = inputApi.onModeChange((mode) => {
    inputMode = mode;
  });

  // ゲーム状態
  let state = 'ready'; // 'ready' | 'playing' | 'dying' | 'gameover'
  let score = 0;
  let pipesPassed = 0;
  let coinsCollected = 0;
  let smashedPipes = 0;
  let bestScore = scoreApi.getBest(GAME_ID);
  let lastSubmitResult = { isNewRecord: false, best: bestScore, seasonKey: '' };

  let elapsed = 0;
  let dyingTimer = 0;
  let gameoverLockTimer = 0;
  let shakeTimer = 0;
  let shakeAmp = 0;
  let flashAlpha = 0;

  // 空テーマ補間
  let currentSkyIdx = 0;
  let prevSkyIdx = 0;
  let skyBlend = 1;
  let skyBannerText = '';
  let skyBannerTimer = 0;

  // プレイヤー小鳥
  const bird = {
    x: BIRD_X,
    y: LOGICAL_H * 0.42,
    vy: 0,
    rot: 0,
    wingPhase: 0,
    flapBoost: 0,
    scaleX: 1,
    scaleY: 1,
    trail: [],
    starTimer: 0,
    graceTimer: 0,
  };

  // オブジェクト群
  let pipes = [];
  let items = []; // { type: 'coin'|'star', x, y, r, phase, collected }
  let smashedChunks = [];
  let particles = [];
  let floatTexts = [];
  let groundOffset = 0;
  let nextSpawnX = LOGICAL_W + 130;
  let lastGapCenterY = LOGICAL_H * 0.44;
  let pipeSeq = 0;

  // 背景オブジェクト（雲・星）
  const clouds = Array.from({ length: 7 }, (_, i) => ({
    x: i * 95 + Math.random() * 40,
    y: 52 + (i % 3) * 58 + Math.random() * 22,
    scale: 0.72 + (i % 3) * 0.24,
    speed: 14 + (i % 4) * 6,
  }));

  const bgStars = Array.from({ length: 34 }, () => ({
    x: Math.random() * LOGICAL_W,
    y: 20 + Math.random() * (GROUND_Y - 170),
    r: 1.2 + Math.random() * 2.2,
    phase: Math.random() * Math.PI * 2,
    sparkle: Math.random() < 0.28,
  }));

  function updateHud() {
    scoreValEl.textContent = score.toLocaleString();
    pipesValEl.textContent = String(pipesPassed);
    coinsValEl.textContent = String(coinsCollected);
    bestValEl.textContent = Math.max(bestScore, score).toLocaleString();
    skyPill.textContent = SKY_THEMES[currentSkyIdx].badge;
  }

  function addFloatText(x, y, text, color, size = 18) {
    floatTexts.push({
      x,
      y,
      vy: -56,
      text,
      color,
      size,
      life: 0.9,
      maxLife: 0.9,
    });
  }

  function spawnParticles(x, y, count, colors, speedMin = 40, speedMax = 180, shape = 'circle') {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = lerp(speedMin, speedMax, Math.random());
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        r: 2.5 + Math.random() * 3.8,
        color: colors[i % colors.length],
        life: 0.42 + Math.random() * 0.36,
        maxLife: 0.78,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        shape,
      });
    }
  }

  function showReadyOverlay() {
    overlay.classList.remove('is-interactive');
    const season = scoreApi.getSeasonInfo();
    const controlLabel = inputMode === 'touch'
      ? '画面のどこでもタップで飛ぶ！'
      : 'クリック / Space / ↑ で飛ぶ！';

    overlay.innerHTML = `
      <div class="fsk-card" data-fsk="start-card">
        <span class="fsk-title-badge">SKY ARCADE</span>
        <h1 class="fsk-card-title">🐦 フラッピー・スカイ・ダッシュ</h1>
        <p class="fsk-card-sub">青空・夕焼け・星空を駆け抜けよう！<br>土管のすき間をくぐってハイスコアを目指せ</p>
        <div class="fsk-rule-row">
          <span class="fsk-rule-chip">🟢 土管通過 +100pt</span>
          <span class="fsk-rule-chip">🪙 コイン +50pt</span>
          <span class="fsk-rule-chip">⭐ 無敵スター 4秒</span>
        </div>
        <div class="fsk-best-box">
          🏆 ${season.label || '今月'} BEST: ${bestScore.toLocaleString()} pt
        </div>
        <button type="button" class="fsk-btn-primary" data-fsk="start-btn">
          🚀 飛ぶ！（タップ / Space）
        </button>
        <div class="fsk-tap-hint">${controlLabel}</div>
      </div>
    `;

    const startBtn = overlay.querySelector('[data-fsk="start-btn"]');
    if (startBtn) {
      startBtn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        triggerFlap();
      }, { signal });
    }
  }

  function clearOverlay() {
    overlay.classList.remove('is-interactive');
    overlay.innerHTML = '';
  }

  function showResultOverlay() {
    overlay.classList.add('is-interactive');
    const rank = getRank(score);
    const season = scoreApi.getSeasonInfo();
    const newRecordHtml = lastSubmitResult.isNewRecord
      ? '<span class="fsk-new-record">NEW RECORD!</span>'
      : '';

    overlay.innerHTML = `
      <div class="fsk-card">
        <div class="fsk-rank-badge" style="background:${rank.bg}; color:${rank.color}; border-color:${rank.border};">
          <span class="fsk-rank-grade">${rank.grade}</span>
          <span class="fsk-rank-label">${rank.label}</span>
        </div>
        <h2 class="fsk-card-title">フライト結果${newRecordHtml}</h2>
        <div class="fsk-result-score">${score.toLocaleString()} pt</div>
        <div class="fsk-result-grid">
          <div class="fsk-result-cell">
            <div class="fsk-result-cell-label">通過した土管</div>
            <div class="fsk-result-cell-val">${pipesPassed} 本</div>
          </div>
          <div class="fsk-result-cell">
            <div class="fsk-result-cell-label">🪙 コイン</div>
            <div class="fsk-result-cell-val">${coinsCollected} 枚</div>
          </div>
          <div class="fsk-result-cell">
            <div class="fsk-result-cell-label">⭐ スマッシュ</div>
            <div class="fsk-result-cell-val">${smashedPipes} 本</div>
          </div>
          <div class="fsk-result-cell">
            <div class="fsk-result-cell-label">🏆 ${season.label || '今月'}ベスト</div>
            <div class="fsk-result-cell-val">${bestScore.toLocaleString()} pt</div>
          </div>
        </div>
        <div class="fsk-btn-stack">
          <button type="button" class="fsk-btn-primary" data-fsk="retry-btn">
            🔄 もういちど遊ぶ（Space）
          </button>
          <button type="button" class="fsk-btn-secondary" data-fsk="share-btn">
            📋 Discord用に結果をコピー
          </button>
          ${onExit ? '<button type="button" class="fsk-btn-secondary" data-fsk="exit-btn">🏠 広場へ戻る</button>' : ''}
        </div>
      </div>
    `;

    const retryBtn = overlay.querySelector('[data-fsk="retry-btn"]');
    const shareBtn = overlay.querySelector('[data-fsk="share-btn"]');
    const exitBtn = overlay.querySelector('[data-fsk="exit-btn"]');

    if (retryBtn) {
      retryBtn.addEventListener('pointerdown', (e) => e.stopPropagation(), { signal });
      retryBtn.addEventListener(
        'click',
        (e) => {
          e.stopPropagation();
          sound.play('click');
          instantRetry();
        },
        { signal }
      );
    }

    if (shareBtn) {
      shareBtn.addEventListener('pointerdown', (e) => e.stopPropagation(), { signal });
      shareBtn.addEventListener(
        'click',
        async (e) => {
          e.stopPropagation();
          sound.play('click');
          const ok = await shareApi.copyResult({
            gameTitle: meta.title,
            scoreText: `${score.toLocaleString()} pt`,
            rank: `${rank.grade}（${rank.label}）`,
            extra: `通過 ${pipesPassed}本 / コイン ${coinsCollected}枚 / スマッシュ ${smashedPipes}本`,
          });
          if (ok) {
            shareBtn.classList.add('is-copied');
            shareBtn.textContent = '✅ コピーしました！Discordに貼り付けよう';
          } else {
            shareBtn.textContent = '⚠️ コピーできませんでした';
          }
        },
        { signal }
      );
    }

    if (exitBtn && onExit) {
      exitBtn.addEventListener('pointerdown', (e) => e.stopPropagation(), { signal });
      exitBtn.addEventListener(
        'click',
        (e) => {
          e.stopPropagation();
          sound.play('click');
          onExit();
        },
        { signal }
      );
    }
  }

  function resetGameState() {
    score = 0;
    pipesPassed = 0;
    coinsCollected = 0;
    smashedPipes = 0;
    dyingTimer = 0;
    gameoverLockTimer = 0;
    shakeTimer = 0;
    shakeAmp = 0;
    flashAlpha = 0;

    currentSkyIdx = 0;
    prevSkyIdx = 0;
    skyBlend = 1;
    skyBannerText = '';
    skyBannerTimer = 0;

    bird.x = BIRD_X;
    bird.y = LOGICAL_H * 0.42;
    bird.vy = 0;
    bird.rot = 0;
    bird.wingPhase = 0;
    bird.flapBoost = 0;
    bird.scaleX = 1;
    bird.scaleY = 1;
    bird.trail = [];
    bird.starTimer = 0;
    bird.graceTimer = 0;

    pipes = [];
    items = [];
    smashedChunks = [];
    particles = [];
    floatTexts = [];
    nextSpawnX = LOGICAL_W + 90;
    lastGapCenterY = LOGICAL_H * 0.44;
    pipeSeq = 0;

    bestScore = scoreApi.getBest(GAME_ID);
    updateHud();
  }

  function resetAndStart() {
    resetGameState();
    state = 'ready';
    showReadyOverlay();
  }

  function instantRetry() {
    resetGameState();
    state = 'ready';
    triggerFlap();
  }

  function spawnPipeAndItems() {
    pipeSeq += 1;
    const difficultyRatio = clamp(pipesPassed / 28, 0, 1);
    const gapH = lerp(164, 136, difficultyRatio);

    const minCenter = 88 + gapH * 0.5;
    const maxCenter = GROUND_Y - 88 - gapH * 0.5;
    const maxStep = 152;
    const targetMin = Math.max(minCenter, lastGapCenterY - maxStep);
    const targetMax = Math.min(maxCenter, lastGapCenterY + maxStep);
    const gapY = lerp(targetMin, targetMax, Math.random());
    lastGapCenterY = gapY;

    // 通過15本目以降はときどき緩やかに上下する土管が登場
    const isMoving = pipesPassed >= 14 && Math.random() < 0.32;
    const pipe = {
      id: pipeSeq,
      x: nextSpawnX,
      baseGapY: gapY,
      gapY,
      gapH,
      passed: false,
      smashed: false,
      moveAmp: isMoving ? 24 + Math.random() * 16 : 0,
      moveSpeed: 1.6 + Math.random() * 0.8,
      movePhase: Math.random() * Math.PI * 2,
    };
    pipes.push(pipe);

    // アイテム配置：4本目以降で無敵スター出現（最初は4本目、その後6〜8本おき）
    const shouldSpawnStar =
      (pipeSeq === 4 || (pipeSeq > 4 && (pipeSeq - 4) % 7 === 0)) &&
      bird.starTimer <= 0.5;

    if (shouldSpawnStar) {
      const starX = nextSpawnX + PIPE_SPACING * 0.5;
      const starY = clamp(
        gapY + (Math.random() - 0.5) * 110,
        90,
        GROUND_Y - 90
      );
      items.push({
        type: 'star',
        x: starX,
        y: starY,
        baseY: starY,
        r: 17,
        phase: Math.random() * Math.PI * 2,
        collected: false,
      });
    } else if (Math.random() < 0.78) {
      // コイン配置（土管の隙間内 or 土管の間の空中）
      const inGap = Math.random() < 0.45;
      const coinX = inGap ? nextSpawnX + PIPE_W * 0.5 : nextSpawnX + PIPE_SPACING * 0.5;
      const coinY = inGap
        ? gapY + (Math.random() - 0.5) * (gapH * 0.42)
        : clamp(gapY + (Math.random() - 0.5) * 120, 86, GROUND_Y - 86);
      items.push({
        type: 'coin',
        x: coinX,
        y: coinY,
        baseY: coinY,
        r: 14,
        phase: Math.random() * Math.PI * 2,
        collected: false,
      });
    }

    nextSpawnX += PIPE_SPACING;
  }

  function triggerFlap() {
    if (state === 'ready') {
      state = 'playing';
      clearOverlay();
      sound.startBgm('retro');
      // 最初の土管セットを生成
      spawnPipeAndItems();
      spawnPipeAndItems();
    } else if (state === 'gameover') {
      if (gameoverLockTimer <= 0) {
        sound.play('click');
        instantRetry();
      }
      return;
    } else if (state !== 'playing') {
      return;
    }

    bird.vy = FLAP_VY;
    bird.flapBoost = 1;
    bird.scaleX = 1.2;
    bird.scaleY = 0.82;
    sound.play('move');

    // ふわっと羽＆空気パーティクル
    spawnParticles(
      bird.x - 10,
      bird.y + 8,
      5,
      bird.starTimer > 0
        ? ['#fde047', '#38bdf8', '#f472b6', '#4ade80']
        : ['#ffffff', '#e0f2fe', '#bae6fd'],
      30,
      110,
      'circle'
    );
  }

  function checkSkyTransition() {
    const targetIdx = getSkyPhaseIndex(pipesPassed);
    if (targetIdx !== currentSkyIdx) {
      prevSkyIdx = currentSkyIdx;
      currentSkyIdx = targetIdx;
      skyBlend = 0;

      if (targetIdx === 1) {
        skyBannerText = '🌅 夕焼け空に突入！';
      } else if (targetIdx === 2) {
        skyBannerText = '🌟 キラキラ星空フライト！';
      } else {
        skyBannerText = '☀️ 青空エリアへ！';
      }
      skyBannerTimer = 2.4;
      updateHud();
    }
  }

  function passPipe(pipe, smashed = false) {
    if (pipe.passed) return;
    pipe.passed = true;
    pipesPassed += 1;
    score += POINTS_PIPE;

    if (smashed) {
      smashedPipes += 1;
      score += POINTS_SMASH;
      addFloatText(pipe.x + PIPE_W * 0.5, bird.y - 30, `💥 SMASH! +${POINTS_PIPE + POINTS_SMASH}`, '#f97316', 17);
    } else {
      sound.play('click');
      addFloatText(pipe.x + PIPE_W * 0.5, pipe.gapY - pipe.gapH * 0.35, `+${POINTS_PIPE}`, '#0284c7', 16);
    }

    checkSkyTransition();
    updateHud();
  }

  function smashPipe(pipe) {
    if (pipe.smashed) return;
    pipe.smashed = true;
    shakeTimer = 0.16;
    shakeAmp = 6.5;
    sound.play('hit');

    const topH = pipe.gapY - pipe.gapH * 0.5;
    const botY = pipe.gapY + pipe.gapH * 0.5;
    const botH = GROUND_Y - botY;

    // 吹き飛ぶ土管パーツを生成
    const cx = pipe.x + PIPE_W * 0.5;
    smashedChunks.push(
      {
        x: cx,
        y: Math.max(40, topH * 0.5),
        w: PIPE_W,
        h: Math.min(110, Math.max(40, topH)),
        vx: 140 + Math.random() * 120,
        vy: -260 - Math.random() * 120,
        rot: 0,
        vrot: 5 + Math.random() * 4,
        life: 1.1,
      },
      {
        x: cx,
        y: Math.min(GROUND_Y - 40, botY + botH * 0.5),
        w: PIPE_W,
        h: Math.min(110, Math.max(40, botH)),
        vx: 160 + Math.random() * 130,
        vy: -140 - Math.random() * 120,
        rot: 0,
        vrot: -5 - Math.random() * 4,
        life: 1.1,
      }
    );

    spawnParticles(
      cx,
      bird.y,
      14,
      ['#4ade80', '#fde047', '#fb923c', '#ffffff'],
      90,
      280,
      'rect'
    );

    passPipe(pipe, true);
  }

  function startCrash() {
    if (state !== 'playing') return;
    state = 'dying';
    dyingTimer = 0.52;
    shakeTimer = 0.28;
    shakeAmp = 9;
    flashAlpha = 0.55;

    bird.vy = -210;
    sound.stopBgm();
    sound.play('hit');

    spawnParticles(
      bird.x,
      bird.y,
      14,
      ['#38bdf8', '#ffffff', '#fde047', '#f43f5e'],
      60,
      240,
      'circle'
    );
  }

  function finishGameOver() {
    state = 'gameover';
    gameoverLockTimer = 0.35;
    lastSubmitResult = scoreApi.submit(GAME_ID, score);
    bestScore = lastSubmitResult.best;
    updateHud();

    if (lastSubmitResult.isNewRecord && score > 0) {
      sound.play('fanfare');
    } else {
      sound.play('lose');
    }
    showResultOverlay();
  }

  function circleIntersectsRect(cx, cy, cr, rx, ry, rw, rh) {
    const closestX = clamp(cx, rx, rx + rw);
    const closestY = clamp(cy, ry, ry + rh);
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < cr * cr;
  }

  // イベントリスナー（PC & タッチ完全両対応）
  stageWrap.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      if (state === 'ready' || state === 'playing') {
        e.preventDefault();
        triggerFlap();
      }
    },
    { signal }
  );

  window.addEventListener(
    'keydown',
    (e) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        triggerFlap();
      }
    },
    { signal }
  );

  function update(dt) {
    elapsed += dt;

    // 空ブレンド進行
    if (skyBlend < 1) {
      skyBlend = Math.min(1, skyBlend + dt * 0.7);
    }
    if (skyBannerTimer > 0) {
      skyBannerTimer = Math.max(0, skyBannerTimer - dt);
    }
    if (shakeTimer > 0) {
      shakeTimer = Math.max(0, shakeTimer - dt);
    }
    if (flashAlpha > 0) {
      flashAlpha = Math.max(0, flashAlpha - dt * 2.2);
    }
    if (gameoverLockTimer > 0) {
      gameoverLockTimer = Math.max(0, gameoverLockTimer - dt);
    }

    // 背景の雲は常になめらかに流す
    const speedFactor = state === 'playing' && bird.starTimer > 0 ? 1.5 : 1;
    for (const c of clouds) {
      c.x -= c.speed * speedFactor * dt;
      if (c.x < -120) {
        c.x = LOGICAL_W + 90 + Math.random() * 50;
        c.y = 48 + Math.random() * 145;
      }
    }

    // スカッシュ＆ストレッチ復帰
    bird.scaleX = lerp(bird.scaleX, 1, Math.min(1, dt * 14));
    bird.scaleY = lerp(bird.scaleY, 1, Math.min(1, dt * 14));
    bird.flapBoost = Math.max(0, bird.flapBoost - dt * 3.5);

    if (state === 'ready') {
      bird.y = LOGICAL_H * 0.42 + Math.sin(elapsed * 4.2) * 10;
      bird.rot = Math.sin(elapsed * 4.2) * 0.08;
      bird.wingPhase += dt * 10;
      groundOffset = (groundOffset + BASE_SPEED * 0.55 * dt) % 48;
      return;
    }

    // パーティクル＆フローティングテキスト更新
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
      p.rot += p.vrot * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }
    for (let i = smashedChunks.length - 1; i >= 0; i--) {
      const ch = smashedChunks[i];
      ch.x += ch.vx * dt;
      ch.y += ch.vy * dt;
      ch.vy += 880 * dt;
      ch.rot += ch.vrot * dt;
      ch.life -= dt;
      if (ch.life <= 0 || ch.y > LOGICAL_H + 120) smashedChunks.splice(i, 1);
    }

    if (state === 'dying') {
      dyingTimer -= dt;
      bird.vy = Math.min(MAX_FALL_VY, bird.vy + GRAVITY * dt);
      bird.y = Math.min(GROUND_Y - BIRD_VISUAL_R, bird.y + bird.vy * dt);
      bird.rot = Math.min(Math.PI * 0.5, bird.rot + dt * 6);
      if (dyingTimer <= 0) {
        finishGameOver();
      }
      return;
    }

    if (state !== 'playing') return;

    // 無敵スター＆グレースタイマー更新
    const wasStarActive = bird.starTimer > 0;
    if (bird.starTimer > 0) {
      bird.starTimer = Math.max(0, bird.starTimer - dt);
      if (wasStarActive && bird.starTimer === 0) {
        bird.graceTimer = POST_STAR_GRACE;
      }
    }
    if (bird.graceTimer > 0) {
      bird.graceTimer = Math.max(0, bird.graceTimer - dt);
    }

    const isStar = bird.starTimer > 0;
    const baseScroll = lerp(BASE_SPEED, MAX_SPEED, clamp(pipesPassed / 32, 0, 1));
    const scrollSpeed = baseScroll * (isStar ? STAR_SPEED_MULT : 1);

    groundOffset = (groundOffset + scrollSpeed * dt) % 48;

    // 小鳥物理
    bird.vy = Math.min(MAX_FALL_VY, bird.vy + GRAVITY * dt);
    bird.y += bird.vy * dt;

    // 天井はやさしくキャップ（不公平な天井即死を防止）
    if (bird.y < 20) {
      bird.y = 20;
      bird.vy = Math.max(0, bird.vy);
    }

    // 回転＆羽ばたき速度
    const targetRot = clamp(bird.vy / 430, -0.45, 1.15);
    bird.rot = lerp(bird.rot, targetRot, Math.min(1, dt * 10));
    bird.wingPhase += dt * (isStar ? 22 : 10 + bird.flapBoost * 16);

    // 軌跡
    bird.trail.push({ x: bird.x, y: bird.y, star: isStar });
    if (bird.trail.length > (isStar ? 14 : 7)) {
      bird.trail.shift();
    }
    for (const pt of bird.trail) {
      pt.x -= scrollSpeed * dt;
    }

    // 無敵スター中は虹色スパークル放出
    if (isStar && Math.random() < 0.65) {
      spawnParticles(
        bird.x - 14,
        bird.y + (Math.random() - 0.5) * 14,
        1,
        ['#fde047', '#fb7185', '#38bdf8', '#4ade80', '#c084fc'],
        10,
        55,
        'circle'
      );
    }

    // 地面衝突チェック
    if (bird.y + BIRD_HITBOX_R >= GROUND_Y) {
      if (isStar) {
        // 無敵中は地面にぶつかってもポンッとバウンド！
        bird.y = GROUND_Y - BIRD_HITBOX_R - 2;
        bird.vy = FLAP_VY * 0.92;
        sound.play('move');
      } else {
        bird.y = GROUND_Y - BIRD_VISUAL_R;
        startCrash();
        return;
      }
    }

    // 土管生成＆移動＆当たり判定
    nextSpawnX -= scrollSpeed * dt;
    while (nextSpawnX < LOGICAL_W + 140) {
      spawnPipeAndItems();
    }

    for (let i = pipes.length - 1; i >= 0; i--) {
      const p = pipes[i];
      p.x -= scrollSpeed * dt;
      if (p.moveAmp > 0) {
        p.gapY = p.baseGapY + Math.sin(elapsed * p.moveSpeed + p.movePhase) * p.moveAmp;
      }

      if (!p.passed && p.x + PIPE_W < bird.x) {
        passPipe(p, false);
      }

      if (!p.smashed) {
        const topH = p.gapY - p.gapH * 0.5;
        const botY = p.gapY + p.gapH * 0.5;
        const botH = GROUND_Y - botY;

        // 少し優しいエッジ判定（±2pxマージン）
        const hitTop = circleIntersectsRect(bird.x, bird.y, BIRD_HITBOX_R, p.x + 2, -60, PIPE_W - 4, topH + 60);
        const hitBot = circleIntersectsRect(bird.x, bird.y, BIRD_HITBOX_R, p.x + 2, botY, PIPE_W - 4, botH);

        if (hitTop || hitBot) {
          if (isStar || bird.graceTimer > 0) {
            smashPipe(p);
          } else {
            startCrash();
            return;
          }
        }
      }

      if (p.x + PIPE_W + 20 < 0) {
        pipes.splice(i, 1);
      }
    }

    // アイテム（コイン＆無敵スター）移動・取得判定
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.x -= scrollSpeed * dt;
      it.phase += dt * 4.5;
      it.y = it.baseY + Math.sin(it.phase) * (it.type === 'star' ? 9 : 6);

      if (!it.collected) {
        const dx = bird.x - it.x;
        const dy = bird.y - it.y;
        const pickupR = BIRD_VISUAL_R + it.r + 6;
        if (dx * dx + dy * dy <= pickupR * pickupR) {
          it.collected = true;
          if (it.type === 'coin') {
            coinsCollected += 1;
            score += POINTS_COIN;
            sound.play('correct');
            addFloatText(it.x, it.y - 16, `+${POINTS_COIN} 🪙`, '#f59e0b', 17);
            spawnParticles(it.x, it.y, 10, ['#fde047', '#fbbf24', '#ffffff'], 50, 160, 'circle');
          } else if (it.type === 'star') {
            bird.starTimer = STAR_DURATION;
            bird.graceTimer = 0;
            sound.play('powerup');
            shakeTimer = 0.14;
            shakeAmp = 4;
            addFloatText(it.x, it.y - 20, '⭐ 無敵フィーバー！', '#f59e0b', 19);
            spawnParticles(
              it.x,
              it.y,
              18,
              ['#fde047', '#38bdf8', '#f472b6', '#4ade80', '#ffffff'],
              80,
              250,
              'rect'
            );
          }
          updateHud();
        }
      }

      if (it.collected || it.x < -50) {
        items.splice(i, 1);
      }
    }
  }

  function drawSky() {
    const tA = SKY_THEMES[prevSkyIdx];
    const tB = SKY_THEMES[currentSkyIdx];
    const b = skyBlend;

    const grad = g.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, lerpRgb(tA.top, tB.top, b));
    grad.addColorStop(0.58, lerpRgb(tA.mid, tB.mid, b));
    grad.addColorStop(1, lerpRgb(tA.bot, tB.bot, b));
    g.fillStyle = grad;
    g.fillRect(0, 0, LOGICAL_W, GROUND_Y);

    // 星空のきらめき（フェーズ2、および夕焼けの微光）
    const starAlpha = lerp(tA.starAlpha, tB.starAlpha, b);
    if (starAlpha > 0.02) {
      g.save();
      for (const st of bgStars) {
        const twinkle = 0.45 + 0.55 * Math.sin(elapsed * 2.8 + st.phase);
        g.globalAlpha = starAlpha * twinkle;
        g.fillStyle = '#fef9c3';
        if (st.sparkle) {
          drawStarPath(g, st.x, st.y, st.r * 2.1, st.r * 0.75, 4);
          g.fill();
        } else {
          g.beginPath();
          g.arc(st.x, st.y, st.r, 0, Math.PI * 2);
          g.fill();
        }
      }
      g.restore();
    }

    // 太陽 / 夕日 / 三日月
    g.save();
    if (currentSkyIdx === 2 && b > 0.4) {
      // きらめく三日月
      const mx = LOGICAL_W - 88;
      const my = 84;
      g.globalAlpha = clamp((b - 0.3) / 0.7, 0, 1);
      g.fillStyle = 'rgba(254, 240, 138, 0.22)';
      g.beginPath();
      g.arc(mx, my, 38, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#fef08a';
      g.beginPath();
      g.arc(mx, my, 24, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = lerpRgb(tA.top, tB.top, b);
      g.beginPath();
      g.arc(mx + 9, my - 5, 20, 0, Math.PI * 2);
      g.fill();
    } else {
      // 太陽（夕焼け時は低い位置・暖色）
      const sunProgress = currentSkyIdx === 1 ? b : prevSkyIdx === 1 ? 1 - b : 0;
      const sunX = LOGICAL_W - 86;
      const sunY = lerp(82, 235, sunProgress);
      const sunR = lerp(30, 42, sunProgress);

      g.fillStyle = `rgba(254, 240, 138, ${lerp(0.32, 0.42, sunProgress)})`;
      g.beginPath();
      g.arc(sunX, sunY, sunR + 18 + Math.sin(elapsed * 2) * 3, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = sunProgress > 0.5 ? '#fbbf24' : '#fde047';
      g.beginPath();
      g.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    // 白いふわふわ雲
    const cloudMain = lerpRgb(tA.cloudMain, tB.cloudMain, b);
    const cloudShade = lerpRgb(tA.cloudShade, tB.cloudShade, b);
    for (const c of clouds) {
      drawCloud(c.x, c.y, c.scale, cloudMain, cloudShade);
    }

    // 遠くの緑の丘（パララックス）
    const hillBack = lerpRgb(tA.hillBack, tB.hillBack, b);
    const hillFront = lerpRgb(tA.hillFront, tB.hillFront, b);
    drawHills(hillBack, 58, 0.011, 0.25);
    drawHills(hillFront, 34, 0.016, 0.55);
  }

  function drawCloud(x, y, scale, mainColor, shadeColor) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);

    // 雲の下側のやさしい影
    g.fillStyle = shadeColor;
    drawRoundedRect(g, -42, -2, 84, 24, 12);
    g.fill();

    // 雲のもくもく
    g.fillStyle = mainColor;
    g.beginPath();
    g.arc(-20, -2, 18, 0, Math.PI * 2);
    g.arc(2, -10, 24, 0, Math.PI * 2);
    g.arc(24, 0, 17, 0, Math.PI * 2);
    g.fill();
    drawRoundedRect(g, -38, -4, 76, 22, 11);
    g.fill();
    g.restore();
  }

  function drawHills(color, height, freq, speedRatio) {
    g.save();
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, GROUND_Y);
    const scroll = (elapsed * BASE_SPEED * speedRatio) % (Math.PI * 2 / freq);
    for (let x = 0; x <= LOGICAL_W; x += 16) {
      const y =
        GROUND_Y -
        height -
        Math.sin((x + scroll) * freq) * 18 -
        Math.cos((x + scroll) * freq * 0.5) * 10;
      g.lineTo(x, y);
    }
    g.lineTo(LOGICAL_W, GROUND_Y);
    g.closePath();
    g.fill();
    g.restore();
  }

  function drawPipeSegment(x, y, w, h, capAtBottom) {
    if (h <= 0) return;
    g.save();

    // 本体グラデーション（ポップなカートゥーン緑）
    const bodyGrad = g.createLinearGradient(x, 0, x + w, 0);
    bodyGrad.addColorStop(0, '#16a34a');
    bodyGrad.addColorStop(0.22, '#86efac');
    bodyGrad.addColorStop(0.45, '#22c55e');
    bodyGrad.addColorStop(0.85, '#15803d');
    bodyGrad.addColorStop(1, '#166534');

    g.fillStyle = bodyGrad;
    g.fillRect(x, y, w, h);
    g.strokeStyle = '#14532d';
    g.lineWidth = 3;
    g.strokeRect(x, y, w, h);

    // 口元のキャップ
    const capW = w + PIPE_CAP_OVERHANG * 2;
    const capX = x - PIPE_CAP_OVERHANG;
    const capY = capAtBottom ? y + h - PIPE_CAP_H : y;

    const capGrad = g.createLinearGradient(capX, 0, capX + capW, 0);
    capGrad.addColorStop(0, '#16a34a');
    capGrad.addColorStop(0.22, '#bbf7d0');
    capGrad.addColorStop(0.48, '#22c55e');
    capGrad.addColorStop(0.88, '#15803d');
    capGrad.addColorStop(1, '#166534');

    g.fillStyle = capGrad;
    drawRoundedRect(g, capX, capY, capW, PIPE_CAP_H, 6);
    g.fill();
    g.strokeStyle = '#14532d';
    g.lineWidth = 3;
    g.stroke();

    // ハイライト縦線
    g.fillStyle = 'rgba(255, 255, 255, 0.35)';
    g.fillRect(x + 11, y + 2, 7, Math.max(0, h - 4));

    g.restore();
  }

  function drawPipes() {
    for (const p of pipes) {
      if (p.smashed) continue;
      const topH = p.gapY - p.gapH * 0.5;
      const botY = p.gapY + p.gapH * 0.5;
      const botH = GROUND_Y - botY;

      drawPipeSegment(p.x, -4, PIPE_W, topH + 4, true);
      drawPipeSegment(p.x, botY, PIPE_W, botH + 4, false);
    }

    // 吹き飛ぶ土管の破片
    for (const ch of smashedChunks) {
      g.save();
      g.globalAlpha = clamp(ch.life, 0, 1);
      g.translate(ch.x, ch.y);
      g.rotate(ch.rot);
      drawPipeSegment(-ch.w * 0.5, -ch.h * 0.5, ch.w, ch.h, false);
      g.restore();
    }
  }

  function drawItems() {
    for (const it of items) {
      if (it.collected) continue;
      g.save();
      g.translate(it.x, it.y);

      if (it.type === 'coin') {
        const spinScale = Math.max(0.28, Math.abs(Math.cos(it.phase * 0.85)));
        g.scale(spinScale, 1);

        // やわらかい光の輪
        g.fillStyle = 'rgba(253, 224, 71, 0.32)';
        g.beginPath();
        g.arc(0, 0, it.r + 5, 0, Math.PI * 2);
        g.fill();

        // コイン本体
        const coinGrad = g.createRadialGradient(-4, -4, 2, 0, 0, it.r);
        coinGrad.addColorStop(0, '#fef08a');
        coinGrad.addColorStop(0.55, '#fbbf24');
        coinGrad.addColorStop(1, '#d97706');
        g.fillStyle = coinGrad;
        g.beginPath();
        g.arc(0, 0, it.r, 0, Math.PI * 2);
        g.fill();

        g.strokeStyle = '#ffffff';
        g.lineWidth = 2.2;
        g.stroke();

        // 中央の縦ライン
        g.fillStyle = '#fef9c3';
        drawRoundedRect(g, -2.5, -7, 5, 14, 2.5);
        g.fill();
      } else if (it.type === 'star') {
        const pulse = 1 + Math.sin(elapsed * 8) * 0.1;
        g.scale(pulse, pulse);
        g.rotate(Math.sin(elapsed * 3.5) * 0.22);

        // 無敵スターの明るいオーラ
        g.fillStyle = 'rgba(253, 224, 71, 0.38)';
        g.beginPath();
        g.arc(0, 0, it.r + 9, 0, Math.PI * 2);
        g.fill();

        const starGrad = g.createRadialGradient(-3, -4, 2, 0, 0, it.r);
        starGrad.addColorStop(0, '#ffffff');
        starGrad.addColorStop(0.35, '#fde047');
        starGrad.addColorStop(1, '#f59e0b');
        g.fillStyle = starGrad;
        drawStarPath(g, 0, 0, it.r, it.r * 0.48, 5);
        g.fill();
        g.strokeStyle = '#b45309';
        g.lineWidth = 2.4;
        g.stroke();

        // かわいい目
        g.fillStyle = '#78350f';
        g.fillRect(-4, -3, 2.5, 5);
        g.fillRect(2, -3, 2.5, 5);
      }
      g.restore();
    }
  }

  function drawGround() {
    g.save();
    // 砂・土ベース
    const earthGrad = g.createLinearGradient(0, GROUND_Y, 0, LOGICAL_H);
    earthGrad.addColorStop(0, '#fcd34d');
    earthGrad.addColorStop(1, '#f59e0b');
    g.fillStyle = earthGrad;
    g.fillRect(0, GROUND_Y, LOGICAL_W, GROUND_H);

    // 明るい緑の芝生トップ
    g.fillStyle = '#22c55e';
    g.fillRect(0, GROUND_Y, LOGICAL_W, 18);

    // スクロールする斜め芝生ストライプ
    g.fillStyle = '#4ade80';
    for (let x = -48 + (48 - groundOffset); x < LOGICAL_W + 48; x += 24) {
      g.beginPath();
      g.moveTo(x, GROUND_Y + 2);
      g.lineTo(x + 12, GROUND_Y + 2);
      g.lineTo(x + 4, GROUND_Y + 16);
      g.lineTo(x - 8, GROUND_Y + 16);
      g.closePath();
      g.fill();
    }

    // 芝生の上下境界ライン
    g.fillStyle = '#ffffff';
    g.fillRect(0, GROUND_Y, LOGICAL_W, 2.5);
    g.fillStyle = '#15803d';
    g.fillRect(0, GROUND_Y + 18, LOGICAL_W, 3);
    g.restore();
  }

  function drawBird() {
    const isStar = bird.starTimer > 0;
    const isGraceBlink = bird.graceTimer > 0 && Math.floor(elapsed * 20) % 2 === 0;

    // 飛行トレイル
    for (let i = 0; i < bird.trail.length; i++) {
      const pt = bird.trail[i];
      const ratio = (i + 1) / (bird.trail.length + 1);
      g.save();
      g.globalAlpha = ratio * (pt.star ? 0.55 : 0.28);
      if (pt.star) {
        const hue = (elapsed * 320 + i * 28) % 360;
        g.fillStyle = `hsl(${hue}, 92%, 62%)`;
      } else {
        g.fillStyle = '#ffffff';
      }
      g.beginPath();
      g.arc(pt.x, pt.y, BIRD_VISUAL_R * ratio * 0.72, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    if (isGraceBlink) return;

    g.save();
    g.translate(bird.x, bird.y);

    // 無敵スターオーラ
    if (isStar) {
      const warnBlink = bird.starTimer < 1.0 && Math.floor(elapsed * 16) % 2 === 0;
      if (!warnBlink) {
        const auraGrad = g.createRadialGradient(0, 0, 10, 0, 0, 34);
        auraGrad.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
        auraGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.25)');
        auraGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        g.fillStyle = auraGrad;
        g.beginPath();
        g.arc(0, 0, 34, 0, Math.PI * 2);
        g.fill();
      }
    }

    g.rotate(bird.rot);
    g.scale(bird.scaleX, bird.scaleY);

    // 尾羽
    g.fillStyle = '#0284c7';
    g.beginPath();
    g.moveTo(-14, -2);
    g.lineTo(-26, -8);
    g.lineTo(-22, 0);
    g.lineTo(-26, 7);
    g.lineTo(-14, 5);
    g.closePath();
    g.fill();
    g.strokeStyle = '#0369a1';
    g.lineWidth = 2;
    g.stroke();

    // まるっと可愛い青い小鳥の体
    const bodyGrad = g.createRadialGradient(-4, -6, 3, 0, 0, BIRD_VISUAL_R + 2);
    bodyGrad.addColorStop(0, isStar ? '#fef08a' : '#7dd3fc');
    bodyGrad.addColorStop(0.55, isStar ? '#38bdf8' : '#0ea5e9');
    bodyGrad.addColorStop(1, '#0284c7');
    g.fillStyle = bodyGrad;
    g.beginPath();
    g.ellipse(0, 0, BIRD_VISUAL_R + 1.5, BIRD_VISUAL_R - 1, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#0369a1';
    g.lineWidth = 2.6;
    g.stroke();

    // クリームホワイトのお腹
    g.fillStyle = '#f0f9ff';
    g.beginPath();
    g.ellipse(2, 7, 11, 7.5, -0.1, 0, Math.PI * 2);
    g.fill();

    // ほっぺ
    g.fillStyle = 'rgba(251, 113, 133, 0.65)';
    g.beginPath();
    g.ellipse(5, 3, 4.2, 2.8, 0, 0, Math.PI * 2);
    g.fill();

    // 大きな目（クラッシュ時は × ×、無敵時はキラキラ）
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(7.5, -5, 6.2, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#0369a1';
    g.lineWidth = 1.8;
    g.stroke();

    if (state === 'dying' || state === 'gameover') {
      g.strokeStyle = '#0f172a';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(5, -7.5);
      g.lineTo(10, -2.5);
      g.moveTo(10, -7.5);
      g.lineTo(5, -2.5);
      g.stroke();
    } else {
      g.fillStyle = '#0f172a';
      g.beginPath();
      g.arc(9.2, -5, 2.8, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(10.2, -6.2, 1.1, 0, Math.PI * 2);
      g.fill();
    }

    // くちばし
    g.fillStyle = '#fbbf24';
    g.beginPath();
    g.moveTo(13, -2);
    g.quadraticCurveTo(25, 0, 23, 3.5);
    g.lineTo(13, 4);
    g.closePath();
    g.fill();
    g.strokeStyle = '#b45309';
    g.lineWidth = 1.8;
    g.stroke();

    g.fillStyle = '#f59e0b';
    g.beginPath();
    g.moveTo(13, 4);
    g.lineTo(21, 4.2);
    g.quadraticCurveTo(19, 8.5, 13, 7);
    g.closePath();
    g.fill();
    g.stroke();

    // パタパタ動く羽
    const wingY = Math.sin(bird.wingPhase) * 6;
    const wingRot = Math.sin(bird.wingPhase) * 0.45 - 0.15;
    g.save();
    g.translate(-5, 1 + wingY * 0.25);
    g.rotate(wingRot);
    g.fillStyle = '#bae6fd';
    g.beginPath();
    g.ellipse(0, 2, 9.5, 6.2, 0.2, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#0284c7';
    g.lineWidth = 2;
    g.stroke();
    g.restore();

    g.restore();
  }

  function drawCanvasOverlays() {
    // パーティクル
    for (const p of particles) {
      g.save();
      g.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.color;
      if (p.shape === 'rect') {
        g.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
      } else {
        g.beginPath();
        g.arc(0, 0, p.r, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }

    // フローティングテキスト
    for (const ft of floatTexts) {
      g.save();
      g.globalAlpha = clamp(ft.life / ft.maxLife, 0, 1);
      g.font = `900 ${ft.size}px system-ui, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = 4.5;
      g.strokeStyle = '#ffffff';
      g.strokeText(ft.text, ft.x, ft.y);
      g.fillStyle = ft.color;
      g.fillText(ft.text, ft.x, ft.y);
      g.restore();
    }

    // プレイ中の大きな通過カウンター（上部中央）
    if (state === 'playing') {
      g.save();
      g.font = '900 44px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.lineWidth = 7;
      g.strokeStyle = 'rgba(15, 23, 42, 0.28)';
      g.strokeText(String(pipesPassed), LOGICAL_W * 0.5, 16);
      g.lineWidth = 5;
      g.strokeStyle = '#0369a1';
      g.strokeText(String(pipesPassed), LOGICAL_W * 0.5, 16);
      g.fillStyle = '#ffffff';
      g.fillText(String(pipesPassed), LOGICAL_W * 0.5, 16);
      g.restore();
    }

    // 無敵スター フィーバーゲージ
    if (bird.starTimer > 0 && state === 'playing') {
      const ratio = clamp(bird.starTimer / STAR_DURATION, 0, 1);
      const barW = 210;
      const barH = 24;
      const bx = (LOGICAL_W - barW) * 0.5;
      const by = 72;

      g.save();
      drawRoundedRect(g, bx, by, barW, barH, 12);
      g.fillStyle = 'rgba(255, 255, 255, 0.92)';
      g.fill();
      g.strokeStyle = '#f59e0b';
      g.lineWidth = 2.5;
      g.stroke();

      drawRoundedRect(g, bx + 4, by + 4, Math.max(8, (barW - 8) * ratio), barH - 8, 8);
      const barGrad = g.createLinearGradient(bx, 0, bx + barW, 0);
      barGrad.addColorStop(0, '#f59e0b');
      barGrad.addColorStop(0.5, '#fde047');
      barGrad.addColorStop(1, '#fb7185');
      g.fillStyle = barGrad;
      g.fill();

      g.font = '900 12px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#78350f';
      g.fillText(`⭐ FEVER! ${bird.starTimer.toFixed(1)}s`, LOGICAL_W * 0.5, by + barH * 0.5 + 0.5);
      g.restore();
    }

    // 空チェンジバナー
    if (skyBannerTimer > 0 && state === 'playing') {
      g.save();
      g.globalAlpha = clamp(skyBannerTimer, 0, 1);
      drawRoundedRect(g, LOGICAL_W * 0.5 - 125, 106, 250, 36, 18);
      g.fillStyle = 'rgba(255, 255, 255, 0.94)';
      g.fill();
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 2.5;
      g.stroke();
      g.fillStyle = '#0369a1';
      g.font = '900 15px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(skyBannerText, LOGICAL_W * 0.5, 124);
      g.restore();
    }

    // ヒット時の白フラッシュ
    if (flashAlpha > 0) {
      g.save();
      g.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
      g.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      g.restore();
    }
  }

  function render() {
    g.save();
    g.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);

    if (shakeTimer > 0) {
      const mag = shakeAmp * (shakeTimer / 0.28);
      g.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    drawSky();
    drawPipes();
    drawItems();
    drawGround();
    drawBird();
    drawCanvasOverlays();

    g.restore();
  }

  // メインループ
  let rafId = 0;
  let lastTs = performance.now();
  let destroyed = false;

  function loop(ts) {
    if (destroyed) return;
    rafId = requestAnimationFrame(loop);
    const dt = Math.min(0.033, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    render();
  }

  resetAndStart();
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      ac.abort();
      resizeObserver.disconnect();
      if (typeof unsubscribeInput === 'function') unsubscribeInput();
      sound.stopBgm();
      if (styleEl && styleEl.parentNode) {
        styleEl.parentNode.removeChild(styleEl);
      }
      container.innerHTML = '';
    },
  };
}
