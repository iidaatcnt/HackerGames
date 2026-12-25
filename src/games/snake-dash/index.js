/**
 * HackerGames アクション・アーケード
 * 『スネーク・ダッシュ』
 *
 * りんごを食べてぐんぐん伸びる王道スネークゲーム！
 * 2手先行入力キューによる快適な操作感、ゴールデンりんごのコンボボーナス、
 * 3つのルール（クラシック / ワープ壁 / スピードアタック）を搭載。
 * - 明るく爽やかなグリーンボードデザイン（Canvas 2D + Scoped CSS、プレフィックス snk-）
 * - 外部ライブラリ・外部画像ゼロ（100% Vanilla JS）
 * - PC（矢印 / WASD）・スマホ（スワイプ / 十字ボタン）両対応
 * - 13インチMacBookでもスクロールなしで1画面フィット設計
 */

export const meta = {
  id: 'snake-dash',
  title: 'スネーク・ダッシュ',
  subtitle: 'りんごを食べてぐんぐん伸ばせ！クラシック・ワープ壁・スピードの3モードで遊べる王道スネーク',
  category: 'action',
  grade: ['all'],
  playTime: 'short',
  tags: ['スネーク', 'アクション', 'アーケード', '定番'],
  controls: '矢印 / WASD / スワイプ・十字ボタン',
  accent: '#16a34a',
  emoji: '🐍',
  concierge: {
    isStudy: false,
    isAction: true,
    isThinking: false,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-snake-dash-styles';
const CANVAS_SIZE = 540; // 高解像度キャンバス（内部座標540px）

const MODES = [
  { id: 'warp', emoji: '🌀', name: 'ワープ壁（かんたん）', desc: '壁をすり抜けて反対側へ！初心者も安心', wrap: true, baseMs: 145, minMs: 85, stepMs: 1.2 },
  { id: 'classic', emoji: '🍎', name: 'クラシック', desc: '壁か自分の体に当たるとアウト！王道ルール', wrap: false, baseMs: 140, minMs: 80, stepMs: 1.4 },
  { id: 'speed', emoji: '⚡', name: 'スピード', desc: '食べるたびに高速化！スコア1.5倍の挑戦', wrap: false, baseMs: 115, minMs: 60, stepMs: 2.2 },
];

const SPEEDS = [
  { id: 'slow', emoji: '🐢', label: 'ゆっくり', mult: 1.55 },
  { id: 'normal', emoji: '🐇', label: 'ふつう', mult: 1.15 },
  { id: 'fast', emoji: '⚡', label: 'はやい', mult: 0.85 },
];

const BOARD_SIZES = [
  { id: 'large', label: 'ひろい (24×24)', grid: 24, px: 540 },
  { id: 'medium', label: 'ふつう (18×18)', grid: 18, px: 500 },
  { id: 'small', label: 'せまい (14×14)', grid: 14, px: 460 },
];

const DIR_MAP = {
  U: { x: 0, y: -1 },
  D: { x: 0, y: 1 },
  L: { x: -1, y: 0 },
  R: { x: 1, y: 0 },
};

const OPPOSITE = { U: 'D', D: 'U', L: 'R', R: 'L' };

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .snk-root {
      width: 100%;
      height: 100%;
      min-height: 100%;
      overflow-y: auto;
      background: linear-gradient(155deg, #f0fdf4 0%, #ecfeff 55%, #fefce8 100%);
      color: #0f172a;
      font-family: system-ui, -apple-system, 'Hiragino Sans', 'Noto Sans JP', sans-serif;
      padding: 8px 12px 14px;
      box-sizing: border-box;
      user-select: none;
      -webkit-user-select: none;
    }
    .snk-shell {
      max-width: 880px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .snk-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px;
      background: #ffffff;
      border: 2px solid #bbf7d0;
      border-radius: 13px;
      padding: 6px 10px;
    }
    .snk-pills { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .snk-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      background: #f1f5f9;
      color: #0f172a;
    }
    .snk-pill.green { background: #dcfce7; color: #166534; }
    .snk-pill.amber { background: #fef3c7; color: #b45309; }
    .snk-pill.sky { background: #e0f2fe; color: #0369a1; }

    .snk-stage {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 14px;
      align-items: center;
      background: #ffffff;
      border: 2px solid #bbf7d0;
      border-radius: 18px;
      padding: 12px 14px;
      box-shadow: 0 8px 22px rgba(22, 163, 74, 0.08);
    }
    .snk-board-wrap {
      position: relative;
      width: min(var(--snk-board-px, 540px), calc(100vh - 155px), 100%);
      aspect-ratio: 1 / 1;
      border-radius: 14px;
      overflow: hidden;
      border: 4px solid #15803d;
      box-shadow: 0 8px 20px rgba(21, 128, 61, 0.2);
      background: #dcfce7;
    }
    .snk-canvas {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: none;
    }
    .snk-overlay {
      position: absolute;
      inset: 0;
      background: rgba(15, 23, 42, 0.56);
      backdrop-filter: blur(3px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 14px;
    }
    .snk-overlay.hidden { display: none; }
    .snk-demo-bar {
      position: absolute;
      left: 10px;
      right: 10px;
      top: 10px;
      background: rgba(15, 23, 42, 0.84);
      color: #ffffff;
      border: 2px solid #4ade80;
      border-radius: 999px;
      padding: 6px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
      font-weight: 900;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
      z-index: 5;
    }
    .snk-demo-bar.hidden { display: none; }
    .snk-demo-play-btn {
      border: none;
      background: #22c55e;
      color: #ffffff;
      border-radius: 999px;
      padding: 4px 12px;
      font-size: 12px;
      font-weight: 900;
      cursor: pointer;
      white-space: nowrap;
    }
    .snk-demo-play-btn:hover { background: #16a34a; }
    .snk-modal {
      width: 100%;
      max-width: 340px;
      background: #ffffff;
      border: 2px solid #86efac;
      border-radius: 18px;
      padding: 16px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 9px;
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.22);
    }
    .snk-modal-title { margin: 0; font-size: 20px; font-weight: 900; color: #0f172a; }
    .snk-modal-sub { margin: 0; font-size: 12.5px; color: #475569; line-height: 1.5; }

    .snk-side {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 220px;
    }
    .snk-opt-label {
      font-size: 11.5px;
      font-weight: 900;
      color: #475569;
    }
    .snk-seg-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 4px;
    }
    .snk-seg-btn {
      border: 2px solid #e2e8f0;
      background: #f8fafc;
      color: #334155;
      border-radius: 9px;
      padding: 5px 4px;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
      text-align: center;
      transition: all 0.12s ease;
    }
    .snk-seg-btn:hover { border-color: #4ade80; background: #f0fdf4; }
    .snk-seg-btn.active {
      border-color: #16a34a;
      background: #dcfce7;
      color: #166534;
    }
    .snk-mode-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .snk-mode-btn {
      text-align: left;
      background: #f8fafc;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      padding: 8px 10px;
      cursor: pointer;
      transition: all 0.12s ease;
    }
    .snk-mode-btn:hover { border-color: #4ade80; background: #f0fdf4; }
    .snk-mode-btn.active {
      border-color: #16a34a;
      background: #dcfce7;
    }
    .snk-dpad {
      display: grid;
      grid-template-columns: repeat(3, 48px);
      grid-template-rows: repeat(2, 46px);
      gap: 5px;
      justify-content: center;
      margin-top: 2px;
    }
    .snk-dpad-btn {
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      border-radius: 12px;
      font-size: 18px;
      font-weight: 900;
      cursor: pointer;
      display: grid;
      place-items: center;
      box-shadow: 0 3px 0 #cbd5e1;
      touch-action: manipulation;
    }
    .snk-dpad-btn:active { transform: translateY(2px); box-shadow: 0 1px 0 #cbd5e1; background: #dcfce7; }

    .snk-btn-primary {
      border: none;
      background: linear-gradient(135deg, #16a34a 0%, #059669 100%);
      color: #ffffff;
      border-radius: 12px;
      padding: 9px 18px;
      font-size: 14px;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(22, 163, 74, 0.28);
      width: 100%;
    }
    .snk-btn-primary:hover { filter: brightness(1.06); }
    .snk-btn-secondary {
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      border-radius: 11px;
      padding: 7px 12px;
      font-size: 12.5px;
      font-weight: 800;
      cursor: pointer;
    }
    .snk-btn-secondary:hover { background: #f8fafc; }

    @media (max-width: 700px) {
      .snk-stage {
        grid-template-columns: 1fr;
        justify-items: center;
      }
      .snk-board-wrap { width: min(360px, 100%); }
      .snk-side { width: 100%; }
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

  const DEMO_IDLE_SEC = 4.0;

  let modeId = 'warp';    // 最初は簡単なワープ壁
  let speedId = 'slow';   // 最初はゆっくり
  let sizeId = 'large';   // 最初は広い画面 (24×24)
  let phase = 'ready'; // 'ready' | 'demo' | 'playing' | 'paused' | 'dying' | 'gameover'
  let idleTimer = 0;
  let snake = [];
  let dir = 'R';
  let dirQueue = [];
  let apple = { x: 14, y: 12 };
  let goldApple = null; // { x, y, ttl }
  let particles = [];
  let popups = [];
  let score = 0;
  let eaten = 0;
  let stepAcc = 0;
  let dieTimer = 0;
  let shakeTime = 0;
  let isNewRec = false;
  let destroyed = false;

  let rafId = null;
  let lastNow = performance.now();

  const root = document.createElement('div');
  root.className = 'snk-root';
  container.innerHTML = '';
  container.appendChild(root);

  function getMode() {
    return MODES.find((m) => m.id === modeId) || MODES[0];
  }

  function getSpeed() {
    return SPEEDS.find((s) => s.id === speedId) || SPEEDS[0];
  }

  function getBoardSize() {
    return BOARD_SIZES.find((b) => b.id === sizeId) || BOARD_SIZES[0];
  }

  function getGrid() {
    return getBoardSize().grid;
  }

  function getCell() {
    return CANVAS_SIZE / getGrid();
  }

  function randomEmptyCell(exclude = []) {
    const grid = getGrid();
    const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
    exclude.forEach((p) => p && occupied.add(`${p.x},${p.y}`));
    const empties = [];
    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        if (!occupied.has(`${x},${y}`)) empties.push({ x, y });
      }
    }
    if (empties.length === 0) return null;
    return empties[Math.floor(Math.random() * empties.length)];
  }

  function spawnBurst(gx, gy, color, count = 10) {
    const cell = getCell();
    const cx = (gx + 0.5) * cell;
    const cy = (gy + 0.5) * cell;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 90;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 3 + Math.random() * 3,
        color,
        life: 0.45,
        maxLife: 0.45,
      });
    }
  }

  function resetBoard() {
    const grid = getGrid();
    const cy = Math.floor(grid / 2);
    const sx = Math.max(4, Math.floor(grid * 0.35));
    snake = [
      { x: sx, y: cy },
      { x: sx - 1, y: cy },
      { x: sx - 2, y: cy },
      { x: sx - 3, y: cy },
    ];
    dir = 'R';
    dirQueue = [];
    apple = randomEmptyCell() || { x: Math.min(grid - 2, sx + 4), y: cy };
    goldApple = null;
    particles = [];
    popups = [];
    score = 0;
    eaten = 0;
    stepAcc = 0;
    dieTimer = 0;
    shakeTime = 0;
    isNewRec = false;
  }

  function startGame() {
    resetBoard();
    idleTimer = 0;
    phase = 'playing';
    sound.play('click');
    syncUi();
  }

  function startDemo() {
    resetBoard();
    phase = 'demo';
    syncUi();
  }

  function pickDemoDir() {
    const grid = getGrid();
    const mode = getMode();
    const head = snake[0];
    const target = goldApple || apple;
    const occupied = new Set(snake.slice(0, -1).map((s) => `${s.x},${s.y}`));

    const isSafe = (x, y) => {
      if (!mode.wrap && (x < 0 || x >= grid || y < 0 || y >= grid)) return false;
      const wx = (x + grid) % grid;
      const wy = (y + grid) % grid;
      return !occupied.has(`${wx},${wy}`);
    };

    const candidates = ['U', 'D', 'L', 'R']
      .filter((d) => d !== OPPOSITE[dir])
      .map((d) => {
        const v = DIR_MAP[d];
        const nx = head.x + v.x;
        const ny = head.y + v.y;
        const safe = isSafe(nx, ny);
        const wx = (nx + grid) % grid;
        const wy = (ny + grid) % grid;
        // 次のマスからさらに逃げ道がいくつあるか
        let exits = 0;
        if (safe) {
          for (const nd of ['U', 'D', 'L', 'R']) {
            const nv = DIR_MAP[nd];
            if (isSafe(wx + nv.x, wy + nv.y)) exits += 1;
          }
        }
        const dist = target ? Math.abs(wx - target.x) + Math.abs(wy - target.y) : 0;
        return { d, safe, exits, dist };
      })
      .filter((c) => c.safe);

    if (candidates.length === 0) return dir;
    candidates.sort((a, b) => {
      if ((b.exits > 0) !== (a.exits > 0)) return (b.exits > 0) - (a.exits > 0);
      return a.dist - b.dist;
    });
    return candidates[0].d;
  }

  function togglePause() {
    if (phase === 'playing') {
      phase = 'paused';
      sound.play('click');
      syncUi();
    } else if (phase === 'paused') {
      phase = 'playing';
      lastNow = performance.now();
      sound.play('click');
      syncUi();
    }
  }

  function queueDir(next) {
    if (phase === 'ready' || phase === 'demo') {
      startGame();
    } else if (phase === 'paused') {
      phase = 'playing';
      lastNow = performance.now();
      syncUi();
    }
    if (phase !== 'playing') return;
    const lastPlanned = dirQueue.length > 0 ? dirQueue[dirQueue.length - 1] : dir;
    if (next === lastPlanned || OPPOSITE[next] === lastPlanned) return;
    if (dirQueue.length < 2) {
      dirQueue.push(next);
    }
  }

  function triggerCrash() {
    phase = 'dying';
    dieTimer = 0.85;
    shakeTime = 0.3;
    spawnBurst(snake[0].x, snake[0].y, '#ef4444', 16);
    sound.play('wrong');
    syncUi();
  }

  function stepSnake() {
    const grid = getGrid();
    const cell = getCell();
    const isDemo = phase === 'demo';
    const mode = getMode();
    if (isDemo) {
      dir = pickDemoDir();
    } else if (dirQueue.length > 0) {
      dir = dirQueue.shift();
    }
    const v = DIR_MAP[dir];
    let nx = snake[0].x + v.x;
    let ny = snake[0].y + v.y;

    if (mode.wrap) {
      nx = (nx + grid) % grid;
      ny = (ny + grid) % grid;
    } else if (nx < 0 || nx >= grid || ny < 0 || ny >= grid) {
      if (isDemo) { resetBoard(); return; }
      triggerCrash();
      return;
    }

    const willEatApple = apple && nx === apple.x && ny === apple.y;
    const willEatGold = goldApple && nx === goldApple.x && ny === goldApple.y;
    const checkLen = willEatApple || willEatGold ? snake.length : snake.length - 1;

    for (let i = 0; i < checkLen; i++) {
      if (snake[i].x === nx && snake[i].y === ny) {
        if (isDemo) { resetBoard(); return; }
        triggerCrash();
        return;
      }
    }

    snake.unshift({ x: nx, y: ny });

    if (willEatApple) {
      eaten += 1;
      const mult = mode.id === 'speed' ? 1.5 : 1;
      const pts = Math.round((100 + Math.min(100, eaten * 5)) * mult);
      score += pts;
      spawnBurst(nx, ny, '#ef4444', 12);
      popups.push({ x: (nx + 0.5) * cell, y: (ny + 0.3) * cell, text: `+${pts}`, color: '#15803d', life: 0.7 });
      if (!isDemo) sound.play('correct');
      apple = randomEmptyCell([goldApple]);

      // 5個ごとにゴールデンりんご出現！
      if (eaten % 5 === 0 && !goldApple) {
        const gPos = randomEmptyCell([apple]);
        if (gPos) goldApple = { ...gPos, ttl: 7.0 };
      }
      if (!apple) {
        if (isDemo) { resetBoard(); return; }
        score += 2000;
        finishGame();
        return;
      }
      syncHud();
    } else if (willEatGold) {
      eaten += 1;
      const pts = mode.id === 'speed' ? 450 : 300;
      score += pts;
      spawnBurst(nx, ny, '#facc15', 18);
      popups.push({ x: (nx + 0.5) * cell, y: (ny + 0.3) * cell, text: `⭐ +${pts}`, color: '#b45309', life: 0.9 });
      if (!isDemo) sound.play('powerup');
      goldApple = null;
      syncHud();
    } else {
      snake.pop();
    }
  }

  function finishGame() {
    phase = 'gameover';
    const res = scoreApi.submit(meta.id, score);
    isNewRec = Boolean(res && res.isNewRecord && score > 0);
    sound.play(isNewRec ? 'fanfare' : 'lose');
    syncUi();
  }

  function update(dt) {
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.92;
      p.vy *= 0.92;
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.life -= dt;
      pop.y -= 28 * dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    if (phase === 'ready') {
      idleTimer += dt;
      if (idleTimer >= DEMO_IDLE_SEC) {
        startDemo();
      }
      return;
    }

    if (phase === 'dying') {
      dieTimer -= dt;
      if (dieTimer <= 0) finishGame();
      return;
    }
    if (phase !== 'playing' && phase !== 'demo') return;

    if (goldApple) {
      goldApple.ttl -= dt;
      if (goldApple.ttl <= 0) goldApple = null;
    }

    const mode = getMode();
    const spd = getSpeed();
    const stepMs = phase === 'demo'
      ? 145
      : Math.max(Math.round(mode.minMs * spd.mult), Math.round((mode.baseMs - eaten * mode.stepMs) * spd.mult));
    stepAcc += dt * 1000;
    while (stepAcc >= stepMs && (phase === 'playing' || phase === 'demo')) {
      stepAcc -= stepMs;
      stepSnake();
    }
  }

  function draw(now) {
    const canvas = root.querySelector('[data-el="canvas"]');
    if (!canvas) return;
    const c = canvas.getContext('2d');
    if (!c) return;
    const grid = getGrid();
    const cell = getCell();
    const scale = cell / 24;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== CANVAS_SIZE * dpr) {
      canvas.width = CANVAS_SIZE * dpr;
      canvas.height = CANVAS_SIZE * dpr;
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    c.save();
    if (shakeTime > 0) {
      c.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    }

    // チェッカーボード芝生
    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        c.fillStyle = (x + y) % 2 === 0 ? '#dcfce7' : '#d1fae5';
        c.fillRect(x * cell, y * cell, cell + 0.5, cell + 0.5);
      }
    }

    // りんご
    if (apple) {
      const ax = (apple.x + 0.5) * cell;
      const ay = (apple.y + 0.5) * cell;
      const pulse = 1 + Math.sin(now * 0.008) * 0.07;
      c.save();
      c.translate(ax, ay);
      c.scale(pulse, pulse);
      c.fillStyle = '#ef4444';
      c.beginPath();
      c.arc(0, 1 * scale, cell * 0.39, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fca5a5';
      c.beginPath();
      c.arc(-3 * scale, -2 * scale, 2.5 * scale, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#15803d';
      c.beginPath();
      c.ellipse(3 * scale, -8 * scale, 4 * scale, 2.2 * scale, -0.5, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // ゴールデンりんご
    if (goldApple) {
      const gx = (goldApple.x + 0.5) * cell;
      const gy = (goldApple.y + 0.5) * cell;
      const blink = goldApple.ttl < 2 ? (Math.floor(now / 120) % 2 === 0 ? 1 : 0.4) : 1;
      c.save();
      c.globalAlpha = blink;
      c.fillStyle = '#facc15';
      c.strokeStyle = '#ca8a04';
      c.lineWidth = Math.max(1.5, 2 * scale);
      c.beginPath();
      c.arc(gx, gy, cell * 0.42, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = '#ffffff';
      c.font = `900 ${Math.round(12 * scale)}px system-ui, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('★', gx, gy + 0.5);
      c.restore();
    }

    // スネーク本体（しっぽから頭へ描画）
    for (let i = snake.length - 1; i >= 0; i--) {
      const seg = snake[i];
      const cx = (seg.x + 0.5) * cell;
      const cy = (seg.y + 0.5) * cell;
      const isHead = i === 0;
      const ratio = i / Math.max(1, snake.length);
      const r = isHead ? cell * 0.46 : cell * (0.43 - ratio * 0.12);

      c.fillStyle = isHead ? '#15803d' : i % 2 === 0 ? '#16a34a' : '#22c55e';
      c.beginPath();
      c.roundRect(cx - r, cy - r, r * 2, r * 2, isHead ? 8 * scale : 6 * scale);
      c.fill();

      if (isHead) {
        const v = DIR_MAP[dir];
        const ex1 = cx + v.x * 4 * scale - v.y * 4.5 * scale;
        const ey1 = cy + v.y * 4 * scale + v.x * 4.5 * scale;
        const ex2 = cx + v.x * 4 * scale + v.y * 4.5 * scale;
        const ey2 = cy + v.y * 4 * scale - v.x * 4.5 * scale;

        if (phase === 'dying' || phase === 'gameover') {
          c.strokeStyle = '#ffffff';
          c.lineWidth = Math.max(1.5, 2 * scale);
          [[ex1, ey1], [ex2, ey2]].forEach(([ex, ey]) => {
            c.beginPath();
            c.moveTo(ex - 2.5 * scale, ey - 2.5 * scale); c.lineTo(ex + 2.5 * scale, ey + 2.5 * scale);
            c.moveTo(ex + 2.5 * scale, ey - 2.5 * scale); c.lineTo(ex - 2.5 * scale, ey + 2.5 * scale);
            c.stroke();
          });
        } else {
          [[ex1, ey1], [ex2, ey2]].forEach(([ex, ey]) => {
            c.fillStyle = '#ffffff';
            c.beginPath(); c.arc(ex, ey, 3.2 * scale, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#0f172a';
            c.beginPath(); c.arc(ex + v.x * 1.1 * scale, ey + v.y * 1.1 * scale, 1.6 * scale, 0, Math.PI * 2); c.fill();
          });
        }
      }
    }

    // パーティクル
    particles.forEach((p) => {
      c.save();
      c.globalAlpha = Math.max(0, p.life / p.maxLife);
      c.fillStyle = p.color;
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });

    // ポップアップ
    popups.forEach((pop) => {
      c.save();
      c.globalAlpha = Math.min(1, pop.life * 1.6);
      c.fillStyle = pop.color;
      c.font = '900 14px system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText(pop.text, pop.x, pop.y);
      c.restore();
    });

    c.restore();
  }

  function syncHud() {
    const sEl = root.querySelector('[data-el="score"]');
    const lEl = root.querySelector('[data-el="len"]');
    if (sEl) sEl.textContent = `🏆 ${score.toLocaleString()} pts`;
    if (lEl) lEl.textContent = `🐍 長さ ${snake.length}`;
  }

  function syncUi() {
    const ov = root.querySelector('[data-el="overlay"]');
    const best = scoreApi.getBest(meta.id) || 0;
    const mode = getMode();
    syncHud();

    root.querySelectorAll('[data-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === modeId);
    });
    root.querySelectorAll('[data-speed]').forEach((b) => {
      b.classList.toggle('active', b.dataset.speed === speedId);
    });
    root.querySelectorAll('[data-size]').forEach((b) => {
      b.classList.toggle('active', b.dataset.size === sizeId);
    });

    const boardWrap = root.querySelector('.snk-board-wrap');
    if (boardWrap) {
      boardWrap.style.setProperty('--snk-board-px', `${getBoardSize().px}px`);
    }

    const pauseBtn = root.querySelector('[data-el="pauseBtn"]');
    if (pauseBtn) {
      const canPause = phase === 'playing' || phase === 'paused';
      pauseBtn.disabled = !canPause;
      pauseBtn.textContent = phase === 'paused' ? '▶ 再開 (P)' : '⏸ 一時停止 (P)';
      pauseBtn.style.background = phase === 'paused' ? '#fef3c7' : '#ffffff';
      pauseBtn.style.borderColor = phase === 'paused' ? '#f59e0b' : '#cbd5e1';
      pauseBtn.style.color = phase === 'paused' ? '#92400e' : '#0f172a';
    }

    const demoBar = root.querySelector('[data-el="demoBar"]');
    if (demoBar) {
      demoBar.classList.toggle('hidden', phase !== 'demo');
    }

    if (!ov) return;
    // 一時停止中・デモ中も盤面をクリアに見せる！
    if (phase === 'playing' || phase === 'paused' || phase === 'demo' || phase === 'dying') {
      ov.classList.add('hidden');
      return;
    }

    ov.classList.remove('hidden');
    if (phase === 'ready') {
      const spd = getSpeed();
      const bsz = getBoardSize();
      ov.innerHTML = `
        <div class="snk-modal">
          <span class="snk-pill green">${mode.emoji} ${mode.name} ・ ${spd.emoji}${spd.label} ・ ${bsz.label}</span>
          <h2 class="snk-modal-title">🐍 スネーク・ダッシュ</h2>
          <p class="snk-modal-sub">${mode.desc}<br>🍎りんごを5個食べると⭐ゴールデンりんごが出現！</p>
          <button type="button" class="snk-btn-primary" data-action="start">▶ スタート（矢印 / Space）</button>
        </div>
      `;
    } else {
      ov.innerHTML = `
        <div class="snk-modal">
          <span class="snk-pill" style="background:#fee2e2;color:#b91c1c;">💥 GAME OVER</span>
          ${isNewRec ? '<span class="snk-pill amber">🎉 今月の NEW RECORD!</span>' : ''}
          <h2 class="snk-modal-title">${score.toLocaleString()} pts</h2>
          <p class="snk-modal-sub">
            最終長さ：<b>${snake.length}</b>（りんご ${eaten}個）<br>
            今月ベスト：<b>${Math.max(best, score).toLocaleString()} pts</b>
          </p>
          <button type="button" class="snk-btn-primary" data-action="start">🔄 もう1回あそぶ（Space）</button>
          <button type="button" class="snk-btn-secondary" style="width:100%;" data-action="share">📋 結果をコピー</button>
          <div data-el="toast" style="font-size:11.5px;font-weight:800;color:#059669;min-height:14px;"></div>
        </div>
      `;
    }

    const startBtn = ov.querySelector('[data-action="start"]');
    if (startBtn) startBtn.addEventListener('click', startGame);
    const shareBtn = ov.querySelector('[data-action="share"]');
    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        sound.play('click');
        const ok = await shareApi.copyResult({
          gameTitle: meta.title,
          scoreText: `${score.toLocaleString()} pts`,
          rank: score >= 3000 ? 'S' : score >= 1500 ? 'A' : score >= 700 ? 'B' : 'C',
          extra: `${mode.name} / 長さ${snake.length}（りんご${eaten}個）`,
        });
        const t = ov.querySelector('[data-el="toast"]');
        if (t) t.textContent = ok ? '✅ 結果をコピーしました！' : '⚠️ コピーできませんでした';
      });
    }
  }

  function buildDom() {
    const best = scoreApi.getBest(meta.id) || 0;
    const season = scoreApi.getSeasonInfo().label || '今月';

    root.innerHTML = `
      <div class="snk-shell">
        <div class="snk-topbar">
          <div class="snk-pills">
            <span class="snk-pill green" data-el="score">🏆 0 pts</span>
            <span class="snk-pill sky" data-el="len">🐍 長さ 4</span>
          </div>
          <div class="snk-pills">
            <button type="button" class="snk-btn-secondary" style="padding:4px 10px;font-size:12px;" data-el="pauseBtn" disabled>⏸ 一時停止 (P)</button>
            <span class="snk-pill amber">👑 ${season}ベスト ${best.toLocaleString()}</span>
          </div>
        </div>

        <div class="snk-stage">
          <div class="snk-board-wrap">
            <canvas class="snk-canvas" data-el="canvas"></canvas>
            <div class="snk-demo-bar hidden" data-el="demoBar">
              <span>🤖 デモプレイ中（遊び方）</span>
              <button type="button" class="snk-demo-play-btn" data-action="demo-start">▶ 今すぐあそぶ</button>
            </div>
            <div class="snk-overlay" data-el="overlay"></div>
          </div>

          <div class="snk-side">
            <div class="snk-opt-label">⚡ スピード</div>
            <div class="snk-seg-row">
              ${SPEEDS.map((s) => `
                <button type="button" class="snk-seg-btn ${s.id === speedId ? 'active' : ''}" data-speed="${s.id}">
                  ${s.emoji} ${s.label}
                </button>
              `).join('')}
            </div>

            <div class="snk-opt-label">📐 画面サイズ</div>
            <div class="snk-seg-row">
              ${BOARD_SIZES.map((sz) => `
                <button type="button" class="snk-seg-btn ${sz.id === sizeId ? 'active' : ''}" data-size="${sz.id}">
                  ${sz.label.split(' ')[0]}
                </button>
              `).join('')}
            </div>

            <div class="snk-opt-label">🎮 ルール選択</div>
            <div class="snk-mode-list">
              ${MODES.map((m) => `
                <button type="button" class="snk-mode-btn ${m.id === modeId ? 'active' : ''}" data-mode="${m.id}">
                  <div style="font-size:13px;font-weight:900;">${m.emoji} ${m.name}</div>
                  <div style="font-size:11px;color:#475569;">${m.desc}</div>
                </button>
              `).join('')}
            </div>

            <div class="snk-dpad" aria-label="方向ボタン">
              <span></span>
              <button type="button" class="snk-dpad-btn" data-dir="U">▲</button>
              <span></span>
              <button type="button" class="snk-dpad-btn" data-dir="L">◀</button>
              <button type="button" class="snk-dpad-btn" data-dir="D">▼</button>
              <button type="button" class="snk-dpad-btn" data-dir="R">▶</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const pauseBtn = root.querySelector('[data-el="pauseBtn"]');
    if (pauseBtn) pauseBtn.addEventListener('click', togglePause);
    const demoStartBtn = root.querySelector('[data-action="demo-start"]');
    if (demoStartBtn) demoStartBtn.addEventListener('click', startGame);

    root.querySelectorAll('[data-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        modeId = b.dataset.mode;
        b.blur();
        resetBoard();
        idleTimer = 0;
        phase = 'ready';
        sound.play('click');
        syncUi();
      });
    });

    root.querySelectorAll('[data-speed]').forEach((b) => {
      b.addEventListener('click', () => {
        speedId = b.dataset.speed;
        b.blur();
        sound.play('click');
        syncUi();
      });
    });

    root.querySelectorAll('[data-size]').forEach((b) => {
      b.addEventListener('click', () => {
        sizeId = b.dataset.size;
        b.blur();
        resetBoard();
        idleTimer = 0;
        phase = 'ready';
        sound.play('click');
        syncUi();
      });
    });

    root.querySelectorAll('[data-dir]').forEach((b) => {
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        queueDir(b.dataset.dir);
      });
    });

    // スワイプ操作
    const canvas = root.querySelector('[data-el="canvas"]');
    let sx = 0;
    let sy = 0;
    canvas.addEventListener('pointerdown', (e) => {
      sx = e.clientX;
      sy = e.clientY;
    });
    canvas.addEventListener('pointerup', (e) => {
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.hypot(dx, dy) < 22) return;
      if (Math.abs(dx) > Math.abs(dy)) queueDir(dx > 0 ? 'R' : 'L');
      else queueDir(dy > 0 ? 'D' : 'U');
    });
  }

  function handleKeyDown(e) {
    if (destroyed || e.metaKey || e.ctrlKey || e.altKey) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }
    if ((phase === 'ready' || phase === 'demo' || phase === 'gameover') && (e.key === ' ' || e.key === 'Enter')) {
      startGame();
      return;
    }
    if ((phase === 'playing' || phase === 'paused') && (e.key === ' ' || e.key === 'p' || e.key === 'P' || e.key === 'Escape')) {
      togglePause();
      return;
    }
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') queueDir('U');
    else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') queueDir('D');
    else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') queueDir('L');
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') queueDir('R');
  }

  function loop(now) {
    if (destroyed) {
      rafId = null;
      return;
    }
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    update(dt);
    draw(now);
    rafId = requestAnimationFrame(loop);
  }

  resetBoard();
  buildDom();
  syncUi();
  window.addEventListener('keydown', handleKeyDown);
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      destroyed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
      container.innerHTML = '';
    },
  };
}
