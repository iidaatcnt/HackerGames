export const meta = {
  id: 'sub-hunt',
  title: '深海サブマリン大作戦',
  subtitle: '青い海を駆ける駆逐艦！カラフル潜水艦を爆雷で撃沈しよう！',
  category: 'arcade',
  grade: ['all'],
  playTime: 'short',
  tags: ['アクション', '海', 'アーケード', 'コンボ'],
  controls: 'タップ / キーボード両対応',
  accent: '#0284c7',
  emoji: '🚢',
  concierge: {
    isStudy: false,
    isAction: true,
    isThinking: false,
    isQuick: true,
  },
};

const GAME_ID = 'sub-hunt';
const MAX_LIVES = 3;
const COMBO_WINDOW = 3.2;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function getRank(score) {
  if (score >= 12000) return { grade: 'S', color: '#d97706', label: 'LEGEND ADMIRAL' };
  if (score >= 6500) return { grade: 'A', color: '#0284c7', label: 'ACE COMMANDER' };
  if (score >= 2800) return { grade: 'B', color: '#0ea5e9', label: 'SUB HUNTER' };
  return { grade: 'C', color: '#ea580c', label: 'ROOKIE CAPTAIN' };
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

  // スタイル注入（スコープ付き）
  const styleId = 'hg-sub-hunt-styles';
  let styleEl = document.getElementById(styleId);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    styleEl.textContent = `
      .sh-root {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 420px;
        display: flex;
        flex-direction: column;
        background: #e0f2fe;
        color: #0f172a;
        font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
        overflow: hidden;
        user-select: none;
        -webkit-user-select: none;
        touch-action: none;
      }
      .sh-hud {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        background: linear-gradient(180deg, #ffffff, #f0f9ff);
        border-bottom: 1.5px solid #bae6fd;
        box-shadow: 0 2px 8px rgba(2, 132, 199, 0.08);
        z-index: 5;
        font-variant-numeric: tabular-nums;
      }
      .sh-hud-group {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .sh-stat {
        display: flex;
        flex-direction: column;
        line-height: 1.1;
      }
      .sh-stat-label {
        font-size: 10px;
        letter-spacing: 0.08em;
        color: #0284c7;
        font-weight: 800;
      }
      .sh-stat-val {
        font-size: 18px;
        font-weight: 900;
        color: #0f172a;
      }
      .sh-wave-badge {
        padding: 3px 9px;
        border-radius: 999px;
        background: #e0f2fe;
        border: 1.5px solid #38bdf8;
        color: #0369a1;
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.04em;
        white-space: nowrap;
      }
      .sh-lives {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 16px;
      }
      .sh-heart {
        transition: transform 0.2s, opacity 0.2s;
        filter: drop-shadow(0 1px 2px rgba(239, 68, 68, 0.35));
      }
      .sh-heart.lost {
        opacity: 0.22;
        filter: grayscale(1);
        transform: scale(0.82);
      }
      .sh-buffs {
        display: flex;
        gap: 6px;
        align-items: center;
      }
      .sh-buff {
        font-size: 11px;
        font-weight: 800;
        padding: 2px 7px;
        border-radius: 6px;
        white-space: nowrap;
      }
      .sh-buff.rapid {
        background: #fef3c7;
        border: 1.5px solid #f59e0b;
        color: #b45309;
      }
      .sh-buff.triple {
        background: #fce7f3;
        border: 1.5px solid #ec4899;
        color: #be185d;
      }
      .sh-icon-btn {
        background: #ffffff;
        color: #0369a1;
        border: 1.5px solid #bae6fd;
        border-radius: 10px;
        width: 34px;
        height: 34px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 15px;
        cursor: pointer;
        box-shadow: 0 2px 4px rgba(2, 132, 199, 0.08);
        transition: background 0.15s, border-color 0.15s, transform 0.1s;
      }
      .sh-icon-btn:hover {
        background: #e0f2fe;
        border-color: #38bdf8;
      }
      .sh-icon-btn:active {
        transform: scale(0.92);
      }
      .sh-icon-btn.active {
        background: #0284c7;
        border-color: #0369a1;
        color: #ffffff;
      }
      .sh-stage {
        position: relative;
        flex: 1 1 auto;
        min-height: 0;
        width: 100%;
        overflow: hidden;
      }
      .sh-canvas {
        display: block;
        width: 100%;
        height: 100%;
        touch-action: none;
      }
      .sh-touch-pad {
        flex: 0 0 auto;
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 10px 14px calc(12px + env(safe-area-inset-bottom, 0px));
        background: linear-gradient(180deg, #e0f2fe, #bae6fd);
        border-top: 2px solid #7dd3fc;
        z-index: 5;
      }
      .sh-touch-pad.visible {
        display: flex;
      }
      .sh-pad-move {
        display: flex;
        gap: 10px;
      }
      .sh-pad-btn {
        height: 58px;
        min-width: 74px;
        border-radius: 16px;
        border: 2px solid #0284c7;
        background: linear-gradient(180deg, #ffffff, #e0f2fe);
        color: #0369a1;
        font-size: 22px;
        font-weight: 900;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 0 #0284c7, 0 6px 12px rgba(2, 132, 199, 0.18);
        touch-action: none;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        transition: transform 0.06s, box-shadow 0.06s;
      }
      .sh-pad-btn.pressed {
        background: #bae6fd;
        transform: translateY(3px);
        box-shadow: 0 1px 0 #0284c7;
      }
      .sh-pad-fire {
        flex: 0 1 168px;
        width: 150px;
        border-color: #c2410c;
        background: linear-gradient(180deg, #fb923c, #f97316);
        color: #ffffff;
        font-size: 16px;
        letter-spacing: 0.05em;
        gap: 6px;
        box-shadow: 0 4px 0 #c2410c, 0 6px 14px rgba(234, 88, 12, 0.28);
      }
      .sh-pad-fire.pressed {
        background: #ea580c;
        transform: translateY(3px);
        box-shadow: 0 1px 0 #c2410c;
      }
      .sh-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: radial-gradient(circle at 50% 40%, rgba(14, 165, 233, 0.28), rgba(15, 23, 42, 0.48));
        backdrop-filter: blur(5px);
        z-index: 10;
      }
      .sh-overlay.hidden {
        display: none;
      }
      .sh-card {
        width: 100%;
        max-width: 420px;
        padding: 22px 20px;
        border-radius: 22px;
        background: #ffffff;
        border: 2px solid #7dd3fc;
        box-shadow: 0 18px 44px rgba(2, 132, 199, 0.22);
        text-align: center;
        color: #0f172a;
      }
      .sh-title {
        margin: 0 0 4px;
        font-size: 26px;
        font-weight: 900;
        letter-spacing: 0.04em;
        background: linear-gradient(90deg, #0284c7, #0ea5e9 55%, #f97316);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
      .sh-sub {
        margin: 0 0 14px;
        font-size: 13px;
        font-weight: 600;
        color: #475569;
      }
      .sh-best-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 14px;
        margin-bottom: 14px;
        border-radius: 999px;
        background: #fef9c3;
        border: 1.5px solid #fde047;
        color: #a16207;
        font-size: 12px;
        font-weight: 800;
      }
      .sh-controls-box {
        text-align: left;
        background: #f0f9ff;
        border: 1.5px solid #bae6fd;
        border-radius: 14px;
        padding: 10px 12px;
        margin-bottom: 16px;
        font-size: 12px;
        line-height: 1.65;
        color: #334155;
      }
      .sh-controls-box strong {
        color: #0284c7;
      }
      .sh-btn-row {
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .sh-btn {
        width: 100%;
        padding: 12px 16px;
        border-radius: 13px;
        border: none;
        font-size: 15px;
        font-weight: 800;
        letter-spacing: 0.04em;
        cursor: pointer;
        transition: transform 0.12s, box-shadow 0.15s, filter 0.15s;
      }
      .sh-btn:active {
        transform: scale(0.97);
      }
      .sh-btn-primary {
        background: linear-gradient(90deg, #0ea5e9, #0284c7);
        color: #ffffff;
        box-shadow: 0 6px 16px rgba(2, 132, 199, 0.28);
      }
      .sh-btn-primary:hover {
        filter: brightness(1.06);
      }
      .sh-btn-discord {
        background: #5865f2;
        color: #ffffff;
        box-shadow: 0 4px 12px rgba(88, 101, 242, 0.28);
      }
      .sh-btn-ghost {
        background: #f1f5f9;
        color: #334155;
        border: 1.5px solid #cbd5e1;
      }
      .sh-rank-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 68px;
        height: 68px;
        border-radius: 18px;
        font-size: 38px;
        font-weight: 900;
        margin: 4px auto 6px;
        background: #f0f9ff;
        border: 2.5px solid currentColor;
        box-shadow: 0 6px 18px rgba(2, 132, 199, 0.16);
      }
      .sh-result-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
        margin: 12px 0 14px;
      }
      .sh-result-cell {
        background: #f8fafc;
        border: 1.5px solid #e2e8f0;
        border-radius: 12px;
        padding: 8px 10px;
      }
      .sh-result-cell span {
        display: block;
        font-size: 10px;
        font-weight: 700;
        color: #64748b;
      }
      .sh-result-cell strong {
        font-size: 18px;
        color: #0f172a;
      }
      .sh-new-record {
        display: inline-block;
        padding: 3px 12px;
        border-radius: 999px;
        background: linear-gradient(90deg, #f97316, #f59e0b);
        color: #ffffff;
        font-size: 11px;
        font-weight: 900;
        letter-spacing: 0.08em;
        margin-bottom: 6px;
      }
      @media (max-width: 480px) {
        .sh-hud { padding: 6px 8px; gap: 6px; }
        .sh-stat-val { font-size: 15px; }
        .sh-pad-btn { height: 54px; min-width: 64px; }
        .sh-pad-fire { width: 132px; font-size: 14px; }
      }
    `;
    document.head.appendChild(styleEl);
  }

  // DOM構築
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'sh-root';
  root.innerHTML = `
    <div class="sh-hud">
      <div class="sh-hud-group">
        <div class="sh-stat">
          <span class="sh-stat-label">SCORE</span>
          <span class="sh-stat-val" data-el="score">0</span>
        </div>
        <span class="sh-wave-badge" data-el="wave">WAVE 1</span>
      </div>
      <div class="sh-hud-group">
        <div class="sh-lives" data-el="lives" aria-label="ライフ">
          <span class="sh-heart">❤️</span>
          <span class="sh-heart">❤️</span>
          <span class="sh-heart">❤️</span>
        </div>
        <div class="sh-buffs" data-el="buffs"></div>
      </div>
      <div class="sh-hud-group">
        <button type="button" class="sh-icon-btn" data-el="padToggle" title="タッチ操作パッド切替">🎮</button>
        <button type="button" class="sh-icon-btn" data-el="muteBtn" title="サウンド切替">🔊</button>
        ${onExit ? '<button type="button" class="sh-icon-btn" data-el="exitBtn" title="ポータルへ戻る">✕</button>' : ''}
      </div>
    </div>
    <div class="sh-stage" data-el="stage">
      <canvas class="sh-canvas" data-el="canvas"></canvas>
      <div class="sh-overlay" data-el="titleOverlay">
        <div class="sh-card">
          <h2 class="sh-title">🚢 深海サブマリン大作戦</h2>
          <p class="sh-sub">青い海にひそむカラフル潜水艦を爆雷で撃沈しよう！</p>
          <div class="sh-best-pill" data-el="titleBest">🏆 今月BEST: 0</div>
          <div class="sh-controls-box">
            <div><strong>PC操作：</strong> ← / → または A / D で移動、Space / ↓ / Enter で爆雷投下</div>
            <div><strong>スマホ・タブレット：</strong> 下部ボタン または 海面をドラッグ移動＆タップ投下</div>
            <div><strong>攻略のコツ：</strong> 爆風で連鎖コンボ！魚雷は左右でかわすか爆雷で迎撃しよう！</div>
          </div>
          <div class="sh-btn-row">
            <button type="button" class="sh-btn sh-btn-primary" data-el="startBtn">▶ 出撃する！</button>
          </div>
        </div>
      </div>
      <div class="sh-overlay hidden" data-el="resultOverlay">
        <div class="sh-card">
          <div data-el="newRecordBadge"></div>
          <div class="sh-rank-badge" data-el="rankBadge">A</div>
          <div style="font-size:12px;font-weight:800;letter-spacing:0.1em;color:#0284c7;" data-el="rankLabel">ACE COMMANDER</div>
          <div class="sh-result-grid">
            <div class="sh-result-cell"><span>FINAL SCORE</span><strong data-el="resScore">0</strong></div>
            <div class="sh-result-cell"><span>今月 BEST</span><strong data-el="resBest">0</strong></div>
            <div class="sh-result-cell"><span>REACHED WAVE</span><strong data-el="resWave">1</strong></div>
            <div class="sh-result-cell"><span>MAX COMBO / SINK</span><strong data-el="resStats">0 / 0</strong></div>
          </div>
          <div class="sh-btn-row">
            <button type="button" class="sh-btn sh-btn-discord" data-el="copyBtn">📋 Discord用結果をコピー</button>
            <button type="button" class="sh-btn sh-btn-primary" data-el="retryBtn">↻ もう一度出撃</button>
            ${onExit ? '<button type="button" class="sh-btn sh-btn-ghost" data-el="resultExitBtn">ポータルへ戻る</button>' : ''}
          </div>
        </div>
      </div>
    </div>
    <div class="sh-touch-pad" data-el="touchPad">
      <div class="sh-pad-move">
        <button type="button" class="sh-pad-btn" data-el="btnLeft" aria-label="左へ移動">◀</button>
        <button type="button" class="sh-pad-btn" data-el="btnRight" aria-label="右へ移動">▶</button>
      </div>
      <button type="button" class="sh-pad-btn sh-pad-fire" data-el="btnFire" aria-label="爆雷投下">💥 DROP</button>
    </div>
  `;
  container.appendChild(root);

  const $ = (name) => root.querySelector(`[data-el="${name}"]`);
  const stageEl = $('stage');
  const canvas = $('canvas');
  const ctx2d = canvas.getContext('2d');
  const scoreEl = $('score');
  const waveEl = $('wave');
  const livesEl = $('lives');
  const buffsEl = $('buffs');
  const padToggleBtn = $('padToggle');
  const muteBtn = $('muteBtn');
  const exitBtn = $('exitBtn');
  const titleOverlay = $('titleOverlay');
  const titleBestEl = $('titleBest');
  const startBtn = $('startBtn');
  const resultOverlay = $('resultOverlay');
  const newRecordBadge = $('newRecordBadge');
  const rankBadge = $('rankBadge');
  const rankLabel = $('rankLabel');
  const resScoreEl = $('resScore');
  const resBestEl = $('resBest');
  const resWaveEl = $('resWave');
  const resStatsEl = $('resStats');
  const copyBtn = $('copyBtn');
  const retryBtn = $('retryBtn');
  const resultExitBtn = $('resultExitBtn');
  const touchPad = $('touchPad');
  const btnLeft = $('btnLeft');
  const btnRight = $('btnRight');
  const btnFire = $('btnFire');

  // タッチパッド表示管理
  let manualPadOverride = null; // null | boolean
  function syncTouchPadVisibility() {
    const show = manualPadOverride !== null ? manualPadOverride : inputApi.getMode() === 'touch';
    touchPad.classList.toggle('visible', show);
    padToggleBtn.classList.toggle('active', show);
    resizeCanvas();
  }

  function syncMuteIcon() {
    muteBtn.textContent = sound.isMuted() ? '🔇' : '🔊';
  }
  syncMuteIcon();

  function refreshTitleBest() {
    const best = Number(scoreApi.getBest(GAME_ID) || 0);
    const info = scoreApi.getSeasonInfo ? scoreApi.getSeasonInfo() : { label: '今月' };
    titleBestEl.textContent = `🏆 ${info.label || '今月'} BEST: ${best.toLocaleString()}`;
  }
  refreshTitleBest();

  // Canvas リサイズ（高DPI対応）
  let viewW = 640;
  let viewH = 420;
  let dpr = 1;
  let surfaceY = 86;

  function resizeCanvas() {
    const rect = stageEl.getBoundingClientRect();
    viewW = Math.max(280, Math.floor(rect.width));
    viewH = Math.max(260, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    surfaceY = clamp(Math.floor(viewH * 0.21), 62, 128);
    if (state.ship) {
      state.ship.x = clamp(state.ship.x, 36, viewW - 36);
    }
  }

  // ゲーム状態
  const keys = { left: false, right: false, fire: false };
  const padState = { left: false, right: false, fire: false };
  let dragPointerId = null;
  let dragTargetX = null;
  let dragStartX = 0;
  let dragStartTime = 0;
  let dragMoved = false;

  const clouds = Array.from({ length: 6 }, (_, i) => ({
    rx: (i * 0.19 + rand(0, 0.08)) % 1.15,
    ry: rand(0.16, 0.62),
    scale: rand(0.7, 1.25),
    speed: rand(0.008, 0.018),
  }));

  const state = {
    mode: 'title', // 'title' | 'playing' | 'gameover'
    time: 0,
    score: 0,
    wave: 1,
    sunkTotal: 0,
    sunkInWave: 0,
    waveQuota: 8,
    bossActive: false,
    bossSpawnedThisWave: false,
    combo: 0,
    maxCombo: 0,
    comboTimer: 0,
    lives: MAX_LIVES,
    hitstop: 0,
    shakeTime: 0,
    shakePower: 0,
    flashAlpha: 0,
    flashColor: '#00f5d4',
    bannerText: '',
    bannerSub: '',
    bannerTimer: 0,
    spawnTimer: 0.6,
    sonarTimer: 0,
    ship: {
      x: 320,
      vx: 0,
      tilt: 0,
      cooldown: 0,
      invuln: 0,
      rapidTimer: 0,
      tripleTimer: 0,
    },
    bombs: [],
    subs: [],
    torpedoes: [],
    items: [],
    particles: [],
    waves: [], // ソナー＆爆発衝撃波リング
    popups: [],
    ambientBubbles: [],
    lastResult: null,
  };

  function initAmbientBubbles() {
    state.ambientBubbles = Array.from({ length: 28 }, () => ({
      x: Math.random() * viewW,
      y: surfaceY + 20 + Math.random() * Math.max(100, viewH - surfaceY - 20),
      r: rand(1.2, 3.6),
      vy: rand(14, 38),
      phase: rand(0, Math.PI * 2),
      alpha: rand(0.14, 0.4),
    }));
  }

  function updateHud() {
    scoreEl.textContent = state.score.toLocaleString();
    waveEl.textContent = state.bossActive ? `WAVE ${state.wave} BOSS` : `WAVE ${state.wave}`;
    const hearts = livesEl.querySelectorAll('.sh-heart');
    hearts.forEach((h, idx) => {
      h.classList.toggle('lost', idx >= state.lives);
    });
    let buffHtml = '';
    if (state.ship.rapidTimer > 0) {
      buffHtml += `<span class="sh-buff rapid">⚡ ${Math.ceil(state.ship.rapidTimer)}s</span>`;
    }
    if (state.ship.tripleTimer > 0) {
      buffHtml += `<span class="sh-buff triple">🔱 ${Math.ceil(state.ship.tripleTimer)}s</span>`;
    }
    buffsEl.innerHTML = buffHtml;
  }

  function showBanner(text, sub = '', duration = 2.0) {
    state.bannerText = text;
    state.bannerSub = sub;
    state.bannerTimer = duration;
  }

  function addShake(power, duration = 0.25) {
    state.shakePower = Math.max(state.shakePower, power);
    state.shakeTime = Math.max(state.shakeTime, duration);
  }

  function addFlash(color, alpha = 0.28) {
    state.flashColor = color;
    state.flashAlpha = Math.max(state.flashAlpha, alpha);
  }

  function spawnPopup(x, y, text, color = '#00f5d4', size = 16) {
    state.popups.push({
      x,
      y,
      text,
      color,
      size,
      life: 0.95,
      maxLife: 0.95,
      vy: -42,
    });
  }

  function spawnParticles(x, y, color, count = 14, speedMin = 40, speedMax = 180) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = rand(speedMin, speedMax);
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: rand(1.8, 4.4),
        color,
        life: rand(0.35, 0.8),
        maxLife: 0.8,
        drag: 0.95,
      });
    }
  }

  function spawnRing(x, y, maxR, color, lineWidth = 2.5, speed = 260, isSonar = false) {
    state.waves.push({
      x,
      y,
      r: 4,
      maxR,
      color,
      lineWidth,
      speed,
      isSonar,
    });
  }

  function resetGame() {
    state.mode = 'playing';
    state.score = 0;
    state.wave = 1;
    state.sunkTotal = 0;
    state.sunkInWave = 0;
    state.waveQuota = 8;
    state.bossActive = false;
    state.bossSpawnedThisWave = false;
    state.combo = 0;
    state.maxCombo = 0;
    state.comboTimer = 0;
    state.lives = MAX_LIVES;
    state.hitstop = 0;
    state.shakeTime = 0;
    state.shakePower = 0;
    state.flashAlpha = 0;
    state.spawnTimer = 0.45;
    state.sonarTimer = 0.5;
    state.ship = {
      x: viewW * 0.5,
      vx: 0,
      tilt: 0,
      cooldown: 0,
      invuln: 0,
      rapidTimer: 0,
      tripleTimer: 0,
    };
    state.bombs = [];
    state.subs = [];
    state.torpedoes = [];
    state.items = [];
    state.particles = [];
    state.waves = [];
    state.popups = [];
    state.lastResult = null;
    dragPointerId = null;
    dragTargetX = null;

    titleOverlay.classList.add('hidden');
    resultOverlay.classList.add('hidden');
    showBanner('WAVE 1', '深海潜水艦を撃沈せよ！', 2.0);
    updateHud();
    sound.play('click');
    sound.startBgm('cyber');
  }

  function fireBomb() {
    if (state.mode !== 'playing') return;
    if (state.ship.cooldown > 0) return;
    const maxBombs = state.ship.rapidTimer > 0 ? 10 : 6;
    if (state.bombs.length >= maxBombs) return;

    const baseCooldown = state.ship.rapidTimer > 0 ? 0.18 : 0.32;
    state.ship.cooldown = baseCooldown;

    // ドラム缶爆雷が水中でゆっくりプカプカ沈む速度
    const fallSpeed = clamp(viewH * 0.19, 82, 130);
    const sx = state.ship.x;
    const sy = surfaceY + 8;

    if (state.ship.tripleTimer > 0) {
      const spread = clamp(viewW * 0.12, 48, 92);
      [-spread, 0, spread].forEach((vx) => {
        state.bombs.push({
          x: sx,
          y: sy,
          vx,
          vy: fallSpeed * 0.72,
          targetVy: fallSpeed,
          r: 9,
          wobblePhase: rand(0, Math.PI * 2),
          wobbleFreq: rand(3.2, 4.6),
          wobbleAmp: rand(14, 24),
          bubbleTimer: 0,
          hitCount: 0,
        });
      });
    } else {
      state.bombs.push({
        x: sx,
        y: sy,
        vx: state.ship.vx * 0.14,
        vy: fallSpeed * 0.72,
        targetVy: fallSpeed,
        r: 9.5,
        wobblePhase: rand(0, Math.PI * 2),
        wobbleFreq: rand(3.2, 4.6),
        wobbleAmp: rand(14, 24),
        bubbleTimer: 0,
        hitCount: 0,
      });
    }

    // 着水スプラッシュ
    spawnParticles(sx, surfaceY + 2, '#ffffff', 7, 30, 95);
    spawnRing(sx, surfaceY + 4, 28, '#e0f2fe', 2, 120);
    sound.play('drop');
  }

  function spawnSubmarine(forceBoss = false) {
    const deepMin = surfaceY + 58;
    const deepMax = viewH - 36;
    if (deepMax <= deepMin + 10) return;

    const dir = Math.random() < 0.5 ? 1 : -1;
    const speedScale = clamp(viewW / 640, 0.78, 1.35) * (1 + (state.wave - 1) * 0.1);

    if (forceBoss) {
      const w = 108;
      const h = 36;
      const hp = 6 + Math.floor(state.wave * 1.4);
      state.bossActive = true;
      state.bossSpawnedThisWave = true;
      state.subs.push({
        type: 'boss',
        x: dir === 1 ? -w : viewW + w,
        y: clamp(surfaceY + (deepMax - deepMin) * 0.62, deepMin + 24, deepMax - 12),
        w,
        h,
        dir,
        speed: rand(52, 68) * speedScale,
        hp,
        maxHp: hp,
        points: 1500 + state.wave * 250,
        color: '#ef4444',
        bodyLight: '#fecaca',
        glow: '#f97316',
        fireTimer: 1.5,
        chargeTimer: 0,
        hitFlash: 0,
        sonarLit: 0,
      });
      showBanner('⚠ WARNING: キング潜水艦', '巨大ボス潜水艦が出現！', 2.4);
      addFlash('#f97316', 0.22);
      sound.startBgm('boss');
      updateHud();
      return;
    }

    const r = Math.random();
    let type = 'scout';
    if (state.wave >= 2 && r < 0.24) {
      type = 'cruiser';
    } else if (r < 0.52) {
      type = 'viper';
    }

    let spec;
    if (type === 'viper') {
      spec = {
        w: 46,
        h: 18,
        speed: rand(128, 172) * speedScale,
        hp: 1,
        points: 250,
        color: '#facc15',
        bodyLight: '#fef9c3',
        glow: '#f59e0b',
        fireMin: 2.2,
        fireMax: 4.0,
      };
    } else if (type === 'cruiser') {
      spec = {
        w: 68,
        h: 25,
        speed: rand(64, 90) * speedScale,
        hp: 2,
        points: 400,
        color: '#a855f7',
        bodyLight: '#e9d5ff',
        glow: '#c084fc',
        fireMin: 1.8,
        fireMax: 3.1,
      };
    } else {
      spec = {
        w: 56,
        h: 21,
        speed: rand(80, 118) * speedScale,
        hp: 1,
        points: 120,
        color: '#fb923c',
        bodyLight: '#fed7aa',
        glow: '#f97316',
        fireMin: 2.5,
        fireMax: 4.5,
      };
    }

    const depthRatio = Math.random();
    const y = deepMin + depthRatio * (deepMax - deepMin);

    state.subs.push({
      type,
      x: dir === 1 ? -spec.w : viewW + spec.w,
      y,
      w: spec.w,
      h: spec.h,
      dir,
      speed: spec.speed,
      hp: spec.hp,
      maxHp: spec.hp,
      points: spec.points,
      color: spec.color,
      bodyLight: spec.bodyLight,
      glow: spec.glow,
      fireTimer: rand(spec.fireMin * 0.7, spec.fireMax),
      chargeTimer: 0,
      hitFlash: 0,
      sonarLit: 0,
    });
  }

  function maybeDropItem(x, y, guaranteed = false) {
    if (!guaranteed && Math.random() > 0.22) return;
    const r = Math.random();
    let kind = 'rapid';
    if (state.lives < MAX_LIVES && r < 0.42) {
      kind = 'heal';
    } else if (r < 0.72) {
      kind = 'rapid';
    } else {
      kind = 'triple';
    }
    state.items.push({
      x,
      y,
      kind,
      vy: -56,
      phase: rand(0, Math.PI * 2),
      r: 13,
      life: 11,
    });
  }

  function destroySub(sub, isChain = false) {
    // コンボ更新
    state.combo += 1;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    state.comboTimer = COMBO_WINDOW;
    const mult = Math.min(1 + (state.combo - 1) * 0.5, 5);
    const gained = Math.round(sub.points * mult);
    state.score += gained;
    state.sunkTotal += 1;
    state.sunkInWave += 1;

    const isBoss = sub.type === 'boss';
    spawnParticles(sub.x, sub.y, sub.color, isBoss ? 48 : 22, 60, isBoss ? 290 : 210);
    spawnParticles(sub.x, sub.y, '#ffffff', isBoss ? 18 : 8, 40, 150);
    spawnRing(sub.x, sub.y, isBoss ? 130 : 72, sub.color, isBoss ? 4 : 2.5, isBoss ? 340 : 280);

    const comboLabel = state.combo >= 2 ? ` x${state.combo} COMBO!` : '';
    const prefix = isChain ? 'CHAIN ' : '';
    spawnPopup(
      sub.x,
      sub.y - 10,
      `${prefix}+${gained}${comboLabel}`,
      isBoss ? '#ffd166' : state.combo >= 3 ? '#ff70b8' : '#00f5d4',
      isBoss ? 20 : state.combo >= 3 ? 17 : 15
    );

    addShake(isBoss ? 14 : 6 + Math.min(state.combo, 5), isBoss ? 0.42 : 0.22);
    if (isBoss) {
      state.hitstop = 0.08;
      addFlash('#ffd166', 0.35);
      state.bossActive = false;
      sound.play('fanfare');
      sound.startBgm('cyber');
      maybeDropItem(sub.x, sub.y, true);
    } else {
      if (state.combo >= 3 || isChain) state.hitstop = 0.035;
      sound.play('hit');
      maybeDropItem(sub.x, sub.y, false);
    }

    // 爆風による連鎖ダメージ（近接潜水艦を巻き込む）
    const blastRadius = isBoss ? 115 : 64;
    for (let i = state.subs.length - 1; i >= 0; i--) {
      const other = state.subs[i];
      if (other === sub || other._dead) continue;
      const dx = other.x - sub.x;
      const dy = other.y - sub.y;
      if (Math.hypot(dx, dy) < blastRadius + other.w * 0.35) {
        other.hp -= 1;
        other.hitFlash = 0.2;
        if (other.hp <= 0) {
          other._dead = true;
          destroySub(other, true);
        }
      }
    }

    // ウェーブクリアチェック
    checkWaveProgress();
    updateHud();
  }

  function checkWaveProgress() {
    if (state.bossActive) return;
    const isBossWave = state.wave % 3 === 0;
    if (isBossWave && !state.bossSpawnedThisWave && state.sunkInWave >= Math.max(4, state.waveQuota - 2)) {
      spawnSubmarine(true);
      return;
    }
    if (state.sunkInWave >= state.waveQuota && (!isBossWave || state.bossSpawnedThisWave)) {
      const waveBonus = state.wave * 350;
      state.score += waveBonus;
      state.wave += 1;
      state.sunkInWave = 0;
      state.waveQuota = 8 + state.wave * 2;
      state.bossSpawnedThisWave = false;
      showBanner(`WAVE ${state.wave}`, `CLEAR BONUS +${waveBonus}`, 2.1);
      addFlash('#00f5d4', 0.22);
      sound.play('powerup');
    }
  }

  function damagePlayer() {
    if (state.ship.invuln > 0 || state.mode !== 'playing') return;
    state.lives -= 1;
    state.combo = 0;
    state.comboTimer = 0;
    state.ship.invuln = 1.9;
    addShake(12, 0.35);
    addFlash('#ff2a85', 0.42);
    spawnParticles(state.ship.x, surfaceY, '#ff2a85', 26, 60, 220);
    spawnPopup(state.ship.x, surfaceY - 22, 'HULL HIT!', '#ff4d8d', 18);
    sound.play('wrong');
    updateHud();

    if (state.lives <= 0) {
      triggerGameOver();
    }
  }

  function triggerGameOver() {
    state.mode = 'gameover';
    sound.stopBgm();
    sound.play('lose');

    const submitRes = scoreApi.submit(GAME_ID, state.score) || {
      isNewRecord: false,
      best: state.score,
    };
    const rank = getRank(state.score);
    state.lastResult = {
      score: state.score,
      best: Math.max(state.score, Number(submitRes.best || 0)),
      isNewRecord: Boolean(submitRes.isNewRecord),
      wave: state.wave,
      maxCombo: state.maxCombo,
      sunkTotal: state.sunkTotal,
      rank,
    };

    newRecordBadge.innerHTML = state.lastResult.isNewRecord
      ? '<span class="sh-new-record">✨ NEW MONTHLY RECORD! ✨</span>'
      : '';
    rankBadge.textContent = rank.grade;
    rankBadge.style.color = rank.color;
    rankLabel.textContent = rank.label;
    resScoreEl.textContent = state.score.toLocaleString();
    resBestEl.textContent = state.lastResult.best.toLocaleString();
    resWaveEl.textContent = `WAVE ${state.wave}`;
    resStatsEl.textContent = `${state.maxCombo}x / ${state.sunkTotal}隻`;
    copyBtn.textContent = '📋 Discord用結果をコピー';
    refreshTitleBest();
    resultOverlay.classList.remove('hidden');
  }

  // 更新ループ
  function update(dt) {
    state.time += dt;

    if (state.hitstop > 0) {
      state.hitstop -= dt;
      return;
    }

    if (state.shakeTime > 0) {
      state.shakeTime = Math.max(0, state.shakeTime - dt);
      if (state.shakeTime === 0) state.shakePower = 0;
    }
    if (state.flashAlpha > 0) {
      state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.4);
    }
    if (state.bannerTimer > 0) {
      state.bannerTimer = Math.max(0, state.bannerTimer - dt);
    }

    // 環境水泡
    for (const b of state.ambientBubbles) {
      b.y -= b.vy * dt;
      b.x += Math.sin(state.time * 2 + b.phase) * 8 * dt;
      if (b.y < surfaceY + 6) {
        b.y = viewH + rand(4, 20);
        b.x = Math.random() * viewW;
      }
    }

    // パーティクル＆波紋＆ポップアップ
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.waves.length - 1; i >= 0; i--) {
      const w = state.waves[i];
      w.r += w.speed * dt;
      if (w.isSonar) {
        for (const sub of state.subs) {
          const dist = Math.hypot(sub.x - w.x, sub.y - w.y);
          if (Math.abs(dist - w.r) < 18) {
            sub.sonarLit = 0.55;
          }
        }
      }
      if (w.r >= w.maxR) state.waves.splice(i, 1);
    }
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y += pop.vy * dt;
      pop.life -= dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    if (state.mode !== 'playing') {
      // タイトル背景用のソナー演出
      state.sonarTimer -= dt;
      if (state.sonarTimer <= 0) {
        state.sonarTimer = 2.8;
        spawnRing(viewW * 0.5, surfaceY + (viewH - surfaceY) * 0.45, Math.max(viewW, viewH) * 0.6, 'rgba(255, 255, 255, 0.45)', 1.5, 160, true);
      }
      return;
    }

    // ソナー波紋（自機直下から定期発振）
    state.sonarTimer -= dt;
    if (state.sonarTimer <= 0) {
      state.sonarTimer = 2.6;
      spawnRing(state.ship.x, surfaceY + 12, Math.max(viewW, viewH) * 0.85, 'rgba(224, 242, 254, 0.5)', 1.6, 210, true);
    }

    // コンボタイマー
    if (state.combo > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 0;
        state.comboTimer = 0;
      }
    }

    // 自機移動（PCとタッチで公平な同一最大速度）
    const ship = state.ship;
    const maxSpeed = clamp(viewW * 0.62, 240, 440);
    let moveDir = 0;
    if (keys.left || padState.left) moveDir -= 1;
    if (keys.right || padState.right) moveDir += 1;

    if (moveDir !== 0) {
      dragTargetX = null;
      ship.vx = moveDir * maxSpeed;
    } else if (dragTargetX !== null) {
      const diff = dragTargetX - ship.x;
      if (Math.abs(diff) > 4) {
        ship.vx = clamp(diff * 10, -maxSpeed, maxSpeed);
      } else {
        ship.vx = 0;
      }
    } else {
      ship.vx *= Math.pow(0.001, dt);
      if (Math.abs(ship.vx) < 4) ship.vx = 0;
    }

    ship.x = clamp(ship.x + ship.vx * dt, 34, viewW - 34);
    ship.tilt = clamp(ship.vx / maxSpeed, -1, 1) * 0.1;

    // 航跡パーティクル
    if (Math.abs(ship.vx) > 45 && Math.random() < 0.45) {
      state.particles.push({
        x: ship.x - Math.sign(ship.vx) * 26,
        y: surfaceY + 2,
        vx: -Math.sign(ship.vx) * rand(20, 60),
        vy: rand(-24, -4),
        r: rand(1.6, 3.2),
        color: '#ffffff',
        life: 0.35,
        maxLife: 0.35,
        drag: 0.92,
      });
    }

    if (ship.cooldown > 0) ship.cooldown = Math.max(0, ship.cooldown - dt);
    if (ship.invuln > 0) ship.invuln = Math.max(0, ship.invuln - dt);

    let buffChanged = false;
    if (ship.rapidTimer > 0) {
      const prev = Math.ceil(ship.rapidTimer);
      ship.rapidTimer = Math.max(0, ship.rapidTimer - dt);
      if (Math.ceil(ship.rapidTimer) !== prev) buffChanged = true;
    }
    if (ship.tripleTimer > 0) {
      const prev = Math.ceil(ship.tripleTimer);
      ship.tripleTimer = Math.max(0, ship.tripleTimer - dt);
      if (Math.ceil(ship.tripleTimer) !== prev) buffChanged = true;
    }
    if (buffChanged) updateHud();

    if (keys.fire || padState.fire) {
      fireBomb();
    }

    // 潜水艦スポーン
    state.spawnTimer -= dt;
    const maxSubs = Math.min(4 + state.wave, 10);
    if (state.spawnTimer <= 0 && state.subs.length < maxSubs) {
      spawnSubmarine(false);
      state.spawnTimer = Math.max(0.55, 1.55 - state.wave * 0.1) * rand(0.75, 1.25);
    }

    // 爆雷の更新＆当たり判定（ドラム缶がゆらゆらプカプカ沈み、シュルシュル泡を出す）
    for (let i = state.bombs.length - 1; i >= 0; i--) {
      const b = state.bombs[i];
      b.wobblePhase = (b.wobblePhase || 0) + (b.wobbleFreq || 3.8) * dt;
      const swayVx = Math.cos(b.wobblePhase) * (b.wobbleAmp || 18);
      // 緩やかに終端速度へ近づき、少し上下に息づくプカプカ感
      b.vy += ((b.targetVy || 100) - b.vy) * Math.min(1, dt * 2.2);
      const bobVy = Math.sin(b.wobblePhase * 1.6) * 14;

      b.x = clamp(b.x + (b.vx + swayVx) * dt, 16, viewW - 16);
      b.y += (b.vy + bobVy) * dt;
      b.vx *= Math.pow(0.18, dt);

      // シュルシュルシュル〜っと細かい白い泡を連続生成
      b.bubbleTimer -= dt;
      if (b.bubbleTimer <= 0) {
        b.bubbleTimer = 0.026;
        const count = Math.random() < 0.45 ? 2 : 1;
        for (let k = 0; k < count; k++) {
          state.particles.push({
            x: b.x + rand(-6, 6),
            y: b.y - rand(4, 9),
            vx: rand(-14, 14) - swayVx * 0.15,
            vy: rand(-52, -24),
            r: rand(1.1, 2.6),
            color: k === 0 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(186, 230, 253, 0.78)',
            life: rand(0.55, 0.95),
            maxLife: 0.95,
            drag: 0.985,
          });
        }
      }

      let exploded = false;

      // 魚雷の迎撃判定
      for (let t = state.torpedoes.length - 1; t >= 0; t--) {
        const torp = state.torpedoes[t];
        if (Math.hypot(b.x - torp.x, b.y - torp.y) < b.r + torp.r + 6) {
          state.torpedoes.splice(t, 1);
          state.score += 50;
          spawnParticles(torp.x, torp.y, '#00f5d4', 12, 40, 140);
          spawnRing(torp.x, torp.y, 34, '#00f5d4', 2, 220);
          spawnPopup(torp.x, torp.y - 6, 'INTERCEPT +50', '#72efdd', 13);
          sound.play('hit');
          updateHud();
          exploded = true;
          break;
        }
      }

      // 潜水艦との衝突判定
      if (!exploded) {
        for (let s = state.subs.length - 1; s >= 0; s--) {
          const sub = state.subs[s];
          if (sub._dead) continue;
          const dx = Math.abs(b.x - sub.x);
          const dy = Math.abs(b.y - sub.y);
          if (dx < sub.w * 0.52 + b.r && dy < sub.h * 0.62 + b.r) {
            exploded = true;
            sub.hp -= 1;
            sub.hitFlash = 0.22;
            if (sub.hp <= 0) {
              sub._dead = true;
              destroySub(sub, false);
            } else {
              // 装甲ヒット
              if (sub.type === 'cruiser') sub.speed *= 1.28;
              spawnParticles(b.x, b.y, '#ffd166', 12, 45, 150);
              spawnRing(b.x, b.y, 40, '#ffd166', 2, 240);
              spawnPopup(sub.x, sub.y - 14, 'ARMOR HIT!', '#ffd166', 13);
              addShake(4, 0.14);
              sound.play('hit');
            }
            break;
          }
        }
      }

      if (exploded || b.y > viewH + 14) {
        if (!exploded && b.y > viewH + 14) {
          // 海底着弾の小さな泡
          spawnParticles(b.x, viewH - 4, '#3a86ff', 5, 20, 60);
        }
        state.bombs.splice(i, 1);
      }
    }

    // 撃沈済み潜水艦を除去＆生存潜水艦の更新
    for (let i = state.subs.length - 1; i >= 0; i--) {
      const sub = state.subs[i];
      if (sub._dead) {
        state.subs.splice(i, 1);
        continue;
      }
      sub.x += sub.dir * sub.speed * dt;
      if (sub.hitFlash > 0) sub.hitFlash = Math.max(0, sub.hitFlash - dt);
      if (sub.sonarLit > 0) sub.sonarLit = Math.max(0, sub.sonarLit - dt);

      // ボスは画面端で折り返す
      if (sub.type === 'boss') {
        if (sub.dir === 1 && sub.x > viewW - sub.w * 0.55) {
          sub.dir = -1;
        } else if (sub.dir === -1 && sub.x < sub.w * 0.55) {
          sub.dir = 1;
        }
      } else {
        if ((sub.dir === 1 && sub.x > viewW + sub.w) || (sub.dir === -1 && sub.x < -sub.w)) {
          state.subs.splice(i, 1);
          continue;
        }
      }

      // 魚雷発射ロジック（画面内にいるときのみ）
      if (sub.x > 28 && sub.x < viewW - 28) {
        sub.fireTimer -= dt;
        if (sub.fireTimer <= 0.45 && sub.fireTimer > 0) {
          sub.chargeTimer = 0.45 - sub.fireTimer;
        } else {
          sub.chargeTimer = 0;
        }
        if (sub.fireTimer <= 0) {
          const torpSpeed = clamp(viewH * 0.35, 130, 215) * (1 + Math.min(state.wave * 0.05, 0.45));
          if (sub.type === 'boss') {
            [-52, 0, 52].forEach((vx) => {
              state.torpedoes.push({
                x: sub.x + vx * 0.35,
                y: sub.y - sub.h * 0.5,
                vx,
                vy: -torpSpeed,
                r: 6,
                trailTimer: 0,
              });
            });
            sub.fireTimer = Math.max(1.4, 2.4 - state.wave * 0.08);
          } else {
            // 自機方向へわずかに誘導角をつける（避けやすい範囲）
            const aimVx = clamp((state.ship.x - sub.x) * 0.16, -42, 42);
            state.torpedoes.push({
              x: sub.x,
              y: sub.y - sub.h * 0.5,
              vx: aimVx,
              vy: -torpSpeed,
              r: 5.5,
              trailTimer: 0,
            });
            sub.fireTimer = Math.max(1.5, rand(2.3, 4.0) - state.wave * 0.1);
          }
          spawnRing(sub.x, sub.y - sub.h * 0.4, 22, '#ff4d8d', 1.6, 120);
        }
      }
    }

    // 魚雷の更新
    for (let i = state.torpedoes.length - 1; i >= 0; i--) {
      const t = state.torpedoes[i];
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.trailTimer -= dt;
      if (t.trailTimer <= 0) {
        t.trailTimer = 0.04;
        state.particles.push({
          x: t.x,
          y: t.y + 6,
          vx: rand(-8, 8),
          vy: rand(10, 24),
          r: rand(1.4, 2.6),
          color: '#ff4d8d',
          life: 0.3,
          maxLife: 0.3,
          drag: 0.94,
        });
      }

      // 自機との当たり判定
      if (Math.abs(t.x - ship.x) < 28 && Math.abs(t.y - surfaceY) < 16) {
        state.torpedoes.splice(i, 1);
        damagePlayer();
        continue;
      }

      // 海面到達で水柱を上げて消滅
      if (t.y <= surfaceY - 4) {
        spawnParticles(t.x, surfaceY, '#ff70b8', 7, 25, 85);
        state.torpedoes.splice(i, 1);
      }
    }

    // アイテムの更新＆取得判定
    for (let i = state.items.length - 1; i >= 0; i--) {
      const it = state.items[i];
      it.life -= dt;
      if (it.y > surfaceY + 4) {
        it.y += it.vy * dt;
        it.x += Math.sin(state.time * 4 + it.phase) * 20 * dt;
      } else {
        it.y = surfaceY + 4 + Math.sin(state.time * 5 + it.phase) * 3;
      }
      it.x = clamp(it.x, 24, viewW - 24);

      if (Math.abs(it.x - ship.x) < 36 && Math.abs(it.y - surfaceY) < 28) {
        if (it.kind === 'heal') {
          if (state.lives < MAX_LIVES) {
            state.lives += 1;
            spawnPopup(it.x, surfaceY - 18, 'REPAIR +1 ❤️', '#00f5d4', 16);
          } else {
            state.score += 300;
            spawnPopup(it.x, surfaceY - 18, 'FULL HP +300', '#ffd166', 16);
          }
        } else if (it.kind === 'rapid') {
          ship.rapidTimer = 10;
          spawnPopup(it.x, surfaceY - 18, '⚡ RAPID FIRE!', '#ffd166', 16);
        } else if (it.kind === 'triple') {
          ship.tripleTimer = 10;
          spawnPopup(it.x, surfaceY - 18, '🔱 3-WAY BOMB!', '#ff70b8', 16);
        }
        spawnParticles(it.x, it.y, '#00f5d4', 18, 40, 160);
        sound.play('powerup');
        updateHud();
        state.items.splice(i, 1);
        continue;
      }

      if (it.life <= 0) {
        state.items.splice(i, 1);
      }
    }
  }

  // 描画処理
  function draw() {
    ctx2d.save();
    ctx2d.scale(dpr, dpr);

    // 画面シェイク
    if (state.shakeTime > 0 && state.shakePower > 0) {
      const ox = (Math.random() - 0.5) * 2 * state.shakePower;
      const oy = (Math.random() - 0.5) * 2 * state.shakePower;
      ctx2d.translate(ox, oy);
    }

    // 1. 明るい昼の青空グラデーション
    const skyGrad = ctx2d.createLinearGradient(0, 0, 0, surfaceY);
    skyGrad.addColorStop(0, '#38bdf8');
    skyGrad.addColorStop(0.6, '#7dd3fc');
    skyGrad.addColorStop(1, '#e0f2fe');
    ctx2d.fillStyle = skyGrad;
    ctx2d.fillRect(0, 0, viewW, surfaceY);

    // やさしい太陽
    const sunX = viewW * 0.84;
    const sunY = Math.max(18, surfaceY * 0.34);
    const sunGlow = ctx2d.createRadialGradient(sunX, sunY, 4, sunX, sunY, 38);
    sunGlow.addColorStop(0, '#fef08a');
    sunGlow.addColorStop(0.45, 'rgba(253, 224, 71, 0.55)');
    sunGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx2d.fillStyle = sunGlow;
    ctx2d.beginPath();
    ctx2d.arc(sunX, sunY, 38, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.fillStyle = '#fde047';
    ctx2d.beginPath();
    ctx2d.arc(sunX, sunY, 13, 0, Math.PI * 2);
    ctx2d.fill();

    // ふわふわ白い雲
    for (const cl of clouds) {
      const cx = (((cl.rx + state.time * cl.speed) % 1.25) - 0.12) * viewW;
      const cy = cl.ry * (surfaceY - 12);
      const s = cl.scale * clamp(surfaceY / 88, 0.65, 1.1);
      ctx2d.save();
      ctx2d.translate(cx, cy);
      ctx2d.scale(s, s);
      ctx2d.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx2d.beginPath();
      ctx2d.arc(-14, 3, 10, 0, Math.PI * 2);
      ctx2d.arc(0, -2, 13, 0, Math.PI * 2);
      ctx2d.arc(14, 3, 9, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.restore();
    }

    // 遠景の爽やかな島と小さな白い灯台シルエット
    ctx2d.fillStyle = '#7dd3fc';
    ctx2d.beginPath();
    ctx2d.moveTo(0, surfaceY);
    for (let x = 0; x <= viewW; x += 60) {
      const h = 5 + Math.sin(x * 0.015 + 1.2) * 5 + Math.cos(x * 0.03) * 3;
      ctx2d.lineTo(x, surfaceY - Math.max(2, h));
    }
    ctx2d.lineTo(viewW, surfaceY);
    ctx2d.closePath();
    ctx2d.fill();

    // 緑の小島（左奥）
    const islX = viewW * 0.14;
    ctx2d.fillStyle = '#34d399';
    ctx2d.beginPath();
    ctx2d.ellipse(islX, surfaceY + 2, 34, 11, 0, Math.PI, Math.PI * 2);
    ctx2d.fill();
    // 白い灯台
    ctx2d.fillStyle = '#ffffff';
    ctx2d.fillRect(islX - 3, surfaceY - 17, 6, 12);
    ctx2d.fillStyle = '#ef4444';
    ctx2d.fillRect(islX - 4, surfaceY - 19, 8, 3);

    // 2. 澄んだアクアブルー〜ディープブルーの海グラデーション
    const seaGrad = ctx2d.createLinearGradient(0, surfaceY, 0, viewH);
    seaGrad.addColorStop(0, '#0ea5e9');
    seaGrad.addColorStop(0.32, '#0284c7');
    seaGrad.addColorStop(0.72, '#0369a1');
    seaGrad.addColorStop(1, '#1e3a8a');
    ctx2d.fillStyle = seaGrad;
    ctx2d.fillRect(0, surfaceY, viewW, viewH - surfaceY);

    // 海面から差し込む太陽の光のカーテン（サンビーム）
    ctx2d.save();
    for (let i = 0; i < 4; i++) {
      const bx = viewW * (0.16 + i * 0.23) + Math.sin(state.time * 0.7 + i) * 14;
      const beamGrad = ctx2d.createLinearGradient(bx, surfaceY, bx + 40, viewH * 0.85);
      beamGrad.addColorStop(0, 'rgba(224, 242, 254, 0.22)');
      beamGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
      ctx2d.fillStyle = beamGrad;
      ctx2d.beginPath();
      ctx2d.moveTo(bx - 16, surfaceY);
      ctx2d.lineTo(bx + 18, surfaceY);
      ctx2d.lineTo(bx + 76, viewH);
      ctx2d.lineTo(bx + 14, viewH);
      ctx2d.closePath();
      ctx2d.fill();
    }
    ctx2d.restore();

    // 明るい海の深度ライン
    ctx2d.strokeStyle = 'rgba(224, 242, 254, 0.16)';
    ctx2d.lineWidth = 1;
    const depthStep = 64;
    ctx2d.font = 'bold 10px system-ui, sans-serif';
    ctx2d.fillStyle = 'rgba(224, 242, 254, 0.55)';
    for (let y = surfaceY + depthStep, m = 100; y < viewH - 18; y += depthStep, m += 100) {
      ctx2d.beginPath();
      ctx2d.moveTo(0, y);
      ctx2d.lineTo(viewW, y);
      ctx2d.stroke();
      ctx2d.fillText(`-${m}m`, 8, y - 4);
    }

    // 海底のやさしい砂地シルエット
    ctx2d.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx2d.beginPath();
    ctx2d.moveTo(0, viewH);
    for (let x = 0; x <= viewW; x += 32) {
      const sy = viewH - 8 + Math.sin(x * 0.04) * 3;
      ctx2d.lineTo(x, sy);
    }
    ctx2d.lineTo(viewW, viewH);
    ctx2d.closePath();
    ctx2d.fill();

    // 環境水泡
    for (const b of state.ambientBubbles) {
      ctx2d.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.65, b.alpha + 0.15)})`;
      ctx2d.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx2d.lineWidth = 1.2;
      ctx2d.beginPath();
      ctx2d.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.stroke();
    }

    // ソナー＆衝撃波リング
    for (const w of state.waves) {
      const prog = w.r / w.maxR;
      const alpha = Math.max(0, 1 - prog);
      ctx2d.save();
      ctx2d.globalAlpha = alpha * (w.isSonar ? 0.5 : 0.85);
      ctx2d.strokeStyle = w.color;
      ctx2d.lineWidth = w.lineWidth;
      ctx2d.beginPath();
      ctx2d.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      ctx2d.stroke();
      ctx2d.restore();
    }

    // 3. 潜水艦の描画
    for (const sub of state.subs) {
      drawSubmarine(sub);
    }

    // 4. 爆雷の描画（ゆらゆら揺れて沈むドラム缶型・爆雷）
    for (const b of state.bombs) {
      ctx2d.save();
      ctx2d.translate(b.x, b.y);
      const tilt = Math.sin(b.wobblePhase || 0) * 0.28;
      ctx2d.rotate(tilt);

      const dw = 15;
      const dh = 19;
      // ドラム缶本体
      ctx2d.fillStyle = '#334155';
      ctx2d.strokeStyle = '#ffffff';
      ctx2d.lineWidth = 1.6;
      ctx2d.beginPath();
      if (ctx2d.roundRect) {
        ctx2d.roundRect(-dw / 2, -dh / 2, dw, dh, 3.5);
      } else {
        ctx2d.rect(-dw / 2, -dh / 2, dw, dh);
      }
      ctx2d.fill();
      ctx2d.stroke();

      // ドラム缶の黄色い警告バンド（2本のリブ）
      ctx2d.fillStyle = '#facc15';
      ctx2d.fillRect(-dw / 2 + 1, -4.5, dw - 2, 2.5);
      ctx2d.fillRect(-dw / 2 + 1, 2, dw - 2, 2.5);

      // 中央の点滅ライト
      ctx2d.fillStyle = Math.sin(state.time * 18 + (b.wobblePhase || 0)) > 0 ? '#ef4444' : '#fef08a';
      ctx2d.beginPath();
      ctx2d.arc(0, 0, 2.3, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.restore();
    }

    // 5. 魚雷の描画（赤い警戒魚雷）
    for (const t of state.torpedoes) {
      ctx2d.save();
      ctx2d.translate(t.x, t.y);
      const ang = Math.atan2(t.vy, t.vx) + Math.PI / 2;
      ctx2d.rotate(ang);
      ctx2d.fillStyle = '#ef4444';
      ctx2d.strokeStyle = '#ffffff';
      ctx2d.lineWidth = 1.5;
      ctx2d.beginPath();
      ctx2d.moveTo(0, -10);
      ctx2d.lineTo(5, 4);
      ctx2d.lineTo(0, 8);
      ctx2d.lineTo(-5, 4);
      ctx2d.closePath();
      ctx2d.fill();
      ctx2d.stroke();
      ctx2d.fillStyle = '#fef08a';
      ctx2d.beginPath();
      ctx2d.arc(0, -3, 2, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.restore();
    }

    // 6. アイテムの描画
    for (const it of state.items) {
      drawItem(it);
    }

    // 7. 爽やかな白波（海面）
    drawSurfaceWaves();

    // 8. 自機（ポップな駆逐艦）
    drawDestroyer();

    // 9. パーティクル
    for (const p of state.particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx2d.save();
      ctx2d.globalAlpha = alpha;
      ctx2d.fillStyle = p.color;
      ctx2d.beginPath();
      ctx2d.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.restore();
    }

    // 10. フローティングスコア＆コンボ（視認性抜群の白縁/濃紺縁付き）
    for (const pop of state.popups) {
      const alpha = clamp(pop.life / pop.maxLife, 0, 1);
      ctx2d.save();
      ctx2d.globalAlpha = alpha;
      ctx2d.font = `900 ${pop.size}px system-ui, sans-serif`;
      ctx2d.textAlign = 'center';
      ctx2d.lineWidth = 3.5;
      ctx2d.strokeStyle = 'rgba(15, 23, 42, 0.72)';
      ctx2d.strokeText(pop.text, pop.x, pop.y);
      ctx2d.fillStyle = pop.color;
      ctx2d.fillText(pop.text, pop.x, pop.y);
      ctx2d.restore();
    }

    // 11. コンボメーター（プレイ中に右上付近）
    if (state.mode === 'playing' && state.combo >= 2) {
      const ratio = clamp(state.comboTimer / COMBO_WINDOW, 0, 1);
      ctx2d.save();
      ctx2d.textAlign = 'right';
      ctx2d.font = '900 22px system-ui, sans-serif';
      ctx2d.lineWidth = 4;
      ctx2d.strokeStyle = '#c2410c';
      ctx2d.strokeText(`${state.combo} COMBO!`, viewW - 14, surfaceY - 22);
      ctx2d.fillStyle = '#fde047';
      ctx2d.fillText(`${state.combo} COMBO!`, viewW - 14, surfaceY - 22);
      ctx2d.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx2d.fillRect(viewW - 124, surfaceY - 14, 110, 6);
      ctx2d.fillStyle = '#f97316';
      ctx2d.fillRect(viewW - 124, surfaceY - 14, 110 * ratio, 6);
      ctx2d.restore();
    }

    // 12. ウェーブバナー
    if (state.bannerTimer > 0) {
      const alpha = clamp(state.bannerTimer * 1.4, 0, 1);
      ctx2d.save();
      ctx2d.globalAlpha = alpha;
      ctx2d.textAlign = 'center';
      const cy = surfaceY + (viewH - surfaceY) * 0.34;
      ctx2d.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx2d.fillRect(0, cy - 34, viewW, 64);
      ctx2d.strokeStyle = state.bossActive ? '#ef4444' : '#0ea5e9';
      ctx2d.lineWidth = 2.5;
      ctx2d.beginPath();
      ctx2d.moveTo(0, cy - 34);
      ctx2d.lineTo(viewW, cy - 34);
      ctx2d.moveTo(0, cy + 30);
      ctx2d.lineTo(viewW, cy + 30);
      ctx2d.stroke();

      ctx2d.font = '900 24px system-ui, sans-serif';
      ctx2d.fillStyle = state.bossActive ? '#dc2626' : '#0284c7';
      ctx2d.fillText(state.bannerText, viewW * 0.5, cy - 2);
      if (state.bannerSub) {
        ctx2d.font = '700 13px system-ui, sans-serif';
        ctx2d.fillStyle = '#334155';
        ctx2d.fillText(state.bannerSub, viewW * 0.5, cy + 19);
      }
      ctx2d.restore();
    }

    // 画面フラッシュ
    if (state.flashAlpha > 0) {
      ctx2d.fillStyle = state.flashColor;
      ctx2d.globalAlpha = state.flashAlpha;
      ctx2d.fillRect(0, 0, viewW, viewH);
    }

    ctx2d.restore();
  }

  function drawSurfaceWaves() {
    ctx2d.save();
    // 背面の水色波
    ctx2d.beginPath();
    ctx2d.moveTo(0, surfaceY);
    for (let x = 0; x <= viewW; x += 18) {
      const y = surfaceY + Math.sin(x * 0.025 + state.time * 2.4) * 3.5;
      ctx2d.lineTo(x, y);
    }
    ctx2d.strokeStyle = 'rgba(186, 230, 253, 0.8)';
    ctx2d.lineWidth = 2.5;
    ctx2d.stroke();

    // 前面の白い波頭
    ctx2d.beginPath();
    ctx2d.moveTo(0, surfaceY + 2);
    for (let x = 0; x <= viewW; x += 16) {
      const y = surfaceY + 2 + Math.sin(x * 0.032 - state.time * 3.1) * 3;
      ctx2d.lineTo(x, y);
    }
    ctx2d.strokeStyle = '#ffffff';
    ctx2d.lineWidth = 2.8;
    ctx2d.stroke();
    ctx2d.restore();
  }

  function drawDestroyer() {
    const ship = state.ship;
    if (ship.invuln > 0 && Math.floor(state.time * 16) % 2 === 0) return;

    ctx2d.save();
    const bob = Math.sin(state.time * 4.2) * 2.2;
    ctx2d.translate(ship.x, surfaceY + bob);
    ctx2d.rotate(ship.tilt);

    // パワーアップオーラ
    if (ship.tripleTimer > 0 || ship.rapidTimer > 0) {
      ctx2d.strokeStyle = ship.tripleTimer > 0 ? '#ec4899' : '#f59e0b';
      ctx2d.lineWidth = 2.5;
      ctx2d.beginPath();
      ctx2d.ellipse(0, -4, 38, 17, 0, 0, Math.PI * 2);
      ctx2d.stroke();
    }

    // 艦体（爽やかな白×ネイビー×レッドの駆逐艦）
    ctx2d.fillStyle = '#ffffff';
    ctx2d.strokeStyle = '#1e3a8a';
    ctx2d.lineWidth = 2;

    ctx2d.beginPath();
    ctx2d.moveTo(-31, 4);
    ctx2d.lineTo(-24, -7);
    ctx2d.lineTo(24, -7);
    ctx2d.lineTo(33, 4);
    ctx2d.lineTo(22, 9);
    ctx2d.lineTo(-22, 9);
    ctx2d.closePath();
    ctx2d.fill();
    ctx2d.stroke();

    // 元気な赤い喫水ストライプ
    ctx2d.fillStyle = '#ef4444';
    ctx2d.fillRect(-24, 3.5, 48, 3.5);

    // 煙突（オレンジ）
    ctx2d.fillStyle = '#f97316';
    ctx2d.strokeStyle = '#1e3a8a';
    ctx2d.lineWidth = 1.6;
    ctx2d.fillRect(-17, -14, 6, 7);
    ctx2d.strokeRect(-17, -14, 6, 7);

    // 艦橋（ライトブルー＆白）
    ctx2d.fillStyle = '#bae6fd';
    ctx2d.beginPath();
    ctx2d.moveTo(-8, -7);
    ctx2d.lineTo(-4, -19);
    ctx2d.lineTo(10, -19);
    ctx2d.lineTo(14, -7);
    ctx2d.closePath();
    ctx2d.fill();
    ctx2d.stroke();

    // 艦橋の窓
    ctx2d.fillStyle = '#0284c7';
    ctx2d.fillRect(-2, -16, 10, 4);

    // レーダーアンテナ（イエロー）
    ctx2d.strokeStyle = '#1e3a8a';
    ctx2d.lineWidth = 2;
    ctx2d.beginPath();
    ctx2d.moveTo(3, -19);
    ctx2d.lineTo(3, -26);
    ctx2d.moveTo(-3, -24);
    ctx2d.lineTo(9, -24);
    ctx2d.stroke();

    // 丸窓
    ctx2d.fillStyle = '#0ea5e9';
    for (const wx of [-12, 0, 12]) {
      ctx2d.beginPath();
      ctx2d.arc(wx, -1.5, 2.2, 0, Math.PI * 2);
      ctx2d.fill();
    }
    ctx2d.restore();
  }

  function drawSubmarine(sub) {
    ctx2d.save();
    ctx2d.translate(sub.x, sub.y);
    ctx2d.scale(sub.dir, 1);

    const hw = sub.w * 0.5;
    const hh = sub.h * 0.5;
    const isHit = sub.hitFlash > 0;
    const bodyCol = isHit ? '#ffffff' : sub.color;
    const outlineCol = sub.sonarLit > 0 ? '#fef08a' : '#0f172a';

    // 魚雷発射直前のチャージ警告リング
    if (sub.chargeTimer > 0) {
      ctx2d.strokeStyle = '#fde047';
      ctx2d.lineWidth = 2.4;
      ctx2d.beginPath();
      ctx2d.arc(0, -hh, 6 + sub.chargeTimer * 26, 0, Math.PI * 2);
      ctx2d.stroke();
    }

    // 司令塔
    ctx2d.fillStyle = bodyCol;
    ctx2d.strokeStyle = outlineCol;
    ctx2d.lineWidth = sub.type === 'boss' ? 2.6 : 2;
    const tx = -hw * 0.25;
    const ty = -hh - hh * 0.58;
    const tw = hw * 0.5;
    const th = hh * 0.68;
    ctx2d.beginPath();
    if (typeof ctx2d.roundRect === 'function') {
      ctx2d.roundRect(tx, ty, tw, th, 4);
    } else {
      ctx2d.rect(tx, ty, tw, th);
    }
    ctx2d.fill();
    ctx2d.stroke();

    // 尾翼プロペラ
    ctx2d.beginPath();
    ctx2d.moveTo(-hw + 2, 0);
    ctx2d.lineTo(-hw - 9, -hh * 0.65);
    ctx2d.lineTo(-hw - 9, hh * 0.65);
    ctx2d.closePath();
    ctx2d.fillStyle = sub.bodyLight || '#ffffff';
    ctx2d.fill();
    ctx2d.stroke();

    // 艦体ボディ（カラフルでポップ！）
    ctx2d.beginPath();
    ctx2d.ellipse(0, 0, hw, hh, 0, 0, Math.PI * 2);
    ctx2d.fillStyle = bodyCol;
    ctx2d.fill();
    ctx2d.stroke();

    // 上部ハイライト
    if (!isHit) {
      ctx2d.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx2d.beginPath();
      ctx2d.ellipse(hw * 0.05, -hh * 0.35, hw * 0.65, hh * 0.28, 0, 0, Math.PI * 2);
      ctx2d.fill();
    }

    // 可愛い丸窓
    const winCount = sub.type === 'boss' ? 4 : sub.type === 'cruiser' ? 3 : 2;
    for (let i = 0; i < winCount; i++) {
      const wx = -hw * 0.34 + (i / Math.max(1, winCount - 1)) * (hw * 0.72);
      ctx2d.fillStyle = '#e0f2fe';
      ctx2d.strokeStyle = '#0f172a';
      ctx2d.lineWidth = 1.2;
      ctx2d.beginPath();
      ctx2d.arc(wx, 0, sub.type === 'boss' ? 4 : 2.8, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.stroke();
    }

    ctx2d.restore();

    // HPバー（複数HP敵のみ）
    if (sub.maxHp > 1) {
      const barW = sub.w * 0.85;
      const bx = sub.x - barW * 0.5;
      const by = sub.y - sub.h * 0.5 - 17;
      ctx2d.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx2d.fillRect(bx - 1, by - 1, barW + 2, 7);
      ctx2d.fillStyle = '#334155';
      ctx2d.fillRect(bx, by, barW, 5);
      ctx2d.fillStyle = sub.type === 'boss' ? '#ef4444' : '#facc15';
      ctx2d.fillRect(bx, by, barW * clamp(sub.hp / sub.maxHp, 0, 1), 5);
    }
  }

  function drawItem(it) {
    ctx2d.save();
    ctx2d.translate(it.x, it.y);
    const col = it.kind === 'heal' ? '#10b981' : it.kind === 'rapid' ? '#f59e0b' : '#ec4899';
    const icon = it.kind === 'heal' ? '♥' : it.kind === 'rapid' ? '⚡' : '🔱';

    ctx2d.fillStyle = '#ffffff';
    ctx2d.strokeStyle = col;
    ctx2d.lineWidth = 3;
    ctx2d.beginPath();
    ctx2d.arc(0, 0, it.r, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.stroke();

    ctx2d.fillStyle = col;
    ctx2d.font = 'bold 14px system-ui, sans-serif';
    ctx2d.textAlign = 'center';
    ctx2d.textBaseline = 'middle';
    ctx2d.fillText(icon, 0, 1);
    ctx2d.restore();
  }

  // イベント登録（Keyboard）
  window.addEventListener(
    'keydown',
    (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'Space', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (state.mode === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        resetGame();
        return;
      }
      if (state.mode === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        resetGame();
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
      if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Enter' || e.key === 's' || e.key === 'S') {
        keys.fire = true;
        fireBomb();
      }
    },
    { signal }
  );

  window.addEventListener(
    'keyup',
    (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
      if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Enter' || e.key === 's' || e.key === 'S') {
        keys.fire = false;
      }
    },
    { signal }
  );

  // タッチパッドボタン（マルチタッチ対応）
  function bindPadButton(el, prop, onDownExtra = null) {
    const activePointers = new Set();
    const setDown = (e) => {
      e.preventDefault();
      activePointers.add(e.pointerId);
      if (el.setPointerCapture) {
        try {
          el.setPointerCapture(e.pointerId);
        } catch {}
      }
      padState[prop] = true;
      el.classList.add('pressed');
      if (onDownExtra) onDownExtra();
    };
    const setUp = (e) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size === 0) {
        padState[prop] = false;
        el.classList.remove('pressed');
      }
    };
    el.addEventListener('pointerdown', setDown, { signal });
    el.addEventListener('pointerup', setUp, { signal });
    el.addEventListener('pointercancel', setUp, { signal });
    el.addEventListener('lostpointercapture', setUp, { signal });
  }

  bindPadButton(btnLeft, 'left');
  bindPadButton(btnRight, 'right');
  bindPadButton(btnFire, 'fire', () => fireBomb());

  // Canvas 直接タッチ/マウス操作（ドラッグで移動＆タップで爆雷投下）
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (state.mode !== 'playing') return;
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      dragPointerId = e.pointerId;
      dragStartX = lx;
      dragTargetX = lx;
      dragStartTime = performance.now();
      dragMoved = false;
      if (canvas.setPointerCapture) {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {}
      }
    },
    { signal }
  );

  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (dragPointerId !== e.pointerId || state.mode !== 'playing') return;
      const rect = canvas.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      dragTargetX = lx;
      if (Math.abs(lx - dragStartX) > 10) {
        dragMoved = true;
      }
    },
    { signal }
  );

  function endCanvasDrag(e) {
    if (dragPointerId !== e.pointerId) return;
    const elapsed = performance.now() - dragStartTime;
    if (!dragMoved && elapsed < 260 && state.mode === 'playing') {
      fireBomb();
    }
    dragPointerId = null;
    dragTargetX = null;
  }

  canvas.addEventListener('pointerup', endCanvasDrag, { signal });
  canvas.addEventListener('pointercancel', endCanvasDrag, { signal });

  // UIボタン
  startBtn.addEventListener('click', () => resetGame(), { signal });
  retryBtn.addEventListener('click', () => resetGame(), { signal });

  padToggleBtn.addEventListener(
    'click',
    () => {
      const currentVisible = touchPad.classList.contains('visible');
      manualPadOverride = !currentVisible;
      sound.play('click');
      syncTouchPadVisibility();
    },
    { signal }
  );

  muteBtn.addEventListener(
    'click',
    () => {
      sound.toggleMute();
      syncMuteIcon();
      if (!sound.isMuted()) sound.play('click');
    },
    { signal }
  );

  if (exitBtn && onExit) {
    exitBtn.addEventListener(
      'click',
      () => {
        sound.play('click');
        onExit();
      },
      { signal }
    );
  }
  if (resultExitBtn && onExit) {
    resultExitBtn.addEventListener(
      'click',
      () => {
        sound.play('click');
        onExit();
      },
      { signal }
    );
  }

  copyBtn.addEventListener(
    'click',
    async () => {
      if (!state.lastResult) return;
      sound.play('click');
      const r = state.lastResult;
      const ok = await shareApi.copyResult({
        gameTitle: meta.title,
        scoreText: `${r.score.toLocaleString()} pts`,
        rank: `${r.rank.grade} (${r.rank.label})`,
        extra: `WAVE ${r.wave}到達 / 撃沈${r.sunkTotal}隻 / 最大${r.maxCombo}コンボ`,
      });
      copyBtn.textContent = ok ? '✅ コピーしました！Discordに貼り付けよう' : '⚠️ コピーに失敗しました';
    },
    { signal }
  );

  // 入力モード自動切替リスナー
  const unsubscribeMode = inputApi.onModeChange(() => {
    if (manualPadOverride === null) {
      syncTouchPadVisibility();
    }
  });

  // ResizeObserver
  const ro = new ResizeObserver(() => resizeCanvas());
  ro.observe(stageEl);

  syncTouchPadVisibility();
  resizeCanvas();
  initAmbientBubbles();
  updateHud();

  // メインループ
  let rafId = 0;
  let lastTs = performance.now();

  function frame(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    draw();
    rafId = requestAnimationFrame(frame);
  }
  rafId = requestAnimationFrame(frame);

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      ac.abort();
      if (typeof unsubscribeMode === 'function') unsubscribeMode();
      sound.stopBgm();
      container.innerHTML = '';
    },
  };
}
