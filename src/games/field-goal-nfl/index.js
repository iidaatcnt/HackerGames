/**
 * HackerGames スポーツ・アクション
 * 『NFL フィールドゴール・クラッチ』
 *
 * 鳥瞰図（SkyCam）で距離と風を一望 → キッカー目線へ滑らかに降りてくる本格NFL演出！
 * ロングスナッパー → 片膝ホルダーがボールを押さえる → 味方OL vs 敵DLの攻防の中で蹴り抜く！
 * - 外部ライブラリ・外部画像ゼロ（Vanilla JS + Canvas 2D + Web Audio API + Scoped CSS `fgn-`）
 * - 3Dカメラ補間（鳥瞰図 SkyCam ⇄ キッカー目線、いつでもVキー/ボタンで俯瞰確認可能）
 * - 実寸比NFL物理演算（クロスバー10ft=3.33yd / ポスト幅18.5ft=6.17yd / 重力 / 横風・向かい風・追い風 / DOINKバー直撃）
 * - ホルダー（片膝キャッチ＆押さえ）・ロングスナップ飛行・キッカー助走・味方OL vs 敵DL・審判シグナル
 * - 2モード：🏆 10本クラッチ試合（28yd〜64ydサヨナラ決勝） / 🎯 フリー練習
 */

