/**
 * ブレイク・バウンド∞（ボール大増殖ブロック崩し）
 * HackerGames 共通技術規約準拠（明るく爽やかポップ路線・外部ライブラリ依存なし）
 */

export const meta = {
  id: 'breakout-burst',
  title: 'ブレイク・バウンド∞',
  subtitle: 'ボールが3倍×3倍で大増殖！画面中のブロックが一瞬で溶ける超爽快ブロック崩し',
  category: 'arcade',
  grade: ['all'],
  playTime: 'short',
  tags: ['アクション', 'ブロック崩し', '大増殖', '爽快コンボ'],
  controls: 'スライド・マウス / ←→・AD・Space',
  accent: '#f97316',
  emoji: '💥',
  concierge: {
    isStudy: false,
    isAction: true,
    isThinking: false,
    isQuick: true,
  },
};

const GAME_ID = 'breakout-burst';
const LOGICAL_W = 540;
const LOGICAL_H = 720;
const MAX_BALLS = 20;
const MAX_LIVES = 3;
const PADDLE_BASE_W = 92;
const PADDLE_WIDE_W = 132;
const PADDLE_MINI_W = 62;
const PADDLE_H = 16;
const PADDLE_Y = LOGICAL_H - 54;
const BALL_R = 7.5;
const BASE_BALL_SPEED = 450;
const MAX_BALL_SPEED = 660;
const COMBO_WINDOW = 1.6;
const MAX_ACTIVE_CAPSULES = 2;
const CAPSULE_COOLDOWN = 1.8;

const BLOCK_PALETTE = [
  { fill: '#fb7185', shade: '#e11d48', light: '#ffe4e6' }, // ストロベリー
  { fill: '#fb923c', shade: '#ea580c', light: '#ffedd5' }, // マンゴー
  { fill: '#facc15', shade: '#ca8a04', light: '#fef9c3' }, // レモン
  { fill: '#34d399', shade: '#059669', light: '#d1fae5' }, // メロン
  { fill: '#38bdf8', shade: '#0284c7', light: '#e0f2fe' }, // ソーダ
  { fill: '#a78bfa', shade: '#7c3aed', light: '#ede9fe' }, // グレープ
];

const CAPSULE_TYPES = {
  multi: {
    label: '+2 BALL',
    short: '+2',
    bg: '#f97316',
    border: '#fff7ed',
    glow: 'rgba(249, 115, 22, 0.35)',
  },
  wide: {
    label: 'WIDE',
    short: 'WIDE',
    bg: '#10b981',
    border: '#ecfdf5',
    glow: 'rgba(16, 185, 129, 0.35)',
  },
  fire: {
    label: 'FIRE',
    short: 'FIRE',
    bg: '#ef4444',
    border: '#fef2f2',
    glow: 'rgba(239, 68, 68, 0.35)',
  },
  mini: {
    label: 'MINI×2',
    short: '⚠MINI',
    bg: '#7c3aed',
    border: '#f5f3ff',
    glow: 'rgba(124, 58, 237, 0.35)',
  },
  life: {
    label: '+1 UP',
    short: '♥UP',
    bg: '#ec4899',
    border: '#fdf2f8',
    glow: 'rgba(236, 72, 153, 0.35)',
  },
};

