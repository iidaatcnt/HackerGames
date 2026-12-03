/**
 * フルーツ合体！スイカドロップ（Fruit Merge: Suika Drop）
 * 明るく爽やかポップ＆パステル路線の2D物理マージパズル
 * ゼロ依存・60fps円形物理エンジン・PC/スマホ完全両対応
 */

export const meta = {
  id: 'slime-merge',
  title: 'フルーツ合体！スイカドロップ',
  subtitle: 'フルーツを落として合体！大きなスイカを目指そう',
  category: 'puzzle',
  grade: ['all'],
  playTime: 'medium',
  tags: ['パズル', '物理', 'マージ', 'スコアアタック'],
  controls: 'ドラッグ / マウス / キーボード両対応',
  accent: '#10b981',
  emoji: '🍉',
  concierge: {
    isStudy: false,
    isAction: false,
    isThinking: true,
    isQuick: false,
  },
};

const GAME_ID = 'slime-merge';

// ============================================================================
// 10段階フルーツ進化データ（さくらんぼ → … → スイカ）
// ============================================================================
const SLIMES = [
  {
    level: 1,
    name: 'さくらんぼ',
    shortName: 'さくらんぼ',
    emoji: '🍒',
    r: 16,
    score: 10,
    fill: '#dc2626',
    fillLight: '#ff6b81',
    fillDeep: '#881337',
    stroke: '#7f1d1d',
    cheek: '#fda4af',
    face: 'happy',
    deco: 'cherry',
  },
  {
    level: 2,
    name: 'いちご',
    shortName: 'いちご',
    emoji: '🍓',
    r: 21,
    score: 20,
    fill: '#ef4444',
    fillLight: '#ff8a96',
    fillDeep: '#b91c1c',
    stroke: '#991b1b',
    cheek: '#fde047',
    face: 'wink',
    deco: 'strawberry',
  },
  {
    level: 3,
    name: 'ぶどう',
    shortName: 'ぶどう',
    emoji: '🍇',
    r: 27,
    score: 40,
    fill: '#7e22ce',
    fillLight: '#c084fc',
    fillDeep: '#4c1d95',
    stroke: '#4c1d95',
    cheek: '#f9a8d4',
    face: 'gentle',
    deco: 'grape',
  },
  {
    level: 4,
    name: 'みかん',
    shortName: 'みかん',
    emoji: '🍊',
    r: 33,
    score: 80,
    fill: '#fb923c',
    fillLight: '#fde047',
    fillDeep: '#ea580c',
    stroke: '#c2410c',
    cheek: '#fb7185',
    face: 'cheerful',
    deco: 'mikan',
  },
  {
    level: 5,
    name: 'かき',
    shortName: 'かき',
    emoji: '🟠',
    r: 40,
    score: 150,
    fill: '#f97316',
    fillLight: '#fdba74',
    fillDeep: '#c2410c',
    stroke: '#9a3412',
    cheek: '#fda4af',
    face: 'sweet',
    deco: 'persimmon',
  },
  {
    level: 6,
    name: 'りんご',
    shortName: 'りんご',
    emoji: '🍎',
    r: 47,
    score: 250,
    fill: '#ef4444',
    fillLight: '#fca5a5',
    fillDeep: '#b91c1c',
    stroke: '#991b1b',
    cheek: '#fde047',
    face: 'sparkle',
    deco: 'apple',
  },
  {
    level: 7,
    name: 'なし',
    shortName: 'なし',
    emoji: '🍐',
    r: 55,
    score: 400,
    fill: '#fde047',
    fillLight: '#fef9c3',
    fillDeep: '#ca8a04',
    stroke: '#a16207',
    cheek: '#fb923c',
    face: 'happy',
    deco: 'pear',
  },
  {
    level: 8,
    name: 'もも',
    shortName: 'もも',
    emoji: '🍑',
    r: 64,
    score: 650,
    fill: '#f472b6',
    fillLight: '#fff1f2',
    fillDeep: '#db2777',
    stroke: '#be185d',
    cheek: '#fb7185',
    face: 'sweet',
    deco: 'peach',
  },
  {
    level: 9,
    name: 'メロン',
    shortName: 'メロン',
    emoji: '🍈',
    r: 74,
    score: 1000,
    fill: '#86efac',
    fillLight: '#dcfce7',
    fillDeep: '#22c55e',
    stroke: '#15803d',
    cheek: '#fda4af',
    face: 'proud',
    deco: 'melon',
  },
  {
    level: 10,
    name: 'スイカ',
    shortName: 'スイカ',
    emoji: '🍉',
    r: 86,
    score: 2000,
    fill: '#16a34a',
    fillLight: '#4ade80',
    fillDeep: '#14532d',
    stroke: '#052e16',
    cheek: '#fb7185',
    face: 'king',
    deco: 'watermelon',
  },
];

// ============================================================================
// 論理座標＆物理定数
// ============================================================================
const STAGE_W = 400;
const STAGE_H = 576;
const BOX_X = 20;
const BOX_Y = 92;
const BOX_W = 360;
const BOX_H = 464;
const BOX_LEFT = BOX_X;
const BOX_RIGHT = BOX_X + BOX_W;
const BOX_BOTTOM = BOX_Y + BOX_H;
const DANGER_Y = BOX_Y + 42;
const SPAWN_Y = 46;

const GRAVITY = 1520;
const SUBSTEPS = 4;
const SOLVER_ITERS = 3;
const RESTITUTION = 0.16;
const WALL_RESTITUTION = 0.2;
const FRICTION = 0.24;
const LINEAR_DAMPING = 0.994;
const ANGULAR_DAMPING = 0.935;
const MAX_ANG_VEL = 5.0;
const DROP_COOLDOWN = 0.42;
const AUTO_DROP_TIME = 6.0;
const COMBO_WINDOW = 1.65;
const DANGER_LIMIT = 2.6;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function getRank(score, maxLevel) {
  if (maxLevel >= 10 || score >= 4500) {
    return { grade: 'S+', color: '#15803d', bg: '#dcfce7', label: 'スイカ王' };
  }
  if (score >= 2800 || maxLevel >= 9) {
    return { grade: 'S', color: '#059669', bg: '#d1fae5', label: 'フルーツマスター' };
  }
  if (score >= 1500 || maxLevel >= 7) {
    return { grade: 'A', color: '#0284c7', bg: '#e0f2fe', label: 'すご腕フルーツ職人' };
  }
  if (score >= 600 || maxLevel >= 5) {
    return { grade: 'B', color: '#7c3aed', bg: '#ede9fe', label: 'もぎたて名人' };
  }
  return { grade: 'C', color: '#ea580c', bg: '#ffedd5', label: 'フルーツ見習い' };
}

function pickSpawnLevel(dropCount) {
  // 序盤はLv1〜3多め、進めるほどLv4〜5も登場
  const r = Math.random();
  if (dropCount < 3) {
    if (r < 0.48) return 1;
    if (r < 0.82) return 2;
    return 3;
  }
  if (dropCount < 8) {
    if (r < 0.34) return 1;
    if (r < 0.64) return 2;
    if (r < 0.86) return 3;
    return 4;
  }
  if (r < 0.28) return 1;
  if (r < 0.54) return 2;
  if (r < 0.76) return 3;
  if (r < 0.91) return 4;
  return 5;
}

// ============================================================================
// フルーツ描画ヘルパー（Canvas 2D・果物の質感＆可愛い顔）
// ============================================================================
function drawFruitLeaf(ctx, x, y, len, rot, color1, color2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const grad = ctx.createLinearGradient(0, 0, len, 0);
  grad.addColorStop(0, color1);
  grad.addColorStop(1, color2);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.45, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.45, 0, 0);
  ctx.fill();
  ctx.restore();
}