export const meta = {
  id: 'field-goal-nfl',
  title: 'NFL フィールドゴール・クラッチ',
  subtitle: '鳥瞰図で距離と風を読み、ホルダーが押さえたボールを叩き込め！DOINKもある本格NFLキック',
  category: 'action',
  grade: ['all'],
  playTime: 'short',
  tags: ['アメフト', 'NFL', 'スポーツ', 'アクション'],
  controls: '←/→で狙い・Space/タップでキック・Vで鳥瞰図',
  accent: '#15803d',
  emoji: '🏈',
  concierge: {
    isStudy: false,
    isAction: true,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-field-goal-nfl-styles';
const W = 680;
const H = 430;

// NFL公式規格（ヤード単位）
const GRAVITY = 10.72;
const CROSSBAR_Y = 3.33;
const UPRIGHT_HALF_W = 3.08;
const UPRIGHT_TOP_Y = 11.67;
const LOS_Z = 7.0; // スクリメージラインはホルダーの7ヤード前方

const STADIUMS = {
  sunny: { name: 'SUNNY BOWL', skyTop: '#0284c7', skyBot: '#bae6fd', crowd: '#1e293b', turfA: '#15803d', turfB: '#166534', snow: false },
  night: { name: 'PRIME TIME', skyTop: '#0f172a', skyBot: '#1e3a8a', crowd: '#0f172a', turfA: '#166534', turfB: '#14532d', snow: false },
  windy: { name: 'WINDY CITY', skyTop: '#334155', skyBot: '#94a3b8', crowd: '#1e293b', turfA: '#15803d', turfB: '#166534', snow: false },
  snow: { name: 'FROZEN TUNDRA', skyTop: '#475569', skyBot: '#cbd5e1', crowd: '#334155', turfA: '#1e7a46', turfB: '#19693c', snow: true },
};

const CLUTCH_SCENARIOS = [
  { kick: 1, label: '1Q 08:12', dist: 28, hash: 0, windX: 2, windZ: 0, rushSec: 4.5, defLevel: 1, stadium: 'sunny', note: 'まずはウォーミングアップ！落ち着いて決めよう' },
  { kick: 2, label: '1Q 02:45', dist: 34, hash: -2.2, windX: -5, windZ: 0, rushSec: 4.2, defLevel: 1, stadium: 'sunny', note: '左ハッシュ＋左からの風。やや右を狙おう' },
  { kick: 3, label: '2Q 09:30', dist: 39, hash: 2.2, windX: 7, windZ: 2, rushSec: 3.9, defLevel: 2, stadium: 'sunny', note: '右へ流れる7MPHの横風！左寄りに狙いを補正' },
  { kick: 4, label: '2Q 00:04', dist: 44, hash: 0, windX: -9, windZ: -4, rushSec: 3.6, defLevel: 2, stadium: 'night', note: '前半終了間際！向かい風なので強めに蹴ろう' },
  { kick: 5, label: '3Q 06:18', dist: 48, hash: -2.4, windX: 11, windZ: 0, rushSec: 3.4, defLevel: 2, stadium: 'windy', note: '強風スタジアム突入！リボンをよく見て狙え' },
  { kick: 6, label: '3Q 01:09', dist: 51, hash: 2.4, windX: -12, windZ: 4, rushSec: 3.2, defLevel: 3, stadium: 'windy', note: '50ヤード超え！ディフェンスの突進が速いぞ' },
  { kick: 7, label: '4Q 07:40', dist: 54, hash: 0, windX: 14, windZ: -5, rushSec: 3.0, defLevel: 3, stadium: 'snow', note: '雪のフローズン・ツンドラ！強風＋向かい風' },
  { kick: 8, label: '4Q 02:00', dist: 57, hash: -2.4, windX: -13, windZ: 3, rushSec: 2.9, defLevel: 3, stadium: 'snow', note: 'TWO-MINUTE WARNING！集中力を研ぎ澄ませ' },
  { kick: 9, label: '4Q 00:24', dist: 60, hash: 2.2, windX: 15, windZ: 6, rushSec: 2.75, defLevel: 4, stadium: 'night', note: '60ヤード級の超ロング！追い風を味方につけろ' },
  { kick: 10, label: '4Q 00:03', dist: 64, hash: 0, windX: -11, windZ: 8, rushSec: 2.65, defLevel: 4, stadium: 'night', note: '🔥 サヨナラ決勝64yd！決めればNFLの伝説だ！' },
];

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .fgn-root {
      width: 100%;
      min-height: 100%;
      background: linear-gradient(160deg, #0f172a 0%, #1e293b 55%, #052e16 100%);
      color: #f8fafc;
      font-family: system-ui, -apple-system, 'Hiragino Sans', 'Noto Sans JP', sans-serif;
      padding: 8px 10px 14px;
      box-sizing: border-box;
      user-select: none;
      -webkit-user-select: none;
    }
    .fgn-shell {
      max-width: 920px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .fgn-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px;
      background: rgba(15, 23, 42, 0.88);
      border: 1.5px solid rgba(148, 163, 184, 0.28);
      border-radius: 13px;
      padding: 6px 10px;
    }
    .fgn-tabs {
      display: inline-flex;
      background: rgba(30, 41, 59, 0.9);
      padding: 3px;
      border-radius: 10px;
      gap: 3px;
    }
    .fgn-tab {
      border: none;
      background: transparent;
      color: #94a3b8;
      font-size: 12px;
      font-weight: 800;
      padding: 5px 11px;
      border-radius: 7px;
      cursor: pointer;
    }
    .fgn-tab.active {
      background: #16a34a;
      color: #ffffff;
    }
    .fgn-pills {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .fgn-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      background: rgba(30, 41, 59, 0.95);
      border: 1px solid rgba(148, 163, 184, 0.25);
      color: #f8fafc;
    }
    .fgn-pill.gold { background: rgba(245, 158, 11, 0.2); border-color: #f59e0b; color: #fde68a; }
    .fgn-pill.green { background: rgba(34, 197, 94, 0.2); border-color: #22c55e; color: #bbf7d0; }

    .fgn-main {
      display: grid;
      grid-template-columns: 1fr 232px;
      gap: 10px;
      align-items: start;
    }
    .fgn-canvas-card {
      position: relative;
      background: #020617;
      border: 2px solid rgba(74, 222, 128, 0.35);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.38);
    }
    .fgn-canvas {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 680 / 430;
      touch-action: none;
      cursor: crosshair;
    }
    .fgn-overlay {
      position: absolute;
      inset: 0;
      background: rgba(2, 6, 23, 0.72);
      backdrop-filter: blur(3px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 14px;
      z-index: 6;
    }
    .fgn-overlay.hidden { display: none; }
    .fgn-modal {
      width: 100%;
      max-width: 390px;
      background: #0f172a;
      border: 2px solid #22c55e;
      border-radius: 18px;
      padding: 16px 18px;
      text-align: center;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.45);
    }
    .fgn-modal h2 { margin: 0; font-size: 20px; font-weight: 900; }
    .fgn-modal p { margin: 0; font-size: 12.5px; color: #cbd5e1; line-height: 1.5; }

    .fgn-side {
      background: rgba(15, 23, 42, 0.9);
      border: 1.5px solid rgba(148, 163, 184, 0.25);
      border-radius: 16px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .fgn-box {
      background: rgba(30, 41, 59, 0.8);
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: 11px;
      padding: 8px 10px;
    }
    .fgn-box-title {
      font-size: 11px;
      font-weight: 800;
      color: #94a3b8;
      margin-bottom: 4px;
      letter-spacing: 0.04em;
    }
    .fgn-stat-big {
      font-size: 21px;
      font-weight: 900;
      color: #f8fafc;
      line-height: 1.15;
    }
    .fgn-stat-sub {
      font-size: 11.5px;
      color: #cbd5e1;
      margin-top: 2px;
    }

    .fgn-kick-btn {
      width: 100%;
      height: 56px;
      border: none;
      border-radius: 13px;
      background: linear-gradient(135deg, #22c55e 0%, #15803d 100%);
      color: #ffffff;
      font-size: 15.5px;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 0 5px 0 #14532d, 0 8px 18px rgba(22, 163, 74, 0.35);
      touch-action: manipulation;
      transition: transform 0.05s, box-shadow 0.05s;
    }
    .fgn-kick-btn:active {
      transform: translateY(3px);
      box-shadow: 0 2px 0 #14532d;
    }
    .fgn-kick-btn.is-power {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      box-shadow: 0 5px 0 #92400e, 0 8px 18px rgba(245, 158, 11, 0.35);
    }
    .fgn-kick-btn.is-acc {
      background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
      box-shadow: 0 5px 0 #075985, 0 8px 18px rgba(14, 165, 233, 0.35);
    }
    .fgn-kick-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .fgn-aim-row {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 5px;
    }
    .fgn-btn-sm {
      border: 1.5px solid rgba(148, 163, 184, 0.35);
      background: rgba(30, 41, 59, 0.95);
      color: #f8fafc;
      border-radius: 9px;
      padding: 6px 6px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      touch-action: manipulation;
    }
    .fgn-btn-sm:hover { background: rgba(51, 65, 85, 0.95); border-color: #4ade80; }
    .fgn-btn-sm.active { background: #16a34a; border-color: #4ade80; }

    .fgn-slider-row {
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 11.5px;
      color: #cbd5e1;
      margin-bottom: 6px;
    }
    .fgn-slider-row input[type="range"] {
      width: 100%;
      accent-color: #22c55e;
    }

    .fgn-btn-primary {
      border: none;
      background: linear-gradient(135deg, #22c55e 0%, #15803d 100%);
      color: #ffffff;
      border-radius: 11px;
      padding: 9px 18px;
      font-size: 14px;
      font-weight: 900;
      cursor: pointer;
      width: 100%;
    }
    .fgn-btn-secondary {
      border: 1.5px solid rgba(148, 163, 184, 0.4);
      background: rgba(30, 41, 59, 0.9);
      color: #f8fafc;
      border-radius: 10px;
      padding: 7px 12px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
    }

    @media (max-width: 760px) {
      .fgn-main {
        grid-template-columns: 1fr;
      }
    }
  `;
  document.head.appendChild(style);
}

export function mount(container, ctx = {}) {
  injectStyles();

  const sound = ctx.sound || { play: () => {}, stopBgm: () => {} };
  const scoreApi = ctx.score || {
    getBest: () => 0,
    getSeasonInfo: () => ({ label: '今月' }),
    submit: () => ({ isNewRecord: false, best: 0 }),
  };
  const shareApi = ctx.share || { copyResult: async () => false };

  let audioCtx = null;
  function playKickSfx(kind) {
    try {
      if (ctx.sound?.isMuted && ctx.sound.isMuted()) return;
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;

      if (kind === 'snap') {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.08);
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (kind === 'thump') {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.14);
        g.gain.setValueAtTime(0.38, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.17);
      } else if (kind === 'doink') {
        [410, 622, 985].forEach((freq, i) => {
          const osc = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          osc.type = i === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.22 / (i + 1), now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
          osc.connect(g);
          g.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.58);
        });
      } else if (kind === 'block') {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(35, now + 0.18);
        g.gain.setValueAtTime(0.25, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.21);
      }
    } catch (_) {}
  }

  // State
  let gameMode = 'clutch'; // 'clutch' | 'practice'
  // phase: 'intro' | 'overview' | 'aim' | 'power' | 'accuracy' | 'flight' | 'result' | 'summary'
  let phase = 'intro';
  let kickIdx = 0;
  let totalScore = 0;
  let madeCount = 0;
  let streak = 0;
  let maxStreak = 0;
  let isNewRec = false;
  let paused = false;
  let destroyed = false;

  // Camera state: camT = 0 (Bird's-Eye SkyCam) -> 1 (Kicker's Eye)
  let camT = 0;
  let overviewTimer = 0;
  let manualBirdEye = false; // Vキー / ボタンでいつでも鳥瞰図チェック

  const practice = {
    dist: 42,
    windX: 8,
    windZ: 0,
    hash: 0,
    defOn: true,
    stadium: 'sunny',
  };

  let cur = {
    label: '1Q 08:12',
    dist: 28,
    hash: 0,
    windX: 2,
    windZ: 0,
    rushSec: 4.5,
    defLevel: 1,
    stadium: 'sunny',
    note: '',
  };

  let aimDeg = 0;
  let meterPower = 0;
  let meterPowerDir = 1;
  let lockedPower = 0;
  let meterAcc = -1;
  let meterAccDir = 1;
  let lockedAcc = 0;
  let rushElapsed = 0;
  let snapAnim = 0; // 0 (at LS) -> 1 (held by Holder!)
  let kickerStep = 0; // 0 (ready behind) -> 1 (follow-through at ball!)

  let ball = null;
  let blockers = []; // 味方オフェンスライン (OL)
  let defenders = []; // 相手ディフェンスライン (DL)
  let resultInfo = null;
  let shakeTime = 0;
  let snowflakes = Array.from({ length: 48 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 1.5 + Math.random() * 2.2,
    s: 20 + Math.random() * 45,
  }));

  let aimHoldDir = 0;
  let rafId = null;
  let lastNow = performance.now();
  const cleanupFns = [];

  const root = document.createElement('div');
  root.className = 'fgn-root';
  container.innerHTML = '';
  container.appendChild(root);

  function setupKickFromCurrent(skipOverview = false) {
    if (gameMode === 'clutch') {
      const sc = CLUTCH_SCENARIOS[kickIdx] || CLUTCH_SCENARIOS[0];
      cur = { ...sc };
    } else {
      cur = {
        label: 'FREE PRACTICE',
        dist: practice.dist,
        hash: practice.hash,
        windX: practice.windX,
        windZ: practice.windZ,
        rushSec: practice.defOn ? 3.6 : 99,
        defLevel: practice.defOn ? 2 : 0,
        stadium: practice.stadium,
        note: '距離・風・ハッシュを自由に変えて練習しよう！',
      };
    }

    aimDeg = Number((-cur.hash * 0.9).toFixed(1));
    meterPower = 0;
    meterPowerDir = 1;
    lockedPower = 0;
    meterAcc = -1;
    meterAccDir = 1;
    lockedAcc = 0;
    rushElapsed = 0;
    snapAnim = 0;
    kickerStep = 0;
    resultInfo = null;
    manualBirdEye = false;

    // 最初はロングスナッパー（LOS_Z）の手元にボールがある！
    ball = {
      x: cur.hash,
      y: 0.45,
      z: LOS_Z - 0.3,
      vx: 0,
      vy: 0,
      vz: 0,
      spin: 0,
      trail: [],
      doinked: false,
      blocked: false,
      checkedGoal: false,
    };

    // 味方オフェンスライン（ロングスナッパー＋ガード＆タックル 5人）
    blockers = [-3.0, -1.5, 0, 1.5, 3.0].map((bx, idx) => ({
      x: cur.hash + bx,
      z: LOS_Z - 0.35,
      isCenter: idx === 2,
    }));

    // 相手ディフェンスライン＆エッジラッシャー（5人）
    defenders = [];
    if (cur.defLevel > 0) {
      [-4.1, -2.0, 0, 2.0, 4.1].forEach((bx, idx) => {
        const isEdge = idx === 0 || idx === 4;
        defenders.push({
          x: cur.hash + bx,
          z: LOS_Z + 0.6,
          baseX: cur.hash + bx,
          jumpY: 0,
          speed: (isEdge ? 1.25 : 0.85) * (0.8 + cur.defLevel * 0.14),
        });
      });
    }

    if (skipOverview) {
      camT = 1;
      overviewTimer = 99;
      phase = 'aim';
    } else {
      camT = 0;
      overviewTimer = 0;
      phase = 'overview';
    }
  }

  function startClutchGame() {
    gameMode = 'clutch';
    kickIdx = 0;
    totalScore = 0;
    madeCount = 0;
    streak = 0;
    maxStreak = 0;
    isNewRec = false;
    paused = false;
    setupKickFromCurrent(false);
    sound.play('click');
    syncUi();
  }

  function startPracticeMode() {
    gameMode = 'practice';
    paused = false;
    setupKickFromCurrent(false);
    sound.play('click');
    syncUi();
  }

  function advanceKickAction() {
    if (paused) return;
    if (phase === 'intro') {
      startClutchGame();
      return;
    }
    if (phase === 'overview') {
      // Skip directly to kicker's eye!
      camT = 1;
      phase = 'aim';
      syncUi();
      return;
    }
    if (phase === 'aim') {
      manualBirdEye = false;
      camT = 1;
      // スナップ開始！ロングスナッパーからホルダーへボールが飛ぶ
      phase = 'power';
      meterPower = 0;
      meterPowerDir = 1;
      rushElapsed = 0;
      snapAnim = 0;
      kickerStep = 0;
      playKickSfx('snap');
      syncUi();
      return;
    }
    if (phase === 'power') {
      lockedPower = Math.max(0.25, meterPower);
      phase = 'accuracy';
      meterAcc = -1;
      meterAccDir = 1;
      sound.play('click');
      syncUi();
      return;
    }
    if (phase === 'accuracy') {
      lockedAcc = meterAcc;
      launchBall();
      return;
    }
    if (phase === 'result') {
      nextKickOrSummary();
      return;
    }
    if (phase === 'summary') {
      startClutchGame();
    }
  }

  function launchBall() {
    phase = 'flight';
    snapAnim = 1;
    kickerStep = 1;
    ball.x = cur.hash;
    ball.y = 0.28;
    ball.z = 0;
    playKickSfx('thump');

    // Madden風の「MAXパワー欲張り罠」：97%を超えると少しブレが増える
    const overPowerPenalty = lockedPower > 0.97 ? (Math.random() - 0.5) * 4.5 : 0;

    const v0 = 16.5 + lockedPower * 12.7;
    const elevDeg = 35.5 + lockedPower * 2.5;
    const elevRad = (elevDeg * Math.PI) / 180;
    const accPenaltyDeg = lockedAcc * 8.5 + overPowerPenalty;
    const totalYawRad = ((aimDeg + accPenaltyDeg) * Math.PI) / 180;

    const vHoriz = v0 * Math.cos(elevRad);
    ball.vx = Math.sin(totalYawRad) * vHoriz;
    ball.vz = Math.cos(totalYawRad) * vHoriz;
    ball.vy = v0 * Math.sin(elevRad);
    ball.trail = [{ x: ball.x, y: ball.y, z: ball.z }];

    defenders.forEach((d) => {
      d.jumpY = 1.05;
    });

    const rushRatio = rushElapsed / cur.rushSec;
    if (cur.defLevel > 0 && rushRatio >= 0.96) {
      triggerBlocked();
      return;
    }
    syncUi();
  }

  function triggerBlocked() {
    ball.blocked = true;
    ball.vz = -4.5;
    ball.vy = 5.5;
    ball.vx = (Math.random() - 0.5) * 9;
    shakeTime = 0.32;
    playKickSfx('block');
    sound.play('wrong');
    setKickResult(false, '💥 BLOCKED!!', 'ディフェンスにブロックされた！素早く蹴り上げよう', 0, false);
  }

  function setKickResult(good, title, sub, pts, doink) {
    resultInfo = { good, title, sub, pts, doink };
    phase = 'result';

    if (gameMode === 'clutch') {
      if (good) {
        madeCount += 1;
        streak += 1;
        if (streak > maxStreak) maxStreak = streak;
        totalScore += pts;
        sound.play(doink ? 'powerup' : 'correct');
      } else {
        streak = 0;
        if (!ball.blocked) sound.play('wrong');
      }
    } else {
      sound.play(good ? 'correct' : 'wrong');
    }
    syncUi();
  }

  function nextKickOrSummary() {
    if (gameMode === 'practice') {
      setupKickFromCurrent(false);
      syncUi();
      return;
    }
    if (kickIdx + 1 < CLUTCH_SCENARIOS.length) {
      kickIdx += 1;
      setupKickFromCurrent(false);
      syncUi();
    } else {
      phase = 'summary';
      const res = scoreApi.submit(meta.id, totalScore);
      isNewRec = Boolean(res && res.isNewRecord && totalScore > 0);
      sound.play(madeCount >= 7 ? 'fanfare' : 'click');
      syncUi();
    }
  }

  function updatePhysics(dt) {
    if (STADIUMS[cur.stadium]?.snow) {
      snowflakes.forEach((f) => {
        f.y += f.s * dt;
        f.x += cur.windX * 3.8 * dt;
        if (f.y > H) { f.y = -4; f.x = Math.random() * W; }
        if (f.x < 0) f.x += W;
        if (f.x > W) f.x -= W;
      });
    }

    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);

    // 鳥瞰図（SkyCam）→ キッカー目線への自動カメラ降下（約1.9秒）
    if (phase === 'overview') {
      overviewTimer += dt;
      // 0.0〜0.85s: 鳥瞰図で距離と風をじっくり見せる / 0.85〜1.95s: キッカー目線へ滑らかに降りる
      if (overviewTimer <= 0.85) {
        camT = 0;
      } else if (overviewTimer < 1.95) {
        camT = easeInOutCubic((overviewTimer - 0.85) / 1.1);
      } else {
        camT = 1;
        phase = 'aim';
        syncUi();
      }
      return;
    }

    // エイム中の手動鳥瞰図トグルのスムーズ補間
    if (phase === 'aim') {
      const targetCam = manualBirdEye ? 0 : 1;
      camT += (targetCam - camT) * Math.min(1, dt * 8);
      if (aimHoldDir !== 0) {
        aimDeg = Math.max(-22, Math.min(22, aimDeg + aimHoldDir * 24 * dt));
      }
    } else if (phase !== 'intro') {
      camT += (1 - camT) * Math.min(1, dt * 10);
    }

    // スナップ〜パワー＆ミート計測＋OL/DLの攻防
    if (phase === 'power' || phase === 'accuracy') {
      rushElapsed += dt;
      // ロングスナップ飛行（0.28秒でスナッパーからホルダーの手元へ！）
      snapAnim = Math.min(1, rushElapsed / 0.28);
      if (ball) {
        const s = easeInOutCubic(snapAnim);
        ball.x = cur.hash;
        ball.z = (LOS_Z - 0.3) * (1 - s);
        ball.y = 0.28 + Math.sin(s * Math.PI) * 0.75;
      }

      // キッカーがゆっくり助走開始
      kickerStep = Math.min(0.85, rushElapsed / Math.max(1.2, cur.rushSec * 0.6));

      // OLが踏ん張りつつ少し押され、DLが突進してくる
      const rushFrac = Math.min(1, rushElapsed / cur.rushSec);
      blockers.forEach((ol) => {
        ol.z = Math.max(3.6, LOS_Z - 0.35 - rushFrac * 1.9);
      });
      defenders.forEach((d) => {
        const targetZ = Math.max(1.8, (LOS_Z + 0.6) - rushFrac * (LOS_Z - 1.4) * d.speed);
        d.z = targetZ;
        d.x += (cur.hash - d.x) * Math.min(1, dt * 0.55 * d.speed);
      });

      if (cur.defLevel > 0 && rushElapsed >= cur.rushSec) {
        phase = 'flight';
        ball.z = 1.8;
        ball.y = 1.1;
        triggerBlocked();
        return;
      }

      if (phase === 'power') {
        const pSpeed = 1.32 + cur.defLevel * 0.13;
        meterPower += meterPowerDir * pSpeed * dt;
        if (meterPower >= 1) { meterPower = 1; meterPowerDir = -1; }
        if (meterPower <= 0.08) { meterPower = 0.08; meterPowerDir = 1; }
      } else if (phase === 'accuracy') {
        const aSpeed = 2.05 + cur.defLevel * 0.24;
        meterAcc += meterAccDir * aSpeed * dt;
        if (meterAcc >= 1) { meterAcc = 1; meterAccDir = -1; }
        if (meterAcc <= -1) { meterAcc = -1; meterAccDir = 1; }
      }
    }

    // ボールの3Dフライト物理
    if (phase === 'flight' || (phase === 'result' && ball && ball.y > 0.25)) {
      const prevX = ball.x;
      const prevY = ball.y;
      const prevZ = ball.z;

      ball.vx += cur.windX * 0.14 * dt;
      ball.vz += cur.windZ * 0.08 * dt;
      ball.vy -= GRAVITY * dt;

      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.z += ball.vz * dt;
      ball.spin += dt * 16;

      if (ball.trail.length < 52) {
        ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
      }

      // ジャンプブロック判定
      if (!ball.blocked && !ball.checkedGoal && cur.defLevel > 0) {
        for (const d of defenders) {
          const dz = Math.abs(ball.z - d.z);
          const dx = Math.abs(ball.x - d.x);
          const reachY = 2.75 + cur.defLevel * 0.14;
          if (dz < 0.75 && dx < 1.15 && ball.y < reachY && prevZ <= d.z + 0.5) {
            triggerBlocked();
            return;
          }
        }
      }

      // ゴールポスト通過判定
      if (!ball.blocked && !ball.checkedGoal && prevZ < cur.dist && ball.z >= cur.dist) {
        ball.checkedGoal = true;
        const frac = (cur.dist - prevZ) / Math.max(0.0001, ball.z - prevZ);
        const cx = prevX + (ball.x - prevX) * frac;
        const cy = prevY + (ball.y - prevY) * frac;

        const absX = Math.abs(cx);
        const hitUpright = Math.abs(absX - UPRIGHT_HALF_W) < 0.34 && cy >= CROSSBAR_Y - 0.15 && cy <= UPRIGHT_TOP_Y + 0.5;
        const hitCrossbar = absX <= UPRIGHT_HALF_W + 0.25 && Math.abs(cy - CROSSBAR_Y) < 0.32;

        const calcPts = (doinkBonus) => {
          const base = 150 + cur.dist * 6;
          const windBonus = Math.round((Math.abs(cur.windX) + Math.abs(cur.windZ)) * 12);
          const sweetBonus = Math.abs(lockedAcc) < 0.14 ? 120 : 0;
          const streakBonus = streak * 50;
          return base + windBonus + sweetBonus + streakBonus + (doinkBonus ? 180 : 0);
        };

        if (hitUpright || hitCrossbar) {
          ball.doinked = true;
          shakeTime = 0.28;
          playKickSfx('doink');
          const luckyIn = hitCrossbar ? (cy >= CROSSBAR_Y - 0.05) : (absX <= UPRIGHT_HALF_W + 0.05);
          if (luckyIn) {
            ball.vy = Math.max(3.5, Math.abs(ball.vy) * 0.55);
            ball.vx = -Math.sign(cx || 1) * 2.5;
            ball.vz = Math.max(4, ball.vz * 0.35);
            setKickResult(true, '🔔 DOINK & IT\'S GOOD!!', `バーに当たって劇的成功！ (+${calcPts(true)} pts)`, calcPts(true), true);
          } else {
            ball.vz = -Math.abs(ball.vz) * 0.4;
            ball.vx = Math.sign(cx || 1) * 4.5;
            ball.vy = 4.0;
            setKickResult(false, '🔔 DOINK... NO GOOD!', 'うわっ！ポストに弾かれた…！', 0, true);
          }
          return;
        }

        if (absX < UPRIGHT_HALF_W && cy >= CROSSBAR_Y) {
          const pts = calcPts(false);
          const sweet = Math.abs(lockedAcc) < 0.14 ? '・パーフェクトミート！' : '';
          setKickResult(true, '🙆‍♂️ IT\'S GOOD!! (3 PTS)', `${cur.dist}yd 成功${sweet} (+${pts} pts)`, pts, false);
        } else if (cy < CROSSBAR_Y) {
          setKickResult(false, '🙅‍♂️ NO GOOD — SHORT!', '飛距離が足りない！もっと強く蹴ろう', 0, false);
        } else {
          const side = cx > 0 ? 'WIDE RIGHT（右へ外れた）' : 'WIDE LEFT（左へ外れた）';
          setKickResult(false, `🙅‍♂️ NO GOOD — ${side}`, '風とミート位置を調整しよう！', 0, false);
        }
      }

      if (ball.y <= 0.25) {
        ball.y = 0.25;
        ball.vy = 0;
        ball.vx *= 0.8;
        ball.vz *= 0.8;
        if (!ball.checkedGoal && !ball.blocked && phase === 'flight') {
          ball.checkedGoal = true;
          setKickResult(false, '🙅‍♂️ NO GOOD — SHORT!', `${Math.round(ball.z)}yd地点で失速！パワーを上げよう`, 0, false);
        }
      }
    }
  }

  // 3D -> 2D カメラ投影（camT=0: 鳥瞰図 SkyCam / camT=1: キッカー目線）
  function getCamera() {
    const birdY = 20 + cur.dist * 0.24;
    const birdZ = -20 - cur.dist * 0.16;
    const birdX = cur.hash * 0.2;
    const birdPitch = 0.50;

    const kickY = 3.2;
    const kickZ = -10.0;
    const kickX = cur.hash * 0.45;
    const kickPitch = 0.05;

    const t = Math.max(0, Math.min(1, camT));
    return {
      x: birdX + (kickX - birdX) * t,
      y: birdY + (kickY - birdY) * t,
      z: birdZ + (kickZ - birdZ) * t,
      pitch: birdPitch + (kickPitch - birdPitch) * t,
    };
  }

  function project(x, y, z) {
    const cam = getCamera();
    const dx = x - cam.x;
    const dy = y - cam.y;
    const dz = z - cam.z;
    const cosP = Math.cos(cam.pitch);
    const sinP = Math.sin(cam.pitch);
    const ry = dy * cosP + dz * sinP;
    const rz = -dy * sinP + dz * cosP;
    const safeRz = Math.max(0.8, rz);
    const fov = 530;
    const scale = fov / safeRz;
    return {
      sx: W / 2 + dx * scale,
      sy: H * 0.43 - ry * scale,
      scale,
      rz,
    };
  }

  function drawPlayerSprite(c, x, z, heightYd, jerseyColor, helmetColor, pose = 'stand') {
    const foot = project(x, 0, z);
    const head = project(x, heightYd, z);
    const hPx = Math.max(10, foot.sy - head.sy);
    const wPx = hPx * 0.5;

    // Shadow
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.beginPath();
    c.ellipse(foot.sx, foot.sy, wPx * 0.55, Math.max(2.5, wPx * 0.18), 0, 0, Math.PI * 2);
    c.fill();

    // Jersey
    c.fillStyle = jerseyColor;
    c.beginPath();
    c.roundRect(head.sx - wPx * 0.5, head.sy + hPx * 0.24, wPx, hPx * 0.54, 4);
    c.fill();

    // Helmet
    c.fillStyle = helmetColor;
    c.beginPath();
    c.arc(head.sx, head.sy + hPx * 0.16, wPx * 0.34, 0, Math.PI * 2);
    c.fill();

    if (pose === 'jump') {
      c.strokeStyle = '#fecaca';
      c.lineWidth = Math.max(1.8, wPx * 0.14);
      c.beginPath();
      c.moveTo(head.sx - wPx * 0.38, head.sy + hPx * 0.3);
      c.lineTo(head.sx - wPx * 0.52, head.sy - hPx * 0.25);
      c.moveTo(head.sx + wPx * 0.38, head.sy + hPx * 0.3);
      c.lineTo(head.sx + wPx * 0.52, head.sy - hPx * 0.25);
      c.stroke();
    } else if (pose === 'hold') {
      // 片膝ホルダーがボールを押さえる腕！
      c.strokeStyle = '#fde68a';
      c.lineWidth = Math.max(2, wPx * 0.15);
      c.beginPath();
      c.moveTo(head.sx + wPx * 0.3, head.sy + hPx * 0.45);
      c.lineTo(head.sx + wPx * 0.85, foot.sy - hPx * 0.15);
      c.stroke();
    } else if (pose === 'kick') {
      // 蹴り抜いた右足
      c.strokeStyle = '#f8fafc';
      c.lineWidth = Math.max(2, wPx * 0.16);
      c.beginPath();
      c.moveTo(head.sx + wPx * 0.12, foot.sy - hPx * 0.25);
      c.lineTo(head.sx + wPx * 0.65, foot.sy - hPx * 0.48);
      c.stroke();
    }
  }

  function drawScene(now) {
    const canvas = root.querySelector('[data-el="canvas"]');
    if (!canvas) return;
    const c = canvas.getContext('2d');
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== W * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    const st = STADIUMS[cur.stadium] || STADIUMS.sunny;

    c.save();
    if (shakeTime > 0) {
      c.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
    }

    // 1. Sky + Stadium backdrop
    const horizon = project(0, 0, cur.dist + 30);
    const skyH = Math.max(60, Math.min(220, horizon.sy + 14));
    const sky = c.createLinearGradient(0, 0, 0, skyH);
    sky.addColorStop(0, st.skyTop);
    sky.addColorStop(1, st.skyBot);
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);

    // Stands behind endzone
    c.fillStyle = st.crowd;
    c.fillRect(0, Math.max(20, skyH - 52), W, 62);
    for (let i = 0; i < 90; i++) {
      const cx = (i * 73) % W;
      const cy = Math.max(24, skyH - 46) + ((i * 29) % 44);
      c.fillStyle = i % 3 === 0 ? '#facc15' : i % 3 === 1 ? '#ef4444' : '#cbd5e1';
      c.globalAlpha = 0.32;
      c.fillRect(cx, cy, 3, 3);
    }
    c.globalAlpha = 1;

    // 2. Turf stripes & yard numbers
    const maxZ = cur.dist + 16;
    for (let z = -8; z < maxZ; z += 5) {
      const z1 = z;
      const z2 = Math.min(maxZ, z + 5);
      const p1L = project(-26, 0, z1);
      const p1R = project(26, 0, z1);
      const p2L = project(-26, 0, z2);
      const p2R = project(26, 0, z2);

      const isEndzone = z1 >= cur.dist - 10;
      c.fillStyle = isEndzone ? '#1e3a8a' : (Math.floor((z + 10) / 5) % 2 === 0 ? st.turfA : st.turfB);
      c.beginPath();
      c.moveTo(p1L.sx, p1L.sy);
      c.lineTo(p1R.sx, p1R.sy);
      c.lineTo(p2R.sx, p2R.sy);
      c.lineTo(p2L.sx, p2L.sy);
      c.closePath();
      c.fill();

      c.strokeStyle = 'rgba(255,255,255,0.55)';
      c.lineWidth = Math.max(1, p1L.scale * 0.05);
      c.beginPath();
      c.moveTo(p1L.sx, p1L.sy);
      c.lineTo(p1R.sx, p1R.sy);
      c.stroke();

      // ヤード数字（10ヤード刻み、鳥瞰図で超カッコいい！）
      const ydFromGoal = Math.round(cur.dist - 10 - z1);
      if (!isEndzone && ydFromGoal >= 10 && ydFromGoal <= 50 && ydFromGoal % 10 === 0) {
        const nL = project(-13, 0, z1);
        const nR = project(13, 0, z1);
        c.fillStyle = 'rgba(255,255,255,0.38)';
        c.font = `900 ${Math.max(9, Math.round(nL.scale * 1.15))}px system-ui, sans-serif`;
        c.textAlign = 'center';
        c.fillText(String(ydFromGoal), nL.sx, nL.sy - 2);
        c.fillText(String(ydFromGoal), nR.sx, nR.sy - 2);
        c.textAlign = 'left';
      }
    }

    // Hash marks
    c.strokeStyle = 'rgba(255,255,255,0.45)';
    for (let z = -2; z < cur.dist - 10; z += 2) {
      [-3.1, 3.1].forEach((hx) => {
        const a = project(hx - 0.35, 0, z);
        const b = project(hx + 0.35, 0, z);
        c.lineWidth = Math.max(1, a.scale * 0.04);
        c.beginPath();
        c.moveTo(a.sx, a.sy);
        c.lineTo(b.sx, b.sy);
        c.stroke();
      });
    }

    // Line of Scrimmage (blue broadcast line at LOS_Z)
    {
      const l1 = project(-18, 0, LOS_Z);
      const l2 = project(18, 0, LOS_Z);
      c.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(l1.sx, l1.sy);
      c.lineTo(l2.sx, l2.sy);
      c.stroke();
    }

    // 鳥瞰図（SkyCam）の距離ガイドライン & 風の流れ矢印
    if (camT < 0.75) {
      const alpha = Math.max(0, 1 - camT * 1.35);
      c.save();
      c.globalAlpha = alpha;
      const pBall = project(cur.hash, 0.15, 0);
      const pGoal = project(0, 0.15, cur.dist);
      c.strokeStyle = '#facc15';
      c.lineWidth = 3;
      c.setLineDash([10, 7]);
      c.beginPath();
      c.moveTo(pBall.sx, pBall.sy);
      c.lineTo(pGoal.sx, pGoal.sy);
      c.stroke();
      c.setLineDash([]);

      // Distance badge in the middle of the field!
      const midX = (pBall.sx + pGoal.sx) / 2;
      const midY = (pBall.sy + pGoal.sy) / 2;
      c.fillStyle = 'rgba(15, 23, 42, 0.9)';
      c.beginPath();
      c.roundRect(midX - 66, midY - 18, 132, 32, 999);
      c.fill();
      c.strokeStyle = '#facc15';
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = '#fde047';
      c.font = '900 15px system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText(`📏 ${cur.dist} YARDS`, midX, midY + 3);
      c.textAlign = 'left';

      // Animated wind streaks across the field in bird's-eye view
      if (Math.abs(cur.windX) >= 2) {
        const wDir = Math.sign(cur.windX);
        c.strokeStyle = 'rgba(125, 211, 252, 0.7)';
        c.lineWidth = 2.5;
        for (let i = 0; i < 4; i++) {
          const zRow = cur.dist * (0.25 + i * 0.18);
          const drift = ((now * 0.015 * cur.windX + i * 7) % 16) - 8;
          const wa = project(drift - wDir * 2.5, 1.2, zRow);
          const wb = project(drift + wDir * 2.5, 1.2, zRow);
          c.beginPath();
          c.moveTo(wa.sx, wa.sy);
          c.lineTo(wb.sx, wb.sy);
          c.stroke();
        }
      }
      c.restore();
    }

    // 3. Goalpost (Yellow Y-shape) + Wind Ribbons
    const gpBase = project(0, 0, cur.dist);
    const gpNeck = project(0, CROSSBAR_Y, cur.dist);
    const gpLeftBot = project(-UPRIGHT_HALF_W, CROSSBAR_Y, cur.dist);
    const gpRightBot = project(UPRIGHT_HALF_W, CROSSBAR_Y, cur.dist);
    const gpLeftTop = project(-UPRIGHT_HALF_W, UPRIGHT_TOP_Y, cur.dist);
    const gpRightTop = project(UPRIGHT_HALF_W, UPRIGHT_TOP_Y, cur.dist);

    const postW = Math.max(3, gpBase.scale * 0.22);
    c.strokeStyle = '#facc15';
    c.lineCap = 'round';
    c.lineWidth = postW;
    c.beginPath();
    c.moveTo(gpBase.sx, gpBase.sy);
    c.lineTo(gpNeck.sx, gpNeck.sy);
    c.moveTo(gpLeftBot.sx, gpLeftBot.sy);
    c.lineTo(gpRightBot.sx, gpRightBot.sy);
    c.moveTo(gpLeftBot.sx, gpLeftBot.sy);
    c.lineTo(gpLeftTop.sx, gpLeftTop.sy);
    c.moveTo(gpRightBot.sx, gpRightBot.sy);
    c.lineTo(gpRightTop.sx, gpRightTop.sy);
    c.stroke();

    // Wind Ribbons
    [gpLeftTop, gpRightTop].forEach((pt, idx) => {
      const len = Math.max(12, Math.min(34, 12 + Math.abs(cur.windX) * 1.4));
      const dirX = cur.windX === 0 ? 0.15 : Math.sign(cur.windX);
      const wave = Math.sin(now * 0.012 + idx * 1.3) * (3 + Math.abs(cur.windX) * 0.25);
      c.strokeStyle = '#f97316';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(pt.sx, pt.sy);
      c.quadraticCurveTo(pt.sx + dirX * len * 0.5, pt.sy + wave, pt.sx + dirX * len, pt.sy + 4 + wave * 0.8);
      c.stroke();
    });

    // 審判（Referee under goalpost — raises both arms on IT'S GOOD!）
    {
      const refPt = project(-1.4, 0, cur.dist - 0.5);
      const refTop = project(-1.4, 1.9, cur.dist - 0.5);
      const rh = Math.max(9, refPt.sy - refTop.sy);
      c.fillStyle = '#ffffff';
      c.fillRect(refTop.sx - rh * 0.22, refTop.sy + rh * 0.25, rh * 0.44, rh * 0.5);
      c.fillStyle = '#0f172a';
      c.fillRect(refTop.sx - rh * 0.12, refTop.sy + rh * 0.25, rh * 0.08, rh * 0.5);
      c.fillRect(refTop.sx + rh * 0.05, refTop.sy + rh * 0.25, rh * 0.08, rh * 0.5);
      c.beginPath();
      c.arc(refTop.sx, refTop.sy + rh * 0.16, rh * 0.14, 0, Math.PI * 2);
      c.fill();
      if (phase === 'result' && resultInfo) {
        c.strokeStyle = '#ffffff';
        c.lineWidth = Math.max(1.5, rh * 0.1);
        c.beginPath();
        if (resultInfo.good) {
          // 両手を真っ直ぐ上へ（IT'S GOOD!）
          c.moveTo(refTop.sx - rh * 0.2, refTop.sy + rh * 0.3);
          c.lineTo(refTop.sx - rh * 0.28, refTop.sy - rh * 0.35);
          c.moveTo(refTop.sx + rh * 0.2, refTop.sy + rh * 0.3);
          c.lineTo(refTop.sx + rh * 0.28, refTop.sy - rh * 0.35);
        } else {
          // 腕を横に振る（NO GOOD）
          c.moveTo(refTop.sx - rh * 0.45, refTop.sy + rh * 0.35);
          c.lineTo(refTop.sx + rh * 0.45, refTop.sy + rh * 0.35);
        }
        c.stroke();
      }
    }

    // 4. Aiming Guide Arrow (during aim/power/accuracy)
    if (phase === 'aim' || phase === 'power' || phase === 'accuracy') {
      const yawRad = (aimDeg * Math.PI) / 180;
      const aimLen = 14;
      const aStart = project(cur.hash, 0.2, 0.4);
      const aEnd = project(cur.hash + Math.sin(yawRad) * aimLen, 0.2, 0.4 + Math.cos(yawRad) * aimLen);
      c.save();
      c.strokeStyle = 'rgba(250, 204, 21, 0.9)';
      c.lineWidth = 4;
      c.setLineDash([8, 6]);
      c.beginPath();
      c.moveTo(aStart.sx, aStart.sy);
      c.lineTo(aEnd.sx, aEnd.sy);
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = '#facc15';
      c.beginPath();
      c.arc(aEnd.sx, aEnd.sy, 5, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // 5. Defenders (Red DL) & Offense Blockers (Blue OL) — draw far-to-near!
    defenders.forEach((d) => {
      const jumpOff = d.jumpY > 0 ? Math.min(1.0, d.jumpY) : 0;
      const pose = (phase === 'power' || phase === 'accuracy' || phase === 'flight' || phase === 'result') ? 'jump' : 'stand';
      drawPlayerSprite(c, d.x, d.z, 2.0 + jumpOff, '#dc2626', '#f8fafc', pose);
    });

    blockers.forEach((ol) => {
      drawPlayerSprite(c, ol.x, ol.z, 1.9, '#2563eb', '#facc15', 'stand');
    });

    // 6. ホルダー（Holder：ボールの左横に片膝をついてボールを押さえる！）
    drawPlayerSprite(c, cur.hash - 0.85, -0.05, 1.28, '#1d4ed8', '#facc15', 'hold');

    // 7. キッカー（Kicker：斜め後ろから助走して蹴り込む！）
    {
      const kx = cur.hash - 1.35 + kickerStep * 1.1;
      const kz = -3.1 + kickerStep * 2.85;
      drawPlayerSprite(c, kx, kz, 1.95, '#1d4ed8', '#facc15', phase === 'flight' || phase === 'result' ? 'kick' : 'stand');
    }

    // 8. Ball Trail & Football
    if (ball) {
      if (ball.trail.length > 1) {
        c.save();
        for (let i = 1; i < ball.trail.length; i++) {
          const p0 = project(ball.trail[i - 1].x, ball.trail[i - 1].y, ball.trail[i - 1].z);
          const p1 = project(ball.trail[i].x, ball.trail[i].y, ball.trail[i].z);
          c.strokeStyle = `rgba(254, 240, 138, ${(i / ball.trail.length) * 0.72})`;
          c.lineWidth = Math.max(1.5, p1.scale * 0.12);
          c.beginPath();
          c.moveTo(p0.sx, p0.sy);
          c.lineTo(p1.sx, p1.sy);
          c.stroke();
        }
        c.restore();
      }

      const sh = project(ball.x, 0.02, ball.z);
      const bPt = project(ball.x, ball.y, ball.z);
      const bRad = Math.max(3.5, Math.min(17, bPt.scale * 0.34));

      c.fillStyle = 'rgba(0,0,0,0.32)';
      c.beginPath();
      c.ellipse(sh.sx, sh.sy, bRad * 0.9, bRad * 0.36, 0, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.translate(bPt.sx, bPt.sy);
      c.rotate(phase === 'flight' ? Math.sin(ball.spin) * 0.35 : 0);
      c.fillStyle = '#92400e';
      c.strokeStyle = '#451a03';
      c.lineWidth = 1.5;
      c.beginPath();
      c.ellipse(0, 0, bRad * 0.72, bRad * 1.05, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.strokeStyle = '#ffffff';
      c.lineWidth = Math.max(1, bRad * 0.14);
      c.beginPath();
      c.moveTo(0, -bRad * 0.45);
      c.lineTo(0, bRad * 0.45);
      c.stroke();
      c.restore();
    }

    // 9. Snow overlay
    if (st.snow) {
      c.fillStyle = 'rgba(255,255,255,0.75)';
      snowflakes.forEach((f) => {
        c.beginPath();
        c.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        c.fill();
      });
    }

    // 10. Broadcast HUD
    c.fillStyle = 'rgba(15, 23, 42, 0.86)';
    c.beginPath();
    c.roundRect(12, 10, 248, 52, 10);
    c.fill();
    c.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    c.lineWidth = 1;
    c.stroke();

    c.fillStyle = '#facc15';
    c.font = '900 11px system-ui, sans-serif';
    const camTag = camT < 0.5 ? '🦅 SKYCAM' : '🏈 KICKER CAM';
    c.fillText(`${cur.label}  |  ${st.name}  [${camTag}]`, 20, 27);

    const windArrow = cur.windX > 0 ? '→' : cur.windX < 0 ? '←' : '•';
    const windZTxt = cur.windZ > 0 ? `追い風+${cur.windZ}` : cur.windZ < 0 ? `向かい風${cur.windZ}` : '';
    c.fillStyle = '#ffffff';
    c.font = '900 15px system-ui, sans-serif';
    c.fillText(`${cur.dist} YDS`, 20, 49);
    c.fillStyle = '#38bdf8';
    c.font = '800 12.5px system-ui, sans-serif';
    c.fillText(`🌬️ ${Math.abs(cur.windX)}MPH ${windArrow} ${windZTxt}`, 92, 49);

    // Defense Rush Meter
    if (cur.defLevel > 0 && (phase === 'power' || phase === 'accuracy')) {
      const rushRatio = Math.min(1, rushElapsed / cur.rushSec);
      c.fillStyle = 'rgba(15, 23, 42, 0.86)';
      c.beginPath();
      c.roundRect(W - 196, 10, 184, 40, 10);
      c.fill();
      c.fillStyle = rushRatio > 0.72 ? '#fca5a5' : '#e2e8f0';
      c.font = '900 11px system-ui, sans-serif';
      c.fillText('🛡️ DEFENSE RUSH!', W - 184, 26);
      c.fillStyle = '#1e293b';
      c.fillRect(W - 184, 33, 160, 9);
      c.fillStyle = rushRatio > 0.75 ? '#ef4444' : '#f59e0b';
      c.fillRect(W - 184, 33, 160 * rushRatio, 9);
    }

    // 11. Bottom Kick Meter / SkyCam caption
    if (phase === 'overview' || phase === 'aim' || phase === 'power' || phase === 'accuracy') {
      const mx = W / 2 - 176;
      const my = H - 56;
      const mw = 352;
      const mh = 42;

      c.fillStyle = 'rgba(15, 23, 42, 0.88)';
      c.beginPath();
      c.roundRect(mx, my, mw, mh, 11);
      c.fill();
      c.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      c.lineWidth = 1.5;
      c.stroke();

      if (phase === 'overview') {
        c.fillStyle = '#fde047';
        c.font = '800 13px system-ui, sans-serif';
        c.textAlign = 'center';
        c.fillText(`🦅 鳥瞰図で距離（${cur.dist}yd）と風を確認中...`, W / 2, my + 26);
        c.textAlign = 'left';
      } else if (phase === 'aim') {
        c.fillStyle = '#e2e8f0';
        c.font = '800 12.5px system-ui, sans-serif';
        c.textAlign = 'center';
        c.fillText('← / → で狙いを合わせて Space でスナップ！（Vで鳥瞰図）', W / 2, my + 26);
        c.textAlign = 'left';
      } else if (phase === 'power') {
        const bx = mx + 14;
        const bw = mw - 28;
        c.fillStyle = '#1e293b';
        c.fillRect(bx, my + 18, bw, 14);
        const grad = c.createLinearGradient(bx, 0, bx + bw, 0);
        grad.addColorStop(0, '#38bdf8');
        grad.addColorStop(0.68, '#22c55e');
        grad.addColorStop(0.92, '#facc15');
        grad.addColorStop(1, '#ef4444');
        c.fillStyle = grad;
        c.fillRect(bx, my + 18, bw * meterPower, 14);
        c.fillStyle = '#fde68a';
        c.font = '900 11px system-ui, sans-serif';
        c.fillText(`⚡ POWER（蹴る強さ）：${Math.round(meterPower * 100)}%（赤MAXはブレ注意！）`, bx, my + 13);
      } else if (phase === 'accuracy') {
        const bx = mx + 14;
        const bw = mw - 28;
        c.fillStyle = '#1e293b';
        c.fillRect(bx, my + 18, bw, 14);
        const sw = bw * 0.22;
        c.fillStyle = '#22c55e';
        c.fillRect(bx + bw / 2 - sw / 2, my + 18, sw, 14);
        const markerX = bx + ((meterAcc + 1) / 2) * bw;
        c.fillStyle = '#ffffff';
        c.fillRect(markerX - 3, my + 14, 6, 22);
        c.fillStyle = '#7dd3fc';
        c.font = '900 11px system-ui, sans-serif';
        c.fillText(`🎯 ACCURACY（ミート） — 緑で止めろ！ (POWER ${Math.round(lockedPower * 100)}%)`, bx, my + 13);
      }
    }

    // 12. Result Banner
    if (phase === 'result' && resultInfo) {
      c.fillStyle = resultInfo.good ? 'rgba(21, 128, 61, 0.92)' : 'rgba(185, 28, 28, 0.92)';
      c.beginPath();
      c.roundRect(W / 2 - 210, 78, 420, 74, 14);
      c.fill();
      c.strokeStyle = resultInfo.good ? '#86efac' : '#fca5a5';
      c.lineWidth = 2;
      c.stroke();

      c.fillStyle = '#ffffff';
      c.textAlign = 'center';
      c.font = '900 22px system-ui, sans-serif';
      c.fillText(resultInfo.title, W / 2, 110);
      c.font = '700 13px system-ui, sans-serif';
      c.fillStyle = '#f8fafc';
      c.fillText(resultInfo.sub, W / 2, 135);
      c.textAlign = 'left';
    }

    c.restore();
  }

  function syncUi() {
    const scoreEl = root.querySelector('[data-el="score"]');
    const progEl = root.querySelector('[data-el="prog"]');
    const kickBtn = root.querySelector('[data-el="kickBtn"]');
    const birdBtn = root.querySelector('[data-el="birdBtn"]');
    const infoDist = root.querySelector('[data-el="infoDist"]');
    const infoSub = root.querySelector('[data-el="infoSub"]');
    const noteEl = root.querySelector('[data-el="note"]');
    const pracBox = root.querySelector('[data-el="practiceBox"]');
    const pauseBtn = root.querySelector('[data-el="pauseBtn"]');
    const ov = root.querySelector('[data-el="overlay"]');

    root.querySelectorAll('[data-tab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === gameMode);
    });

    if (scoreEl) scoreEl.textContent = `🏆 ${totalScore.toLocaleString()} pts`;
    if (progEl) {
      progEl.textContent = gameMode === 'clutch'
        ? `🏈 ${Math.min(kickIdx + 1, CLUTCH_SCENARIOS.length)} / ${CLUTCH_SCENARIOS.length}（成功 ${madeCount}）`
        : `🎯 フリー練習`;
    }
    if (infoDist) infoDist.textContent = `${cur.dist} YARDS`;
    if (infoSub) {
      const hashName = cur.hash < 0 ? '左ハッシュ' : cur.hash > 0 ? '右ハッシュ' : '中央';
      const wDir = cur.windX > 0 ? `右へ ${cur.windX}MPH` : cur.windX < 0 ? `左へ ${Math.abs(cur.windX)}MPH` : '無風';
      infoSub.textContent = `${hashName} ／ 風：${wDir}`;
    }
    if (noteEl) noteEl.textContent = cur.note || '';
    if (pracBox) pracBox.style.display = gameMode === 'practice' ? 'block' : 'none';
    if (pauseBtn) pauseBtn.textContent = paused ? '▶ 再開 (P)' : '⏸ 一時停止 (P)';

    if (birdBtn) {
      birdBtn.disabled = phase !== 'aim' || paused;
      birdBtn.classList.toggle('active', manualBirdEye);
      birdBtn.textContent = manualBirdEye ? '🏈 キッカー目線へ (V)' : '🦅 鳥瞰図で距離を見る (V)';
    }

    if (kickBtn) {
      kickBtn.classList.remove('is-power', 'is-acc');
      kickBtn.disabled = phase === 'flight' || paused;
      if (phase === 'overview') {
        kickBtn.textContent = '🏈 キッカー目線へスキップ';
      } else if (phase === 'aim' || phase === 'intro') {
        kickBtn.textContent = '🏈 スナップ＆キック (Space)';
      } else if (phase === 'power') {
        kickBtn.classList.add('is-power');
        kickBtn.textContent = '⚡ 強さを決定！(Space)';
      } else if (phase === 'accuracy') {
        kickBtn.classList.add('is-acc');
        kickBtn.textContent = '🎯 ミート決定！(Space)';
      } else if (phase === 'flight') {
        kickBtn.textContent = '🏈 フライト中...';
      } else if (phase === 'result') {
        kickBtn.textContent = gameMode === 'clutch' && kickIdx + 1 >= CLUTCH_SCENARIOS.length
          ? '📊 結果を見る (Space)'
          : '➡ 次のキックへ (Space)';
      } else {
        kickBtn.textContent = '🔄 もう1回 (Space)';
      }
    }

    if (!ov) return;
    if (phase === 'intro') {
      ov.classList.remove('hidden');
      ov.innerHTML = `
        <div class="fgn-modal">
          <span class="fgn-pill green">🏈 NFL CLUTCH KICKING</span>
          <h2>NFL フィールドゴール・クラッチ</h2>
          <p>
            <b>🦅 まず鳥瞰図で距離と風を確認</b> → キッカー目線へ！<br>
            <b>① 左右で狙う</b> → <b>② スナップ！</b>（ホルダーがボールを押さえる）<br>
            <b>③ 強さ＆緑のミート決定</b>でバーの間をぶち抜け！
          </p>
          <button type="button" class="fgn-btn-primary" data-action="start-clutch">🏆 10本クラッチ試合スタート</button>
          <button type="button" class="fgn-btn-secondary" style="width:100%;" data-action="start-practice">🎯 フリー練習で試す</button>
        </div>
      `;
      ov.querySelector('[data-action="start-clutch"]')?.addEventListener('click', startClutchGame);
      ov.querySelector('[data-action="start-practice"]')?.addEventListener('click', startPracticeMode);
    } else if (phase === 'summary') {
      const best = scoreApi.getBest(meta.id) || 0;
      const rank = madeCount >= 9 ? 'HALL OF FAME (S)' : madeCount >= 7 ? 'PRO BOWL (A)' : madeCount >= 5 ? 'STARTER (B)' : 'ROOKIE (C)';
      ov.classList.remove('hidden');
      ov.innerHTML = `
        <div class="fgn-modal">
          <span class="fgn-pill gold">🏈 FULL TIME — ${rank}</span>
          ${isNewRec ? '<span class="fgn-pill green">🎉 今月の NEW RECORD!</span>' : ''}
          <h2>${totalScore.toLocaleString()} pts</h2>
          <p>
            成功数：<b>${madeCount} / ${CLUTCH_SCENARIOS.length}</b>（最大連続 ${maxStreak}本）<br>
            今月ベスト：<b>${Math.max(best, totalScore).toLocaleString()} pts</b>
          </p>
          <button type="button" class="fgn-btn-primary" data-action="retry">🔄 もう1回チャレンジ</button>
          <button type="button" class="fgn-btn-secondary" style="width:100%;" data-action="share">📋 結果をコピー</button>
          <div data-el="toast" style="font-size:11.5px;color:#4ade80;min-height:14px;"></div>
        </div>
      `;
      ov.querySelector('[data-action="retry"]')?.addEventListener('click', startClutchGame);
      ov.querySelector('[data-action="share"]')?.addEventListener('click', async () => {
        const ok = await shareApi.copyResult({
          gameTitle: meta.title,
          scoreText: `${totalScore.toLocaleString()} pts`,
          rank: madeCount >= 9 ? 'S' : madeCount >= 7 ? 'A' : madeCount >= 5 ? 'B' : 'C',
          extra: `成功 ${madeCount}/${CLUTCH_SCENARIOS.length}（最大${maxStreak}連続）`,
        });
        const t = ov.querySelector('[data-el="toast"]');
        if (t) t.textContent = ok ? '✅ コピーしました！' : '⚠️ コピーできませんでした';
      });
    } else {
      ov.classList.add('hidden');
    }
  }

  function buildDom() {
    const best = scoreApi.getBest(meta.id) || 0;
    const season = scoreApi.getSeasonInfo().label || '今月';

    root.innerHTML = `
      <div class="fgn-shell">
        <div class="fgn-topbar">
          <div class="fgn-tabs">
            <button type="button" class="fgn-tab active" data-tab="clutch">🏆 10本クラッチ試合</button>
            <button type="button" class="fgn-tab" data-tab="practice">🎯 フリー練習</button>
          </div>
          <div class="fgn-pills">
            <span class="fgn-pill green" data-el="prog">🏈 1 / 10</span>
            <span class="fgn-pill gold" data-el="score">🏆 0 pts</span>
            <span class="fgn-pill">👑 ${season}ベスト ${best.toLocaleString()}</span>
            <button type="button" class="fgn-btn-sm" data-el="pauseBtn">⏸ 一時停止 (P)</button>
          </div>
        </div>

        <div class="fgn-main">
          <div class="fgn-canvas-card">
            <canvas class="fgn-canvas" data-el="canvas"></canvas>
            <div class="fgn-overlay" data-el="overlay"></div>
          </div>

          <div class="fgn-side">
            <div class="fgn-box">
              <div class="fgn-box-title">FIELD GOAL SITUATION</div>
              <div class="fgn-stat-big" data-el="infoDist">28 YARDS</div>
              <div class="fgn-stat-sub" data-el="infoSub">中央 ／ 風：右へ 2MPH</div>
              <div class="fgn-stat-sub" style="color:#fde68a;margin-top:4px;" data-el="note"></div>
            </div>

            <button type="button" class="fgn-kick-btn" data-el="kickBtn">🏈 スナップ＆キック (Space)</button>
            <button type="button" class="fgn-btn-sm" style="width:100%;" data-el="birdBtn">🦅 鳥瞰図で距離を見る (V)</button>

            <div class="fgn-box">
              <div class="fgn-box-title">狙い調整（← / → または画面ドラッグ）</div>
              <div class="fgn-aim-row">
                <button type="button" class="fgn-btn-sm" data-aim="-1">◀ 左へ</button>
                <button type="button" class="fgn-btn-sm" data-aim="0">正面</button>
                <button type="button" class="fgn-btn-sm" data-aim="1">右へ ▶</button>
              </div>
            </div>

            <div class="fgn-box" data-el="practiceBox" style="display:none;">
              <div class="fgn-box-title">🎯 フリー練習カスタム</div>
              <div class="fgn-slider-row">
                <span>距離：<b data-el="pDistVal">${practice.dist}</b> yd</span>
                <input type="range" min="20" max="66" value="${practice.dist}" data-prac="dist">
              </div>
              <div class="fgn-slider-row">
                <span>横風：<b data-el="pWindVal">${practice.windX}</b> MPH</span>
                <input type="range" min="-18" max="18" value="${practice.windX}" data-prac="windX">
              </div>
              <div class="fgn-aim-row" style="margin-bottom:6px;">
                <button type="button" class="fgn-btn-sm" data-phash="-2.4">左ハッシュ</button>
                <button type="button" class="fgn-btn-sm active" data-phash="0">中央</button>
                <button type="button" class="fgn-btn-sm" data-phash="2.4">右ハッシュ</button>
              </div>
              <button type="button" class="fgn-btn-sm active" style="width:100%;" data-prac-def>🛡️ ディフェンス：ON</button>
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        b.blur();
        if (b.dataset.tab === 'clutch') startClutchGame();
        else startPracticeMode();
      });
    });

    root.querySelector('[data-el="pauseBtn"]')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      paused = !paused;
      sound.play('click');
      syncUi();
    });

    root.querySelector('[data-el="birdBtn"]')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (phase === 'aim' && !paused) {
        manualBirdEye = !manualBirdEye;
        sound.play('click');
        syncUi();
      }
    });

    root.querySelector('[data-el="kickBtn"]')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      advanceKickAction();
    });

    root.querySelectorAll('[data-aim]').forEach((b) => {
      const dir = Number(b.dataset.aim);
      if (dir === 0) {
        b.addEventListener('click', () => {
          b.blur();
          if (phase === 'aim') aimDeg = Number((-cur.hash * 0.9).toFixed(1));
        });
      } else {
        b.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          aimHoldDir = dir;
        });
        b.addEventListener('pointerup', () => { aimHoldDir = 0; });
        b.addEventListener('pointerleave', () => { aimHoldDir = 0; });
      }
    });

    root.querySelectorAll('[data-prac]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const key = inp.dataset.prac;
        practice[key] = Number(inp.value);
        const dv = root.querySelector('[data-el="pDistVal"]');
        const wv = root.querySelector('[data-el="pWindVal"]');
        if (dv) dv.textContent = String(practice.dist);
        if (wv) wv.textContent = String(practice.windX);
        if (gameMode === 'practice') {
          setupKickFromCurrent(true);
          syncUi();
        }
      });
    });

    root.querySelectorAll('[data-phash]').forEach((b) => {
      b.addEventListener('click', () => {
        b.blur();
        practice.hash = Number(b.dataset.phash);
        root.querySelectorAll('[data-phash]').forEach((x) => x.classList.toggle('active', x === b));
        if (gameMode === 'practice') {
          setupKickFromCurrent(true);
          syncUi();
        }
      });
    });

    root.querySelector('[data-prac-def]')?.addEventListener('click', (e) => {
      const b = e.currentTarget;
      b.blur();
      practice.defOn = !practice.defOn;
      b.classList.toggle('active', practice.defOn);
      b.textContent = practice.defOn ? '🛡️ ディフェンス：ON' : '🛡️ ディフェンス：OFF';
      if (gameMode === 'practice') {
        setupKickFromCurrent(true);
        syncUi();
      }
    });

    const canvas = root.querySelector('[data-el="canvas"]');
    let dragging = false;
    let lastX = 0;
    canvas.addEventListener('pointerdown', (e) => {
      if (phase === 'aim') {
        dragging = true;
        lastX = e.clientX;
      } else if (phase === 'overview' || phase === 'power' || phase === 'accuracy' || phase === 'result') {
        advanceKickAction();
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging || phase !== 'aim') return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      aimDeg = Math.max(-22, Math.min(22, aimDeg + dx * 0.14));
    });
    const onStopDrag = () => { dragging = false; aimHoldDir = 0; };
    window.addEventListener('pointerup', onStopDrag);
    cleanupFns.push(() => window.removeEventListener('pointerup', onStopDrag));
  }

  function onKeyDown(e) {
    if (destroyed) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      paused = !paused;
      syncUi();
      return;
    }
    if (e.key === 'v' || e.key === 'V') {
      e.preventDefault();
      if (phase === 'aim' && !paused) {
        manualBirdEye = !manualBirdEye;
        sound.play('click');
        syncUi();
      }
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      aimHoldDir = -1;
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      aimHoldDir = 1;
      return;
    }
    if (e.code === 'Space' || e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) advanceKickAction();
    }
  }

  function onKeyUp(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      if (aimHoldDir === -1) aimHoldDir = 0;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      if (aimHoldDir === 1) aimHoldDir = 0;
    }
  }

  function loop(now) {
    if (destroyed) return;
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    if (!paused) {
      updatePhysics(dt);
    }
    drawScene(now);
    rafId = requestAnimationFrame(loop);
  }

  setupKickFromCurrent(false);
  phase = 'intro';
  camT = 0; // タイトル背景も鳥瞰図でカッコよく見せる！
  buildDom();
  syncUi();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      cleanupFns.forEach((fn) => fn());
      if (audioCtx && audioCtx.state !== 'closed') {
        audioCtx.close().catch(() => {});
      }
      container.innerHTML = '';
    },
  };
}
