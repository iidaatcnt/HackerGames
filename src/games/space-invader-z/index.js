/**
 * HackerGames - インベーダー・パワーアップZ (space-invader-z)
 * 3択パワーアップで超進化する、明るくポップなカートゥーン宇宙シューティング！
 */

export const meta = {
  id: 'space-invader-z',
  title: 'インベーダー・パワーアップZ',
  subtitle: '3択パワーアップで超進化！爽快カートゥーン宇宙インベーダー',
  category: 'arcade',
  grade: ['all'],
  playTime: 'short',
  tags: ['シューティング', 'ローグライト', 'パワーアップ', 'スコアアタック'],
  controls: 'ドラッグ・タッチ / キーボード両対応',
  accent: '#6366f1',
  emoji: '👾',
  concierge: {
    isStudy: false,
    isAction: true,
    isThinking: false,
    isQuick: true,
  },
};

const GAME_ID = 'space-invader-z';
const LOGICAL_W = 480;
const LOGICAL_H = 640;
const PLAYER_Y = 576;
const DEFENSE_LINE_Y = 534;

// --- ユーティリティ ---
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function randInt(min, max) {
  return Math.floor(rand(min, max + 1));
}

function getRank(score) {
  if (score >= 18000) return { grade: 'S', color: '#f59e0b', bg: '#fef3c7', label: 'ギャラクシー・レジェンド' };
  if (score >= 9500) return { grade: 'A', color: '#6366f1', bg: '#e0e7ff', label: 'スター・エース' };
  if (score >= 4000) return { grade: 'B', color: '#0ea5e9', bg: '#e0f2fe', label: 'スペース・パイロット' };
  return { grade: 'C', color: '#10b981', bg: '#d1fae5', label: 'ルーキー・レンジャー' };
}

// --- パワーアップ定義（ヴァンサバ風3択カード） ---
const POWERUPS = [
  {
    id: 'multi',
    name: '3WAYショット',
    emoji: '🔱',
    color: '#6366f1',
    bg: '#eef2ff',
    maxLv: 4,
    getDesc: (lv) => {
      if (lv === 0) return '弾が2列に増える！ワイド攻撃で一網打尽';
      if (lv === 1) return '待望の3WAY扇状ショットに進化！';
      if (lv === 2) return '4WAY弾幕！画面いっぱいに撃ちまくれ！';
      return '最強5WAYスーパーショット完成！';
    },
  },
  {
    id: 'rapid',
    name: '連射スピードUP',
    emoji: '⚡',
    color: '#f59e0b',
    bg: '#fef3c7',
    maxLv: 4,
    getDesc: (lv) => `連射スピードがぐんとUP！（Lv.${lv + 1}）`,
  },
  {
    id: 'laser',
    name: '貫通メガレーザー',
    emoji: '🌟',
    color: '#0ea5e9',
    bg: '#e0f2fe',
    maxLv: 4,
    getDesc: (lv) =>
      lv === 0
        ? '自動で極太レーザーを発射！敵を縦に串刺し！'
        : `レーザーがさらに太く・発射間隔も短縮！（Lv.${lv + 1}）`,
  },
  {
    id: 'missile',
    name: 'ホーミングミサイル',
    emoji: '🚀',
    color: '#f43f5e',
    bg: '#ffe4e6',
    maxLv: 4,
    getDesc: (lv) =>
      lv === 0
        ? '敵を自動追尾する可愛いミサイルが発射！'
        : `同時発射ミサイル数＆爆風パワーUP！（Lv.${lv + 1}）`,
  },
  {
    id: 'barrier',
    name: 'バリア回復＆強化',
    emoji: '🛡️',
    color: '#10b981',
    bg: '#d1fae5',
    maxLv: 99,
    getDesc: (_lv, state) =>
      state.lives < state.maxLives
        ? 'バリアを1つ回復！さらに一時シールド展開！'
        : '最大バリア上限UP（最大5）＋ボーナス+500pt！',
  },
  {
    id: 'score',
    name: 'スコア2倍ブースト',
    emoji: '👑',
    color: '#eab308',
    bg: '#fef9c3',
    maxLv: 4,
    getDesc: (lv) => {
      const nextMult = (1 + (lv + 1) * 0.5).toFixed(1);
      return `スコア倍率が x${nextMult} にUP！＋ボム満タン！`;
    },
  },
  {
    id: 'bomb',
    name: 'スターボム強化',
    emoji: '💥',
    color: '#ec4899',
    bg: '#fce7f3',
    maxLv: 4,
    getDesc: (lv) => `スターボム+1個＆爆発ボーナスUP！（Lv.${lv + 1}）`,
  },
  {
    id: 'magnet',
    name: 'スピード＆磁石',
    emoji: '🧲',
    color: '#8b5cf6',
    bg: '#f3e8ff',
    maxLv: 3,
    getDesc: (lv) => `移動スピードUP＆スターコインを自動吸引！（Lv.${lv + 1}）`,
  },
];