// ステージパターン（文字: '.'=空, '1'..'6'=通常カラー, 'H'=ハード(HP2), 'G'=超ハード(HP3), 'L'=ラッキー(確定カプセル), 'B'=ボム(周囲爆破)）
const STAGE_PATTERNS = [
  {
    name: 'レインボーウェーブ',
    rows: [
      '1111L1111',
      '222222222',
      '33B333B33',
      '44H444H44',
      '5555L5555',
      '666666666',
    ],
  },
  {
    name: 'スマイルポップ',
    rows: [
      '..33333..',
      '.33H3H33.',
      '33L333333',
      '3333H3333',
      '3233B3323',
      '.3222223.',
      '..33H33..',
    ],
  },
  {
    name: 'キャンディダイヤ',
    rows: [
      '....1....',
      '...2L2...',
      '..33H33..',
      '.44HBH44.',
      '..55H55..',
      '...666...',
      '....H....',
    ],
  },
  {
    name: 'ツインタワー',
    rows: [
      '111...111',
      '2H2...2L2',
      '3H3.B.3H3',
      '444...444',
      '5B5.H.5B5',
      '666...666',
      'HHH...HHH',
    ],
  },
  {
    name: 'ハート＆スター',
    rows: [
      '.11...11.',
      '11H1.1L11',
      '1222B2221',
      '123H3H321',
      '.1244421.',
      '..12521..',
      '...1G1...',
    ],
  },
  {
    name: 'フルーツフェス',
    rows: [
      'G.H.G.L.G',
      '.1234561.',
      '2.B.H.B.2',
      '.345H543.',
      '4.H.B.H.4',
      '.5612345.',
      'H.6.G.6.H',
    ],
  },
];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function getRank(score) {
  if (score >= 30000) return { grade: 'S', color: '#f97316', bg: '#fff7ed', label: 'バウンド神' };
  if (score >= 15000) return { grade: 'A', color: '#0ea5e9', bg: '#f0f9ff', label: 'ブレイク名人' };
  if (score >= 6000) return { grade: 'B', color: '#10b981', bg: '#ecfdf5', label: 'コンボ職人' };
  return { grade: 'C', color: '#8b5cf6', bg: '#f5f3ff', label: 'ルーキー' };
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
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
    getMode: () => (window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'keyboard'),
    onModeChange: () => () => {},
  };
  const onExit = typeof ctx.onExit === 'function' ? ctx.onExit : null;

  const ac = new AbortController();
  const { signal } = ac;

  // スコープ付きスタイル注入（明るく爽やかポップデザイン）
  const styleId = 'hg-breakout-burst-styles';
  let styleEl = document.getElementById(styleId);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    styleEl.textContent = `
      .bb-root {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 440px;
        display: flex;
        flex-direction: column;
        background: linear-gradient(160deg, #f0f9ff 0%, #e0f2fe 52%, #fff7ed 100%);
        color: #0f172a;
        font-family: 'Hiragino Maru Gothic ProN', 'Rounded Mplus 1c', system-ui, -apple-system, 'Segoe UI', sans-serif;
        overflow: hidden;
        user-select: none;
        -webkit-user-select: none;
        touch-action: none;
      }
      .bb-hud {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        background: rgba(255, 255, 255, 0.92);
        backdrop-filter: blur(8px);
        border-bottom: 2px solid #bae6fd;
        box-shadow: 0 2px 10px rgba(14, 165, 233, 0.08);
        z-index: 5;
        font-variant-numeric: tabular-nums;
      }
      .bb-hud-group {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
        flex-wrap: wrap;
      }
      .bb-stat {
        display: flex;
        flex-direction: column;
        line-height: 1.1;
      }
      .bb-stat-label {
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.06em;
        color: #64748b;
      }
      .bb-stat-val {
        font-size: 16px;
        font-weight: 900;
        color: #0f172a;
      }
      .bb-stat-val.accent {
        color: #ea580c;
      }
      .bb-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 900;
        background: #fff7ed;
        color: #ea580c;
        border: 2px solid #fed7aa;
        transition: transform 0.14s ease;
      }
      .bb-pill.pop {
        transform: scale(1.16);
        background: #ffedd5;
        border-color: #fb923c;
      }
      .bb-lives {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        font-size: 15px;
      }
      .bb-icon-btn {
        appearance: none;
        border: 2px solid #e2e8f0;
        background: #ffffff;
        color: #334155;
        border-radius: 10px;
        padding: 5px 9px;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        transition: transform 0.12s ease, background 0.12s ease, border-color 0.12s ease;
      }
      .bb-icon-btn:hover {
        background: #f8fafc;
        border-color: #38bdf8;
      }
      .bb-icon-btn:active {
        transform: scale(0.94);
      }
      .bb-stage-wrap {
        position: relative;
        flex: 1 1 auto;
        width: 100%;
        min-height: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 8px;
        box-sizing: border-box;
      }
      .bb-canvas-shell {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .bb-canvas {
        display: block;
        border-radius: 20px;
        background: #ffffff;
        box-shadow: 0 12px 32px rgba(14, 165, 233, 0.16), 0 0 0 3px #ffffff, 0 0 0 5px #bae6fd;
        touch-action: none;
        cursor: pointer;
      }
      .bb-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(240, 249, 255, 0.78);
        backdrop-filter: blur(6px);
        z-index: 10;
        transition: opacity 0.2s ease;
      }
      .bb-overlay.hidden {
        opacity: 0;
        pointer-events: none;
      }
      .bb-card {
        width: 100%;
        max-width: 380px;
        background: #ffffff;
        border-radius: 24px;
        border: 3px solid #bae6fd;
        box-shadow: 0 16px 40px rgba(14, 165, 233, 0.18);
        padding: 22px 20px;
        text-align: center;
        color: #0f172a;
      }
      .bb-badge-row {
        display: flex;
        justify-content: center;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 10px;
      }
      .bb-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
      }
      .bb-chip.multi { background: #fff7ed; color: #ea580c; border: 1.5px solid #fdba74; }
      .bb-chip.wide { background: #ecfdf5; color: #059669; border: 1.5px solid #6ee7b7; }
      .bb-chip.fire { background: #fef2f2; color: #dc2626; border: 1.5px solid #fca5a5; }
      .bb-title {
        margin: 0 0 6px;
        font-size: 26px;
        font-weight: 900;
        letter-spacing: -0.02em;
        background: linear-gradient(90deg, #f97316, #ec4899, #0ea5e9);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .bb-sub {
        margin: 0 0 14px;
        font-size: 13px;
        font-weight: 600;
        color: #475569;
        line-height: 1.5;
      }
      .bb-help-box {
        background: #f8fafc;
        border: 1.5px solid #e2e8f0;
        border-radius: 14px;
        padding: 10px 12px;
        margin-bottom: 16px;
        text-align: left;
        font-size: 12px;
        color: #334155;
        line-height: 1.55;
      }
      .bb-help-box b {
        color: #0f172a;
      }
      .bb-btn {
        appearance: none;
        width: 100%;
        border: none;
        border-radius: 14px;
        padding: 13px 16px;
        font-size: 16px;
        font-weight: 900;
        cursor: pointer;
        transition: transform 0.12s ease, box-shadow 0.12s ease, filter 0.12s ease;
      }
      .bb-btn-primary {
        background: linear-gradient(135deg, #f97316 0%, #fb7185 100%);
        color: #ffffff;
        box-shadow: 0 6px 16px rgba(249, 115, 22, 0.35);
      }
      .bb-btn-primary:hover {
        filter: brightness(1.04);
      }
      .bb-btn-primary:active {
        transform: translateY(2px) scale(0.98);
      }
      .bb-btn-secondary {
        background: #f1f5f9;
        color: #0f172a;
        border: 2px solid #cbd5e1;
        margin-top: 8px;
        font-size: 14px;
        padding: 10px 14px;
      }
      .bb-btn-secondary:hover {
        background: #e2e8f0;
      }
      .bb-btn-discord {
        background: #5865F2;
        color: #ffffff;
        box-shadow: 0 5px 14px rgba(88, 101, 242, 0.3);
        margin-top: 8px;
        font-size: 14px;
        padding: 11px 14px;
      }
      .bb-btn-discord:hover {
        filter: brightness(1.06);
      }
      .bb-rank-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 72px;
        height: 72px;
        border-radius: 20px;
        font-size: 38px;
        font-weight: 900;
        margin: 0 auto 6px;
        border: 3px solid currentColor;
        box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08);
      }
      .bb-new-record {
        display: inline-block;
        padding: 3px 10px;
        border-radius: 999px;
        background: #fef08a;
        color: #a16207;
        font-size: 11px;
        font-weight: 900;
        margin-bottom: 8px;
        border: 1.5px solid #facc15;
      }
      .bb-result-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
        margin: 12px 0 14px;
      }
      .bb-result-item {
        background: #f8fafc;
        border: 1.5px solid #e2e8f0;
        border-radius: 12px;
        padding: 8px;
      }
      .bb-result-item .lbl {
        font-size: 10px;
        font-weight: 800;
        color: #64748b;
      }
      .bb-result-item .val {
        font-size: 18px;
        font-weight: 900;
        color: #0f172a;
      }
      .bb-toast {
        margin-top: 6px;
        font-size: 12px;
        font-weight: 800;
        color: #059669;
        min-height: 16px;
      }
      @media (max-width: 520px) {
        .bb-hud { padding: 6px 8px; gap: 6px; }
        .bb-stat-val { font-size: 14px; }
        .bb-pill { padding: 3px 8px; font-size: 11px; }
        .bb-stage-wrap { padding: 4px; }
      }
    `;
    document.head.appendChild(styleEl);
  }

  // DOM構築
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'bb-root';

  const bestInitial = scoreApi.getBest(GAME_ID) || 0;
  const seasonInfo = scoreApi.getSeasonInfo ? scoreApi.getSeasonInfo() : { label: '今月' };

  root.innerHTML = `
    <div class="bb-hud">
      <div class="bb-hud-group">
        <div class="bb-stat">
          <span class="bb-stat-label">STAGE</span>
          <span class="bb-stat-val" data-el="stage">1</span>
        </div>
        <div class="bb-stat">
          <span class="bb-stat-label">SCORE</span>
          <span class="bb-stat-val accent" data-el="score">0</span>
        </div>
        <div class="bb-stat">
          <span class="bb-stat-label">BEST (${seasonInfo.label || '今月'})</span>
          <span class="bb-stat-val" data-el="best">${bestInitial.toLocaleString()}</span>
        </div>
      </div>
      <div class="bb-hud-group">
        <span class="bb-pill" data-el="balls-pill">⚾ <span data-el="balls">1</span></span>
        <span class="bb-lives" data-el="lives">❤️❤️❤️</span>
        <button type="button" class="bb-icon-btn" data-el="mute-btn" title="サウンド切替">🔊</button>
        <button type="button" class="bb-icon-btn" data-el="pause-btn" title="一時停止">⏸</button>
      </div>
    </div>
    <div class="bb-stage-wrap">
      <div class="bb-canvas-shell" data-el="canvas-shell">
        <canvas class="bb-canvas" data-el="canvas"></canvas>
      </div>
      <div class="bb-overlay" data-el="overlay">
        <div class="bb-card" data-el="card"></div>
      </div>
    </div>
  `;
  container.appendChild(root);

  const $stage = root.querySelector('[data-el="stage"]');
  const $score = root.querySelector('[data-el="score"]');
  const $best = root.querySelector('[data-el="best"]');
  const $ballsPill = root.querySelector('[data-el="balls-pill"]');
  const $balls = root.querySelector('[data-el="balls"]');
  const $lives = root.querySelector('[data-el="lives"]');
  const $muteBtn = root.querySelector('[data-el="mute-btn"]');
  const $pauseBtn = root.querySelector('[data-el="pause-btn"]');
  const $shell = root.querySelector('[data-el="canvas-shell"]');
  const canvas = root.querySelector('[data-el="canvas"]');
  const g = canvas.getContext('2d');
  const $overlay = root.querySelector('[data-el="overlay"]');
  const $card = root.querySelector('[data-el="card"]');

  // 背景の淡いポップ図形（浮遊ドット・リング）
  const bgShapes = Array.from({ length: 16 }, () => ({
    x: rand(20, LOGICAL_W - 20),
    y: rand(20, LOGICAL_H - 20),
    r: rand(12, 34),
    vy: rand(-14, -5),
    color: BLOCK_PALETTE[Math.floor(Math.random() * BLOCK_PALETTE.length)].fill,
    ring: Math.random() > 0.5,
  }));

  // ゲーム状態
  let state = 'title'; // 'title' | 'ready' | 'playing' | 'stageClear' | 'paused' | 'gameover'
  let stageNum = 1;
  let score = 0;
  let bestScore = bestInitial;
  let lives = MAX_LIVES;
  let combo = 0;
  let comboTimer = 0;
  let maxCombo = 0;
  let maxBallsReached = 1;
  let totalBlocksBroken = 0;
  let stageClearTimer = 0;
  let stageBannerText = '';
  let stageBannerTimer = 0;

  // パワーアップ残り時間＆カプセルドロップクールダウン
  let wideTimer = 0;
  let fireTimer = 0;
  let miniTimer = 0;
  let capsuleCooldown = 0;

  // パドル
  const paddle = {
    x: LOGICAL_W * 0.5,
    w: PADDLE_BASE_W,
    targetW: PADDLE_BASE_W,
    bounceOffset: 0,
  };

  // エンティティ
  let balls = [];
  let blocks = [];
  let capsules = [];
  let particles = [];
  let floatTexts = [];
  let shockwaves = [];

  // シェイク・サウンドスロットル
  let shakeTime = 0;
  let shakeMag = 0;
  let lastHitSoundAt = 0;
  let pillPopTimer = 0;

  // 入力状態
  const keys = { left: false, right: false };
  let activePointerId = null;
  let pointerStartX = 0;
  let pointerStartY = 0;
  let pointerLastX = 0;
  let pointerMoved = false;
  let pointerDirectMode = false;
  let inputMode = inputApi.getMode();
  const unsubscribeInput = inputApi.onModeChange((mode) => {
    inputMode = mode;
  });

  // 描画サイズ調整（ResizeObserver）
  let canvasScale = 1;
  function resizeCanvas() {
    const rect = $shell.getBoundingClientRect();
    const availW = Math.max(240, rect.width - 8);
    const availH = Math.max(300, rect.height - 8);
    const scale = Math.min(availW / LOGICAL_W, availH / LOGICAL_H);
    const cssW = Math.floor(LOGICAL_W * scale);
    const cssH = Math.floor(LOGICAL_H * scale);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvasScale = scale;
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    g.setTransform((cssW * dpr) / LOGICAL_W, 0, 0, (cssH * dpr) / LOGICAL_H, 0, 0);
  }

  const resizeObserver = new ResizeObserver(() => resizeCanvas());
  resizeObserver.observe($shell);
  resizeCanvas();

  function updateMuteIcon() {
    $muteBtn.textContent = sound.isMuted() ? '🔇' : '🔊';
  }
  updateMuteIcon();

  function updateHud() {
    $stage.textContent = String(stageNum);
    $score.textContent = Math.floor(score).toLocaleString();
    $best.textContent = Math.floor(bestScore).toLocaleString();
    $balls.textContent = String(balls.length);
    $lives.textContent = '❤️'.repeat(Math.max(0, lives)) + '🤍'.repeat(Math.max(0, MAX_LIVES - lives));
  }

  function popBallsPill() {
    pillPopTimer = 0.22;
    $ballsPill.classList.add('pop');
  }

  function playHitThrottled() {
    const now = performance.now();
    if (now - lastHitSoundAt >= 48) {
      lastHitSoundAt = now;
      sound.play('hit');
    }
  }

  function addShake(mag, duration = 0.16) {
    shakeMag = Math.max(shakeMag, mag);
    shakeTime = Math.max(shakeTime, duration);
  }

  function spawnParticles(x, y, color, count = 8, speedMax = 210) {
    const cap = 160;
    for (let i = 0; i < count; i++) {
      if (particles.length >= cap) particles.shift();
      const ang = rand(0, Math.PI * 2);
      const spd = rand(50, speedMax);
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(10, 60),
        r: rand(3, 6.5),
        color,
        life: rand(0.28, 0.55),
        maxLife: 0.55,
        shape: Math.random() > 0.45 ? 'circle' : 'square',
        rot: rand(0, Math.PI * 2),
        vrot: rand(-8, 8),
      });
    }
  }

  function spawnShockwave(x, y, color, maxR = 72) {
    if (shockwaves.length >= 14) shockwaves.shift();
    shockwaves.push({ x, y, r: 8, maxR, color, life: 0.28, maxLife: 0.28 });
  }

  function spawnFloatText(x, y, text, color = '#ea580c', size = 16) {
    if (floatTexts.length >= 24) floatTexts.shift();
    floatTexts.push({
      x: clamp(x, 48, LOGICAL_W - 48),
      y,
      text,
      color,
      size,
      life: 0.72,
      maxLife: 0.72,
      vy: -56,
    });
  }

  function getStageSpeed() {
    return clamp(BASE_BALL_SPEED + (stageNum - 1) * 18, BASE_BALL_SPEED, MAX_BALL_SPEED - 40);
  }

  function createBallOnPaddle() {
    const spd = getStageSpeed();
    const angle = -Math.PI * 0.5 + rand(-0.24, 0.24);
    return {
      x: paddle.x,
      y: PADDLE_Y - PADDLE_H * 0.5 - BALL_R - 2,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      r: BALL_R,
      stuck: true,
      trail: [],
    };
  }

  function buildStage(num) {
    blocks = [];
    capsules = [];
    const pattern = STAGE_PATTERNS[(num - 1) % STAGE_PATTERNS.length];
    const loopBonus = Math.floor((num - 1) / STAGE_PATTERNS.length);
    const cols = pattern.rows[0].length;
    const marginX = 24;
    const gap = 6;
    const areaW = LOGICAL_W - marginX * 2;
    const bw = (areaW - gap * (cols - 1)) / cols;
    const bh = 28;
    const startY = 74;

    pattern.rows.forEach((rowStr, rIdx) => {
      for (let cIdx = 0; cIdx < cols; cIdx++) {
        const ch = rowStr[cIdx];
        if (!ch || ch === '.') continue;
        const x = marginX + cIdx * (bw + gap);
        const y = startY + rIdx * (bh + gap);

        let kind = 'normal';
        let hp = 1;
        let paletteIdx = (rIdx + cIdx) % BLOCK_PALETTE.length;

        if (ch >= '1' && ch <= '6') {
          paletteIdx = Number(ch) - 1;
          hp = 1 + (loopBonus > 0 && rIdx === 0 ? 1 : 0);
        } else if (ch === 'H') {
          kind = 'hard';
          hp = 2 + Math.min(loopBonus, 1);
          paletteIdx = 4;
        } else if (ch === 'G') {
          kind = 'hard';
          hp = 3;
          paletteIdx = 5;
        } else if (ch === 'L') {
          kind = 'lucky';
          hp = 1;
          paletteIdx = 1;
        } else if (ch === 'B') {
          kind = 'bomb';
          hp = 1;
          paletteIdx = 0;
        }

        blocks.push({
          x,
          y,
          w: bw,
          h: bh,
          hp,
          maxHp: hp,
          kind,
          palette: BLOCK_PALETTE[paletteIdx],
          hitFlash: 0,
        });
      }
    });

    stageBannerText = `STAGE ${num}  ${pattern.name}`;
    stageBannerTimer = 2.0;
  }

  function spawnCapsule(x, y, forceLucky = false) {
    // 画面上の同時落下カプセル数とクールダウンを制限し、希少価値と駆け引きを維持
    const capLimit = forceLucky ? MAX_ACTIVE_CAPSULES + 1 : MAX_ACTIVE_CAPSULES;
    if (capsules.length >= capLimit) return;
    if (!forceLucky && capsuleCooldown > 0) return;

    let type = 'multi';
    const r = Math.random();
    const allowMini = !forceLucky && stageNum >= 2;
    const manyBalls = balls.length >= 10;

    if (forceLucky) {
      if (!manyBalls && r < 0.48) type = 'multi';
      else if (r < 0.76) type = 'wide';
      else type = 'fire';
    } else {
      if (lives < MAX_LIVES && r < 0.04) type = 'life';
      else if (allowMini && r < 0.18) type = 'mini';
      else if (!manyBalls && r < 0.50) type = 'multi';
      else if (r < 0.78) type = 'wide';
      else type = 'fire';
    }

    if (!forceLucky) {
      capsuleCooldown = CAPSULE_COOLDOWN;
    }

    capsules.push({
      x,
      y,
      w: 58,
      h: 22,
      vy: 185,
      type,
      wobble: rand(0, Math.PI * 2),
    });
  }

  function multiplyBalls() {
    if (balls.length >= MAX_BALLS) {
      score += 500;
      spawnFloatText(paddle.x, PADDLE_Y - 38, `MAX ${MAX_BALLS}! +500`, '#f97316', 20);
      addShake(5, 0.16);
      return;
    }

    // 指数暴走を防ぎ、1回の取得で最大+2〜+3球の気持ちいい増加に抑える
    const addBudget = balls.length <= 2 ? 2 : 3;
    const current = balls.slice();
    const added = [];
    for (let i = 0; i < current.length && added.length < addBudget; i++) {
      const b = current[i];
      if (b.stuck) {
        b.stuck = false;
      }
      const speed = Math.hypot(b.vx, b.vy) || getStageSpeed();
      const baseAngle = Math.atan2(b.vy, b.vx);
      const offsets = balls.length === 1 ? [-0.34, 0.34] : [i % 2 === 0 ? -0.32 : 0.32];
      for (const off of offsets) {
        if (balls.length + added.length >= MAX_BALLS || added.length >= addBudget) break;
        const ang = baseAngle + off + rand(-0.08, 0.08);
        let vx = Math.cos(ang) * speed;
        let vy = Math.sin(ang) * speed;
        if (Math.abs(vy) < speed * 0.28) {
          vy = (vy < 0 ? -1 : 1) * speed * 0.32;
          const rem = Math.sqrt(Math.max(1, speed * speed - vy * vy));
          vx = (vx < 0 ? -1 : 1) * rem;
        }
        added.push({
          x: b.x,
          y: b.y,
          vx,
          vy,
          r: BALL_R,
          stuck: false,
          trail: [],
        });
      }
    }
    balls.push(...added);
    maxBallsReached = Math.max(maxBallsReached, balls.length);
    popBallsPill();
    spawnFloatText(paddle.x, PADDLE_Y - 36, `+${added.length} BALL! (${balls.length}個)`, '#ea580c', 18);
    spawnShockwave(paddle.x, PADDLE_Y - 12, '#f97316', 84);
    addShake(4, 0.13);
  }

  function applyCapsule(cap) {
    const info = CAPSULE_TYPES[cap.type];
    spawnParticles(cap.x, cap.y, info.bg, 14, 240);

    if (cap.type === 'multi') {
      sound.play('powerup');
      multiplyBalls();
    } else if (cap.type === 'wide') {
      sound.play('powerup');
      miniTimer = 0;
      wideTimer = Math.min(10, wideTimer + 6.5);
      paddle.targetW = PADDLE_WIDE_W;
      spawnFloatText(paddle.x, PADDLE_Y - 34, 'WIDE PADDLE!', '#059669', 18);
    } else if (cap.type === 'fire') {
      sound.play('powerup');
      fireTimer = Math.min(7, fireTimer + 4.5);
      spawnFloatText(paddle.x, PADDLE_Y - 34, 'FIRE BALL!!', '#dc2626', 19);
      spawnShockwave(paddle.x, PADDLE_Y - 10, '#ef4444', 80);
    } else if (cap.type === 'mini') {
      sound.play('wrong');
      wideTimer = 0;
      miniTimer = Math.min(9, miniTimer + 6.0);
      paddle.targetW = PADDLE_MINI_W;
      spawnFloatText(paddle.x, PADDLE_Y - 34, 'MINI PADDLE! SCORE ×2', '#7c3aed', 17);
      addShake(4, 0.14);
    } else if (cap.type === 'life') {
      sound.play('powerup');
      if (lives < MAX_LIVES) {
        lives += 1;
        spawnFloatText(paddle.x, PADDLE_Y - 34, '+1 LIFE ♥', '#ec4899', 18);
      } else {
        score += 400;
        spawnFloatText(paddle.x, PADDLE_Y - 34, 'LIFE MAX +400', '#ec4899', 17);
      }
    }
    updateHud();
  }

  function destroyBlock(block, fromBomb = false) {
    const idx = blocks.indexOf(block);
    if (idx === -1) return;
    blocks.splice(idx, 1);
    totalBlocksBroken += 1;

    combo += 1;
    comboTimer = COMBO_WINDOW;
    if (combo > maxCombo) maxCombo = combo;

    const mult = Math.min(5, 1 + Math.floor(combo / 6) * 0.5);
    const riskMult = miniTimer > 0 ? 2 : 1;
    const basePts = block.kind === 'hard' ? 180 : block.kind === 'lucky' ? 200 : block.kind === 'bomb' ? 160 : 100;
    const gained = Math.round(basePts * mult * riskMult);
    score += gained;
    if (score > bestScore) bestScore = score;

    const cx = block.x + block.w * 0.5;
    const cy = block.y + block.h * 0.5;

    spawnParticles(cx, cy, block.palette.fill, fromBomb ? 12 : 9, fromBomb ? 260 : 200);
    if (combo >= 5 && combo % 5 === 0) {
      spawnFloatText(cx, cy - 8, `${combo} COMBO! +${gained}`, '#f97316', 16);
    } else if (gained >= 200 || block.kind !== 'normal') {
      spawnFloatText(cx, cy - 4, `+${gained}`, block.palette.shade, 14);
    }

    // カプセルドロップ判定（希少価値と狙う楽しさを両立）
    if (block.kind === 'lucky') {
      spawnCapsule(cx, cy, true);
    } else if (block.kind === 'hard') {
      if (Math.random() < (fromBomb ? 0.08 : 0.16)) spawnCapsule(cx, cy, false);
    } else if (Math.random() < (fromBomb ? 0.03 : 0.06)) {
      spawnCapsule(cx, cy, false);
    }

    // ボム連鎖爆破
    if (block.kind === 'bomb') {
      addShake(8, 0.24);
      spawnShockwave(cx, cy, '#fb7185', 110);
      spawnFloatText(cx, cy - 14, 'BOOM!!', '#e11d48', 20);
      const radius = 96;
      const nearby = blocks.filter((other) => {
        const ox = other.x + other.w * 0.5;
        const oy = other.y + other.h * 0.5;
        return Math.hypot(ox - cx, oy - cy) <= radius;
      });
      nearby.forEach((other) => destroyBlock(other, true));
    }

    playHitThrottled();
  }

  function handleBlockHit(block, isFire) {
    if (isFire) {
      destroyBlock(block);
      return;
    }
    block.hp -= 1;
    block.hitFlash = 0.14;
    if (block.hp <= 0) {
      destroyBlock(block);
    } else {
      score += 35;
      spawnParticles(block.x + block.w * 0.5, block.y + block.h * 0.5, '#ffffff', 5, 130);
      playHitThrottled();
    }
  }

  function launchStuckBalls() {
    let launched = false;
    for (const b of balls) {
      if (b.stuck) {
        b.stuck = false;
        const spd = getStageSpeed();
        const angle = -Math.PI * 0.5 + rand(-0.22, 0.22);
        b.vx = Math.cos(angle) * spd;
        b.vy = Math.sin(angle) * spd;
        launched = true;
      }
    }
    if (launched) {
      state = 'playing';
      sound.play('drop');
    }
  }

  function startNewGame() {
    stageNum = 1;
    score = 0;
    lives = MAX_LIVES;
    combo = 0;
    comboTimer = 0;
    maxCombo = 0;
    maxBallsReached = 1;
    totalBlocksBroken = 0;
    wideTimer = 0;
    fireTimer = 0;
    miniTimer = 0;
    capsuleCooldown = 0;
    paddle.x = LOGICAL_W * 0.5;
    paddle.w = PADDLE_BASE_W;
    paddle.targetW = PADDLE_BASE_W;
    particles = [];
    floatTexts = [];
    shockwaves = [];

    buildStage(stageNum);
    balls = [createBallOnPaddle()];
    state = 'ready';
    hideOverlay();
    updateHud();
    sound.play('click');
    sound.startBgm('retro');
  }

  function triggerStageClear() {
    state = 'stageClear';
    stageClearTimer = 1.9;
    const bonus = 1000 + stageNum * 500 + balls.length * 40;
    score += bonus;
    if (score > bestScore) bestScore = score;
    sound.play('win');
    addShake(6, 0.25);

    // 祝福の紙吹雪パーティクル
    for (let i = 0; i < 42; i++) {
      const pal = BLOCK_PALETTE[i % BLOCK_PALETTE.length];
      spawnParticles(rand(60, LOGICAL_W - 60), rand(140, 320), pal.fill, 2, 260);
    }
    spawnFloatText(LOGICAL_W * 0.5, LOGICAL_H * 0.42, `STAGE CLEAR! +${bonus.toLocaleString()}`, '#0284c7', 22);
    updateHud();
  }

  function advanceNextStage() {
    stageNum += 1;
    wideTimer = 0;
    fireTimer = 0;
    miniTimer = 0;
    capsuleCooldown = 0;
    paddle.targetW = PADDLE_BASE_W;
    buildStage(stageNum);
    balls = [createBallOnPaddle()];
    state = 'ready';
    updateHud();
  }

  function triggerGameOver() {
    state = 'gameover';
    sound.stopBgm();
    const res = scoreApi.submit(GAME_ID, Math.floor(score));
    bestScore = Math.max(bestScore, res.best || 0);
    updateHud();

    const rank = getRank(score);
    if (res.isNewRecord || rank.grade === 'S' || rank.grade === 'A') {
      sound.play('fanfare');
    } else {
      sound.play('lose');
    }
    showResultOverlay(rank, res.isNewRecord);
  }

  function showOverlay() {
    $overlay.classList.remove('hidden');
  }

  function hideOverlay() {
    $overlay.classList.add('hidden');
  }

  function showTitleOverlay() {
    state = 'title';
    const isTouch = inputMode === 'touch';
    $card.innerHTML = `
      <div class="bb-badge-row">
        <span class="bb-chip multi">+2 ボール増殖</span>
        <span class="bb-chip wide">WIDE パドル拡大</span>
        <span class="bb-chip fire">FIRE 貫通炎</span>
      </div>
      <h1 class="bb-title">💥 ブレイク・バウンド∞</h1>
      <p class="bb-sub">カプセルを狙ってボールを最大20個まで増殖＆維持！<br>危険な「⚠MINI」は避けるか、あえて取ってスコア2倍を狙え！</p>
      <div class="bb-help-box">
        <div>📱 <b>スマホ / タブレット</b>：画面のどこでも左右スライドで移動・タップで発射</div>
        <div>💻 <b>PC</b>：マウス移動 または <b>←→ / A・D</b> で移動・<b>Space / クリック</b>で発射</div>
        <div>🌟 <b>★ブロック</b>はカプセル確定、<b>💣ボム</b>は周囲をまとめて大爆破！</div>
      </div>
      <button type="button" class="bb-btn bb-btn-primary" data-action="start">
        ${isTouch ? 'タップしてスタート！' : 'ゲームスタート！'}
      </button>
      ${onExit ? '<button type="button" class="bb-btn bb-btn-secondary" data-action="exit">ポータルにもどる</button>' : ''}
    `;
    showOverlay();
  }

  function showPauseOverlay() {
    $card.innerHTML = `
      <h2 class="bb-title" style="font-size:22px;">⏸ いちじていし</h2>
      <p class="bb-sub">STAGE ${stageNum} / SCORE ${Math.floor(score).toLocaleString()}</p>
      <button type="button" class="bb-btn bb-btn-primary" data-action="resume">つづける</button>
      <button type="button" class="bb-btn bb-btn-secondary" data-action="restart">さいしょからやり直す</button>
      ${onExit ? '<button type="button" class="bb-btn bb-btn-secondary" data-action="exit">ポータルにもどる</button>' : ''}
    `;
    showOverlay();
  }

  function showResultOverlay(rank, isNewRecord) {
    $card.innerHTML = `
      ${isNewRecord ? '<div class="bb-new-record">🏆 今月のNEW RECORD!!</div>' : ''}
      <div class="bb-rank-badge" style="color:${rank.color};background:${rank.bg};">${rank.grade}</div>
      <div style="font-size:13px;font-weight:900;color:${rank.color};margin-bottom:4px;">${rank.label}</div>
      <h2 class="bb-title" style="font-size:24px;margin-bottom:2px;">${Math.floor(score).toLocaleString()} pts</h2>
      <div class="bb-result-grid">
        <div class="bb-result-item">
          <div class="lbl">到達ステージ</div>
          <div class="val">STAGE ${stageNum}</div>
        </div>
        <div class="bb-result-item">
          <div class="lbl">最大ボール数</div>
          <div class="val">${maxBallsReached} 個</div>
        </div>
        <div class="bb-result-item">
          <div class="lbl">最大コンボ</div>
          <div class="val">${maxCombo} HIT</div>
        </div>
        <div class="bb-result-item">
          <div class="lbl">今月ベスト</div>
          <div class="val">${Math.floor(bestScore).toLocaleString()}</div>
        </div>
      </div>
      <button type="button" class="bb-btn bb-btn-primary" data-action="restart">もういちど遊ぶ！</button>
      <button type="button" class="bb-btn bb-btn-discord" data-action="share">📋 結果をDiscord用にコピー</button>
      ${onExit ? '<button type="button" class="bb-btn bb-btn-secondary" data-action="exit">ポータルにもどる</button>' : ''}
      <div class="bb-toast" data-el="toast"></div>
    `;
    showOverlay();
  }

  // ボタン操作
  $card.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    if (action === 'start' || action === 'restart') {
      startNewGame();
    } else if (action === 'resume') {
      state = balls.some((b) => b.stuck) ? 'ready' : 'playing';
      hideOverlay();
      sound.play('click');
    } else if (action === 'exit' && onExit) {
      sound.stopBgm();
      onExit();
    } else if (action === 'share') {
      const rank = getRank(score);
      const ok = await shareApi.copyResult({
        gameTitle: meta.title,
        scoreText: `${Math.floor(score).toLocaleString()} pts`,
        rank: `${rank.grade}ランク（${rank.label}）`,
        extra: `STAGE ${stageNum} / 最大ボール ${maxBallsReached}個 / 最大${maxCombo}コンボ`,
      });
      const toast = $card.querySelector('[data-el="toast"]');
      if (toast) {
        toast.textContent = ok ? '✅ コピーしました！Discordに貼り付けてシェアしよう！' : 'コピーできませんでした';
      }
      sound.play('click');
    }
  }, { signal });

  $muteBtn.addEventListener('click', () => {
    sound.toggleMute();
    updateMuteIcon();
  }, { signal });

  $pauseBtn.addEventListener('click', () => {
    if (state === 'playing' || state === 'ready') {
      state = 'paused';
      showPauseOverlay();
      sound.play('click');
    } else if (state === 'paused') {
      state = balls.some((b) => b.stuck) ? 'ready' : 'playing';
      hideOverlay();
      sound.play('click');
    }
  }, { signal });

  // ポインター・タッチ操作（画面のどこをスライドしてもパドルが超快適追従！）
  function clientToLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * LOGICAL_W;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * LOGICAL_H;
    return { x, y };
  }

  function clampPaddle() {
    const half = paddle.w * 0.5;
    paddle.x = clamp(paddle.x, half + 8, LOGICAL_W - half - 8);
  }

  root.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || !$overlay.classList.contains('hidden')) return;
    if (state !== 'ready' && state !== 'playing') return;

    activePointerId = e.pointerId;
    const pt = clientToLogical(e.clientX, e.clientY);
    pointerStartX = pt.x;
    pointerStartY = pt.y;
    pointerLastX = pt.x;
    pointerMoved = false;

    // マウスまたは画面下部タッチ時はダイレクト追従、上部タッチ時は指で隠れない相対スライド
    pointerDirectMode = e.pointerType === 'mouse' || pt.y >= LOGICAL_H * 0.72;
    if (pointerDirectMode) {
      paddle.x = pt.x;
      clampPaddle();
    }
  }, { signal });

  window.addEventListener('pointermove', (e) => {
    if (state !== 'ready' && state !== 'playing') return;

    if (e.pointerType === 'mouse' && activePointerId === null) {
      // マウスホバーでパドル追従（PC向け快適操作）
      const rect = canvas.getBoundingClientRect();
      if (e.clientX >= rect.left - 30 && e.clientX <= rect.right + 30 && e.clientY >= rect.top - 20 && e.clientY <= rect.bottom + 20) {
        const pt = clientToLogical(e.clientX, e.clientY);
        paddle.x = pt.x;
        clampPaddle();
      }
      return;
    }

    if (activePointerId !== e.pointerId) return;
    const pt = clientToLogical(e.clientX, e.clientY);
    const dx = pt.x - pointerLastX;
    if (Math.hypot(pt.x - pointerStartX, pt.y - pointerStartY) > 7) {
      pointerMoved = true;
    }
    if (pointerDirectMode) {
      paddle.x = pt.x;
    } else {
      paddle.x += dx * 1.18;
    }
    clampPaddle();
    pointerLastX = pt.x;
  }, { signal });

  function finishPointer(e) {
    if (activePointerId !== e.pointerId) return;
    activePointerId = null;
    if (state === 'ready' && (!pointerMoved || e.pointerType === 'mouse')) {
      launchStuckBalls();
    }
  }
  window.addEventListener('pointerup', finishPointer, { signal });
  window.addEventListener('pointercancel', finishPointer, { signal });

  // キーボード操作（PC完全対応）
  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keys.left = true;
      if (state === 'playing' || state === 'ready') e.preventDefault();
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keys.right = true;
      if (state === 'playing' || state === 'ready') e.preventDefault();
    } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') {
      if (state === 'ready') {
        e.preventDefault();
        launchStuckBalls();
      } else if (state === 'title') {
        e.preventDefault();
        startNewGame();
      }
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (state === 'playing' || state === 'ready') {
        state = 'paused';
        showPauseOverlay();
      } else if (state === 'paused') {
        state = balls.some((b) => b.stuck) ? 'ready' : 'playing';
        hideOverlay();
      }
    }
  }, { signal });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
  }, { signal });

  // メイン更新ロジック
  function update(dt) {
    // 背景浮遊図形は常時ゆるやかに動かす
    for (const s of bgShapes) {
      s.y += s.vy * dt;
      if (s.y < -s.r * 2) {
        s.y = LOGICAL_H + s.r * 2;
        s.x = rand(20, LOGICAL_W - 20);
      }
    }

    if (pillPopTimer > 0) {
      pillPopTimer -= dt;
      if (pillPopTimer <= 0) $ballsPill.classList.remove('pop');
    }

    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      if (shakeTime === 0) shakeMag = 0;
    }

    if (stageBannerTimer > 0) {
      stageBannerTimer = Math.max(0, stageBannerTimer - dt);
    }

    // パーティクル・テキスト・衝撃波更新
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 360 * dt;
      p.rot += p.vrot * dt;
    }

    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        floatTexts.splice(i, 1);
        continue;
      }
      ft.y += ft.vy * dt;
      ft.vy *= 0.96;
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      const prog = 1 - sw.life / sw.maxLife;
      sw.r = 8 + (sw.maxR - 8) * prog;
    }

    if (state === 'stageClear') {
      stageClearTimer -= dt;
      if (stageClearTimer <= 0) {
        advanceNextStage();
      }
      return;
    }

    if (state !== 'ready' && state !== 'playing') return;

    // キーボードパドル移動
    const keyDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (keyDir !== 0) {
      paddle.x += keyDir * 560 * dt;
      clampPaddle();
    }

    // パワーアップタイマー＆カプセルクールダウン
    if (capsuleCooldown > 0) {
      capsuleCooldown = Math.max(0, capsuleCooldown - dt);
    }
    if (wideTimer > 0) {
      wideTimer = Math.max(0, wideTimer - dt);
    }
    if (miniTimer > 0) {
      miniTimer = Math.max(0, miniTimer - dt);
    }
    if (wideTimer > 0) {
      paddle.targetW = PADDLE_WIDE_W;
    } else if (miniTimer > 0) {
      paddle.targetW = PADDLE_MINI_W;
    } else {
      paddle.targetW = PADDLE_BASE_W;
    }
    paddle.w += (paddle.targetW - paddle.w) * Math.min(1, dt * 12);
    clampPaddle();

    if (fireTimer > 0) {
      fireTimer = Math.max(0, fireTimer - dt);
    }

    if (paddle.bounceOffset > 0) {
      paddle.bounceOffset = Math.max(0, paddle.bounceOffset - dt * 36);
    }

    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 0;
    }

    for (const blk of blocks) {
      if (blk.hitFlash > 0) blk.hitFlash = Math.max(0, blk.hitFlash - dt);
    }

    // カプセル更新
    const pTop = PADDLE_Y - PADDLE_H * 0.5;
    const pBot = PADDLE_Y + PADDLE_H * 0.5;
    const pLeft = paddle.x - paddle.w * 0.5;
    const pRight = paddle.x + paddle.w * 0.5;

    for (let i = capsules.length - 1; i >= 0; i--) {
      const cap = capsules[i];
      cap.y += cap.vy * dt;
      cap.wobble += dt * 5;

      // パドルとキャッチ判定（少し広めで気持ちよく取れる）
      if (
        cap.x + cap.w * 0.5 >= pLeft - 6 &&
        cap.x - cap.w * 0.5 <= pRight + 6 &&
        cap.y + cap.h * 0.5 >= pTop - 6 &&
        cap.y - cap.h * 0.5 <= pBot + 8
      ) {
        capsules.splice(i, 1);
        applyCapsule(cap);
        continue;
      }
      if (cap.y - cap.h > LOGICAL_H + 10) {
        capsules.splice(i, 1);
      }
    }

    // ボール更新（高速貫通を防ぐためサブステップ）
    const isFire = fireTimer > 0;
    const subSteps = 2;
    const subDt = dt / subSteps;

    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i];
      if (b.stuck) {
        b.x = paddle.x;
        b.y = pTop - b.r - 2;
        continue;
      }

      // トレイル記録（ボールが多いときは短くして軽量化）
      const maxTrail = balls.length > 24 ? 3 : 6;
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > maxTrail) b.trail.shift();

      let lost = false;
      for (let s = 0; s < subSteps; s++) {
        b.x += b.vx * subDt;
        b.y += b.vy * subDt;

        // 左右壁
        if (b.x - b.r < 6) {
          b.x = 6 + b.r;
          b.vx = Math.abs(b.vx);
          playHitThrottled();
        } else if (b.x + b.r > LOGICAL_W - 6) {
          b.x = LOGICAL_W - 6 - b.r;
          b.vx = -Math.abs(b.vx);
          playHitThrottled();
        }

        // 上壁
        if (b.y - b.r < 6) {
          b.y = 6 + b.r;
          b.vy = Math.abs(b.vy);
          playHitThrottled();
        }

        // パドル反射
        if (
          b.vy > 0 &&
          b.y + b.r >= pTop &&
          b.y - b.r <= pBot + 6 &&
          b.x + b.r >= pLeft - 3 &&
          b.x - b.r <= pRight + 3
        ) {
          const hitPos = clamp((b.x - paddle.x) / (paddle.w * 0.5), -1, 1);
          const bounceAngle = -Math.PI * 0.5 + hitPos * 1.12;
          const speed = clamp(Math.hypot(b.vx, b.vy) * 1.008, getStageSpeed(), MAX_BALL_SPEED);
          b.vx = Math.cos(bounceAngle) * speed;
          b.vy = Math.sin(bounceAngle) * speed;
          b.y = pTop - b.r - 0.5;
          paddle.bounceOffset = 5.5;
          playHitThrottled();
          if (balls.length <= 16) {
            spawnParticles(b.x, pTop, isFire ? '#fb923c' : '#38bdf8', 4, 120);
          }
        }

        // ブロック衝突（FIRE貫通＋ボム連鎖爆破で配列が複数縮んでも安全に走査）
        for (let k = blocks.length - 1; k >= 0; k--) {
          if (k >= blocks.length) k = blocks.length - 1;
          if (k < 0) break;
          const blk = blocks[k];
          if (!blk) continue;
          const closestX = clamp(b.x, blk.x, blk.x + blk.w);
          const closestY = clamp(b.y, blk.y, blk.y + blk.h);
          const dx = b.x - closestX;
          const dy = b.y - closestY;
          if (dx * dx + dy * dy <= b.r * b.r) {
            if (!isFire) {
              // 反射方向決定
              const overlapX = Math.min(b.x + b.r - blk.x, blk.x + blk.w - (b.x - b.r));
              const overlapY = Math.min(b.y + b.r - blk.y, blk.y + blk.h - (b.y - b.r));
              if (overlapX < overlapY) {
                b.vx = -b.vx;
                b.x += b.vx > 0 ? 1.5 : -1.5;
              } else {
                b.vy = -b.vy;
                b.y += b.vy > 0 ? 1.5 : -1.5;
              }
              // 水平ループ防止
              const spd = Math.hypot(b.vx, b.vy) || getStageSpeed();
              if (Math.abs(b.vy) < spd * 0.25) {
                b.vy = (b.vy < 0 ? -1 : 1) * spd * 0.28;
                const rem = Math.sqrt(Math.max(1, spd * spd - b.vy * b.vy));
                b.vx = (b.vx < 0 ? -1 : 1) * rem;
              }
            }
            handleBlockHit(blk, isFire);
            if (!isFire) break;
            if (k > blocks.length) k = blocks.length;
          }
        }

        // 落下判定
        if (b.y - b.r > LOGICAL_H + 12) {
          lost = true;
          break;
        }
      }

      if (lost) {
        balls.splice(i, 1);
      }
    }

    // 全ボールロスト判定
    if (balls.length === 0) {
      lives -= 1;
      combo = 0;
      comboTimer = 0;
      wideTimer = 0;
      fireTimer = 0;
      miniTimer = 0;
      capsuleCooldown = 0;
      paddle.targetW = PADDLE_BASE_W;
      addShake(9, 0.28);
      sound.play('drop');
      updateHud();

      if (lives <= 0) {
        triggerGameOver();
        return;
      } else {
        balls = [createBallOnPaddle()];
        state = 'ready';
        spawnFloatText(LOGICAL_W * 0.5, PADDLE_Y - 56, `残りライフ ${lives}`, '#e11d48', 18);
      }
    }

    // ステージクリア判定
    if (blocks.length === 0 && state === 'playing') {
      triggerStageClear();
      return;
    }

    updateHud();
  }

  // 描画処理（明るく爽やか・高コントラストポップ表現）
  function render() {
    g.save();

    // 画面シェイク
    if (shakeTime > 0 && shakeMag > 0) {
      const sx = rand(-shakeMag, shakeMag);
      const sy = rand(-shakeMag, shakeMag);
      g.translate(sx, sy);
    }

    // 明るいスカイ＆ホワイトの爽やか背景
    const bgGrad = g.createLinearGradient(0, 0, 0, LOGICAL_H);
    bgGrad.addColorStop(0, '#f0f9ff');
    bgGrad.addColorStop(0.55, '#ffffff');
    bgGrad.addColorStop(1, '#fff7ed');
    g.fillStyle = bgGrad;
    g.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // 淡いパステル浮遊シェイプ
    for (const s of bgShapes) {
      g.save();
      g.globalAlpha = 0.08;
      if (s.ring) {
        g.strokeStyle = s.color;
        g.lineWidth = 4;
        g.beginPath();
        g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        g.stroke();
      } else {
        g.fillStyle = s.color;
        g.beginPath();
        g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }

    // プレイエリア外枠の優しいライン
    g.strokeStyle = '#e0f2fe';
    g.lineWidth = 4;
    drawRoundedRect(g, 3, 3, LOGICAL_W - 6, LOGICAL_H - 6, 16);
    g.stroke();

    // 衝撃波
    for (const sw of shockwaves) {
      g.save();
      g.globalAlpha = clamp(sw.life / sw.maxLife, 0, 1) * 0.55;
      g.strokeStyle = sw.color;
      g.lineWidth = 5;
      g.beginPath();
      g.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }

    // ブロック描画
    for (const blk of blocks) {
      const { x, y, w, h, palette, kind, hp, maxHp, hitFlash } = blk;
      g.save();

      // ドロップシャドウ
      g.fillStyle = 'rgba(15, 23, 42, 0.08)';
      drawRoundedRect(g, x, y + 3, w, h, 8);
      g.fill();

      // 本体
      g.fillStyle = hitFlash > 0 ? '#ffffff' : palette.fill;
      drawRoundedRect(g, x, y, w, h, 8);
      g.fill();

      // 下部ベベル
      g.fillStyle = palette.shade;
      drawRoundedRect(g, x, y + h - 5, w, 5, 4);
      g.fill();

      // 上部キャンディツヤハイライト
      g.fillStyle = 'rgba(255, 255, 255, 0.55)';
      drawRoundedRect(g, x + 4, y + 3, w - 8, 6, 3);
      g.fill();

      // 特殊ブロック装飾
      if (kind === 'hard') {
        g.strokeStyle = hp >= 3 ? '#f59e0b' : '#475569';
        g.lineWidth = 2.5;
        drawRoundedRect(g, x + 1, y + 1, w - 2, h - 2, 7);
        g.stroke();
        g.fillStyle = '#ffffff';
        g.font = '900 12px system-ui, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(`${hp}`, x + w * 0.5, y + h * 0.52);
      } else if (kind === 'lucky') {
        g.strokeStyle = '#fde047';
        g.lineWidth = 2.5;
        drawRoundedRect(g, x + 1, y + 1, w - 2, h - 2, 7);
        g.stroke();
        g.fillStyle = '#ffffff';
        g.font = '900 14px system-ui, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('★', x + w * 0.5, y + h * 0.53);
      } else if (kind === 'bomb') {
        g.strokeStyle = '#be123c';
        g.lineWidth = 2.5;
        drawRoundedRect(g, x + 1, y + 1, w - 2, h - 2, 7);
        g.stroke();
        g.fillStyle = '#ffffff';
        g.font = '900 13px system-ui, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('💣', x + w * 0.5, y + h * 0.54);
      }

      // 傷（HP減少時）
      if (maxHp > 1 && hp < maxHp) {
        g.strokeStyle = 'rgba(255,255,255,0.85)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(x + w * 0.25, y + 4);
        g.lineTo(x + w * 0.42, y + h * 0.55);
        g.lineTo(x + w * 0.34, y + h - 4);
        g.stroke();
      }

      g.restore();
    }

    // パワーアップカプセル描画
    for (const cap of capsules) {
      const info = CAPSULE_TYPES[cap.type];
      const cx = cap.x + Math.sin(cap.wobble) * 2.5;
      const cy = cap.y;
      g.save();

      // 優しい外周ハロー
      g.fillStyle = info.glow;
      drawRoundedRect(g, cx - cap.w * 0.5 - 3, cy - cap.h * 0.5 - 3, cap.w + 6, cap.h + 6, 13);
      g.fill();

      // 本体
      g.fillStyle = info.bg;
      drawRoundedRect(g, cx - cap.w * 0.5, cy - cap.h * 0.5, cap.w, cap.h, 11);
      g.fill();

      g.strokeStyle = '#ffffff';
      g.lineWidth = 2;
      g.stroke();

      g.fillStyle = '#ffffff';
      g.font = '900 11px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(info.short, cx, cy + 0.5);
      g.restore();
    }

    // パドル描画
    const px = paddle.x - paddle.w * 0.5;
    const py = PADDLE_Y - PADDLE_H * 0.5 + paddle.bounceOffset;
    g.save();
    // 影
    g.fillStyle = 'rgba(14, 165, 233, 0.22)';
    drawRoundedRect(g, px, py + 4, paddle.w, PADDLE_H, 9);
    g.fill();

    // 本体グラデ
    const pGrad = g.createLinearGradient(px, py, px + paddle.w, py);
    if (wideTimer > 0) {
      pGrad.addColorStop(0, '#10b981');
      pGrad.addColorStop(0.5, '#34d399');
      pGrad.addColorStop(1, '#10b981');
    } else if (miniTimer > 0) {
      pGrad.addColorStop(0, '#6d28d9');
      pGrad.addColorStop(0.5, '#a855f7');
      pGrad.addColorStop(1, '#6d28d9');
    } else if (fireTimer > 0) {
      pGrad.addColorStop(0, '#f97316');
      pGrad.addColorStop(0.5, '#ef4444');
      pGrad.addColorStop(1, '#f97316');
    } else {
      pGrad.addColorStop(0, '#0284c7');
      pGrad.addColorStop(0.5, '#38bdf8');
      pGrad.addColorStop(1, '#0284c7');
    }
    g.fillStyle = pGrad;
    drawRoundedRect(g, px, py, paddle.w, PADDLE_H, 9);
    g.fill();

    // ハイライト
    g.fillStyle = 'rgba(255, 255, 255, 0.55)';
    drawRoundedRect(g, px + 8, py + 2.5, paddle.w - 16, 4.5, 3);
    g.fill();

    // 両端バンパー
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(px + 9, py + PADDLE_H * 0.5, 3.5, 0, Math.PI * 2);
    g.arc(px + paddle.w - 9, py + PADDLE_H * 0.5, 3.5, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // パワーアップ残り時間バー（パドル下部に爽やか表示）
    let barOffsetY = PADDLE_Y + 20;
    if (wideTimer > 0) {
      drawPowerBar(LOGICAL_W * 0.5 - 64, barOffsetY, 128, 6, clamp(wideTimer / 10, 0, 1), '#10b981', 'WIDE');
      barOffsetY += 12;
    }
    if (miniTimer > 0) {
      drawPowerBar(LOGICAL_W * 0.5 - 64, barOffsetY, 128, 6, clamp(miniTimer / 9, 0, 1), '#7c3aed', '×2');
      barOffsetY += 12;
    }
    if (fireTimer > 0) {
      drawPowerBar(LOGICAL_W * 0.5 - 64, barOffsetY, 128, 6, clamp(fireTimer / 7, 0, 1), '#ef4444', 'FIRE');
    }

    // ボール描画
    const isFire = fireTimer > 0;
    for (const b of balls) {
      // 軌跡
      for (let t = 0; t < b.trail.length; t++) {
        const pt = b.trail[t];
        const ratio = (t + 1) / (b.trail.length + 1);
        g.fillStyle = isFire ? `rgba(239, 68, 68, ${ratio * 0.35})` : `rgba(249, 115, 22, ${ratio * 0.28})`;
        g.beginPath();
        g.arc(pt.x, pt.y, b.r * ratio * 0.9, 0, Math.PI * 2);
        g.fill();
      }

      // ボール本体
      g.save();
      if (isFire) {
        g.fillStyle = 'rgba(251, 146, 60, 0.4)';
        g.beginPath();
        g.arc(b.x, b.y, b.r + 3.5, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = isFire ? '#ef4444' : '#f97316';
      g.beginPath();
      g.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      g.fill();

      g.strokeStyle = '#ffffff';
      g.lineWidth = 1.6;
      g.stroke();

      // ツヤ
      g.fillStyle = 'rgba(255, 255, 255, 0.8)';
      g.beginPath();
      g.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.3, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // パーティクル描画
    for (const p of particles) {
      g.save();
      g.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      g.fillStyle = p.color;
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      if (p.shape === 'circle') {
        g.beginPath();
        g.arc(0, 0, p.r, 0, Math.PI * 2);
        g.fill();
      } else {
        g.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
      }
      g.restore();
    }

    // フローティングテキスト描画
    for (const ft of floatTexts) {
      g.save();
      g.globalAlpha = clamp(ft.life / ft.maxLife, 0, 1);
      g.font = `900 ${ft.size}px system-ui, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = 4;
      g.strokeStyle = '#ffffff';
      g.strokeText(ft.text, ft.x, ft.y);
      g.fillStyle = ft.color;
      g.fillText(ft.text, ft.x, ft.y);
      g.restore();
    }

    // コンボカウンター（画面上部中央）
    if (combo >= 3 && (state === 'playing' || state === 'stageClear')) {
      g.save();
      const pulse = 1 + Math.min(0.22, combo * 0.006);
      g.translate(LOGICAL_W * 0.5, 42);
      g.scale(pulse, pulse);
      g.font = '900 20px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = 5;
      g.strokeStyle = '#ffffff';
      const txt = `${combo} COMBO!!`;
      g.strokeText(txt, 0, 0);
      g.fillStyle = combo >= 20 ? '#ec4899' : '#f97316';
      g.fillText(txt, 0, 0);
      g.restore();
    }

    // ステージバナー
    if (stageBannerTimer > 0 && state !== 'title') {
      g.save();
      const alpha = clamp(stageBannerTimer, 0, 1);
      g.globalAlpha = alpha;
      drawRoundedRect(g, LOGICAL_W * 0.5 - 150, LOGICAL_H * 0.52 - 22, 300, 44, 22);
      g.fillStyle = 'rgba(255, 255, 255, 0.94)';
      g.fill();
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 3;
      g.stroke();
      g.fillStyle = '#0284c7';
      g.font = '900 17px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(stageBannerText, LOGICAL_W * 0.5, LOGICAL_H * 0.52);
      g.restore();
    }

    // 発射待ちガイド
    if (state === 'ready') {
      g.save();
      const bob = Math.sin(performance.now() * 0.006) * 4;
      drawRoundedRect(g, LOGICAL_W * 0.5 - 124, PADDLE_Y - 76 + bob, 248, 34, 17);
      g.fillStyle = 'rgba(255, 255, 255, 0.92)';
      g.fill();
      g.strokeStyle = '#fb923c';
      g.lineWidth = 2;
      g.stroke();
      g.fillStyle = '#ea580c';
      g.font = '900 13px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const hint = inputMode === 'touch' ? 'タップしてボール発射！' : 'クリック / Space でボール発射！';
      g.fillText(hint, LOGICAL_W * 0.5, PADDLE_Y - 59 + bob);
      g.restore();
    }

    g.restore();
  }

  function drawPowerBar(x, y, w, h, ratio, color, label) {
    g.save();
    g.fillStyle = '#e2e8f0';
    drawRoundedRect(g, x, y, w, h, 3);
    g.fill();
    g.fillStyle = color;
    drawRoundedRect(g, x, y, Math.max(4, w * ratio), h, 3);
    g.fill();
    g.fillStyle = color;
    g.font = '900 9px system-ui, sans-serif';
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    g.fillText(label, x - 6, y + h * 0.5);
    g.restore();
  }

  // アニメーションループ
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

  // 初期表示
  buildStage(1);
  balls = [createBallOnPaddle()];
  updateHud();
  showTitleOverlay();
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      ac.abort();
      resizeObserver.disconnect();
      if (typeof unsubscribeInput === 'function') unsubscribeInput();
      sound.stopBgm();
      container.innerHTML = '';
    },
  };
}