function drawSlime(ctx, x, y, r, level, angle, sx, sy, blink, alpha = 1) {
  const def = SLIMES[level - 1];
  if (!def) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(sx, sy);

  // 柔らかいドロップシャドウ（立体感）
  ctx.beginPath();
  ctx.arc(0, r * 0.08, r * 0.98, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
  ctx.fill();

  // 本体グラデーション
  const grad = ctx.createRadialGradient(-r * 0.28, -r * 0.3, r * 0.1, 0, 0, r * 1.04);
  grad.addColorStop(0, def.fillLight);
  grad.addColorStop(0.55, def.fill);
  grad.addColorStop(1, def.fillDeep);

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // 果物別の内側模様（円内クリップ）
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r - 1.2, 0, Math.PI * 2);
  ctx.clip();

  if (def.deco === 'strawberry') {
    // いちごの種ドット＋緑のヘタ冠
    ctx.fillStyle = '#fef08a';
    const seeds = [
      [-0.52, -0.18], [0.52, -0.18], [-0.32, 0.34], [0.32, 0.34],
      [0, 0.62], [-0.58, 0.36], [0.58, 0.36], [0, -0.45],
    ];
    for (const [dx, dy] of seeds) {
      ctx.beginPath();
      ctx.ellipse(dx * r, dy * r, r * 0.055, r * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, -r * 0.76);
    ctx.lineTo(-r * 0.36, -r * 0.54);
    ctx.lineTo(0, -r * 0.7);
    ctx.lineTo(r * 0.36, -r * 0.54);
    ctx.lineTo(r * 0.78, -r * 0.76);
    ctx.lineTo(r * 0.65, -r * 1.08);
    ctx.lineTo(-r * 0.65, -r * 1.08);
    ctx.closePath();
    ctx.fill();
  } else if (def.deco === 'grape') {
    // ぶどうの粒の立体ハイライト
    const berries = [
      [-0.44, -0.34, 0.42], [0, -0.4, 0.42], [0.44, -0.34, 0.42],
      [-0.38, 0.16, 0.42], [0.38, 0.16, 0.42], [0, 0.48, 0.42], [0, 0.02, 0.44],
    ];
    for (const [bx, by, br] of berries) {
      const bg = ctx.createRadialGradient((bx - 0.12) * r, (by - 0.12) * r, r * 0.04, bx * r, by * r, br * r);
      bg.addColorStop(0, 'rgba(233, 213, 255, 0.48)');
      bg.addColorStop(0.55, 'rgba(126, 34, 206, 0.2)');
      bg.addColorStop(1, 'rgba(59, 7, 100, 0.48)');
      ctx.beginPath();
      ctx.arc(bx * r, by * r, br * r, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();
    }
  } else if (def.deco === 'mikan') {
    // みかんの皮のつぶつぶ
    ctx.fillStyle = 'rgba(154, 52, 18, 0.16)';
    for (let i = 0; i < 16; i++) {
      const a = i * 2.39996;
      const rad = r * (0.28 + 0.56 * Math.sqrt((i + 0.5) / 16));
      ctx.beginPath();
      ctx.arc(Math.cos(a) * rad, Math.sin(a) * rad, Math.max(1, r * 0.035), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (def.deco === 'persimmon') {
    // かきの4枚ヘタ
    ctx.fillStyle = '#3f6212';
    for (let k = -1.5; k <= 1.5; k += 1) {
      ctx.beginPath();
      ctx.ellipse(k * r * 0.26, -r * 0.78, r * 0.24, r * 0.13, k * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (def.deco === 'pear') {
    // なしの茶色い斑点
    ctx.fillStyle = 'rgba(133, 77, 14, 0.28)';
    for (let i = 0; i < 22; i++) {
      const a = i * 2.39996;
      const rad = r * (0.2 + 0.7 * Math.sqrt((i + 0.5) / 22));
      ctx.beginPath();
      ctx.arc(Math.cos(a) * rad, Math.sin(a) * rad, Math.max(1.1, r * 0.025), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (def.deco === 'peach') {
    // ももの割れ目カーブ
    ctx.strokeStyle = 'rgba(190, 24, 93, 0.3)';
    ctx.lineWidth = Math.max(2, r * 0.045);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.95);
    ctx.quadraticCurveTo(r * 0.2, -r * 0.1, 0, r * 0.95);
    ctx.stroke();
  } else if (def.deco === 'melon') {
    // メロンの網目模様
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = Math.max(1.5, r * 0.032);
    const step = r * 0.36;
    for (let k = -r * 2; k <= r * 2; k += step) {
      ctx.beginPath();
      ctx.moveTo(k, -r);
      ctx.lineTo(k + r * 0.85, r);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(k + r * 0.85, -r);
      ctx.lineTo(k, r);
      ctx.stroke();
    }
  } else if (def.deco === 'watermelon') {
    // スイカの濃い緑のギザギザ縞模様
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = r * 0.125;
    ctx.lineCap = 'round';
    const offsets = [-0.66, -0.33, 0, 0.33, 0.66];
    for (const ox of offsets) {
      ctx.beginPath();
      for (let py = -r; py <= r; py += 6) {
        const t = py / r;
        const curveX = ox * r * Math.cos(t * 0.72) + Math.sin(py * 0.22 + ox * 5) * (r * 0.05);
        if (py === -r) ctx.moveTo(curveX, py);
        else ctx.lineTo(curveX, py);
      }
      ctx.stroke();
    }
  }
  ctx.restore();

  // 輪郭線（はっきり見やすい枠線）
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(1.6, r * 0.055);
  ctx.strokeStyle = def.stroke;
  ctx.stroke();

  // 上部ツヤツヤハイライト
  ctx.beginPath();
  ctx.ellipse(-r * 0.32, -r * 0.36, r * 0.24, r * 0.12, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.fill();

  // 頭上のヘタ・軸・葉っぱ
  drawSlimeDeco(ctx, r, def.deco);

  // 可愛い顔（ほっぺ・目・口）
  drawSlimeFace(ctx, r, def, blink);

  ctx.restore();
}

function drawSlimeDeco(ctx, r, deco) {
  if (deco === 'cherry') {
    ctx.save();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = Math.max(1.6, r * 0.11);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.78);
    ctx.quadraticCurveTo(r * 0.22, -r * 1.16, r * 0.46, -r * 1.06);
    ctx.stroke();
    drawFruitLeaf(ctx, r * 0.12, -r * 0.96, r * 0.5, -0.35, '#22c55e', '#15803d');
    ctx.restore();
  } else if (deco === 'grape') {
    ctx.save();
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = Math.max(2, r * 0.09);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.86);
    ctx.lineTo(0, -r * 1.12);
    ctx.stroke();
    ctx.restore();
  } else if (deco === 'mikan') {
    ctx.save();
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(0, -r * 0.84, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (deco === 'apple') {
    ctx.save();
    ctx.strokeStyle = 'rgba(127, 29, 29, 0.42)';
    ctx.lineWidth = Math.max(1.6, r * 0.045);
    ctx.beginPath();
    ctx.arc(0, -r * 0.78, r * 0.24, 0.25 * Math.PI, 0.75 * Math.PI);
    ctx.stroke();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = Math.max(2.2, r * 0.065);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.66);
    ctx.quadraticCurveTo(r * 0.05, -r * 0.95, r * 0.16, -r * 1.12);
    ctx.stroke();
    drawFruitLeaf(ctx, r * 0.06, -r * 0.92, r * 0.44, -0.35, '#4ade80', '#16a34a');
    ctx.restore();
  } else if (deco === 'pear') {
    ctx.save();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = Math.max(2.4, r * 0.06);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.82);
    ctx.lineTo(r * 0.1, -r * 1.12);
    ctx.stroke();
    ctx.restore();
  } else if (deco === 'peach') {
    ctx.save();
    drawFruitLeaf(ctx, 0, -r * 0.88, r * 0.42, -0.45, '#4ade80', '#16a34a');
    ctx.restore();
  } else if (deco === 'melon') {
    ctx.save();
    ctx.strokeStyle = '#65a30d';
    ctx.lineWidth = Math.max(2.6, r * 0.055);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.88);
    ctx.lineTo(0, -r * 1.1);
    ctx.moveTo(-r * 0.22, -r * 1.1);
    ctx.lineTo(r * 0.22, -r * 1.1);
    ctx.stroke();
    ctx.restore();
  }
}

function drawSlimeFace(ctx, r, def, blink) {
  const eyeX = r * 0.31;
  const eyeY = -r * 0.02;
  const eyeR = Math.max(2.1, r * 0.115);

  // ほっぺチーク
  ctx.fillStyle = def.cheek;
  ctx.globalAlpha *= 0.55;
  ctx.beginPath();
  ctx.ellipse(-r * 0.48, r * 0.15, r * 0.15, r * 0.09, 0, 0, Math.PI * 2);
  ctx.ellipse(r * 0.48, r * 0.15, r * 0.15, r * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha /= 0.55;

  // 目
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = Math.max(1.8, r * 0.065);
  ctx.lineCap = 'round';

  for (const dir of [-1, 1]) {
    const ex = dir * eyeX;
    const isWinkRight = def.face === 'wink' && dir === 1;
    if (blink || isWinkRight || def.face === 'gentle') {
      // にっこり閉じ目
      ctx.beginPath();
      ctx.arc(ex, eyeY + eyeR * 0.2, eyeR * 0.95, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else {
      // くりくり瞳
      ctx.beginPath();
      ctx.arc(ex, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fill();
      // 瞳ハイライト
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - eyeR * 0.32, eyeY - eyeR * 0.32, eyeR * 0.38, 0, Math.PI * 2);
      ctx.fill();
      if (def.face === 'sparkle' || def.face === 'star' || def.face === 'king') {
        ctx.beginPath();
        ctx.arc(ex + eyeR * 0.28, eyeY + eyeR * 0.28, eyeR * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#1e293b';
    }
  }

  // 口
  const mouthY = r * 0.17;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = Math.max(1.7, r * 0.062);

  if (def.face === 'cheerful' || def.face === 'hero' || def.face === 'king') {
    // 大きく開いた元気な笑顔
    ctx.beginPath();
    ctx.arc(0, mouthY - r * 0.03, r * 0.18, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.closePath();
    ctx.fillStyle = '#be123c';
    ctx.fill();
    ctx.stroke();
    // ちいさな舌
    ctx.beginPath();
    ctx.arc(0, mouthY + r * 0.12, r * 0.09, Math.PI, Math.PI * 2);
    ctx.fillStyle = '#fda4af';
    ctx.fill();
  } else if (def.face === 'sweet' || def.face === 'star') {
    // ねこ口（ω）
    const mw = r * 0.11;
    ctx.beginPath();
    ctx.arc(-mw, mouthY, mw, 0.1 * Math.PI, 0.92 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mw, mouthY, mw, 0.08 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else {
    // にっこりスマイル
    ctx.beginPath();
    ctx.arc(0, mouthY - r * 0.04, r * 0.15, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
}

// ミニアイコン用データURL生成（進化表＆NEXT表示用）
function createSlimeIconDataUrl(level, size = 44) {
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) return '';
  const r = level === 10 ? size * 0.34 : level === 9 ? size * 0.36 : size * 0.38;
  const cy = level === 10 ? size * 0.58 : level === 9 ? size * 0.55 : size * 0.52;
  drawSlime(g, size * 0.5, cy, r, level, 0, 1, 1, false, 1);
  return c.toDataURL();
}

// ============================================================================
// メインマウント関数
// ============================================================================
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

  // スタイル注入（明るく爽やかポップ＆パステル路線）
  const styleId = 'hg-slime-merge-styles';
  let styleEl = document.getElementById(styleId);
  const createdStyle = !styleEl;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    styleEl.textContent = `
      .sm-root {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 460px;
        display: flex;
        flex-direction: column;
        background: linear-gradient(160deg, #fffdf5 0%, #eefdf6 52%, #e6f6ff 100%);
        color: #1e293b;
        font-family: 'Hiragino Maru Gothic ProN', 'Rounded Mplus 1c', system-ui, -apple-system, 'Segoe UI', sans-serif;
        overflow: hidden;
        user-select: none;
        -webkit-user-select: none;
        touch-action: none;
      }

      .sm-root::before {
        content: '';
        position: absolute;
        inset: 0;
        background-image:
          radial-gradient(circle at 12% 20%, rgba(16, 185, 129, 0.08) 0 48px, transparent 50px),
          radial-gradient(circle at 88% 18%, rgba(56, 189, 248, 0.09) 0 64px, transparent 66px),
          radial-gradient(circle at 84% 82%, rgba(251, 191, 36, 0.1) 0 56px, transparent 58px),
          radial-gradient(circle at 14% 86%, rgba(244, 114, 182, 0.08) 0 52px, transparent 54px);
        pointer-events: none;
        z-index: 0;
      }

      .sm-hud {
        position: relative;
        z-index: 5;
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        background: rgba(255, 255, 255, 0.86);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border-bottom: 2px solid #d1fae5;
        box-shadow: 0 2px 10px rgba(16, 185, 129, 0.08);
      }

      .sm-hud-left,
      .sm-hud-right {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }

      .sm-brand {
        display: flex;
        align-items: center;
        gap: 6px;
        font-weight: 800;
        font-size: 14px;
        color: #065f46;
        white-space: nowrap;
      }

      .sm-brand-emoji {
        font-size: 18px;
      }

      .sm-stat-pill {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: center;
        background: #f8fafc;
        border: 1.5px solid #e2e8f0;
        border-radius: 12px;
        padding: 3px 10px;
        min-width: 72px;
        line-height: 1.1;
        font-variant-numeric: tabular-nums;
      }

      .sm-stat-pill.score {
        background: #ecfdf5;
        border-color: #a7f3d0;
      }

      .sm-stat-label {
        font-size: 9px;
        font-weight: 800;
        letter-spacing: 0.06em;
        color: #64748b;
      }

      .sm-stat-pill.score .sm-stat-label {
        color: #059669;
      }

      .sm-stat-val {
        font-size: 16px;
        font-weight: 900;
        color: #0f172a;
      }

      .sm-next-pill {
        display: flex;
        align-items: center;
        gap: 6px;
        background: #fffbeb;
        border: 1.5px solid #fde68a;
        border-radius: 12px;
        padding: 3px 8px 3px 10px;
      }

      .sm-next-label {
        font-size: 10px;
        font-weight: 800;
        color: #b45309;
        letter-spacing: 0.05em;
      }

      .sm-next-img {
        width: 28px;
        height: 28px;
        display: block;
        filter: drop-shadow(0 2px 3px rgba(180, 83, 9, 0.16));
      }

      .sm-icon-btn {
        appearance: none;
        border: 1.5px solid #cbd5e1;
        background: #ffffff;
        color: #334155;
        border-radius: 10px;
        height: 34px;
        min-width: 34px;
        padding: 0 9px;
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease;
        box-shadow: 0 2px 0 #cbd5e1;
      }

      .sm-icon-btn:hover {
        background: #f1f5f9;
        border-color: #94a3b8;
      }

      .sm-icon-btn:active {
        transform: translateY(1px);
        box-shadow: 0 1px 0 #cbd5e1;
      }

      /* 進化表ガイドバー */
      .sm-evo-bar {
        position: relative;
        z-index: 4;
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 3px;
        padding: 5px 10px;
        background: rgba(255, 255, 255, 0.72);
        border-bottom: 1.5px solid #e2e8f0;
        overflow-x: auto;
        scrollbar-width: none;
      }

      .sm-evo-bar::-webkit-scrollbar {
        display: none;
      }

      .sm-evo-item {
        display: flex;
        align-items: center;
        gap: 2px;
        padding: 2px 4px;
        border-radius: 999px;
        background: #ffffff;
        border: 1.5px solid #e2e8f0;
        opacity: 0.48;
        transition: opacity 0.2s ease, transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;
        flex-shrink: 0;
      }

      .sm-evo-item.reached {
        opacity: 1;
        border-color: #a7f3d0;
        background: #f0fdf4;
      }

      .sm-evo-item.latest {
        opacity: 1;
        border-color: #10b981;
        background: #d1fae5;
        transform: scale(1.08);
        box-shadow: 0 2px 6px rgba(16, 185, 129, 0.25);
      }

      .sm-evo-item img {
        width: 22px;
        height: 22px;
        display: block;
      }

      .sm-evo-arrow {
        font-size: 10px;
        font-weight: 800;
        color: #94a3b8;
        flex-shrink: 0;
      }

      /* ステージ領域 */
      .sm-stage-wrap {
        position: relative;
        z-index: 2;
        flex: 1 1 auto;
        min-height: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 6px 10px;
      }

      .sm-canvas {
        display: block;
        max-width: 100%;
        max-height: 100%;
        touch-action: none;
        cursor: crosshair;
      }

      /* コンボバッジ */
      .sm-combo-pill {
        position: absolute;
        top: 10px;
        right: 14px;
        z-index: 6;
        padding: 5px 12px;
        border-radius: 999px;
        background: linear-gradient(135deg, #fbbf24, #f97316);
        color: #ffffff;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.04em;
        box-shadow: 0 4px 12px rgba(249, 115, 22, 0.35);
        opacity: 0;
        transform: scale(0.85);
        pointer-events: none;
        transition: opacity 0.16s ease, transform 0.16s ease;
      }

      .sm-combo-pill.show {
        opacity: 1;
        transform: scale(1);
      }

      /* 下部操作ヒント */
      .sm-footer {
        position: relative;
        z-index: 4;
        flex: 0 0 auto;
        text-align: center;
        padding: 4px 12px 7px;
        font-size: 11px;
        font-weight: 700;
        color: #475569;
        background: rgba(255, 255, 255, 0.65);
        border-top: 1px solid #e2e8f0;
      }

      /* オーバーレイ（タイトル・リザルト共通） */
      .sm-overlay {
        position: absolute;
        inset: 0;
        z-index: 20;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(240, 253, 250, 0.72);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.22s ease;
      }

      .sm-overlay.show {
        opacity: 1;
        pointer-events: auto;
      }

      .sm-card {
        width: 100%;
        max-width: 360px;
        background: #ffffff;
        border: 2.5px solid #a7f3d0;
        border-radius: 24px;
        padding: 20px 20px 18px;
        box-shadow: 0 14px 36px rgba(15, 23, 42, 0.14), 0 4px 0 #d1fae5;
        text-align: center;
      }

      .sm-card-badge {
        display: inline-block;
        padding: 3px 12px;
        border-radius: 999px;
        background: #ecfdf5;
        color: #059669;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.06em;
        margin-bottom: 6px;
      }

      .sm-card-title {
        margin: 0 0 6px;
        font-size: 22px;
        font-weight: 900;
        color: #064e3b;
        line-height: 1.25;
      }

      .sm-card-desc {
        margin: 0 0 14px;
        font-size: 13px;
        color: #475569;
        line-height: 1.5;
      }

      .sm-parade {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        margin: 8px 0 14px;
      }

      .sm-parade img {
        width: 38px;
        height: 38px;
        filter: drop-shadow(0 3px 4px rgba(15, 23, 42, 0.14));
      }

      .sm-rules {
        text-align: left;
        background: #f8fafc;
        border: 1.5px solid #e2e8f0;
        border-radius: 14px;
        padding: 10px 12px;
        margin-bottom: 16px;
        font-size: 12px;
        color: #334155;
        line-height: 1.55;
      }

      .sm-rules div + div {
        margin-top: 4px;
      }

      .sm-result-score-box {
        background: linear-gradient(135deg, #ecfdf5 0%, #f0f9ff 100%);
        border: 2px solid #a7f3d0;
        border-radius: 18px;
        padding: 12px;
        margin-bottom: 12px;
      }

      .sm-result-score-label {
        font-size: 11px;
        font-weight: 800;
        color: #059669;
        letter-spacing: 0.06em;
      }

      .sm-result-score-val {
        font-size: 34px;
        font-weight: 900;
        color: #0f172a;
        line-height: 1.15;
        font-variant-numeric: tabular-nums;
      }

      .sm-new-record {
        display: inline-block;
        margin-top: 4px;
        padding: 2px 10px;
        border-radius: 999px;
        background: #fef08a;
        color: #b45309;
        font-size: 11px;
        font-weight: 900;
      }

      .sm-result-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-bottom: 14px;
      }

      .sm-result-cell {
        background: #f8fafc;
        border: 1.5px solid #e2e8f0;
        border-radius: 14px;
        padding: 8px 6px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
      }

      .sm-result-cell-label {
        font-size: 10px;
        font-weight: 800;
        color: #64748b;
      }

      .sm-result-cell-val {
        font-size: 14px;
        font-weight: 900;
        color: #0f172a;
        display: flex;
        align-items: center;
        gap: 4px;
      }

      .sm-rank-chip {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 2px 10px;
        border-radius: 999px;
        font-size: 13px;
        font-weight: 900;
      }

      .sm-btn-stack {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .sm-btn-primary {
        appearance: none;
        width: 100%;
        border: none;
        border-radius: 14px;
        padding: 12px 16px;
        background: linear-gradient(180deg, #10b981 0%, #059669 100%);
        color: #ffffff;
        font-size: 16px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 4px 0 #047857, 0 8px 18px rgba(16, 185, 129, 0.28);
        transition: transform 0.1s ease, box-shadow 0.1s ease, filter 0.15s ease;
      }

      .sm-btn-primary:hover {
        filter: brightness(1.04);
      }

      .sm-btn-primary:active {
        transform: translateY(2px);
        box-shadow: 0 2px 0 #047857;
      }

      .sm-btn-secondary {
        appearance: none;
        width: 100%;
        border: 2px solid #cbd5e1;
        border-radius: 14px;
        padding: 10px 14px;
        background: #ffffff;
        color: #334155;
        font-size: 14px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 3px 0 #cbd5e1;
        transition: transform 0.1s ease, background 0.15s ease;
      }

      .sm-btn-secondary:hover {
        background: #f8fafc;
      }

      .sm-btn-secondary:active {
        transform: translateY(1px);
        box-shadow: 0 2px 0 #cbd5e1;
      }

      .sm-btn-secondary.copied {
        border-color: #10b981;
        background: #ecfdf5;
        color: #047857;
      }

      @media (max-width: 520px) {
        .sm-brand-text {
          display: none;
        }
        .sm-hud {
          padding: 6px 8px;
          gap: 6px;
        }
        .sm-stat-pill {
          min-width: 60px;
          padding: 2px 8px;
        }
        .sm-stat-val {
          font-size: 14px;
        }
        .sm-evo-item img {
          width: 19px;
          height: 19px;
        }
        .sm-evo-arrow {
          font-size: 8px;
        }
      }
    `;
    document.head.appendChild(styleEl);
  }

  // ミニアイコンを事前生成
  const slimeIcons = SLIMES.map((s) => createSlimeIconDataUrl(s.level, 48));

  // DOM構築
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'sm-root';

  const seasonInfo = scoreApi.getSeasonInfo ? scoreApi.getSeasonInfo() : { label: '今月' };
  const initialBest = Number(scoreApi.getBest ? scoreApi.getBest(GAME_ID) : 0) || 0;

  root.innerHTML = `
    <div class="sm-hud">
      <div class="sm-hud-left">
        ${onExit ? '<button type="button" class="sm-icon-btn sm-exit-btn" title="ポータルへ戻る">←</button>' : ''}
        <div class="sm-brand">
          <span class="sm-brand-emoji">🍉</span>
          <span class="sm-brand-text">フルーツ合体</span>
        </div>
        <div class="sm-stat-pill score">
          <span class="sm-stat-label">SCORE</span>
          <span class="sm-stat-val sm-score-val">0</span>
        </div>
        <div class="sm-stat-pill">
          <span class="sm-stat-label">BEST (${seasonInfo.label || '今月'})</span>
          <span class="sm-stat-val sm-best-val">${initialBest.toLocaleString()}</span>
        </div>
      </div>
      <div class="sm-hud-right">
        <div class="sm-next-pill" title="次に出てくるフルーツ">
          <span class="sm-next-label">NEXT</span>
          <img class="sm-next-img" alt="次のフルーツ" src="${slimeIcons[0]}" />
        </div>
        <button type="button" class="sm-icon-btn sm-mute-btn" title="音ON/OFF">${sound.isMuted() ? '🔇' : '🔊'}</button>
        <button type="button" class="sm-icon-btn sm-restart-btn" title="はじめから">↻</button>
      </div>
    </div>

    <div class="sm-evo-bar" aria-label="フルーツ進化表">
      ${SLIMES.map((s, idx) => `
        <div class="sm-evo-item" data-level="${s.level}" title="Lv.${s.level} ${s.name}">
          <img src="${slimeIcons[idx]}" alt="${s.name}" />
        </div>
        ${idx < SLIMES.length - 1 ? '<span class="sm-evo-arrow">›</span>' : ''}
      `).join('')}
    </div>

    <div class="sm-stage-wrap">
      <canvas class="sm-canvas"></canvas>
      <div class="sm-combo-pill">2 COMBO!</div>
    </div>

    <div class="sm-footer"></div>

    <div class="sm-overlay sm-start-overlay show">
      <div class="sm-card">
        <div class="sm-card-badge">フルーツ物理パズル</div>
        <h2 class="sm-card-title">フルーツ合体！スイカドロップ</h2>
        <p class="sm-card-desc">同じフルーツをぶつけて大きく進化させよう！</p>
        <div class="sm-parade">
          <img src="${slimeIcons[0]}" alt="さくらんぼ" />
          <img src="${slimeIcons[3]}" alt="みかん" />
          <img src="${slimeIcons[5]}" alt="りんご" />
          <img src="${slimeIcons[8]}" alt="メロン" />
          <img src="${slimeIcons[9]}" alt="スイカ" />
        </div>
        <div class="sm-rules">
          <div>🍒 同じフルーツ同士がぶつかるとポンッと合体して進化！</div>
          <div>⏱️ <b>6秒</b>たつと自動で落下！リズムよく落としていこう</div>
          <div>🍉 10段階目の大きな<b>スイカ</b>誕生を目指そう！</div>
          <div>⚠️ 上の点線ラインを一定時間こえるとゲームオーバー</div>
        </div>
        <div class="sm-btn-stack">
          <button type="button" class="sm-btn-primary sm-start-btn">ゲームスタート！</button>
        </div>
      </div>
    </div>

    <div class="sm-overlay sm-over-overlay">
      <div class="sm-card">
        <div class="sm-card-badge">GAME OVER</div>
        <h2 class="sm-card-title">おつかれさま！</h2>
        <div class="sm-result-score-box">
          <div class="sm-result-score-label">FINAL SCORE</div>
          <div class="sm-result-score-val sm-res-score">0</div>
          <div class="sm-new-record sm-res-new" style="display:none;">🎉 今月の新記録！</div>
        </div>
        <div class="sm-result-grid">
          <div class="sm-result-cell">
            <span class="sm-result-cell-label">ランク</span>
            <span class="sm-result-cell-val sm-res-rank"></span>
          </div>
          <div class="sm-result-cell">
            <span class="sm-result-cell-label">最高進化</span>
            <span class="sm-result-cell-val sm-res-max-slime"></span>
          </div>
          <div class="sm-result-cell">
            <span class="sm-result-cell-label">最大コンボ</span>
            <span class="sm-result-cell-val sm-res-combo">0 連鎖</span>
          </div>
          <div class="sm-result-cell">
            <span class="sm-result-cell-label">合体回数</span>
            <span class="sm-result-cell-val sm-res-merges">0 回</span>
          </div>
        </div>
        <div class="sm-btn-stack">
          <button type="button" class="sm-btn-primary sm-retry-btn">もう一回あそぶ！</button>
          <button type="button" class="sm-btn-secondary sm-share-btn">📋 Discord用に結果をコピー</button>
        </div>
      </div>
    </div>
  `;

  container.appendChild(root);

  // DOM参照
  const canvas = root.querySelector('.sm-canvas');
  const g = canvas.getContext('2d');
  const stageWrap = root.querySelector('.sm-stage-wrap');
  const scoreEl = root.querySelector('.sm-score-val');
  const bestEl = root.querySelector('.sm-best-val');
  const nextImgEl = root.querySelector('.sm-next-img');
  const comboPillEl = root.querySelector('.sm-combo-pill');
  const footerEl = root.querySelector('.sm-footer');
  const muteBtn = root.querySelector('.sm-mute-btn');
  const restartBtn = root.querySelector('.sm-restart-btn');
  const exitBtn = root.querySelector('.sm-exit-btn');
  const startOverlay = root.querySelector('.sm-start-overlay');
  const overOverlay = root.querySelector('.sm-over-overlay');
  const startBtn = root.querySelector('.sm-start-btn');
  const retryBtn = root.querySelector('.sm-retry-btn');
  const shareBtn = root.querySelector('.sm-share-btn');
  const resScoreEl = root.querySelector('.sm-res-score');
  const resNewEl = root.querySelector('.sm-res-new');
  const resRankEl = root.querySelector('.sm-res-rank');
  const resMaxSlimeEl = root.querySelector('.sm-res-max-slime');
  const resComboEl = root.querySelector('.sm-res-combo');
  const resMergesEl = root.querySelector('.sm-res-merges');
  const evoItems = Array.from(root.querySelectorAll('.sm-evo-item'));

  // ============================================================================
  // ゲーム状態
  // ============================================================================
  let phase = 'title'; // 'title' | 'playing' | 'gameover'
  let bodies = [];
  let particles = [];
  let rings = [];
  let floats = [];
  let nextId = 1;

  let score = 0;
  let displayScore = 0;
  let bestScore = initialBest;
  let maxLevelReached = 1;
  let totalMerges = 0;
  let dropCount = 0;

  let currentLevel = 1;
  let nextLevel = 2;
  let aimX = STAGE_W * 0.5;
  let dropCooldown = 0;
  let autoDropTimer = AUTO_DROP_TIME;

  let comboCount = 0;
  let maxCombo = 0;
  let comboTimer = 0;

  let dangerTimer = 0;
  let isDanger = false;
  let shakeTime = 0;
  let shakePower = 0;
  let elapsed = 0;

  // 入力状態
  let activePointerId = null;
  let pointerIsDown = false;
  const keys = { left: false, right: false, shift: false };

  // レイアウト / DPR
  let canvasScale = 1;
  let canvasDpr = 1;

  function updateFooterHint(mode) {
    if (mode === 'touch') {
      footerEl.textContent = '👆 指で左右にドラッグして狙う → 指をはなしてドロップ！';
    } else {
      footerEl.textContent = '🖱️ マウスで狙ってクリック ／ ⌨️ ← → キーで移動・Spaceでドロップ';
    }
  }
  updateFooterHint(inputApi.getMode());
  const unsubInputMode = inputApi.onModeChange(updateFooterHint);

  function resizeCanvas() {
    const rect = stageWrap.getBoundingClientRect();
    const availW = Math.max(220, rect.width - 12);
    const availH = Math.max(280, rect.height - 8);
    const scale = Math.min(availW / STAGE_W, availH / STAGE_H);
    canvasScale = Math.max(0.4, scale);
    canvasDpr = Math.min(window.devicePixelRatio || 1, 2);

    const cssW = Math.floor(STAGE_W * canvasScale);
    const cssH = Math.floor(STAGE_H * canvasScale);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.width = Math.round(cssW * canvasDpr);
    canvas.height = Math.round(cssH * canvasDpr);
  }

  const ro = new ResizeObserver(resizeCanvas);
  ro.observe(stageWrap);
  resizeCanvas();

  function updateEvoBar() {
    for (const el of evoItems) {
      const lv = Number(el.dataset.level);
      el.classList.toggle('reached', lv <= maxLevelReached);
      el.classList.toggle('latest', lv === maxLevelReached);
    }
  }

  function updateNextPreview() {
    nextImgEl.src = slimeIcons[nextLevel - 1] || slimeIcons[0];
  }

  function clampAimX(x, level) {
    const r = SLIMES[level - 1].r;
    return clamp(x, BOX_LEFT + r + 3, BOX_RIGHT - r - 3);
  }

  function spawnParticles(x, y, color, colorLight, count = 14, power = 1) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + rand(-0.25, 0.25);
      const spd = rand(70, 220) * power;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - rand(20, 70),
        r: rand(3, 7.5) * Math.min(1.4, power),
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? colorLight : color,
        life: rand(0.38, 0.72),
        maxLife: 0.72,
      });
    }
  }

  function spawnRing(x, y, r, color) {
    rings.push({
      x,
      y,
      r: r * 0.7,
      maxR: r * 2.15,
      color,
      life: 0.34,
      maxLife: 0.34,
    });
  }

  function spawnFloat(x, y, text, color = '#059669', size = 18) {
    floats.push({
      x,
      y,
      vy: -58,
      text,
      color,
      size,
      life: 0.9,
      maxLife: 0.9,
    });
  }

  function triggerShake(power, duration = 0.14) {
    shakePower = Math.max(shakePower, power);
    shakeTime = Math.max(shakeTime, duration);
  }

  function resetGame() {
    bodies = [];
    particles = [];
    rings = [];
    floats = [];
    nextId = 1;

    score = 0;
    displayScore = 0;
    maxLevelReached = 1;
    totalMerges = 0;
    dropCount = 0;

    currentLevel = pickSpawnLevel(0);
    nextLevel = pickSpawnLevel(1);
    aimX = STAGE_W * 0.5;
    dropCooldown = 0.1;
    autoDropTimer = AUTO_DROP_TIME;

    comboCount = 0;
    maxCombo = 0;
    comboTimer = 0;
    dangerTimer = 0;
    isDanger = false;
    shakeTime = 0;
    shakePower = 0;

    scoreEl.textContent = '0';
    comboPillEl.classList.remove('show');
    shareBtn.classList.remove('copied');
    shareBtn.textContent = '📋 Discord用に結果をコピー';

    updateEvoBar();
    updateNextPreview();
  }

  function startGame() {
    resetGame();
    phase = 'playing';
    startOverlay.classList.remove('show');
    overOverlay.classList.remove('show');
    sound.play('click');
  }

  function endGame() {
    if (phase === 'gameover') return;
    phase = 'gameover';
    sound.play('lose');

    const res = scoreApi.submit ? scoreApi.submit(GAME_ID, score) : { isNewRecord: false, best: score };
    if (res && typeof res.best === 'number') {
      bestScore = Math.max(bestScore, res.best);
      bestEl.textContent = bestScore.toLocaleString();
    }

    const rank = getRank(score, maxLevelReached);
    const maxSlime = SLIMES[maxLevelReached - 1];

    resScoreEl.textContent = score.toLocaleString();
    resNewEl.style.display = res && res.isNewRecord && score > 0 ? 'inline-block' : 'none';
    resRankEl.innerHTML = `<span class="sm-rank-chip" style="color:${rank.color};background:${rank.bg}">${rank.grade} ${rank.label}</span>`;
    resMaxSlimeEl.innerHTML = `<img src="${slimeIcons[maxLevelReached - 1]}" alt="" style="width:22px;height:22px;" /> ${maxSlime.name}`;
    resComboEl.textContent = `${maxCombo} 連鎖`;
    resMergesEl.textContent = `${totalMerges} 回`;

    overOverlay.classList.add('show');
  }

  function createBody(x, y, level, vx = 0, vy = 0, isMerge = false) {
    const def = SLIMES[level - 1];
    return {
      id: nextId++,
      level,
      x,
      y,
      vx,
      vy,
      r: def.r,
      mass: def.r * def.r,
      angle: rand(-0.18, 0.18),
      angVel: rand(-0.4, 0.4),
      sx: isMerge ? 1.28 : 1.06,
      sy: isMerge ? 0.74 : 0.94,
      svx: 0,
      svy: 0,
      age: 0,
      merged: false,
      blinkTimer: rand(1.8, 5.2),
      blinking: 0,
    };
  }

  function dropCurrentSlime() {
    if (phase !== 'playing' || dropCooldown > 0) return;

    const lv = currentLevel;
    const x = clampAimX(aimX, lv);
    const body = createBody(x, SPAWN_Y, lv, rand(-8, 8), 45, false);
    bodies.push(body);

    dropCount++;
    dropCooldown = DROP_COOLDOWN;
    autoDropTimer = AUTO_DROP_TIME;
    if (lv > maxLevelReached) {
      maxLevelReached = lv;
      updateEvoBar();
    }

    currentLevel = nextLevel;
    nextLevel = pickSpawnLevel(dropCount + 1);
    aimX = clampAimX(aimX, currentLevel);
    updateNextPreview();

    sound.play('drop');
  }

  // ============================================================================
  // 物理＆合体ステップ
  // ============================================================================
  function stepPhysics(dt) {
    const subDt = dt / SUBSTEPS;

    for (let step = 0; step < SUBSTEPS; step++) {
      // 1. 積分（重力＆速度減衰）
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        b.age += subDt;
        b.vy += GRAVITY * subDt;
        b.vx *= Math.pow(LINEAR_DAMPING, subDt * 60);
        b.vy *= Math.pow(LINEAR_DAMPING, subDt * 60);
        b.angVel *= Math.pow(ANGULAR_DAMPING, subDt * 60);
        // ほぼ静止しているときは微小振動による回転をピタッと止める
        if (Math.abs(b.vx) < 10 && Math.abs(b.vy) < 10 && Math.abs(b.angVel) < 0.35) {
          b.angVel = 0;
        }
        b.angVel = clamp(b.angVel, -MAX_ANG_VEL, MAX_ANG_VEL);

        b.x += b.vx * subDt;
        b.y += b.vy * subDt;
        b.angle += b.angVel * subDt;
      }

      // 2. 合体検出＋円同士の衝突応答
      const merges = [];
      for (let iter = 0; iter < SOLVER_ITERS; iter++) {
        // 壁・床との衝突
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          if (b.x - b.r < BOX_LEFT) {
            b.x = BOX_LEFT + b.r;
            if (b.vx < 0) {
              b.vx = -b.vx * WALL_RESTITUTION;
              if (iter === 0 && Math.abs(b.vy) > 45) {
                b.angVel = clamp(b.angVel - b.vy * 0.001, -MAX_ANG_VEL, MAX_ANG_VEL);
              }
            }
          } else if (b.x + b.r > BOX_RIGHT) {
            b.x = BOX_RIGHT - b.r;
            if (b.vx > 0) {
              b.vx = -b.vx * WALL_RESTITUTION;
              if (iter === 0 && Math.abs(b.vy) > 45) {
                b.angVel = clamp(b.angVel + b.vy * 0.001, -MAX_ANG_VEL, MAX_ANG_VEL);
              }
            }
          }

          if (b.y + b.r > BOX_BOTTOM) {
            const impact = b.vy;
            b.y = BOX_BOTTOM - b.r;
            if (b.vy > 0) {
              b.vy = -b.vy * RESTITUTION;
              b.vx *= 1 - FRICTION * 0.35;
              if (Math.abs(b.vx) > 8) {
                b.angVel = clamp(b.vx / b.r, -MAX_ANG_VEL, MAX_ANG_VEL);
              } else {
                b.angVel *= 0.8;
              }
              if (iter === 0 && impact > 260) {
                const squish = Math.min(0.22, impact * 0.00028);
                b.sx = 1 + squish;
                b.sy = 1 - squish;
              }
            }
          }
        }

        // 円同士の衝突
        for (let i = 0; i < bodies.length; i++) {
          const a = bodies[i];
          if (a.merged) continue;
          for (let j = i + 1; j < bodies.length; j++) {
            const b = bodies[j];
            if (b.merged) continue;

            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minDist = a.r + b.r;
            const distSq = dx * dx + dy * dy;

            if (distSq < minDist * minDist) {
              // 同じレベルなら合体キューへ（最初の反復で判定）
              if (a.level === b.level) {
                a.merged = true;
                b.merged = true;
                merges.push([a, b]);
                continue;
              }

              const dist = Math.sqrt(distSq) || 0.0001;
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = minDist - dist;

              // 質量比による位置補正
              const invMa = 1 / a.mass;
              const invMb = 1 / b.mass;
              const invSum = invMa + invMb;
              const corr = (overlap * 0.86) / invSum;

              a.x -= nx * corr * invMa;
              a.y -= ny * corr * invMa;
              b.x += nx * corr * invMb;
              b.y += ny * corr * invMb;

              // 法線方向の速度インパルス
              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const velAlongNormal = rvx * nx + rvy * ny;

              if (velAlongNormal < 0) {
                const jImp = (-(1 + RESTITUTION) * velAlongNormal) / invSum;
                const ix = jImp * nx;
                const iy = jImp * ny;

                a.vx -= ix * invMa;
                a.vy -= iy * invMa;
                b.vx += ix * invMb;
                b.vy += iy * invMb;

                // 接線摩擦＆転がり
                const tx = -ny;
                const ty = nx;
                const velAlongTangent = rvx * tx + rvy * ty;
                const jt = (-velAlongTangent * FRICTION) / invSum;

                a.vx -= jt * tx * invMa;
                a.vy -= jt * ty * invMa;
                b.vx += jt * tx * invMb;
                b.vy += jt * ty * invMb;

                if (iter === 0 && Math.abs(velAlongTangent) > 28) {
                  a.angVel = clamp(a.angVel - (velAlongTangent * 0.015) / Math.max(16, a.r), -MAX_ANG_VEL, MAX_ANG_VEL);
                  b.angVel = clamp(b.angVel + (velAlongTangent * 0.015) / Math.max(16, b.r), -MAX_ANG_VEL, MAX_ANG_VEL);
                }

                // ぷるん揺れ
                if (iter === 0 && -velAlongNormal > 220) {
                  const sq = Math.min(0.16, -velAlongNormal * 0.00022);
                  a.sx = 1 + sq;
                  a.sy = 1 - sq;
                  b.sx = 1 + sq;
                  b.sy = 1 - sq;
                }
              }
            }
          }
        }
      }

      // 3. 合体実行
      if (merges.length > 0) {
        bodies = bodies.filter((b) => !b.merged);
        for (const [a, b] of merges) {
          handleMerge(a, b);
        }
      }
    }
  }

  function handleMerge(a, b) {
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    const lv = a.level;

    totalMerges++;
    if (comboTimer > 0) {
      comboCount++;
    } else {
      comboCount = 1;
    }
    comboTimer = COMBO_WINDOW;
    if (comboCount > maxCombo) maxCombo = comboCount;

    if (comboCount >= 2) {
      comboPillEl.textContent = `${comboCount} COMBO! ×${(1 + (comboCount - 1) * 0.5).toFixed(1)}`;
      comboPillEl.classList.add('show');
    }

    const mult = 1 + (comboCount - 1) * 0.5;

    if (lv >= SLIMES.length) {
      // 👑 キングスライム同士のビッグバン合体！
      const pts = Math.round(3000 * mult);
      score += pts;
      spawnParticles(mx, my, '#fbbf24', '#fef08a', 34, 1.5);
      spawnParticles(mx, my, '#f472b6', '#7dd3fc', 24, 1.3);
      spawnRing(mx, my, SLIMES[9].r, '#f59e0b');
      spawnFloat(mx, my - 12, `👑 BIG BANG +${pts}!`, '#d97706', 22);
      triggerShake(7, 0.28);
      sound.play('fanfare');
      return;
    }

    const nextLv = lv + 1;
    const nextDef = SLIMES[nextLv - 1];
    const pts = Math.round(nextDef.score * mult);
    score += pts;

    const clampedX = clamp(mx, BOX_LEFT + nextDef.r + 2, BOX_RIGHT - nextDef.r - 2);
    const clampedY = Math.min(my, BOX_BOTTOM - nextDef.r - 1);
    const mergedBody = createBody(
      clampedX,
      clampedY,
      nextLv,
      (a.vx + b.vx) * 0.25,
      Math.min(-60, (a.vy + b.vy) * 0.25 - 45),
      true
    );
    bodies.push(mergedBody);

    // 周囲のスライムに軽いポップ衝撃波
    const shockR = nextDef.r * 2.4;
    for (const other of bodies) {
      if (other.id === mergedBody.id) continue;
      const dx = other.x - clampedX;
      const dy = other.y - clampedY;
      const d = Math.hypot(dx, dy);
      if (d > 0.1 && d < shockR) {
        const force = (1 - d / shockR) * (85 + nextLv * 12);
        other.vx += (dx / d) * force;
        other.vy += (dy / d) * force - 25;
      }
    }

    // 演出
    spawnParticles(clampedX, clampedY, nextDef.fill, nextDef.fillLight, 10 + nextLv * 2, 0.8 + nextLv * 0.08);
    spawnRing(clampedX, clampedY, nextDef.r, nextDef.fillDeep);

    const label = comboCount >= 2 ? `+${pts} (${comboCount}連鎖!)` : `+${pts}`;
    spawnFloat(clampedX, clampedY - nextDef.r * 0.5, label, nextDef.stroke, comboCount >= 2 ? 19 : 16);

    const isNewTier = nextLv > maxLevelReached;
    if (isNewTier) {
      maxLevelReached = nextLv;
      updateEvoBar();
    }

    if (nextLv === 10) {
      spawnFloat(clampedX, clampedY - nextDef.r - 16, '🍉 スイカ誕生！', '#15803d', 21);
      triggerShake(6.5, 0.26);
      sound.play('fanfare');
    } else if (isNewTier && nextLv >= 6) {
      triggerShake(4, 0.18);
      sound.play('fanfare');
    } else if (comboCount >= 2 || nextLv >= 6) {
      triggerShake(3 + Math.min(3, comboCount * 0.6), 0.14);
      sound.play('powerup');
    } else {
      triggerShake(1.6, 0.08);
      sound.play('hit');
    }
  }

  // ============================================================================
  // 更新ループ
  // ============================================================================
  function update(dt) {
    elapsed += dt;

    // キーボード移動
    if (phase === 'playing') {
      const moveSpeed = keys.shift ? 150 : 320;
      if (keys.left) aimX = clampAimX(aimX - moveSpeed * dt, currentLevel);
      if (keys.right) aimX = clampAimX(aimX + moveSpeed * dt, currentLevel);
    }

    if (dropCooldown > 0) {
      dropCooldown = Math.max(0, dropCooldown - dt);
    } else if (phase === 'playing') {
      // 時間切れオートドロップ
      autoDropTimer -= dt;
      if (autoDropTimer <= 0) {
        dropCurrentSlime();
      }
    }

    if (comboTimer > 0) {
      comboTimer = Math.max(0, comboTimer - dt);
      if (comboTimer === 0) {
        comboCount = 0;
        comboPillEl.classList.remove('show');
      }
    }

    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      if (shakeTime === 0) shakePower = 0;
    }

    if (phase === 'playing') {
      stepPhysics(dt);

      // 危険ライン判定（生成後0.95秒以上経過したスライムの上端）
      let anyOver = false;
      for (const b of bodies) {
        if (b.age > 0.95 && b.y - b.r < DANGER_Y) {
          anyOver = true;
          break;
        }
      }
      isDanger = anyOver;
      if (anyOver) {
        dangerTimer += dt;
        if (dangerTimer >= DANGER_LIMIT) {
          endGame();
        }
      } else {
        dangerTimer = Math.max(0, dangerTimer - dt * 2.2);
      }
    }

    // スライムのぷるぷるバネ＆まばたき更新
    for (const b of bodies) {
      const k = 180;
      const damp = 12;
      b.svx += ((1 - b.sx) * k - b.svx * damp) * dt;
      b.svy += ((1 - b.sy) * k - b.svy * damp) * dt;
      b.sx = clamp(b.sx + b.svx * dt, 0.72, 1.32);
      b.sy = clamp(b.sy + b.svy * dt, 0.72, 1.32);

      b.blinkTimer -= dt;
      if (b.blinkTimer <= 0) {
        b.blinking = 0.13;
        b.blinkTimer = rand(2.4, 5.6);
      }
      if (b.blinking > 0) {
        b.blinking = Math.max(0, b.blinking - dt);
      }
    }

    // パーティクル更新
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += 420 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // 波紋リング更新
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        rings.splice(i, 1);
        continue;
      }
      const t = 1 - r.life / r.maxLife;
      r.currR = r.r + (r.maxR - r.r) * (1 - Math.pow(1 - t, 3));
    }

    // フローティングスコア更新
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i];
      f.life -= dt;
      if (f.life <= 0) {
        floats.splice(i, 1);
        continue;
      }
      f.y += f.vy * dt;
      f.vy *= 0.94;
    }

    // スコア表示の滑らかカウントアップ
    if (displayScore < score) {
      displayScore = Math.min(score, displayScore + Math.max(1, Math.ceil((score - displayScore) * 0.25)));
      scoreEl.textContent = displayScore.toLocaleString();
      if (displayScore > bestScore) {
        bestScore = displayScore;
        bestEl.textContent = bestScore.toLocaleString();
      }
    }
  }

  // ============================================================================
  // 描画ループ
  // ============================================================================
  function render() {
    g.save();
    g.setTransform(canvasDpr * canvasScale, 0, 0, canvasDpr * canvasScale, 0, 0);
    g.clearRect(0, 0, STAGE_W, STAGE_H);

    // 軽い画面シェイク
    if (shakeTime > 0 && shakePower > 0) {
      const sx = (Math.random() - 0.5) * shakePower * 2;
      const sy = (Math.random() - 0.5) * shakePower * 2;
      g.translate(sx, sy);
    }

    // 1. 落下ボックス背景（クリーンなアクリルガラス＋メープル木目風フレーム）
    drawContainerBack(g);

    // 2. 狙いガイド線＆待機フルーツ（オートドロップ残り時間ゲージ付き）
    if (phase === 'playing' && dropCooldown <= 0) {
      const def = SLIMES[currentLevel - 1];
      const gx = clampAimX(aimX, currentLevel);
      const timerRatio = clamp(autoDropTimer / AUTO_DROP_TIME, 0, 1);
      const isUrgent = autoDropTimer <= 1.8;

      // ガイド線
      g.save();
      g.beginPath();
      g.setLineDash([6, 7]);
      g.moveTo(gx, SPAWN_Y + def.r);
      g.lineTo(gx, BOX_BOTTOM - 2);
      g.strokeStyle = isUrgent ? 'rgba(239, 68, 68, 0.45)' : 'rgba(16, 185, 129, 0.35)';
      g.lineWidth = 2.5;
      g.stroke();
      g.setLineDash([]);

      // ガイド上部のオートドロップ残り時間ゲージ
      const barW = 48;
      const barH = 12;
      const barX = gx - barW * 0.5;
      const barY = 7;
      g.fillStyle = 'rgba(255, 255, 255, 0.92)';
      g.strokeStyle = isUrgent ? '#fca5a5' : '#a7f3d0';
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(barX, barY, barW, barH, 6);
      g.fill();
      g.stroke();

      const fillW = Math.max(0, (barW - 4) * timerRatio);
      if (fillW > 0.5) {
        g.fillStyle = timerRatio <= 0.3 ? '#ef4444' : timerRatio <= 0.55 ? '#f59e0b' : '#10b981';
        g.beginPath();
        g.roundRect(barX + 2, barY + 2, fillW, barH - 4, 4);
        g.fill();
      }
      g.restore();

      // 待機中フルーツ（残り時間が少ないときは小刻みに揺れてお知らせ）
      const bob = Math.sin(elapsed * 4.5) * 2.2;
      const wobbleX = isUrgent ? Math.sin(elapsed * 36) * 2.2 : 0;
      drawSlime(g, gx + wobbleX, SPAWN_Y + bob, def.r, currentLevel, 0, 1, 1, false, 1);
    }

    // 3. 危険ライン（点線＋警告点滅）
    drawDangerLine(g);

    // 4. ボックス内の全スライム描画
    for (const b of bodies) {
      drawSlime(g, b.x, b.y, b.r, b.level, b.angle, b.sx, b.sy, b.blinking > 0, 1);
    }

    // 5. 波紋リング＆パーティクル
    for (const r of rings) {
      const a = r.life / r.maxLife;
      g.save();
      g.globalAlpha = a * 0.7;
      g.beginPath();
      g.arc(r.x, r.y, r.currR || r.r, 0, Math.PI * 2);
      g.strokeStyle = r.color;
      g.lineWidth = 3.5 * a + 1;
      g.stroke();
      g.restore();
    }

    for (const p of particles) {
      const a = Math.min(1, p.life / (p.maxLife * 0.6));
      g.save();
      g.globalAlpha = a;
      g.fillStyle = p.color;
      g.beginPath();
      g.arc(p.x, p.y, p.r * (0.4 + 0.6 * a), 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // 6. ボックス前面の木枠（スライムの手前に被せて立体感）
    drawContainerFront(g);

    // 7. フローティングスコアテキスト
    for (const f of floats) {
      const a = Math.min(1, f.life / (f.maxLife * 0.45));
      g.save();
      g.globalAlpha = a;
      g.font = `900 ${f.size}px 'Hiragino Maru Gothic ProN', system-ui, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = 4;
      g.strokeStyle = '#ffffff';
      g.strokeText(f.text, f.x, f.y);
      g.fillStyle = f.color;
      g.fillText(f.text, f.x, f.y);
      g.restore();
    }

    g.restore();
  }

  function drawContainerBack(g) {
    // 外側の柔らかい影
    g.save();
    g.fillStyle = 'rgba(15, 23, 42, 0.06)';
    g.beginPath();
    g.roundRect(BOX_X - 8, BOX_Y + 4, BOX_W + 16, BOX_H + 14, [8, 8, 22, 22]);
    g.fill();

    // アクリルガラス内部
    const bgGrad = g.createLinearGradient(0, BOX_Y, 0, BOX_BOTTOM);
    bgGrad.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
    bgGrad.addColorStop(1, 'rgba(240, 253, 250, 0.94)');
    g.fillStyle = bgGrad;
    g.beginPath();
    g.roundRect(BOX_X, BOX_Y, BOX_W, BOX_H, [4, 4, 16, 16]);
    g.fill();

    // さわやか方眼ドット模様（控えめ）
    g.fillStyle = 'rgba(16, 185, 129, 0.09)';
    for (let x = BOX_X + 24; x < BOX_RIGHT - 10; x += 36) {
      for (let y = BOX_Y + 28; y < BOX_BOTTOM - 16; y += 36) {
        g.beginPath();
        g.arc(x, y, 2, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
  }

  function drawContainerFront(g) {
    // 温かみのあるメープル木目風コの字フレーム
    const frameW = 10;
    const woodGrad = g.createLinearGradient(BOX_X - frameW, 0, BOX_RIGHT + frameW, 0);
    woodGrad.addColorStop(0, '#f3c68f');
    woodGrad.addColorStop(0.5, '#f8d7a8');
    woodGrad.addColorStop(1, '#e8b476');

    g.save();
    g.lineWidth = frameW;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.strokeStyle = woodGrad;

    g.beginPath();
    g.moveTo(BOX_X - frameW * 0.5, BOX_Y);
    g.lineTo(BOX_X - frameW * 0.5, BOX_BOTTOM - 10);
    g.quadraticCurveTo(BOX_X - frameW * 0.5, BOX_BOTTOM + frameW * 0.5, BOX_X + 12, BOX_BOTTOM + frameW * 0.5);
    g.lineTo(BOX_RIGHT - 12, BOX_BOTTOM + frameW * 0.5);
    g.quadraticCurveTo(BOX_RIGHT + frameW * 0.5, BOX_BOTTOM + frameW * 0.5, BOX_RIGHT + frameW * 0.5, BOX_BOTTOM - 10);
    g.lineTo(BOX_RIGHT + frameW * 0.5, BOX_Y);
    g.stroke();

    // 木枠の繊細な縁取り
    g.lineWidth = 2;
    g.strokeStyle = '#d49a5a';
    g.stroke();

    // アクリルの斜め光沢反射
    g.fillStyle = 'rgba(255, 255, 255, 0.25)';
    g.beginPath();
    g.moveTo(BOX_X + 6, BOX_Y + 12);
    g.lineTo(BOX_X + 20, BOX_Y + 12);
    g.lineTo(BOX_X + 12, BOX_BOTTOM - 22);
    g.lineTo(BOX_X + 4, BOX_BOTTOM - 22);
    g.closePath();
    g.fill();
    g.restore();
  }

  function drawDangerLine(g) {
    const ratio = clamp(dangerTimer / DANGER_LIMIT, 0, 1);
    const pulse = isDanger ? 0.55 + 0.45 * Math.sin(elapsed * 14) : 0.4;

    g.save();
    g.beginPath();
    g.setLineDash([8, 6]);
    g.moveTo(BOX_LEFT + 6, DANGER_Y);
    g.lineTo(BOX_RIGHT - 6, DANGER_Y);
    g.strokeStyle = isDanger
      ? `rgba(239, 68, 68, ${0.45 + 0.55 * pulse})`
      : 'rgba(244, 63, 94, 0.28)';
    g.lineWidth = isDanger ? 3 : 2;
    g.stroke();
    g.setLineDash([]);

    // 危険時のカウントダウン警告バッジ
    if (ratio > 0.04) {
      const remain = Math.max(0, DANGER_LIMIT - dangerTimer);
      g.fillStyle = `rgba(239, 68, 68, ${0.12 + 0.14 * pulse})`;
      g.fillRect(BOX_LEFT, BOX_Y, BOX_W, DANGER_Y - BOX_Y);

      const badgeW = 132;
      const badgeH = 22;
      const bx = STAGE_W * 0.5 - badgeW * 0.5;
      const by = DANGER_Y - badgeH - 5;
      g.fillStyle = '#ef4444';
      g.beginPath();
      g.roundRect(bx, by, badgeW, badgeH, 11);
      g.fill();

      g.font = '800 11px system-ui, sans-serif';
      g.fillStyle = '#ffffff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(`⚠️ あぶない！ ${remain.toFixed(1)}s`, STAGE_W * 0.5, by + badgeH * 0.5 + 0.5);
    }
    g.restore();
  }

  // ============================================================================
  // メインループ
  // ============================================================================
  let rafId = 0;
  let lastTime = performance.now();

  function loop(now) {
    const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);

  // ============================================================================
  // 入力ハンドラ（Pointer Events + Keyboard）
  // ============================================================================
  function clientXToStageX(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return STAGE_W * 0.5;
    return ((clientX - rect.left) / rect.width) * STAGE_W;
  }

  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (phase !== 'playing') return;
      e.preventDefault();
      activePointerId = e.pointerId;
      pointerIsDown = true;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      aimX = clampAimX(clientXToStageX(e.clientX), currentLevel);
    },
    { signal }
  );

  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (phase !== 'playing') return;
      if (e.pointerType === 'touch' && !pointerIsDown) return;
      if (pointerIsDown && activePointerId !== null && e.pointerId !== activePointerId) return;
      aimX = clampAimX(clientXToStageX(e.clientX), currentLevel);
    },
    { signal }
  );

  canvas.addEventListener(
    'pointerup',
    (e) => {
      if (phase !== 'playing') return;
      if (!pointerIsDown || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      e.preventDefault();
      aimX = clampAimX(clientXToStageX(e.clientX), currentLevel);
      pointerIsDown = false;
      activePointerId = null;
      dropCurrentSlime();
    },
    { signal }
  );

  canvas.addEventListener(
    'pointercancel',
    () => {
      pointerIsDown = false;
      activePointerId = null;
    },
    { signal }
  );

  window.addEventListener(
    'keydown',
    (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        keys.left = true;
        if (phase === 'playing') e.preventDefault();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        keys.right = true;
        if (phase === 'playing') e.preventDefault();
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        keys.shift = true;
      } else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowDown') {
        if (phase === 'playing') {
          e.preventDefault();
          if (!e.repeat) dropCurrentSlime();
        } else if ((phase === 'title' || phase === 'gameover') && !e.repeat) {
          e.preventDefault();
          startGame();
        }
      }
    },
    { signal }
  );

  window.addEventListener(
    'keyup',
    (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
      else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') keys.shift = false;
    },
    { signal }
  );

  // ボタンハンドラ
  startBtn.addEventListener('click', startGame, { signal });
  retryBtn.addEventListener('click', startGame, { signal });
  restartBtn.addEventListener(
    'click',
    () => {
      startGame();
    },
    { signal }
  );

  muteBtn.addEventListener(
    'click',
    () => {
      const muted = sound.toggleMute();
      muteBtn.textContent = muted ? '🔇' : '🔊';
      if (!muted) sound.play('click');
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

  shareBtn.addEventListener(
    'click',
    async () => {
      sound.play('click');
      const rank = getRank(score, maxLevelReached);
      const maxSlime = SLIMES[maxLevelReached - 1];
      const ok = await shareApi.copyResult({
        gameTitle: meta.title,
        scoreText: `${score.toLocaleString()} pts`,
        rank: `${rank.grade} (${rank.label})`,
        extra: `最高進化: ${maxSlime.emoji}${maxSlime.name} / 最大${maxCombo}連鎖`,
      });
      if (ok) {
        shareBtn.classList.add('copied');
        shareBtn.textContent = '✅ コピーしました！Discordに貼り付けよう';
      } else {
        shareBtn.textContent = '⚠️ コピーできませんでした';
      }
    },
    { signal }
  );

  // 初期進化表表示
  updateEvoBar();

  // ============================================================================
  // 完全クリーンアップ
  // ============================================================================
  return {
    destroy() {
      cancelAnimationFrame(rafId);
      ac.abort();
      ro.disconnect();
      if (typeof unsubInputMode === 'function') unsubInputMode();
      container.innerHTML = '';
      if (createdStyle && styleEl && styleEl.parentNode) {
        styleEl.parentNode.removeChild(styleEl);
      }
    },
  };
}

export default { meta, mount };