// --- メインマウント関数 ---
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

  // スコープ付きスタイル注入（明るく爽やかポップ路線）
  const styleId = 'hg-space-invader-z-styles';
  let styleEl = document.getElementById(styleId);
  const createdStyle = !styleEl;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    styleEl.textContent = `
      .siz-root {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 460px;
        display: flex;
        flex-direction: column;
        background: linear-gradient(180deg, #eef2ff 0%, #e0f2fe 100%);
        color: #1e293b;
        font-family: 'Hiragino Maru Gothic ProN', 'Rounded Mplus 1c', system-ui, -apple-system, 'Segoe UI', sans-serif;
        overflow: hidden;
        user-select: none;
        -webkit-user-select: none;
        touch-action: none;
      }

      /* トップHUD */
      .siz-hud {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 8px 12px;
        background: #ffffff;
        border-bottom: 2px solid #e2e8f0;
        box-shadow: 0 2px 8px rgba(99, 102, 241, 0.08);
        z-index: 10;
      }
      .siz-hud-left, .siz-hud-right {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .siz-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 999px;
        background: #f1f5f9;
        border: 1.5px solid #e2e8f0;
        font-size: 13px;
        font-weight: 800;
        color: #1e293b;
        line-height: 1.2;
      }
      .siz-pill-score {
        background: #eef2ff;
        border-color: #c7d2fe;
        color: #4338ca;
      }
      .siz-pill-wave {
        background: #e0f2fe;
        border-color: #bae6fd;
        color: #0369a1;
      }
      .siz-pill-lives {
        background: #d1fae5;
        border-color: #a7f3d0;
        color: #047857;
      }
      .siz-icon-btn {
        appearance: none;
        border: 1.5px solid #cbd5e1;
        background: #ffffff;
        color: #334155;
        border-radius: 10px;
        padding: 5px 9px;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        transition: transform 0.1s ease, background 0.15s ease;
      }
      .siz-icon-btn:hover {
        background: #f8fafc;
      }
      .siz-icon-btn:active {
        transform: scale(0.94);
      }
      .siz-icon-btn.active {
        background: #eef2ff;
        border-color: #6366f1;
        color: #4338ca;
      }

      /* ビルド表示バー */
      .siz-build-bar {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 4px 10px;
        min-height: 28px;
        background: rgba(255, 255, 255, 0.85);
        border-bottom: 1px solid #e2e8f0;
        overflow-x: auto;
        font-size: 12px;
      }
      .siz-build-chip {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 2px 8px;
        border-radius: 999px;
        font-weight: 800;
        white-space: nowrap;
        border: 1px solid rgba(15, 23, 42, 0.08);
      }
      .siz-build-empty {
        color: #64748b;
        font-weight: 700;
        font-size: 11px;
      }

      /* ステージ領域 */
      .siz-stage {
        position: relative;
        flex: 1 1 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        padding: 6px;
      }
      .siz-canvas-wrap {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 18px;
        overflow: hidden;
        box-shadow: 0 10px 28px rgba(30, 58, 138, 0.22), 0 0 0 3px #ffffff;
        background: #1b2f74;
      }
      .siz-canvas {
        display: block;
        touch-action: none;
        cursor: crosshair;
      }

      /* 下部コントロールバー（タッチ＆クイック操作） */
      .siz-controls {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 14px 10px;
        background: #ffffff;
        border-top: 2px solid #e2e8f0;
        z-index: 10;
      }
      .siz-move-group {
        display: flex;
        gap: 10px;
        flex: 1 1 auto;
        max-width: 240px;
      }
      .siz-pad-btn {
        appearance: none;
        flex: 1 1 0;
        height: 48px;
        border-radius: 14px;
        border: 2px solid #c7d2fe;
        background: linear-gradient(180deg, #ffffff 0%, #eef2ff 100%);
        color: #4338ca;
        font-size: 20px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 3px 0 #c7d2fe;
        transition: transform 0.08s ease, box-shadow 0.08s ease, background 0.12s ease;
        touch-action: none;
      }
      .siz-pad-btn.pressed, .siz-pad-btn:active {
        transform: translateY(2px);
        box-shadow: 0 1px 0 #c7d2fe;
        background: #e0e7ff;
      }
      .siz-bomb-btn {
        appearance: none;
        height: 48px;
        padding: 0 16px;
        border-radius: 14px;
        border: 2px solid #f43f5e;
        background: linear-gradient(180deg, #fb7185 0%, #f43f5e 100%);
        color: #ffffff;
        font-size: 14px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 3px 0 #be123c;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
        transition: transform 0.08s ease, opacity 0.15s ease;
      }
      .siz-bomb-btn:active {
        transform: translateY(2px);
        box-shadow: 0 1px 0 #be123c;
      }
      .siz-bomb-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
        box-shadow: none;
        border-color: #cbd5e1;
        background: #94a3b8;
      }
      .siz-hint {
        font-size: 11px;
        font-weight: 700;
        color: #64748b;
        text-align: right;
        line-height: 1.3;
      }
      @media (max-width: 520px) {
        .siz-hint { display: none; }
        .siz-hud { padding: 6px 8px; }
        .siz-pill { font-size: 12px; padding: 3px 8px; }
        .siz-controls { padding: 6px 10px 8px; }
        .siz-pad-btn, .siz-bomb-btn { height: 46px; }
      }

      /* オーバーレイ共通（白・明るく爽やかカード） */
      .siz-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(30, 41, 82, 0.58);
        backdrop-filter: blur(4px);
        z-index: 30;
        animation: sizFadeIn 0.18s ease-out;
      }
      .siz-overlay.hidden {
        display: none;
      }
      @keyframes sizFadeIn {
        from { opacity: 0; transform: scale(0.97); }
        to { opacity: 1; transform: scale(1); }
      }
      .siz-card {
        width: 100%;
        max-width: 440px;
        max-height: 92%;
        overflow-y: auto;
        background: #ffffff;
        border-radius: 24px;
        padding: 22px 20px;
        box-shadow: 0 18px 40px rgba(15, 23, 42, 0.25), 0 0 0 4px #e0e7ff;
        text-align: center;
        color: #1e293b;
      }
      .siz-card-wide {
        max-width: 560px;
      }
      .siz-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 999px;
        background: #eef2ff;
        color: #4f46e5;
        font-size: 12px;
        font-weight: 900;
        margin-bottom: 8px;
      }
      .siz-title {
        margin: 0 0 6px;
        font-size: 24px;
        font-weight: 900;
        color: #1e293b;
        letter-spacing: -0.02em;
      }
      .siz-sub {
        margin: 0 0 14px;
        font-size: 13px;
        font-weight: 700;
        color: #475569;
        line-height: 1.5;
      }
      .siz-features {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        margin: 0 0 16px;
      }
      .siz-feat {
        background: #f8fafc;
        border: 1.5px solid #e2e8f0;
        border-radius: 14px;
        padding: 8px 6px;
        font-size: 11px;
        font-weight: 800;
        color: #334155;
      }
      .siz-feat-emoji {
        display: block;
        font-size: 20px;
        margin-bottom: 3px;
      }
      .siz-primary-btn {
        appearance: none;
        width: 100%;
        padding: 13px 18px;
        border-radius: 16px;
        border: none;
        background: linear-gradient(180deg, #6366f1 0%, #4f46e5 100%);
        color: #ffffff;
        font-size: 16px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 4px 0 #3730a3;
        transition: transform 0.1s ease, filter 0.15s ease;
      }
      .siz-primary-btn:hover {
        filter: brightness(1.06);
      }
      .siz-primary-btn:active {
        transform: translateY(2px);
        box-shadow: 0 2px 0 #3730a3;
      }
      .siz-secondary-btn {
        appearance: none;
        width: 100%;
        padding: 11px 14px;
        border-radius: 14px;
        border: 2px solid #cbd5e1;
        background: #ffffff;
        color: #334155;
        font-size: 14px;
        font-weight: 800;
        cursor: pointer;
        transition: background 0.15s ease, transform 0.1s ease;
      }
      .siz-secondary-btn:hover {
        background: #f1f5f9;
      }
      .siz-secondary-btn:active {
        transform: scale(0.98);
      }
      .siz-btn-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin-top: 10px;
      }

      /* 3択パワーアップカード */
      .siz-choices {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
        margin-top: 12px;
      }
      @media (max-width: 520px) {
        .siz-choices {
          grid-template-columns: 1fr;
          gap: 8px;
        }
      }
      .siz-choice-btn {
        appearance: none;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 6px;
        padding: 14px 10px;
        border-radius: 18px;
        border: 2.5px solid var(--c-accent, #6366f1);
        background: var(--c-bg, #eef2ff);
        color: #1e293b;
        cursor: pointer;
        box-shadow: 0 4px 0 rgba(15, 23, 42, 0.12);
        transition: transform 0.12s ease, box-shadow 0.12s ease;
        position: relative;
      }
      .siz-choice-btn:hover {
        transform: translateY(-3px);
        box-shadow: 0 7px 14px rgba(99, 102, 241, 0.18);
      }
      .siz-choice-btn:active {
        transform: translateY(1px);
      }
      .siz-choice-key {
        position: absolute;
        top: 8px;
        left: 8px;
        width: 22px;
        height: 22px;
        border-radius: 7px;
        background: #ffffff;
        color: var(--c-accent, #6366f1);
        border: 1.5px solid var(--c-accent, #6366f1);
        font-size: 11px;
        font-weight: 900;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .siz-choice-lv {
        position: absolute;
        top: 8px;
        right: 8px;
        padding: 2px 7px;
        border-radius: 999px;
        background: var(--c-accent, #6366f1);
        color: #ffffff;
        font-size: 10px;
        font-weight: 900;
      }
      .siz-choice-emoji {
        font-size: 34px;
        line-height: 1;
        margin-top: 10px;
      }
      .siz-choice-name {
        font-size: 14px;
        font-weight: 900;
        color: #0f172a;
      }
      .siz-choice-desc {
        font-size: 11.5px;
        font-weight: 700;
        color: #334155;
        line-height: 1.4;
      }

      /* リザルト */
      .siz-rank-box {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        width: 88px;
        height: 88px;
        border-radius: 22px;
        margin: 4px auto 10px;
        border: 3px solid currentColor;
      }
      .siz-rank-grade {
        font-size: 42px;
        font-weight: 900;
        line-height: 1;
      }
      .siz-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        margin: 12px 0 14px;
      }
      .siz-stat {
        background: #f8fafc;
        border: 1.5px solid #e2e8f0;
        border-radius: 14px;
        padding: 8px 6px;
      }
      .siz-stat-label {
        font-size: 10.5px;
        font-weight: 800;
        color: #64748b;
      }
      .siz-stat-val {
        font-size: 17px;
        font-weight: 900;
        color: #0f172a;
        margin-top: 2px;
      }
      .siz-record-tag {
        display: inline-block;
        padding: 3px 10px;
        border-radius: 999px;
        background: #fef3c7;
        color: #b45309;
        border: 1.5px solid #f59e0b;
        font-size: 12px;
        font-weight: 900;
        margin-bottom: 6px;
      }
      .siz-copy-toast {
        font-size: 12px;
        font-weight: 800;
        color: #059669;
        min-height: 18px;
        margin-top: 6px;
      }
    `;
    document.head.appendChild(styleEl);
  }

  // DOM構築
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'siz-root';
  root.innerHTML = `
    <div class="siz-hud">
      <div class="siz-hud-left">
        <span class="siz-pill siz-pill-score">🏆 <span data-el="score">0</span></span>
        <span class="siz-pill siz-pill-wave">🌊 W<span data-el="wave">1</span></span>
        <span class="siz-pill siz-pill-lives">🛡️ <span data-el="lives">3</span></span>
      </div>
      <div class="siz-hud-right">
        <button type="button" class="siz-icon-btn active" data-el="autoBtn" title="オート連射ON/OFF">🔥 オートON</button>
        <button type="button" class="siz-icon-btn" data-el="muteBtn" title="サウンドON/OFF">🔊</button>
      </div>
    </div>

    <div class="siz-build-bar" data-el="buildBar">
      <span class="siz-build-empty">ウェーブクリアでパワーアップを選ぼう！</span>
    </div>

    <div class="siz-stage" data-el="stage">
      <div class="siz-canvas-wrap" data-el="canvasWrap">
        <canvas class="siz-canvas" data-el="canvas"></canvas>
      </div>

      <!-- スタート画面 -->
      <div class="siz-overlay" data-el="startOverlay">
        <div class="siz-card">
          <div class="siz-badge">👾 カートゥーン宇宙シューティング</div>
          <h2 class="siz-title">インベーダー・パワーアップZ</h2>
          <p class="siz-sub">迫りくるカラフル宇宙人を撃破！ウェーブごとに<strong>3択パワーアップ</strong>で機体が超進化するよ！</p>
          <div class="siz-features">
            <div class="siz-feat"><span class="siz-feat-emoji">🔱</span>3WAY＆レーザー<br>超インフレ強化</div>
            <div class="siz-feat"><span class="siz-feat-emoji">🛸</span>3ウェーブごと<br>巨大UFOボス</div>
            <div class="siz-feat"><span class="siz-feat-emoji">👆</span>オート連射ON<br>ドラッグ移動OK</div>
          </div>
          <p class="siz-sub" style="margin-bottom: 12px; font-size: 12px;">
            今月のハイスコア：<strong data-el="startBest">0</strong> pt（<span data-el="seasonLabel">今月</span>）
          </p>
          <button type="button" class="siz-primary-btn" data-el="startBtn">🚀 出撃する！</button>
        </div>
      </div>

      <!-- 3択パワーアップ画面 -->
      <div class="siz-overlay hidden" data-el="upgradeOverlay">
        <div class="siz-card siz-card-wide">
          <div class="siz-badge" data-el="upgradeBadge">🎉 WAVE 1 クリア！</div>
          <h2 class="siz-title" style="font-size: 21px;">パワーアップを1つ選ぼう！</h2>
          <p class="siz-sub" style="margin-bottom: 4px;">タップ／クリック、またはキーボード <strong>1・2・3</strong> で決定</p>
          <div class="siz-choices" data-el="choices"></div>
        </div>
      </div>

      <!-- リザルト画面 -->
      <div class="siz-overlay hidden" data-el="resultOverlay">
        <div class="siz-card">
          <div class="siz-badge" style="background:#fee2e2;color:#b91c1c;border-color:#fca5a5;">💥 GAME OVER</div>
          <div data-el="newRecordTag" class="siz-record-tag" style="display: none;">✨ 今月のNEW RECORD！</div>
          <div class="siz-rank-box" data-el="rankBox">
            <span class="siz-rank-grade" data-el="rankGrade">S</span>
          </div>
          <div style="font-size: 14px; font-weight: 900; color: #334155;" data-el="rankLabel">ギャラクシー・レジェンド</div>
          <div class="siz-stats">
            <div class="siz-stat">
              <div class="siz-stat-label">スコア</div>
              <div class="siz-stat-val" data-el="resScore">0</div>
            </div>
            <div class="siz-stat">
              <div class="siz-stat-label">到達ウェーブ</div>
              <div class="siz-stat-val" data-el="resWave">1</div>
            </div>
            <div class="siz-stat">
              <div class="siz-stat-label">撃破数</div>
              <div class="siz-stat-val" data-el="resKills">0</div>
            </div>
          </div>
          <div style="font-size: 12px; font-weight: 800; color: #64748b; margin-bottom: 12px;">
            今月ベスト：<strong data-el="resBest">0</strong> pt
          </div>
          <button type="button" class="siz-primary-btn" data-el="retryBtn">🔄 もう一回あそぶ</button>
          <div class="siz-btn-row">
            <button type="button" class="siz-secondary-btn" data-el="shareBtn">📋 Discord結果をコピー</button>
            <button type="button" class="siz-secondary-btn" data-el="exitBtn">🏠 広場へもどる</button>
          </div>
          <div class="siz-copy-toast" data-el="copyToast"></div>
        </div>
      </div>
    </div>

    <div class="siz-controls">
      <div class="siz-move-group">
        <button type="button" class="siz-pad-btn" data-el="leftBtn" aria-label="左へ移動">◀</button>
        <button type="button" class="siz-pad-btn" data-el="rightBtn" aria-label="右へ移動">▶</button>
      </div>
      <button type="button" class="siz-bomb-btn" data-el="bombBtn">💥 ボム ×<span data-el="bombCount">1</span></button>
      <div class="siz-hint" data-el="hintText">←→ / A・D：移動<br>Space：ボム / 手動射撃</div>
    </div>
  `;
  container.appendChild(root);

  const $ = (name) => root.querySelector(`[data-el="${name}"]`);
  const canvas = $('canvas');
  const canvasWrap = $('canvasWrap');
  const stageEl = $('stage');
  const ctx2d = canvas.getContext('2d');

  // --- ゲーム状態 ---
  let rafId = null;
  let lastTime = 0;
  let isDestroyed = false;
  let currentChoices = [];
  let resultShownAt = 0;

  const keys = {
    left: false,
    right: false,
    space: false,
  };
  const touchState = {
    leftBtn: false,
    rightBtn: false,
    dragging: false,
    dragPointerId: null,
    dragTargetX: LOGICAL_W / 2,
  };

  // 背景の星・惑星・流れ星
  const bgStars = Array.from({ length: 58 }, () => ({
    x: rand(0, LOGICAL_W),
    y: rand(0, LOGICAL_H),
    r: rand(1.1, 3.0),
    speed: rand(16, 56),
    twinkle: rand(0, Math.PI * 2),
    color: ['#ffffff', '#fef08a', '#bae6fd', '#fbcfe8', '#c7d2fe'][randInt(0, 4)],
  }));
  const bgPlanets = [
    { x: 86, y: 140, r: 34, color: '#fb7185', ring: true, speed: 7 },
    { x: 392, y: 310, r: 24, color: '#38bdf8', ring: false, speed: 10 },
    { x: 140, y: 470, r: 18, color: '#fbbf24', ring: false, speed: 12 },
  ];

  const state = {
    phase: 'start', // 'start' | 'playing' | 'waveclear' | 'dying' | 'upgrade' | 'gameover'
    waveClearTimer: 0,
    gameOverTimer: 0,
    score: 0,
    wave: 1,
    kills: 0,
    lives: 3,
    maxLives: 3,
    bombs: 1,
    bombCharge: 0, // 100でボム+1
    combo: 0,
    comboTimer: 0,
    maxCombo: 0,
    autoFire: true,
    time: 0,

    // プレイヤー
    playerX: LOGICAL_W / 2,
    playerVx: 0,
    invulnTimer: 0,
    fireCooldown: 0,
    laserCooldown: 0,
    missileCooldown: 0,
    muzzleFlash: 0,

    // パワーアップレベル
    upgrades: {
      multi: 0,
      rapid: 0,
      laser: 0,
      missile: 0,
      barrier: 0,
      score: 0,
      bomb: 0,
      magnet: 0,
    },

    // エンティティ
    enemies: [],
    boss: null,
    dyingBoss: null,
    bonusUfo: null,
    bonusUfoTimer: 12,
    bullets: [],
    enemyBullets: [],
    lasers: [],
    coins: [],
    particles: [],
    popups: [],

    // 編隊移動
    formationDir: 1,
    formationAnim: 0,

    // 演出
    shakeTimer: 0,
    shakePower: 0,
    hitStop: 0,
    waveBannerTimer: 0,
    waveBannerText: '',
    bombFlash: 0,
  };

  // --- HUD更新 ---
  function updateHud() {
    $('score').textContent = Math.floor(state.score).toLocaleString();
    $('wave').textContent = String(state.wave);
    $('lives').textContent = String(state.lives);
    $('bombCount').textContent = String(state.bombs);
    const bombBtn = $('bombBtn');
    bombBtn.disabled = state.phase !== 'playing' || state.bombs <= 0;

    const autoBtn = $('autoBtn');
    autoBtn.textContent = state.autoFire ? '🔥 オートON' : '👆 手動ショット';
    autoBtn.classList.toggle('active', state.autoFire);

    const muteBtn = $('muteBtn');
    muteBtn.textContent = sound.isMuted() ? '🔇' : '🔊';
  }

  function updateBuildBar() {
    const bar = $('buildBar');
    const items = POWERUPS.filter((p) => (state.upgrades[p.id] || 0) > 0);
    if (items.length === 0) {
      bar.innerHTML = '<span class="siz-build-empty">ウェーブクリアでパワーアップを選ぼう！</span>';
      return;
    }
    bar.innerHTML = items
      .map(
        (p) =>
          `<span class="siz-build-chip" style="background:${p.bg}; color:${p.color};">${p.emoji} ${p.name} Lv.${state.upgrades[p.id]}</span>`
      )
      .join('');
  }

  function updateHintByMode(mode) {
    const hint = $('hintText');
    if (mode === 'touch') {
      hint.innerHTML = '画面ドラッグ / ◀▶：移動<br>オート連射ON！';
    } else {
      hint.innerHTML = '←→ / A・D：移動<br>Space：ボム / 追加射撃';
    }
  }

  // --- エフェクト生成 ---
  function addShake(power, duration = 0.22) {
    state.shakePower = Math.max(state.shakePower, power);
    state.shakeTimer = Math.max(state.shakeTimer, duration);
  }

  function spawnPopup(x, y, text, color = '#fef08a', size = 16) {
    state.popups.push({
      x,
      y,
      text,
      color,
      size,
      vy: -52,
      life: 0.85,
      maxLife: 0.85,
    });
  }

  function spawnExplosion(x, y, colors, count = 14, speed = 150) {
    state.particles.push({
      type: 'ring',
      x,
      y,
      r: 8,
      maxR: speed * 0.34,
      color: colors[0] || '#fef08a',
      life: 0.28,
      maxLife: 0.28,
    });
    for (let i = 0; i < count; i++) {
      const ang = rand(0, Math.PI * 2);
      const spd = rand(speed * 0.35, speed);
      state.particles.push({
        type: i % 3 === 0 ? 'star' : 'dot',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: rand(3, 6.5),
        rot: rand(0, Math.PI * 2),
        vrot: rand(-8, 8),
        color: colors[i % colors.length],
        life: rand(0.28, 0.58),
        maxLife: 0.58,
      });
    }
  }

  function addScore(basePoints, x, y, labelOverride = null) {
    const scoreMult = 1 + state.upgrades.score * 0.5;
    const comboMult = 1 + Math.min(state.combo, 20) * 0.08;
    const pts = Math.round(basePoints * scoreMult * comboMult);
    state.score += pts;
    state.bombCharge += Math.min(12, basePoints / 25);
    if (state.bombCharge >= 100) {
      state.bombCharge -= 100;
      state.bombs = Math.min(5, state.bombs + 1);
      sound.play('powerup');
      spawnPopup(state.playerX, PLAYER_Y - 38, '💥 ボムチャージ完了！', '#f472b6', 15);
    }
    if (x != null && y != null) {
      spawnPopup(x, y, labelOverride || `+${pts}`, '#fef08a', pts >= 400 ? 18 : 14);
    }
    updateHud();
    return pts;
  }

  // --- ウェーブ生成 ---
  function startWave(waveNum) {
    state.wave = waveNum;
    state.enemies = [];
    state.boss = null;
    state.dyingBoss = null;
    state.enemyBullets = [];
    state.formationDir = 1;
    state.bonusUfoTimer = rand(9, 15);

    const isBossWave = waveNum % 3 === 0;
    if (isBossWave) {
      const bossTier = Math.floor(waveNum / 3);
      const bossHp = 38 + bossTier * 32 + state.upgrades.multi * 6;
      state.boss = {
        x: LOGICAL_W / 2,
        y: -70,
        targetY: 112,
        w: 152,
        h: 74,
        hp: bossHp,
        maxHp: bossHp,
        vx: 95 + bossTier * 18,
        shootTimer: 1.5,
        specialTimer: 4.0,
        flash: 0,
        tier: bossTier,
        phaseAnim: 0,
      };
      // ボスの取り巻きも少し配置
      const escortCount = Math.min(6, 3 + bossTier);
      const spacing = 64;
      const startX = LOGICAL_W / 2 - ((escortCount - 1) * spacing) / 2;
      for (let i = 0; i < escortCount; i++) {
        state.enemies.push({
          type: i % 2 === 0 ? 'mint' : 'berry',
          x: startX + i * spacing,
          y: 186,
          w: 36,
          h: 30,
          hp: 1 + Math.floor(waveNum / 4),
          maxHp: 1 + Math.floor(waveNum / 4),
          flash: 0,
          shootCd: rand(1.5, 3.8),
        });
      }
      state.waveBannerText = `🛸 BOSS WAVE ${waveNum}！キングUFO襲来！`;
      state.waveBannerTimer = 2.2;
      sound.startBgm('boss');
    } else {
      const cols = Math.min(8, 6 + Math.floor((waveNum - 1) / 2));
      const rows = Math.min(5, 3 + Math.floor(waveNum / 2));
      const gapX = cols >= 8 ? 50 : 56;
      const gapY = 44;
      const startX = (LOGICAL_W - (cols - 1) * gapX) / 2;
      const startY = 82;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let type = 'mint';
          let hp = 1;
          if (r === 0 && waveNum >= 2) {
            type = 'sunny';
            hp = 2 + Math.floor(waveNum / 3);
          } else if (r === 1 || (r === 0 && waveNum === 1)) {
            type = 'berry';
            hp = 1 + Math.floor(waveNum / 4);
          } else {
            type = 'mint';
            hp = 1 + Math.floor(waveNum / 5);
          }
          state.enemies.push({
            type,
            x: startX + c * gapX,
            y: startY + r * gapY,
            w: 36,
            h: 30,
            hp,
            maxHp: hp,
            flash: 0,
            shootCd: rand(1.2, 4.5),
          });
        }
      }
      state.waveBannerText = `✨ WAVE ${waveNum} スタート！`;
      state.waveBannerTimer = 1.6;
      sound.startBgm('retro');
    }

    updateHud();
  }

  // --- 3択パワーアップ ---
  function openUpgradeOverlay() {
    state.phase = 'upgrade';
    sound.play('fanfare');
    $('upgradeBadge').textContent = `🎉 WAVE ${state.wave} クリア！`;

    // 選べる候補をシャッフルして3つ選出（全強化MAX時はボーナスカードで進行停止を防止）
    const eligible = POWERUPS.filter((p) => (state.upgrades[p.id] || 0) < p.maxLv);
    const pool = eligible.length > 0 ? [...eligible] : [
      {
        id: 'score',
        name: 'ボーナススター',
        emoji: '🌟',
        color: '#d97706',
        bg: '#fef3c7',
        maxLv: 99,
        getDesc: () => 'スコア +1,000 & ボム +1！',
      },
    ];
    const picked = [];
    while (picked.length < 3 && pool.length > 0) {
      const idx = randInt(0, pool.length - 1);
      picked.push(pool.splice(idx, 1)[0]);
    }
    currentChoices = picked;

    const choicesEl = $('choices');
    choicesEl.innerHTML = picked
      .map((p, i) => {
        const curLv = state.upgrades[p.id] || 0;
        const lvText = p.id === 'barrier' ? (state.lives < state.maxLives ? '回復' : '上限UP') : `Lv.${curLv + 1}`;
        return `
          <button type="button" class="siz-choice-btn" data-choice-idx="${i}" style="--c-accent:${p.color}; --c-bg:${p.bg};">
            <span class="siz-choice-key">${i + 1}</span>
            <span class="siz-choice-lv">${lvText}</span>
            <span class="siz-choice-emoji">${p.emoji}</span>
            <span class="siz-choice-name">${p.name}</span>
            <span class="siz-choice-desc">${p.getDesc(curLv, state)}</span>
          </button>
        `;
      })
      .join('');

    choicesEl.querySelectorAll('[data-choice-idx]').forEach((btn) => {
      btn.addEventListener(
        'click',
        () => {
          const idx = Number(btn.getAttribute('data-choice-idx'));
          selectUpgrade(idx);
        },
        { signal }
      );
    });

    $('upgradeOverlay').classList.remove('hidden');
    updateHud();
  }

  function selectUpgrade(index) {
    if (state.phase !== 'upgrade') return;
    const item = currentChoices[index];
    if (!item) return;

    sound.play('powerup');
    state.upgrades[item.id] = (state.upgrades[item.id] || 0) + 1;

    if (item.id === 'barrier') {
      if (state.lives < state.maxLives) {
        state.lives = Math.min(state.maxLives, state.lives + 1);
      } else {
        state.maxLives = Math.min(5, state.maxLives + 1);
        state.lives = state.maxLives;
        state.score += 500;
      }
      state.invulnTimer = 2.0;
    } else if (item.id === 'score') {
      state.bombs = Math.min(5, state.bombs + 1);
    } else if (item.id === 'bomb') {
      state.bombs = Math.min(5, state.bombs + 1);
    }

    $('upgradeOverlay').classList.add('hidden');
    state.phase = 'playing';
    updateBuildBar();
    updateHud();
    spawnPopup(state.playerX, PLAYER_Y - 40, `${item.emoji} ${item.name} UP!`, '#a5b4fc', 18);
    startWave(state.wave + 1);
  }

  // --- 射撃＆必殺ボム ---
  function firePlayerShot() {
    const multi = state.upgrades.multi;
    const baseSpeed = -580;
    const px = state.playerX;
    const py = PLAYER_Y - 22;

    if (multi === 0) {
      state.bullets.push({ type: 'normal', x: px, y: py, vx: 0, vy: baseSpeed, dmg: 1, r: 5.5, color: '#38bdf8' });
    } else if (multi === 1) {
      state.bullets.push({ type: 'normal', x: px - 12, y: py + 4, vx: 0, vy: baseSpeed, dmg: 1, r: 5.5, color: '#38bdf8' });
      state.bullets.push({ type: 'normal', x: px + 12, y: py + 4, vx: 0, vy: baseSpeed, dmg: 1, r: 5.5, color: '#38bdf8' });
    } else if (multi === 2) {
      [-0.18, 0, 0.18].forEach((ang) => {
        state.bullets.push({
          type: 'normal',
          x: px,
          y: py,
          vx: Math.sin(ang) * 560,
          vy: -Math.cos(ang) * 580,
          dmg: 1,
          r: 5.5,
          color: '#6366f1',
        });
      });
    } else if (multi === 3) {
      [-0.24, -0.08, 0.08, 0.24].forEach((ang) => {
        state.bullets.push({
          type: 'normal',
          x: px,
          y: py,
          vx: Math.sin(ang) * 580,
          vy: -Math.cos(ang) * 600,
          dmg: 1.1,
          r: 5.8,
          color: '#818cf8',
        });
      });
    } else {
      [-0.32, -0.16, 0, 0.16, 0.32].forEach((ang) => {
        state.bullets.push({
          type: 'normal',
          x: px,
          y: py,
          vx: Math.sin(ang) * 600,
          vy: -Math.cos(ang) * 620,
          dmg: 1.2,
          r: 6,
          color: '#fbbf24',
        });
      });
    }

    state.muzzleFlash = 0.09;
    sound.play('click');
  }

  function fireMegaLaser() {
    const lv = state.upgrades.laser;
    if (lv <= 0) return;
    const width = 14 + lv * 6;
    const dmg = 2 + lv * 1.2;
    const x = state.playerX;

    state.lasers.push({
      x,
      w: width,
      life: 0.26,
      maxLife: 0.26,
    });
    sound.play('hit');
    addShake(3.5, 0.12);

    // 縦一列の敵に貫通ダメージ
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      if (Math.abs(e.x - x) <= e.w * 0.5 + width * 0.5) {
        damageEnemy(e, i, dmg, true);
      }
    }
    if (state.boss && Math.abs(state.boss.x - x) <= state.boss.w * 0.5 + width * 0.5) {
      damageBoss(dmg * 1.25);
    }
    if (state.bonusUfo && Math.abs(state.bonusUfo.x - x) <= 30 + width * 0.5) {
      destroyBonusUfo();
    }
  }

  function fireHomingMissiles() {
    const lv = state.upgrades.missile;
    if (lv <= 0) return;
    const count = Math.min(4, lv);
    for (let i = 0; i < count; i++) {
      const side = count === 1 ? 0 : (i / (count - 1) - 0.5) * 2;
      state.bullets.push({
        type: 'missile',
        x: state.playerX + side * 18,
        y: PLAYER_Y - 10,
        vx: side * 160,
        vy: -240,
        dmg: 1.6 + lv * 0.5,
        r: 7,
        color: '#f43f5e',
        life: 3.2,
      });
    }
  }

  function triggerBomb() {
    if (state.phase !== 'playing' || state.bombs <= 0) return;
    state.bombs -= 1;
    state.bombFlash = 0.45;
    state.enemyBullets = [];
    addShake(11, 0.35);
    state.hitStop = 0.06;
    sound.play('win');

    const bombDmg = 6 + state.upgrades.bomb * 4;
    spawnExplosion(LOGICAL_W / 2, LOGICAL_H / 2, ['#fef08a', '#fb7185', '#38bdf8', '#a7f3d0'], 40, 290);
    spawnPopup(LOGICAL_W / 2, LOGICAL_H / 2 - 40, '💥 スターボム炸裂！', '#fef08a', 22);

    for (let i = state.enemies.length - 1; i >= 0; i--) {
      damageEnemy(state.enemies[i], i, bombDmg, true);
    }
    if (state.boss) {
      damageBoss(bombDmg * 1.4);
    }
    if (state.bonusUfo) {
      destroyBonusUfo();
    }
    updateHud();
  }

  // --- ダメージ処理 ---
  function damageEnemy(e, _idx, dmg, fromSpecial = false) {
    if (!e) return;
    const realIdx = state.enemies.indexOf(e);
    if (realIdx === -1) return;
    e.hp -= dmg;
    e.flash = 0.12;
    if (e.hp <= 0) {
      state.enemies.splice(realIdx, 1);
      state.kills += 1;
      state.combo += 1;
      state.comboTimer = 2.6;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;

      const base = e.type === 'sunny' ? 220 : e.type === 'berry' ? 150 : 100;
      addScore(base, e.x, e.y);

      const palette =
        e.type === 'sunny'
          ? ['#fbbf24', '#fef08a', '#ffffff']
          : e.type === 'berry'
          ? ['#fb7185', '#fbcfe8', '#ffffff']
          : ['#34d399', '#a7f3d0', '#ffffff'];
      spawnExplosion(e.x, e.y, palette, fromSpecial ? 10 : 14, 150);
      if (!fromSpecial) sound.play('hit');

      // スターコインドロップ
      if (Math.random() < 0.28) {
        state.coins.push({
          x: e.x,
          y: e.y,
          vx: rand(-26, 26),
          vy: rand(85, 130),
          rot: 0,
        });
      }
    } else if (!fromSpecial) {
      sound.play('move');
    }
  }

  function damageBoss(dmg) {
    const b = state.boss;
    if (!b) return;
    b.hp -= dmg;
    b.flash = 0.1;
    if (b.hp <= 0) {
      const bx = b.x;
      const by = b.y;
      state.dyingBoss = {
        ...b,
        hp: 0,
        alpha: 1,
        fadeTime: 0,
        fadeDur: 1.35,
        burstAcc: 0,
      };
      state.boss = null;
      state.kills += 1;
      state.combo += 5;
      state.comboTimer = 3.2;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;

      addScore(1500 + b.tier * 600, bx, by, '👑 BOSS撃破！');
      spawnExplosion(bx, by, ['#fbbf24', '#fb7185', '#38bdf8', '#a7f3d0', '#ffffff'], 46, 260);
      addShake(12, 0.4);
      state.hitStop = 0.08;
      sound.play('fanfare');

      // スターコインシャワー
      for (let i = 0; i < 6; i++) {
        state.coins.push({
          x: bx + rand(-50, 50),
          y: by + rand(-20, 20),
          vx: rand(-70, 70),
          vy: rand(70, 140),
          rot: rand(0, 6),
        });
      }
    }
  }

  function destroyBonusUfo() {
    if (!state.bonusUfo) return;
    const u = state.bonusUfo;
    state.bonusUfo = null;
    state.kills += 1;
    state.combo += 3;
    state.comboTimer = 3.0;
    addScore(800, u.x, u.y, '🛸 BONUS +800!');
    state.bombCharge += 35;
    spawnExplosion(u.x, u.y, ['#fef08a', '#f472b6', '#38bdf8', '#ffffff'], 24, 190);
    sound.play('powerup');
  }

  function damagePlayer() {
    if (state.invulnTimer > 0 || state.phase !== 'playing') return;
    state.lives -= 1;
    state.combo = 0;
    state.comboTimer = 0;
    state.invulnTimer = 1.7;
    addShake(10, 0.3);
    spawnExplosion(state.playerX, PLAYER_Y, ['#fb7185', '#fef08a', '#ffffff'], 20, 180);
    // 周囲の敵弾を消して連続被弾を防止
    state.enemyBullets = state.enemyBullets.filter((b) => Math.hypot(b.x - state.playerX, b.y - PLAYER_Y) > 130);
    sound.play('wrong');
    updateHud();

    if (state.lives <= 0) {
      triggerGameOver('💥 GAME OVER — 撃墜された！');
    }
  }

  function triggerGameOver(bannerText) {
    if (state.phase === 'dying' || state.phase === 'gameover') return;
    state.phase = 'dying';
    state.gameOverTimer = 1.4;
    state.waveBannerText = bannerText;
    state.waveBannerTimer = 1.4;
    state.bullets = [];
    spawnExplosion(state.playerX, PLAYER_Y, ['#ef4444', '#fb923c', '#fde047', '#ffffff'], 42, 240);
    addShake(14, 0.45);
    sound.stopBgm();
    sound.play('lose');
    updateHud();
  }

  // --- ゲーム開始＆終了 ---
  function startNewGame() {
    state.phase = 'playing';
    state.score = 0;
    state.wave = 1;
    state.kills = 0;
    state.lives = 3;
    state.maxLives = 3;
    state.bombs = 1;
    state.bombCharge = 0;
    state.combo = 0;
    state.comboTimer = 0;
    state.maxCombo = 0;
    state.playerX = LOGICAL_W / 2;
    state.playerVx = 0;
    state.invulnTimer = 1.0;
    state.fireCooldown = 0.15;
    state.laserCooldown = 1.2;
    state.missileCooldown = 1.4;
    state.bullets = [];
    state.enemyBullets = [];
    state.lasers = [];
    state.coins = [];
    state.particles = [];
    state.popups = [];
    state.bonusUfo = null;
    state.upgrades = {
      multi: 0,
      rapid: 0,
      laser: 0,
      missile: 0,
      barrier: 0,
      score: 0,
      bomb: 0,
      magnet: 0,
    };

    $('startOverlay').classList.add('hidden');
    $('upgradeOverlay').classList.add('hidden');
    $('resultOverlay').classList.add('hidden');
    $('copyToast').textContent = '';

    updateBuildBar();
    updateHud();
    sound.play('win');
    startWave(1);
  }

  function finishGame() {
    state.phase = 'gameover';
    resultShownAt = performance.now();
    sound.stopBgm();
    sound.play('lose');

    const finalScore = Math.floor(state.score);
    const res = scoreApi.submit(GAME_ID, finalScore);
    const rank = getRank(finalScore);

    const rankBox = $('rankBox');
    rankBox.style.color = rank.color;
    rankBox.style.background = rank.bg;
    $('rankGrade').textContent = rank.grade;
    $('rankLabel').textContent = rank.label;
    $('resScore').textContent = finalScore.toLocaleString();
    $('resWave').textContent = `W${state.wave}`;
    $('resKills').textContent = String(state.kills);
    $('resBest').textContent = (res.best || finalScore).toLocaleString();
    $('newRecordTag').style.display = res.isNewRecord ? 'inline-block' : 'none';
    $('copyToast').textContent = '';

    $('resultOverlay').classList.remove('hidden');
    updateHud();
  }

  // --- 更新ループ ---
  function update(dt) {
    state.time += dt;

    // 背景アニメーション
    for (const s of bgStars) {
      s.y += s.speed * dt;
      s.twinkle += dt * 3.5;
      if (s.y > LOGICAL_H + 6) {
        s.y = -6;
        s.x = rand(0, LOGICAL_W);
      }
    }
    for (const p of bgPlanets) {
      p.y += p.speed * dt;
      if (p.y - p.r > LOGICAL_H + 20) {
        p.y = -p.r - 20;
        p.x = rand(40, LOGICAL_W - 40);
      }
    }

    if (state.phase === 'dying') {
      if (state.shakeTimer > 0) {
        state.shakeTimer = Math.max(0, state.shakeTimer - dt);
        if (state.shakeTimer === 0) state.shakePower = 0;
      }
      if (state.waveBannerTimer > 0) state.waveBannerTimer = Math.max(0, state.waveBannerTimer - dt);
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          state.particles.splice(i, 1);
          continue;
        }
        if (p.type === 'ring') {
          p.r = Math.max(0.5, p.maxR * (1 - p.life / Math.max(0.001, p.maxLife)));
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.rot += p.vrot * dt;
        }
      }
      for (let i = state.popups.length - 1; i >= 0; i--) {
        const pop = state.popups[i];
        pop.life -= dt;
        pop.y += pop.vy * dt;
        pop.vy *= 0.94;
        if (pop.life <= 0) state.popups.splice(i, 1);
      }
      state.gameOverTimer -= dt;
      if (state.gameOverTimer <= 0) {
        finishGame();
      }
      return;
    }

    if (state.phase === 'waveclear') {
      if (state.shakeTimer > 0) {
        state.shakeTimer = Math.max(0, state.shakeTimer - dt);
        if (state.shakeTimer === 0) state.shakePower = 0;
      }
      if (state.bombFlash > 0) state.bombFlash = Math.max(0, state.bombFlash - dt);
      if (state.waveBannerTimer > 0) state.waveBannerTimer = Math.max(0, state.waveBannerTimer - dt);

      // ボスUFOのフェードアウト消滅演出
      if (state.dyingBoss) {
        const db = state.dyingBoss;
        db.fadeTime += dt;
        db.phaseAnim += dt * 10;
        db.x += Math.sin(db.fadeTime * 42) * 1.4;
        db.alpha = Math.max(0, 1 - db.fadeTime / db.fadeDur);
        db.burstAcc += dt;
        if (db.burstAcc >= 0.22 && db.alpha > 0.15) {
          db.burstAcc = 0;
          spawnExplosion(
            db.x + rand(-34, 34),
            db.y + rand(-18, 18),
            ['#fbbf24', '#fb7185', '#38bdf8', '#ffffff'],
            10,
            150
          );
        }
        if (db.alpha <= 0) {
          state.dyingBoss = null;
        }
      }

      // ボーナスUFOも画面上でフェードアウトして完全に消えるまで見せる
      if (state.bonusUfo) {
        const u = state.bonusUfo;
        u.x += (u.vx || 0) * dt;
        u.alpha = Math.max(0, (u.alpha ?? 1) - dt * 0.95);
        if (u.alpha <= 0 || u.x < -80 || u.x > LOGICAL_W + 80) {
          state.bonusUfo = null;
        }
      }

      // 残ったスターコインを全吸収して気持ちよく回収！
      for (let i = state.coins.length - 1; i >= 0; i--) {
        const c = state.coins[i];
        c.rot += dt * 7;
        const dx = state.playerX - c.x;
        const dy = PLAYER_Y - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1) {
          c.vx += (dx / dist) * 1400 * dt;
          c.vy += (dy / dist) * 1400 * dt;
        }
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        if (dist < 30) {
          state.coins.splice(i, 1);
          addScore(150, c.x, c.y, '⭐ +150');
          sound.play('correct');
        }
      }
      for (let i = state.lasers.length - 1; i >= 0; i--) {
        state.lasers[i].life -= dt;
        if (state.lasers[i].life <= 0) state.lasers.splice(i, 1);
      }
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          state.particles.splice(i, 1);
          continue;
        }
        if (p.type === 'ring') {
          p.r = Math.max(0.5, p.maxR * (1 - p.life / Math.max(0.001, p.maxLife)));
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.rot += p.vrot * dt;
        }
      }
      for (let i = state.popups.length - 1; i >= 0; i--) {
        const pop = state.popups[i];
        pop.life -= dt;
        pop.y += pop.vy * dt;
        pop.vy *= 0.94;
        if (pop.life <= 0) state.popups.splice(i, 1);
      }

      state.waveClearTimer -= dt;
      if (state.waveClearTimer <= 0 && !state.dyingBoss && !state.bonusUfo) {
        openUpgradeOverlay();
      }
      return;
    }

    if (state.phase !== 'playing') return;

    if (state.hitStop > 0) {
      state.hitStop -= dt;
      return;
    }

    if (state.shakeTimer > 0) {
      state.shakeTimer = Math.max(0, state.shakeTimer - dt);
      if (state.shakeTimer === 0) state.shakePower = 0;
    }
    if (state.bombFlash > 0) state.bombFlash = Math.max(0, state.bombFlash - dt);
    if (state.waveBannerTimer > 0) state.waveBannerTimer = Math.max(0, state.waveBannerTimer - dt);
    if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - dt);
    if (state.muzzleFlash > 0) state.muzzleFlash = Math.max(0, state.muzzleFlash - dt);
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;
    }

    // プレイヤー移動
    const moveSpeed = 310 + state.upgrades.magnet * 55;
    let dir = 0;
    if (keys.left || touchState.leftBtn) dir -= 1;
    if (keys.right || touchState.rightBtn) dir += 1;

    if (touchState.dragging) {
      const diff = touchState.dragTargetX - state.playerX;
      const step = clamp(diff * 18 * dt, -moveSpeed * 1.9 * dt, moveSpeed * 1.9 * dt);
      state.playerVx = step / Math.max(dt, 0.001);
      state.playerX = clamp(state.playerX + step, 28, LOGICAL_W - 28);
    } else {
      state.playerVx = dir * moveSpeed;
      state.playerX = clamp(state.playerX + state.playerVx * dt, 28, LOGICAL_W - 28);
    }

    // 射撃（オート連射ONがデフォルト）
    const fireInterval = Math.max(0.1, 0.29 - state.upgrades.rapid * 0.044);
    state.fireCooldown -= dt;
    if ((state.autoFire || keys.space) && state.fireCooldown <= 0) {
      firePlayerShot();
      state.fireCooldown = fireInterval;
    }

    // 貫通メガレーザー（自動発射）
    if (state.upgrades.laser > 0) {
      state.laserCooldown -= dt;
      if (state.laserCooldown <= 0) {
        fireMegaLaser();
        state.laserCooldown = Math.max(1.3, 3.1 - state.upgrades.laser * 0.42);
      }
    }

    // ホーミングミサイル（自動発射）
    if (state.upgrades.missile > 0) {
      state.missileCooldown -= dt;
      if (state.missileCooldown <= 0 && (state.enemies.length > 0 || state.boss)) {
        fireHomingMissiles();
        state.missileCooldown = Math.max(1.1, 2.5 - state.upgrades.missile * 0.3);
      }
    }

    // ボーナスUFO出現
    if (!state.bonusUfo && !state.boss) {
      state.bonusUfoTimer -= dt;
      if (state.bonusUfoTimer <= 0) {
        const fromLeft = Math.random() < 0.5;
        state.bonusUfo = {
          x: fromLeft ? -34 : LOGICAL_W + 34,
          y: 44,
          vx: fromLeft ? 135 : -135,
          w: 52,
          h: 24,
        };
        state.bonusUfoTimer = rand(14, 22);
      }
    } else if (state.bonusUfo) {
      state.bonusUfo.x += state.bonusUfo.vx * dt;
      if (state.bonusUfo.x < -60 || state.bonusUfo.x > LOGICAL_W + 60) {
        state.bonusUfo = null;
      }
    }

    // エイリアン編隊移動＆攻撃
    state.formationAnim += dt * 4;
    if (state.enemies.length > 0) {
      const speedBoost = 1 + (1 - Math.min(state.enemies.length, 24) / 24) * 0.9 + state.wave * 0.08;
      const moveX = state.formationDir * 44 * speedBoost * dt;
      let hitEdge = false;
      for (const e of state.enemies) {
        e.x += moveX;
        if (e.flash > 0) e.flash -= dt;
        if ((state.formationDir > 0 && e.x > LOGICAL_W - 28) || (state.formationDir < 0 && e.x < 28)) {
          hitEdge = true;
        }
      }
      if (hitEdge) {
        state.formationDir *= -1;
        for (const e of state.enemies) {
          e.y += 16;
        }
      }

      // 敵射撃 & 防衛ラインチェック
      let breached = false;
      for (const e of state.enemies) {
        e.shootCd -= dt * (1 + state.wave * 0.06);
        if (e.shootCd <= 0) {
          e.shootCd = rand(2.4, 5.2);
          const shootChance = e.type === 'berry' ? 0.55 : e.type === 'sunny' ? 0.4 : 0.22;
          if (Math.random() < shootChance && state.enemyBullets.length < 7 + state.wave) {
            state.enemyBullets.push({
              x: e.x,
              y: e.y + 14,
              vx: e.type === 'sunny' ? clamp((state.playerX - e.x) * 0.25, -70, 70) : 0,
              vy: 185 + state.wave * 12,
              r: 6,
              color: e.type === 'sunny' ? '#fbbf24' : '#fb7185',
            });
          }
        }
        if (e.y >= DEFENSE_LINE_Y - 10) {
          breached = true;
        }
      }
      if (breached) {
        // 防衛ライン突破：ダメージを与えて編隊を少し押し戻す
        for (const e of state.enemies) {
          e.y -= 78;
        }
        damagePlayer();
      }
    }

    // 巨大UFOボス更新
    if (state.boss) {
      const b = state.boss;
      b.phaseAnim += dt * 3;
      if (b.flash > 0) b.flash -= dt;
      if (b.y < b.targetY) {
        b.y = Math.min(b.targetY, b.y + 120 * dt);
      } else {
        b.x += b.vx * dt;
        if (b.x > LOGICAL_W - b.w * 0.5 - 14) {
          b.x = LOGICAL_W - b.w * 0.5 - 14;
          b.vx = -Math.abs(b.vx);
        } else if (b.x < b.w * 0.5 + 14) {
          b.x = b.w * 0.5 + 14;
          b.vx = Math.abs(b.vx);
        }

        b.shootTimer -= dt;
        if (b.shootTimer <= 0) {
          b.shootTimer = Math.max(0.85, 1.55 - b.tier * 0.14);
          // 3〜5方向扇状スター弾
          const spread = b.tier >= 2 ? [-0.4, -0.2, 0, 0.2, 0.4] : [-0.32, 0, 0.32];
          for (const ang of spread) {
            state.enemyBullets.push({
              x: b.x,
              y: b.y + 28,
              vx: Math.sin(ang) * 210,
              vy: Math.cos(ang) * 210,
              r: 7.5,
              color: '#f43f5e',
            });
          }
        }

        b.specialTimer -= dt;
        if (b.specialTimer <= 0) {
          b.specialTimer = 4.4;
          // 狙い撃ち弾
          const ang = Math.atan2(PLAYER_Y - b.y, state.playerX - b.x);
          for (const offset of [-0.15, 0.15]) {
            state.enemyBullets.push({
              x: b.x,
              y: b.y + 24,
              vx: Math.cos(ang + offset) * 245,
              vy: Math.sin(ang + offset) * 245,
              r: 8,
              color: '#fbbf24',
            });
          }
        }
      }
    }

    // プレイヤー弾更新
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      if (b.type === 'missile') {
        b.life -= dt;
        // 一番近いターゲットへ追尾
        let target = state.boss;
        let minDist = target ? Math.hypot(target.x - b.x, target.y - b.y) : Infinity;
        for (const e of state.enemies) {
          const d = Math.hypot(e.x - b.x, e.y - b.y);
          if (d < minDist) {
            minDist = d;
            target = e;
          }
        }
        if (target) {
          const desired = Math.atan2(target.y - b.y, target.x - b.x);
          const speed = 380;
          b.vx += (Math.cos(desired) * speed - b.vx) * Math.min(1, dt * 6.5);
          b.vy += (Math.sin(desired) * speed - b.vy) * Math.min(1, dt * 6.5);
        }
        if (b.life <= 0) {
          state.bullets.splice(i, 1);
          continue;
        }
      }

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.y < -30 || b.y > LOGICAL_H + 30 || b.x < -30 || b.x > LOGICAL_W + 30) {
        state.bullets.splice(i, 1);
        continue;
      }

      let hit = false;

      // ボーナスUFO判定
      if (state.bonusUfo && Math.abs(b.x - state.bonusUfo.x) < 28 && Math.abs(b.y - state.bonusUfo.y) < 18) {
        destroyBonusUfo();
        hit = true;
      }

      // ボス判定
      if (!hit && state.boss) {
        const bs = state.boss;
        if (Math.abs(b.x - bs.x) < bs.w * 0.48 + b.r && Math.abs(b.y - bs.y) < bs.h * 0.45 + b.r) {
          damageBoss(b.dmg);
          spawnExplosion(b.x, b.y, ['#fef08a', '#38bdf8'], 5, 80);
          sound.play('move');
          hit = true;
        }
      }

      // エイリアン判定
      if (!hit) {
        for (let j = state.enemies.length - 1; j >= 0; j--) {
          const e = state.enemies[j];
          if (Math.abs(b.x - e.x) < e.w * 0.5 + b.r && Math.abs(b.y - e.y) < e.h * 0.5 + b.r) {
            if (b.type === 'missile') {
              // ミサイル範囲爆発
              spawnExplosion(b.x, b.y, ['#fb7185', '#fef08a', '#ffffff'], 16, 160);
              for (let k = state.enemies.length - 1; k >= 0; k--) {
                const other = state.enemies[k];
                if (Math.hypot(other.x - b.x, other.y - b.y) < 58) {
                  damageEnemy(other, k, b.dmg, true);
                }
              }
              sound.play('hit');
            } else {
              damageEnemy(e, j, b.dmg, false);
            }
            hit = true;
            break;
          }
        }
      }

      if (hit) {
        state.bullets.splice(i, 1);
      }
    }

    // 敵弾更新
    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const eb = state.enemyBullets[i];
      eb.x += eb.vx * dt;
      eb.y += eb.vy * dt;
      if (eb.y > LOGICAL_H + 20 || eb.x < -20 || eb.x > LOGICAL_W + 20) {
        state.enemyBullets.splice(i, 1);
        continue;
      }
      if (Math.hypot(eb.x - state.playerX, eb.y - PLAYER_Y) < 18 + eb.r * 0.7) {
        state.enemyBullets.splice(i, 1);
        damagePlayer();
      }
    }

    // スターコイン更新
    const magnetRange = 64 + state.upgrades.magnet * 72;
    for (let i = state.coins.length - 1; i >= 0; i--) {
      const c = state.coins[i];
      c.rot += dt * 5;
      const dx = state.playerX - c.x;
      const dy = PLAYER_Y - c.y;
      const dist = Math.hypot(dx, dy);
      if (dist < magnetRange && dist > 1) {
        c.vx += (dx / dist) * 780 * dt;
        c.vy += (dy / dist) * 780 * dt;
      }
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      if (dist < 28) {
        state.coins.splice(i, 1);
        state.comboTimer = Math.max(state.comboTimer, 2.2);
        addScore(150, c.x, c.y, '⭐ +150');
        sound.play('correct');
      } else if (c.y > LOGICAL_H + 24) {
        state.coins.splice(i, 1);
      }
    }

    // レーザー演出更新
    for (let i = state.lasers.length - 1; i >= 0; i--) {
      state.lasers[i].life -= dt;
      if (state.lasers[i].life <= 0) state.lasers.splice(i, 1);
    }

    // パーティクル更新
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      if (p.type === 'ring') {
        p.r = Math.max(0.5, p.maxR * (1 - p.life / Math.max(0.001, p.maxLife)));
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.rot += p.vrot * dt;
      }
    }

    // スコアポップアップ更新
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.life -= dt;
      pop.y += pop.vy * dt;
      pop.vy *= 0.94;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    // ウェーブクリア判定（撃破の瞬間と余韻をしっかり見せてからパワーアップ選択へ！）
    if (state.enemies.length === 0 && !state.boss && state.phase === 'playing') {
      state.phase = 'waveclear';
      state.waveClearTimer = 1.35;
      state.waveBannerText = `🎉 WAVE ${state.wave} CLEAR!!`;
      state.waveBannerTimer = 1.35;
      // 残っている敵弾をキラキラ粒子に変えて安全クリア
      for (const eb of state.enemyBullets) {
        spawnBurst(eb.x, eb.y, '#38bdf8', 4, 90);
      }
      state.enemyBullets = [];
      state.bullets = [];
      // クリア祝砲パーティクル
      spawnBurst(LOGICAL_W * 0.3, LOGICAL_H * 0.35, '#facc15', 14, 180);
      spawnBurst(LOGICAL_W * 0.7, LOGICAL_H * 0.35, '#38bdf8', 14, 180);
      sound.play('win');
      updateHud();
    }
  }

  // --- 描画ヘルパー ---
  function drawStar(c, x, y, r, points = 5, innerRatio = 0.48) {
    c.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const rad = i % 2 === 0 ? r : r * innerRatio;
      const a = (i * Math.PI) / points - Math.PI / 2;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
  }

  function drawAlien(c, e) {
    c.save();
    c.translate(e.x, e.y);
    const bob = Math.sin(state.formationAnim + e.x * 0.05) * 2.5;
    c.translate(0, bob);

    const flash = e.flash > 0;
    const bodyColor = flash
      ? '#ffffff'
      : e.type === 'sunny'
      ? '#fbbf24'
      : e.type === 'berry'
      ? '#fb7185'
      : '#34d399';
    const shadeColor = flash
      ? '#e2e8f0'
      : e.type === 'sunny'
      ? '#d97706'
      : e.type === 'berry'
      ? '#e11d48'
      : '#059669';

    // 触角
    c.strokeStyle = bodyColor;
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-8, -11);
    c.lineTo(-13, -18);
    c.moveTo(8, -11);
    c.lineTo(13, -18);
    c.stroke();

    c.fillStyle = '#fef08a';
    c.beginPath();
    c.arc(-13, -18, 3, 0, Math.PI * 2);
    c.arc(13, -18, 3, 0, Math.PI * 2);
    c.fill();

    // ぷっくりボディ
    c.fillStyle = bodyColor;
    c.beginPath();
    c.roundRect(-16, -12, 32, 24, 11);
    c.fill();

    // 下部の影
    c.fillStyle = shadeColor;
    c.beginPath();
    c.roundRect(-14, 5, 28, 7, 5);
    c.fill();

    // 可愛い足（交互にパタパタ）
    const step = Math.sin(state.formationAnim * 2) > 0 ? 2 : -2;
    c.fillStyle = bodyColor;
    c.beginPath();
    c.arc(-9, 13 + step * 0.5, 4, 0, Math.PI * 2);
    c.arc(0, 14 - step * 0.5, 4, 0, Math.PI * 2);
    c.arc(9, 13 + step * 0.5, 4, 0, Math.PI * 2);
    c.fill();

    // サニー型のヘルメット
    if (e.type === 'sunny' && !flash) {
      c.fillStyle = '#e0f2fe';
      c.strokeStyle = '#0284c7';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, -10, 12, Math.PI, 0);
      c.fill();
      c.stroke();
    }

    // 大きい白目＆黒目
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(-6.5, -2, 5.2, 0, Math.PI * 2);
    c.arc(6.5, -2, 5.2, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = '#0f172a';
    c.beginPath();
    c.arc(-6, -1.5, 2.6, 0, Math.PI * 2);
    c.arc(7, -1.5, 2.6, 0, Math.PI * 2);
    c.fill();

    // ハイライト
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(-7.2, -3, 1.1, 0, Math.PI * 2);
    c.arc(5.8, -3, 1.1, 0, Math.PI * 2);
    c.fill();

    // HPバー（HP2以上の敵のみ）
    if (e.maxHp > 1 && e.hp < e.maxHp) {
      c.fillStyle = 'rgba(15,23,42,0.45)';
      c.fillRect(-14, -23, 28, 4);
      c.fillStyle = '#fef08a';
      c.fillRect(-14, -23, 28 * clamp(e.hp / e.maxHp, 0, 1), 4);
    }

    c.restore();
  }

  function drawBoss(c, b) {
    c.save();
    c.translate(b.x, b.y + Math.sin(b.phaseAnim) * 4);

    const flash = b.flash > 0;

    // ガラスドーム
    c.fillStyle = flash ? '#ffffff' : '#bae6fd';
    c.strokeStyle = '#ffffff';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(0, -12, 46, 28, 0, Math.PI, 0);
    c.fill();
    c.stroke();

    // ドーム内のキングエイリアン
    c.fillStyle = '#a855f7';
    c.beginPath();
    c.arc(0, -16, 16, 0, Math.PI * 2);
    c.fill();
    // 王冠
    c.fillStyle = '#fbbf24';
    c.beginPath();
    c.moveTo(-12, -29);
    c.lineTo(-8, -40);
    c.lineTo(0, -33);
    c.lineTo(8, -40);
    c.lineTo(12, -29);
    c.closePath();
    c.fill();
    // 目（HPが減ると焦る表情）
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(-6, -18, 4.5, 0, Math.PI * 2);
    c.arc(6, -18, 4.5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#0f172a';
    c.beginPath();
    c.arc(-6, -18, 2.2, 0, Math.PI * 2);
    c.arc(6, -18, 2.2, 0, Math.PI * 2);
    c.fill();

    // 円盤本体
    c.fillStyle = flash ? '#ffffff' : '#6366f1';
    c.strokeStyle = '#e0e7ff';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(0, 4, 72, 24, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // ポップなカラフルランプ
    const lampColors = ['#fef08a', '#fb7185', '#34d399', '#38bdf8', '#fbbf24'];
    for (let i = -2; i <= 2; i++) {
      c.fillStyle = lampColors[(i + 2 + Math.floor(state.time * 5)) % lampColors.length];
      c.beginPath();
      c.arc(i * 25, 6, 6.5, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();

    // ボスHPバー（画面上部）
    const barW = 280;
    const bx = (LOGICAL_W - barW) / 2;
    const by = 16;
    c.fillStyle = 'rgba(255, 255, 255, 0.92)';
    c.beginPath();
    c.roundRect(bx - 4, by - 4, barW + 8, 22, 11);
    c.fill();

    c.fillStyle = '#e2e8f0';
    c.beginPath();
    c.roundRect(bx, by, barW, 14, 7);
    c.fill();

    const ratio = clamp(b.hp / b.maxHp, 0, 1);
    c.fillStyle = ratio > 0.35 ? '#f43f5e' : '#f59e0b';
    c.beginPath();
    c.roundRect(bx, by, barW * ratio, 14, 7);
    c.fill();

    c.fillStyle = '#0f172a';
    c.font = '900 10px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillText(`👑 キングUFO Lv.${b.tier}`, LOGICAL_W / 2, by + 10.5);
  }

  function drawPlayer(c) {
    if (state.invulnTimer > 0 && Math.floor(state.time * 16) % 2 === 0) return;

    c.save();
    c.translate(state.playerX, PLAYER_Y);
    const tilt = clamp(state.playerVx / 900, -0.22, 0.22);
    c.rotate(tilt);

    // ジェット炎
    const flameH = 14 + Math.sin(state.time * 36) * 5;
    c.fillStyle = '#fb923c';
    c.beginPath();
    c.moveTo(-7, 16);
    c.lineTo(0, 16 + flameH);
    c.lineTo(7, 16);
    c.closePath();
    c.fill();
    c.fillStyle = '#fef08a';
    c.beginPath();
    c.moveTo(-4, 16);
    c.lineTo(0, 16 + flameH * 0.65);
    c.lineTo(4, 16);
    c.closePath();
    c.fill();

    // パワーアップに応じたサブポッド
    if (state.upgrades.missile > 0) {
      c.fillStyle = '#f43f5e';
      c.beginPath();
      c.roundRect(-27, -2, 8, 16, 4);
      c.roundRect(19, -2, 8, 16, 4);
      c.fill();
    }
    if (state.upgrades.laser > 0) {
      c.fillStyle = '#38bdf8';
      c.beginPath();
      c.arc(0, -24, 5, 0, Math.PI * 2);
      c.fill();
    }

    // 翼
    c.fillStyle = '#6366f1';
    c.beginPath();
    c.moveTo(-24, 14);
    c.lineTo(-10, -8);
    c.lineTo(10, -8);
    c.lineTo(24, 14);
    c.lineTo(10, 10);
    c.lineTo(-10, 10);
    c.closePath();
    c.fill();

    // 白いメインボディ
    c.fillStyle = '#ffffff';
    c.strokeStyle = '#c7d2fe';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, -24);
    c.quadraticCurveTo(14, -4, 12, 16);
    c.lineTo(-12, 16);
    c.quadraticCurveTo(-14, -4, 0, -24);
    c.closePath();
    c.fill();
    c.stroke();

    // コックピット窓
    c.fillStyle = '#38bdf8';
    c.beginPath();
    c.ellipse(0, -4, 5.5, 8.5, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#e0f2fe';
    c.beginPath();
    c.ellipse(-1.5, -7, 2, 3.5, 0, 0, Math.PI * 2);
    c.fill();

    // マズルフラッシュ
    if (state.muzzleFlash > 0) {
      c.fillStyle = '#fef08a';
      drawStar(c, 0, -26, 9, 4, 0.4);
    }

    // 無敵バリア泡
    if (state.invulnTimer > 0) {
      c.strokeStyle = 'rgba(125, 211, 252, 0.9)';
      c.fillStyle = 'rgba(56, 189, 248, 0.18)';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(0, 0, 32, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }

    c.restore();
  }

  // --- メイン描画 ---
  function render() {
    const c = ctx2d;
    c.save();

    // シェイク
    if (state.shakeTimer > 0) {
      const sx = rand(-state.shakePower, state.shakePower);
      const sy = rand(-state.shakePower, state.shakePower);
      c.translate(sx, sy);
    }

    // 爽やかで明るいカートゥーン宇宙グラデーション
    const bgGrad = c.createLinearGradient(0, 0, 0, LOGICAL_H);
    bgGrad.addColorStop(0, '#1e3a8a');
    bgGrad.addColorStop(0.55, '#2563eb');
    bgGrad.addColorStop(1, '#3b82f6');
    c.fillStyle = bgGrad;
    c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // ほんのり明るい星雲雲（パステル調）
    c.fillStyle = 'rgba(191, 219, 254, 0.12)';
    c.beginPath();
    c.arc(110, 210, 120, 0, Math.PI * 2);
    c.arc(380, 440, 140, 0, Math.PI * 2);
    c.fill();

    // 惑星
    for (const p of bgPlanets) {
      c.save();
      c.globalAlpha = 0.32;
      c.fillStyle = p.color;
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c.fill();
      if (p.ring) {
        c.strokeStyle = '#fef08a';
        c.lineWidth = 4;
        c.beginPath();
        c.ellipse(p.x, p.y, p.r * 1.65, p.r * 0.42, -0.28, 0, Math.PI * 2);
        c.stroke();
      }
      c.restore();
    }

    // キラキラ星
    for (const s of bgStars) {
      c.save();
      c.globalAlpha = 0.55 + Math.sin(s.twinkle) * 0.35;
      c.fillStyle = s.color;
      c.beginPath();
      c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // 防衛ライン（点線）
    c.save();
    c.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    c.lineWidth = 2;
    c.setLineDash([8, 8]);
    c.beginPath();
    c.moveTo(16, DEFENSE_LINE_Y);
    c.lineTo(LOGICAL_W - 16, DEFENSE_LINE_Y);
    c.stroke();
    c.restore();

    // 貫通メガレーザー
    for (const l of state.lasers) {
      const alpha = l.life / l.maxLife;
      c.save();
      c.globalAlpha = alpha;
      c.fillStyle = '#38bdf8';
      c.fillRect(l.x - l.w / 2, 0, l.w, PLAYER_Y - 22);
      c.fillStyle = '#ffffff';
      c.fillRect(l.x - l.w * 0.25, 0, l.w * 0.5, PLAYER_Y - 22);
      c.restore();
    }

    // ボーナスUFO
    if (state.bonusUfo) {
      const u = state.bonusUfo;
      c.save();
      c.globalAlpha = u.alpha ?? 1;
      c.translate(u.x, u.y);
      c.fillStyle = '#fef08a';
      c.beginPath();
      c.ellipse(0, 0, 26, 11, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#f472b6';
      c.beginPath();
      c.arc(0, -6, 12, Math.PI, 0);
      c.fill();
      c.fillStyle = '#ffffff';
      c.font = '900 10px system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText('BONUS', 0, 3.5);
      c.restore();
    }

    // エイリアン
    for (const e of state.enemies) {
      drawAlien(c, e);
    }

    // ボス（および撃破フェードアウト中のボスUFO）
    if (state.boss) {
      drawBoss(c, state.boss);
    } else if (state.dyingBoss) {
      c.save();
      c.globalAlpha = state.dyingBoss.alpha;
      drawBoss(c, state.dyingBoss);
      c.restore();
    }

    // スターコイン
    for (const coin of state.coins) {
      c.save();
      c.translate(coin.x, coin.y);
      c.rotate(coin.rot);
      c.fillStyle = '#fbbf24';
      drawStar(c, 0, 0, 11, 5, 0.5);
      c.fillStyle = '#fef9c3';
      drawStar(c, 0, 0, 6, 5, 0.5);
      c.restore();
    }

    // プレイヤー弾
    for (const b of state.bullets) {
      c.save();
      c.translate(b.x, b.y);
      if (b.type === 'missile') {
        const ang = Math.atan2(b.vy, b.vx) + Math.PI / 2;
        c.rotate(ang);
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.roundRect(-4.5, -9, 9, 16, 4);
        c.fill();
        c.fillStyle = '#f43f5e';
        c.beginPath();
        c.arc(0, -7, 4.5, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fef08a';
        c.beginPath();
        c.arc(0, 9, 3.5, 0, Math.PI * 2);
        c.fill();
      } else {
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.roundRect(-b.r * 0.65, -b.r * 1.6, b.r * 1.3, b.r * 3.2, b.r);
        c.fill();
        c.fillStyle = b.color;
        c.beginPath();
        c.roundRect(-b.r * 0.42, -b.r * 1.3, b.r * 0.84, b.r * 2.6, b.r);
        c.fill();
      }
      c.restore();
    }

    // 敵弾
    for (const eb of state.enemyBullets) {
      c.save();
      c.translate(eb.x, eb.y);
      c.rotate(state.time * 6);
      c.fillStyle = '#ffffff';
      drawStar(c, 0, 0, eb.r + 2, 4, 0.45);
      c.fillStyle = eb.color;
      drawStar(c, 0, 0, eb.r, 4, 0.45);
      c.restore();
    }

    // プレイヤー機体
    if (state.phase !== 'dying' && state.phase !== 'gameover') {
      drawPlayer(c);
    }

    // パーティクル
    for (const p of state.particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      c.save();
      c.globalAlpha = alpha;
      if (p.type === 'ring') {
        c.strokeStyle = p.color;
        c.lineWidth = Math.max(0.5, 3.5 * alpha);
        c.beginPath();
        c.arc(p.x, p.y, Math.max(0.5, p.r), 0, Math.PI * 2);
        c.stroke();
      } else if (p.type === 'star') {
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        c.fillStyle = p.color;
        drawStar(c, 0, 0, Math.max(0.5, p.r * 1.3), 5, 0.48);
      } else {
        c.fillStyle = p.color;
        c.beginPath();
        c.arc(p.x, p.y, Math.max(0.5, p.r), 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    // スコアポップアップ
    for (const pop of state.popups) {
      const alpha = clamp(pop.life / pop.maxLife, 0, 1);
      c.save();
      c.globalAlpha = alpha;
      c.font = `900 ${pop.size}px system-ui, sans-serif`;
      c.textAlign = 'center';
      c.lineWidth = 4;
      c.strokeStyle = 'rgba(15, 23, 42, 0.72)';
      c.strokeText(pop.text, pop.x, pop.y);
      c.fillStyle = pop.color;
      c.fillText(pop.text, pop.x, pop.y);
      c.restore();
    }

    // コンボ表示（右上）
    if (state.combo >= 3 && state.phase === 'playing') {
      c.save();
      const bounce = 1 + Math.min(0.18, state.comboTimer * 0.05);
      c.translate(LOGICAL_W - 64, 54);
      c.scale(bounce, bounce);
      c.fillStyle = '#fef3c7';
      c.strokeStyle = '#f59e0b';
      c.lineWidth = 2.5;
      c.beginPath();
      c.roundRect(-50, -16, 100, 30, 15);
      c.fill();
      c.stroke();
      c.fillStyle = '#b45309';
      c.font = '900 13px system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText(`🔥 ${state.combo} COMBO`, 0, 4);
      c.restore();
    }

    // ウェーブ開始バナー
    if (state.waveBannerTimer > 0 && state.phase === 'playing') {
      const alpha = Math.min(1, state.waveBannerTimer * 2);
      c.save();
      c.globalAlpha = alpha;
      c.fillStyle = 'rgba(255, 255, 255, 0.94)';
      c.beginPath();
      c.roundRect(54, LOGICAL_H * 0.42 - 26, LOGICAL_W - 108, 52, 26);
      c.fill();
      c.fillStyle = '#1e293b';
      c.font = '900 18px system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText(state.waveBannerText, LOGICAL_W / 2, LOGICAL_H * 0.42 + 6);
      c.restore();
    }

    // ボムフラッシュ
    if (state.bombFlash > 0) {
      c.fillStyle = `rgba(255, 255, 255, ${state.bombFlash * 0.9})`;
      c.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }

    c.restore();
  }

  // --- メインループ ---
  function loop(now) {
    if (isDestroyed) return;
    rafId = requestAnimationFrame(loop);
    try {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      update(dt);
      render();
    } catch (err) {
      console.error('[space-invader-z] loop error recovered:', err);
    }
  }

  // --- リサイズ対応（高DPI＋アスペクト比維持） ---
  function fitCanvas() {
    const rect = stageEl.getBoundingClientRect();
    const availW = Math.max(240, rect.width - 12);
    const availH = Math.max(280, rect.height - 12);
    const scale = Math.min(availW / LOGICAL_W, availH / LOGICAL_H);
    const cssW = Math.floor(LOGICAL_W * scale);
    const cssH = Math.floor(LOGICAL_H * scale);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvasWrap.style.width = `${cssW}px`;
    canvasWrap.style.height = `${cssH}px`;

    const targetW = Math.floor(LOGICAL_W * dpr);
    const targetH = Math.floor(LOGICAL_H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  const resizeObserver = new ResizeObserver(() => fitCanvas());
  resizeObserver.observe(stageEl);

  // --- 入力イベント（キーボード / タッチ / ドラッグ完全両対応） ---
  function pointerClientToLogicalX(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return LOGICAL_W / 2;
    return clamp(((clientX - rect.left) / rect.width) * LOGICAL_W, 24, LOGICAL_W - 24);
  }

  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (state.phase !== 'playing') return;
      touchState.dragging = true;
      touchState.dragPointerId = e.pointerId;
      touchState.dragTargetX = pointerClientToLogicalX(e.clientX);
      if (canvas.setPointerCapture) {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
    },
    { signal }
  );

  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!touchState.dragging || e.pointerId !== touchState.dragPointerId) return;
      touchState.dragTargetX = pointerClientToLogicalX(e.clientX);
    },
    { signal }
  );

  const endDrag = (e) => {
    if (touchState.dragging && e.pointerId === touchState.dragPointerId) {
      touchState.dragging = false;
      touchState.dragPointerId = null;
    }
  };
  canvas.addEventListener('pointerup', endDrag, { signal });
  canvas.addEventListener('pointercancel', endDrag, { signal });

  // 下部 ◀ ▶ タッチボタン
  function bindHoldButton(el, keyName) {
    const down = (e) => {
      e.preventDefault();
      touchState[keyName] = true;
      el.classList.add('pressed');
    };
    const up = () => {
      touchState[keyName] = false;
      el.classList.remove('pressed');
    };
    el.addEventListener('pointerdown', down, { signal });
    el.addEventListener('pointerup', up, { signal });
    el.addEventListener('pointerleave', up, { signal });
    el.addEventListener('pointercancel', up, { signal });
  }
  bindHoldButton($('leftBtn'), 'leftBtn');
  bindHoldButton($('rightBtn'), 'rightBtn');

  // キーボード操作
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (['ArrowLeft', 'ArrowRight', 'Space', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;

      if (state.phase === 'upgrade') {
        if (e.key === '1') selectUpgrade(0);
        else if (e.key === '2') selectUpgrade(1);
        else if (e.key === '3') selectUpgrade(2);
        return;
      }

      if (state.phase === 'start' && (e.key === 'Enter' || e.key === ' ')) {
        startNewGame();
        return;
      }

      if (state.phase === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        if (performance.now() - resultShownAt > 550) {
          startNewGame();
        }
        return;
      }

      if (state.phase === 'playing') {
        if (e.key === ' ' || e.code === 'Space') {
          if (!keys.space) {
            // オート連射ONかつボムがある時はSpaceでボム発動、それ以外は手動ショット
            if (state.autoFire && state.bombs > 0) {
              triggerBomb();
            } else if (state.fireCooldown <= 0.08) {
              firePlayerShot();
              state.fireCooldown = Math.max(0.1, 0.25 - state.upgrades.rapid * 0.035);
            }
          }
          keys.space = true;
        } else if (e.key === 'b' || e.key === 'B') {
          triggerBomb();
        }
      }
    },
    { signal }
  );

  window.addEventListener(
    'keyup',
    (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
      if (e.key === ' ' || e.code === 'Space') keys.space = false;
    },
    { signal }
  );

  // UIボタン連携
  $('startBtn').addEventListener('click', () => startNewGame(), { signal });
  $('retryBtn').addEventListener('click', () => startNewGame(), { signal });
  $('bombBtn').addEventListener('click', () => triggerBomb(), { signal });

  $('autoBtn').addEventListener(
    'click',
    () => {
      state.autoFire = !state.autoFire;
      sound.play('click');
      updateHud();
    },
    { signal }
  );

  $('muteBtn').addEventListener(
    'click',
    () => {
      sound.toggleMute();
      updateHud();
    },
    { signal }
  );

  $('shareBtn').addEventListener(
    'click',
    async () => {
      const finalScore = Math.floor(state.score);
      const rank = getRank(finalScore);
      const ok = await shareApi.copyResult({
        gameTitle: meta.title,
        scoreText: `${finalScore.toLocaleString()} pt（WAVE ${state.wave} / ${state.kills}体撃破）`,
        rank: `${rank.grade}（${rank.label}）`,
        extra: `最大コンボ ${state.maxCombo}`,
      });
      sound.play('click');
      $('copyToast').textContent = ok
        ? '✅ Discord用テキストをコピーしました！'
        : 'コピーに失敗しました（ブラウザ権限を確認してください）';
    },
    { signal }
  );

  const exitBtn = $('exitBtn');
  if (!onExit) {
    exitBtn.style.display = 'none';
  } else {
    exitBtn.addEventListener(
      'click',
      () => {
        sound.play('click');
        onExit();
      },
      { signal }
    );
  }

  // 初期表示データ設定
  const seasonInfo = scoreApi.getSeasonInfo();
  $('seasonLabel').textContent = seasonInfo.label || '今月';
  $('startBest').textContent = (scoreApi.getBest(GAME_ID) || 0).toLocaleString();
  updateHintByMode(inputApi.getMode());
  const unsubMode = inputApi.onModeChange((mode) => updateHintByMode(mode));

  updateHud();
  fitCanvas();
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      isDestroyed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      if (typeof unsubMode === 'function') unsubMode();
      ac.abort();
      sound.stopBgm();
      if (createdStyle && styleEl && styleEl.parentNode) {
        styleEl.parentNode.removeChild(styleEl);
      }
      container.innerHTML = '';
    },
  };
}
