/**
 * HackerGames 学習ゲーム
 * 『レーザー反射・光学ラボ』
 *
 * 表裏のある片面鏡（90°ずつ回転・4向き）を左パレットからドラッグ＆ドロップ（または選択タップ）で
 * 盤面に配置し、レーザーをゴールへ導く中学理科パズル。
 * 「入射角 ＝ 反射角」「光の直進・独立性」「光の分岐」をリアルタイム光線追跡アニメーションで体感！
 * - 明るく爽やかな理科実験室デザイン（Canvas 2D + ライト＆ポップUI、CSSプレフィックス lol-）
 * - 外部ライブラリ・外部画像ゼロ（100% Vanilla JS + Canvas 2D + Scoped CSS）
 * - 3コース全12ステージ ＋ 全12問マスター ＋ 基本まとめシート
 * - PC（左パレット＋盤面）＆スマホ縦画面（横はみ出しゼロ）両対応
 */

export const meta = {
  id: 'laser-optics-lab',
  title: 'レーザー反射・光学ラボ',
  subtitle: '表裏のある鏡をパレットから配置＆90°回転してレーザーをゴールへ導け！光の反射と直進を体感する理科パズル（全12問）',
  category: 'study',
  grade: ['jhs1', 'jhs2', 'jhs3'],
  playTime: 'short',
  tags: ['理科', '光の反射', 'パズル', '物理', '実験'],
  controls: 'パレットからドラッグ（または選択タップ）で配置 / タップで90°回転 / 盤面外へドラッグ・右クリックで回収',
  accent: '#06b6d4',
  emoji: '🔦',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-laser-optics-lab-styles';
export const COLS = 8;
export const ROWS = 6;

const BOARD_W = 640;
const BOARD_H = 420;
const PAD_X = 24;
const PAD_Y = 12;

export const DIR_VEC = {
  E: { dx: 1, dy: 0 },
  W: { dx: -1, dy: 0 },
  N: { dx: 0, dy: -1 },
  S: { dx: 0, dy: 1 },
};

// 分岐プリズム（両面透過・反射ハーフミラー）用
const REFLECT_SLASH = { E: 'N', N: 'E', W: 'S', S: 'W' };      // 「/」
const REFLECT_BACK = { E: 'S', S: 'E', W: 'N', N: 'W' };       // 「\」

/**
 * 表裏のある片面鏡 4向き定義（時計回りに90°ずつ回転: 0 → 1 → 2 → 3 → 0）
 * - normal: 表（光る反射面）が向いている単位方向ベクトル（画面座標: 右+x, 下+y）
 * - reflect: レーザー進行方向（E/W/N/S）→ 反射後の進行方向。未定義方向は裏面（吸収停止）。
 */
export const MIRROR_ORIENTATIONS = [
  {
    ori: 0,
    slash: 'slash',
    normal: { x: -1, y: -1 },
    reflect: { E: 'N', S: 'W' }, // 左→上、上→左（右・下は裏面で停止）
    symbol: '／',
    faceName: '左上',
    title: '／ 左上',
    pairText: '左↔上',
    hintTag: '／（左上）',
  },
  {
    ori: 1,
    slash: 'back',
    normal: { x: 1, y: -1 },
    reflect: { W: 'N', S: 'E' }, // 右→上、上→右（左・下は裏面で停止）
    symbol: '＼',
    faceName: '右上',
    title: '＼ 右上',
    pairText: '右↔上',
    hintTag: '＼（右上）',
  },
  {
    ori: 2,
    slash: 'slash',
    normal: { x: 1, y: 1 },
    reflect: { W: 'S', N: 'E' }, // 右→下、下→右（左・上は裏面で停止）
    symbol: '／',
    faceName: '右下',
    title: '／ 右下',
    pairText: '右↔下',
    hintTag: '／（右下）',
  },
  {
    ori: 3,
    slash: 'back',
    normal: { x: -1, y: 1 },
    reflect: { E: 'S', N: 'W' }, // 左→下、下→左（右・上は裏面で停止）
    symbol: '＼',
    faceName: '左下',
    title: '＼ 左下',
    pairText: '左↔下',
    hintTag: '＼（左下）',
  },
];

export const COURSES = [
  {
    id: 'basic',
    emoji: '🪞',
    name: '光の反射の基本（全4問）',
    desc: '表裏のある鏡をパレットから配置し、90°回転で向きを合わせてゴールへ導こう！',
    badge: '入門〜基礎',
  },
  {
    id: 'split',
    emoji: '💎',
    name: '光の分岐＆クロス（全4問）',
    desc: 'ハーフミラーで光を2方向に分けたり、光どうしを交差させて複数ゴールを同時点灯！',
    badge: '応用実験',
  },
  {
    id: 'master',
    emoji: '🎯',
    name: 'マスター光学パズル（全4問）',
    desc: 'せまいスキマ・リターン反射・トリプルセンサーに挑む本格ひらめきステージ！',
    badge: 'チャレンジ',
  },
  {
    id: 'all',
    emoji: '🏆',
    name: '全12問マスターコース',
    desc: '基本から最終試験まで全12ステージを通して光学博士を目指そう！',
    badge: '総合',
  },
];

export const STAGES = [
  // --- コース1: 光の反射の基本 ---
  {
    id: 'O1',
    course: 'basic',
    badge: '基本 1',
    title: 'はじめての反射',
    mission: '鏡を1枚置いて、レーザーを90°上に曲げて⭐ゴールに当てよう！',
    tip: '⭐の真下（左から5マス目・下から3マス目）に「／（左上）」の鏡を置くと、光る面で上に90°反射するよ！',
    explain: '光はまっすぐ進み、45°の鏡の表（反射面）に当たると「入射角45°＝反射角45°」でちょうど90°向きを変えます！',
    emitter: { c: 0, r: 3, dir: 'E' },
    targets: [{ c: 4, r: 0 }],
    walls: [],
    fixed: [],
    hand: 1,
  },
  {
    id: 'O2',
    course: 'basic',
    badge: '基本 2',
    title: '壁をよけてゴールへ！',
    mission: '黒い壁は光を通さない！鏡2枚で上へ迂回して⭐ゴールに当てよう',
    tip: '壁の手前で「／（左上）」で上に曲げて、⭐と同じ高さで「／（右下）」でもう一度右へ曲げよう！',
    explain: '遮光ブロック（壁）に当たった光は止まります。鏡の表向きをそろえて2枚組み合わせれば障害物を迂回できます！',
    emitter: { c: 0, r: 4, dir: 'E' },
    targets: [{ c: 6, r: 1 }],
    walls: [{ c: 3, r: 4 }, { c: 3, r: 3 }, { c: 3, r: 2 }],
    fixed: [],
    hand: 2,
  },
  {
    id: 'O3',
    course: 'basic',
    badge: '基本 3',
    title: 'Z字コースを駆け抜けろ',
    mission: '鏡を2枚使って「右→下→右」のZ字反射で⭐ゴールを照らそう！',
    tip: '壁の手前で「＼（左下）」で下に曲げ、⭐と同じ高さで「＼（右上）」で右へ曲げよう！',
    explain: '「＼（左下）」と「＼（右上）」を向かい合わせに配置すると、光を平行移動（Z字反射）できます！',
    emitter: { c: 0, r: 1, dir: 'E' },
    targets: [{ c: 7, r: 4 }],
    walls: [{ c: 5, r: 1 }, { c: 2, r: 4 }],
    fixed: [],
    hand: 2,
  },
  {
    id: 'O4',
    course: 'basic',
    badge: '基本 4',
    title: 'ぐるっとコの字反射',
    mission: '壁の向こう側にある⭐ゴールへ、鏡3枚でぐるっと回り込もう！',
    tip: '下→右は「＼（右上）」、右→下は「＼（左下）」、下→左は「／（左上）」の3回反射で壁の裏側へ届けよう！',
    explain: '3枚の鏡を表向きにつないでコの字に反射させれば、壁の真裏にも光を届けることができます！',
    emitter: { c: 1, r: 0, dir: 'S' },
    targets: [{ c: 1, r: 5 }],
    walls: [{ c: 1, r: 3 }, { c: 2, r: 3 }, { c: 3, r: 3 }],
    fixed: [],
    hand: 3,
  },

  // --- コース2: 光の分岐＆クロス ---
  {
    id: 'O5',
    course: 'split',
    badge: '分岐 1',
    title: '2つのゴールを同時に照らせ！',
    mission: '💎分岐プリズムで分かれた上の光を、鏡1枚で曲げて2つの⭐を同時点灯させよう！',
    tip: '分岐プリズム（💎）は光をまっすぐ通しながら上にも反射するよ。上に伸びた光を「／（右下）」の鏡で右へ曲げよう！',
    explain: 'ハーフミラー（分岐プリズム）は光の一部を透過し、一部を反射します。これで2か所同時に光を届けられます！',
    emitter: { c: 0, r: 3, dir: 'E' },
    targets: [{ c: 7, r: 3 }, { c: 6, r: 1 }],
    walls: [{ c: 3, r: 0 }],
    fixed: [{ c: 3, r: 3, kind: 'split-slash' }],
    hand: 1,
  },
  {
    id: 'O6',
    course: 'split',
    badge: '分岐 2',
    title: '光のクロス反射！',
    mission: '光どうしはぶつかってもそのまま通り抜ける！2本の光を交差させて2つの⭐へ！',
    tip: '右に進む光を「＼（左下）」で下に曲げ、下に進む光を「＼（右上）」で右に曲げて十字にクロスさせよう！',
    explain: '2本の光は空間で交差してもお互いに邪魔せずまっすぐ通り抜けます（光の独立性）！',
    emitter: { c: 0, r: 2, dir: 'E' },
    targets: [{ c: 5, r: 5 }, { c: 7, r: 4 }],
    walls: [{ c: 7, r: 2 }],
    fixed: [{ c: 2, r: 2, kind: 'split-back' }],
    hand: 2,
  },
  {
    id: 'O7',
    course: 'split',
    badge: '分岐 3',
    title: '光学迷路を突破せよ！',
    mission: '鏡4枚をフル活用して、ジグザグの壁をくぐり抜けて⭐ゴールへ届けよう！',
    tip: '上→右「／（右下）」→ 壁の手前で下「＼（左下）」→ 右「＼（右上）」→ 最後に上「／（左上）」でゴールへ！',
    explain: '長い迷路でも1ステップずつ鏡の表向きと反射方向をたどれば必ずゴールへたどり着けます！',
    emitter: { c: 0, r: 5, dir: 'N' },
    targets: [{ c: 6, r: 0 }],
    walls: [
      { c: 2, r: 5 }, { c: 2, r: 4 }, { c: 2, r: 3 }, { c: 2, r: 2 },
      { c: 4, r: 0 }, { c: 4, r: 1 }, { c: 4, r: 2 }, { c: 4, r: 3 },
    ],
    fixed: [],
    hand: 4,
  },
  {
    id: 'O8',
    course: 'split',
    badge: '分岐 4',
    title: 'ダブル分岐・3ゴール同時点灯！',
    mission: '2つの分岐プリズムから出た上と下の光を、鏡2枚で曲げて3つの⭐を同時点灯！',
    tip: '上の光は一番上で「／（右下）」で右へ、下の光は一番下で「／（左上）」で左へ曲げよう！',
    explain: '1本のレーザーでも分岐プリズムを重ねれば、3か所すべてを同時に照らす光学システムが作れます！',
    emitter: { c: 0, r: 2, dir: 'E' },
    targets: [{ c: 7, r: 2 }, { c: 6, r: 0 }, { c: 1, r: 5 }],
    walls: [],
    fixed: [
      { c: 2, r: 2, kind: 'split-slash' },
      { c: 5, r: 2, kind: 'split-back' },
    ],
    hand: 2,
  },

  // --- コース3: マスター光学パズル ---
  {
    id: 'O9',
    course: 'master',
    badge: '上級 1',
    title: 'せまいスキマを撃ち抜け！',
    mission: '壁のすき間はたった1マスだけ！鏡3枚ですき間を通して右下の⭐へ導こう！',
    tip: 'すき間は上から3行目！「＼（左下）」で下に降りて、すき間の高さで「＼（右上）」で右へ通し、右端で「＼（左下）」で下へ！',
    explain: '光の直進性を活かして、たった1マスのすき間を通すピンポイント反射が見事決まりました！',
    emitter: { c: 0, r: 0, dir: 'E' },
    targets: [{ c: 7, r: 5 }],
    walls: [{ c: 3, r: 0 }, { c: 3, r: 1 }, { c: 3, r: 3 }, { c: 3, r: 4 }, { c: 3, r: 5 }],
    fixed: [],
    hand: 3,
  },
  {
    id: 'O10',
    course: 'master',
    badge: '上級 2',
    title: 'ぐるっとリターン反射',
    mission: '発射器のすぐ下にある⭐ゴールへ！壁を避けて大きくぐるっと回って戻ってこよう',
    tip: '上へ「／（左上）」→ 一番上で右へ「／（右下）」→ 壁の右で下へ「＼（左下）」→ 下で左へ「／（左上）」の4枚ルート！',
    explain: '4枚の鏡で大きく1周させることで、発射器の真下にあるゴールへピタッと戻すことができました！',
    emitter: { c: 0, r: 2, dir: 'E' },
    targets: [{ c: 0, r: 4 }],
    walls: [{ c: 3, r: 2 }, { c: 3, r: 3 }, { c: 2, r: 3 }, { c: 1, r: 3 }, { c: 0, r: 3 }],
    fixed: [],
    hand: 4,
  },
  {
    id: 'O11',
    course: 'master',
    badge: '上級 3',
    title: 'トリプル・センサー攻略',
    mission: '鏡3枚と2つの分岐プリズムを連携させて、3つの⭐センサーを同時に光らせよう！',
    tip: '上の枝は「／（右下）」で右上の⭐へ。右の枝は壁の手前で「＼（左下）」で下へ、一番下で「＼（右上）」で右へ進めば2つ目の💎に届くよ！',
    explain: '分岐した光をさらに別の分岐プリズムへつなぐ高度な光学回路を完成させました！',
    emitter: { c: 0, r: 3, dir: 'E' },
    targets: [{ c: 7, r: 0 }, { c: 7, r: 5 }, { c: 5, r: 1 }],
    walls: [{ c: 4, r: 3 }, { c: 4, r: 2 }],
    fixed: [
      { c: 2, r: 3, kind: 'split-slash' },
      { c: 5, r: 5, kind: 'split-slash' },
    ],
    hand: 3,
  },
  {
    id: 'O12',
    course: 'master',
    badge: '最終試験',
    title: '光学ラボ・グランドフィナーレ',
    mission: '鏡5枚すべてを使い切り、3つの⭐ゴールを同時点灯させれば光学博士認定！',
    tip: '右の枝は壁の前で「／（左上）」→「／（右下）」で右の💎へ。上の枝は壁の下で左へ「＼（左下）」→左端で上へ「＼（右上）」→左上で右へ「／（右下）」！',
    explain: 'お見事！鏡5枚と分岐プリズム2基を組み合わせた難関光学回路を完全クリア！光の反射マスター認定です！',
    emitter: { c: 0, r: 5, dir: 'E' },
    targets: [{ c: 7, r: 3 }, { c: 6, r: 5 }, { c: 7, r: 0 }],
    walls: [{ c: 4, r: 5 }, { c: 4, r: 4 }, { c: 2, r: 2 }],
    fixed: [
      { c: 2, r: 5, kind: 'split-slash' },
      { c: 6, r: 3, kind: 'split-back' },
    ],
    hand: 5,
  },
];

/**
 * 鏡の向きを時計回りに90°回転させる（0 → 1 → 2 → 3 → 0）
 */
export function rotateMirrorOri(ori) {
  const n = Number.isInteger(ori) ? ori : 0;
  return (((n % 4) + 4) + 1) % 4;
}

/**
 * 片面鏡の反射判定
 * @param {number} ori 0..3
 * @param {'E'|'W'|'N'|'S'} dir 入射光の進行方向
 * @returns {'E'|'W'|'N'|'S'|null} 表に当たれば反射後方向、裏面に当たれば null（吸収停止）
 */
export function reflectOneSidedMirror(ori, dir) {
  const def = MIRROR_ORIENTATIONS[ori];
  if (!def) return null;
  return def.reflect[dir] || null;
}

export function isCellBlocked(stg, c, r) {
  if (!stg || c < 0 || c >= COLS || r < 0 || r >= ROWS) return true;
  if (stg.emitter.c === c && stg.emitter.r === r) return true;
  if (stg.walls.some((w) => w.c === c && w.r === r)) return true;
  if (stg.fixed.some((f) => f.c === c && f.r === r)) return true;
  if (stg.targets.some((t) => t.c === c && t.r === r)) return true;
  return false;
}

export function getRemainingMirrors(stg, playerMirrors) {
  if (!stg) return 0;
  return Math.max(0, stg.hand - playerMirrors.length);
}

/**
 * 指定マスに指定向きの片面鏡を新規配置する（イミュータブル）
 */
export function placeMirror(stg, playerMirrors, c, r, ori) {
  if (!Number.isInteger(ori) || ori < 0 || ori > 3) {
    return { ok: false, mirrors: playerMirrors, reason: 'invalid-ori' };
  }
  if (isCellBlocked(stg, c, r)) {
    return { ok: false, mirrors: playerMirrors, reason: 'blocked' };
  }
  if (playerMirrors.some((m) => m.c === c && m.r === r)) {
    return { ok: false, mirrors: playerMirrors, reason: 'occupied' };
  }
  if (getRemainingMirrors(stg, playerMirrors) <= 0) {
    return { ok: false, mirrors: playerMirrors, reason: 'empty-hand' };
  }
  return {
    ok: true,
    mirrors: [...playerMirrors, { c, r, ori }],
    reason: null,
  };
}

/**
 * 盤面上の鏡を別の空きマスへ移動する（向き・残り枚数は維持、イミュータブル）
 */
export function moveMirror(stg, playerMirrors, fromC, fromR, toC, toR) {
  const idx = playerMirrors.findIndex((m) => m.c === fromC && m.r === fromR);
  if (idx < 0) {
    return { ok: false, mirrors: playerMirrors, reason: 'not-found' };
  }
  if (fromC === toC && fromR === toR) {
    return { ok: true, mirrors: playerMirrors, reason: 'same-cell' };
  }
  if (isCellBlocked(stg, toC, toR)) {
    return { ok: false, mirrors: playerMirrors, reason: 'blocked' };
  }
  if (playerMirrors.some((m, i) => i !== idx && m.c === toC && m.r === toR)) {
    return { ok: false, mirrors: playerMirrors, reason: 'occupied' };
  }
  const next = playerMirrors.map((m, i) => (i === idx ? { c: toC, r: toR, ori: m.ori } : m));
  return { ok: true, mirrors: next, reason: null };
}

/**
 * 盤面上の鏡をその場で時計回りに90°回転させる（イミュータブル）
 */
export function rotateMirrorAt(playerMirrors, c, r) {
  const idx = playerMirrors.findIndex((m) => m.c === c && m.r === r);
  if (idx < 0) {
    return { ok: false, mirrors: playerMirrors, nextOri: null };
  }
  const nextOri = rotateMirrorOri(playerMirrors[idx].ori);
  const next = playerMirrors.map((m, i) => (i === idx ? { ...m, ori: nextOri } : m));
  return { ok: true, mirrors: next, nextOri };
}

/**
 * 盤面上の鏡をトレイへ回収する（残り枚数が1枚戻る、イミュータブル）
 */
export function removeMirrorAt(playerMirrors, c, r) {
  const idx = playerMirrors.findIndex((m) => m.c === c && m.r === r);
  if (idx < 0) {
    return { ok: false, mirrors: playerMirrors, removed: null };
  }
  const removed = playerMirrors[idx];
  const next = playerMirrors.filter((_, i) => i !== idx);
  return { ok: true, mirrors: next, removed };
}

/**
 * 光線追跡エンジン（片面鏡4向き・裏面吸収停止・複数分岐・ループ防止・反射角情報つき）
 */
export function traceLasers(emitter, walls, fixed, playerMirrors, targets) {
  const wallSet = new Set(walls.map((w) => `${w.c},${w.r}`));
  const fixedMap = new Map(fixed.map((f) => [`${f.c},${f.r}`, f.kind]));
  const mirrorMap = new Map(playerMirrors.map((m) => [`${m.c},${m.r}`, m.ori]));
  const targetSet = new Set(targets.map((t) => `${t.c},${t.r}`));

  const segments = [];    // { c1, r1, c2, r2 }
  const bounces = [];     // { c, r, kind: 'slash'|'back', ori?: number }
  const blockedHits = []; // { c, r, hitC, hitR, dir, ori }
  const hitTargets = new Set();
  const visited = new Set();

  const queue = [{ c: emitter.c, r: emitter.r, dir: emitter.dir }];
  let guard = 0;

  while (queue.length > 0 && guard < 180) {
    guard += 1;
    const ray = queue.shift();
    let { c, r, dir } = ray;
    const { dx, dy } = DIR_VEC[dir];

    let nc = c + dx;
    let nr = r + dy;

    // 盤面端の鏡や発射器からそのまま外側へ向かう光線
    if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) {
      segments.push({ c1: c, r1: r, c2: c + dx * 0.48, r2: r + dy * 0.48 });
      continue;
    }

    let step = 0;

    while (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS && step < 20) {
      step += 1;
      const key = `${nc},${nr}`;
      const stateKey = `${nc},${nr},${dir}`;
      if (visited.has(stateKey)) {
        segments.push({ c1: c, r1: r, c2: nc, r2: nr });
        break;
      }
      visited.add(stateKey);

      if (wallSet.has(key)) {
        segments.push({ c1: c, r1: r, c2: nc - dx * 0.45, r2: nr - dy * 0.45 });
        break;
      }

      if (targetSet.has(key)) {
        hitTargets.add(key);
        segments.push({ c1: c, r1: r, c2: nc, r2: nr });
        c = nc;
        r = nr;
        nc += dx;
        nr += dy;
        continue;
      }

      if (mirrorMap.has(key)) {
        const ori = mirrorMap.get(key);
        const nextDir = reflectOneSidedMirror(ori, dir);
        if (nextDir) {
          // 表（光る反射面）にヒット → 90°反射
          segments.push({ c1: c, r1: r, c2: nc, r2: nr });
          bounces.push({ c: nc, r: nr, kind: MIRROR_ORIENTATIONS[ori].slash, ori });
          queue.push({ c: nc, r: nr, dir: nextDir });
        } else {
          // 裏（暗い裏板）にヒット → 反射せず吸収停止
          const hitC = nc - dx * 0.13;
          const hitR = nr - dy * 0.13;
          segments.push({ c1: c, r1: r, c2: hitC, r2: hitR });
          blockedHits.push({ c: nc, r: nr, hitC, hitR, dir, ori });
        }
        break;
      }

      const fKind = fixedMap.get(key);
      if (fKind === 'split-slash' || fKind === 'split-back') {
        segments.push({ c1: c, r1: r, c2: nc, r2: nr });
        const reflectDir = fKind === 'split-slash' ? REFLECT_SLASH[dir] : REFLECT_BACK[dir];
        bounces.push({ c: nc, r: nr, kind: fKind === 'split-slash' ? 'slash' : 'back' });
        queue.push({ c: nc, r: nr, dir });
        queue.push({ c: nc, r: nr, dir: reflectDir });
        break;
      }

      // 空きマスを直進
      if (nc + dx < 0 || nc + dx >= COLS || nr + dy < 0 || nr + dy >= ROWS) {
        segments.push({ c1: c, r1: r, c2: nc + dx * 0.48, r2: nr + dy * 0.48 });
        break;
      }
      nc += dx;
      nr += dy;
    }
  }

  return { segments, bounces, blockedHits, hitTargets };
}

/**
 * パレット・ドラッグゴースト用の片面鏡SVGアイコン生成（Canvas描画と完全統一デザイン）
 */
function renderMirrorSvg(ori, size = 48, idPrefix = 'p') {
  const def = MIRROR_ORIENTATIONS[ori] || MIRROR_ORIENTATIONS[0];
  const cx = 30;
  const cy = 30;
  const r = 17;
  const x1 = def.slash === 'slash' ? cx - r : cx - r;
  const y1 = def.slash === 'slash' ? cy + r : cy - r;
  const x2 = def.slash === 'slash' ? cx + r : cx + r;
  const y2 = def.slash === 'slash' ? cy - r : cy + r;

  const nx = def.normal.x * Math.SQRT1_2;
  const ny = def.normal.y * Math.SQRT1_2;

  // 光る表側のソフト反射オーラ（多角形）
  const glowDepth = 13;
  const g1x = (x1 + nx * glowDepth).toFixed(1);
  const g1y = (y1 + ny * glowDepth).toFixed(1);
  const g2x = (x2 + nx * glowDepth).toFixed(1);
  const g2y = (y2 + ny * glowDepth).toFixed(1);

  // 暗い裏板（厚みベース＋ハッチ）
  const backDepth = 8.5;
  const b1x = (x1 - nx * backDepth).toFixed(1);
  const b1y = (y1 - ny * backDepth).toFixed(1);
  const b2x = (x2 - nx * backDepth).toFixed(1);
  const b2y = (y2 - ny * backDepth).toFixed(1);

  // 裏板ハッチ線（4本）
  const hatches = [0.22, 0.41, 0.59, 0.78]
    .map((t) => {
      const mx = x1 + (x2 - x1) * t;
      const my = y1 + (y2 - y1) * t;
      const hx1 = (mx - nx * 1.4).toFixed(1);
      const hy1 = (my - ny * 1.4).toFixed(1);
      const hx2 = (mx - nx * (backDepth - 1.2)).toFixed(1);
      const hy2 = (my - ny * (backDepth - 1.2)).toFixed(1);
      return `<line x1="${hx1}" y1="${hy1}" x2="${hx2}" y2="${hy2}" stroke="#64748b" stroke-width="1.5" stroke-linecap="round" />`;
    })
    .join('');

  // 表側の反射面（銀・シアン＋白ハイライト）
  const f1x = (x1 + nx * 1.2).toFixed(1);
  const f1y = (y1 + ny * 1.2).toFixed(1);
  const f2x = (x2 + nx * 1.2).toFixed(1);
  const f2y = (y2 + ny * 1.2).toFixed(1);

  const s1x = (x1 + nx * 2.2).toFixed(1);
  const s1y = (y1 + ny * 2.2).toFixed(1);
  const s2x = (x2 + nx * 2.2).toFixed(1);
  const s2y = (y2 + ny * 2.2).toFixed(1);

  // 表側の光沢きらめき点
  const spX = (cx + nx * 10.5).toFixed(1);
  const spY = (cy + ny * 10.5).toFixed(1);

  const gradId = `lol-mg-${idPrefix}-${ori}`;
  const gx1 = ((cx - nx * 2) / 60 * 100).toFixed(0);
  const gy1 = ((cy - ny * 2) / 60 * 100).toFixed(0);
  const gx2 = ((cx + nx * 16) / 60 * 100).toFixed(0);
  const gy2 = ((cy + ny * 16) / 60 * 100).toFixed(0);

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 60 60" aria-hidden="true" style="display:block;flex-shrink:0;">
      <defs>
        <linearGradient id="${gradId}" x1="${gx1}%" y1="${gy1}%" x2="${gx2}%" y2="${gy2}%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.48" />
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="56" height="56" rx="11" fill="#0f172a" stroke="#1e293b" stroke-width="2" />
      <polygon points="${x1},${y1} ${x2},${y2} ${g2x},${g2y} ${g1x},${g1y}" fill="url(#${gradId})" />
      <polygon points="${x1},${y1} ${x2},${y2} ${b2x},${b2y} ${b1x},${b1y}" fill="#243247" stroke="#475569" stroke-width="1.4" stroke-linejoin="round" />
      ${hatches}
      <line x1="${f1x}" y1="${f1y}" x2="${f2x}" y2="${f2y}" stroke="#7dd3fc" stroke-width="4.6" stroke-linecap="round" />
      <line x1="${s1x}" y1="${s1y}" x2="${s2x}" y2="${s2y}" stroke="#f8fafc" stroke-width="2.1" stroke-linecap="round" />
      <circle cx="${spX}" cy="${spY}" r="2.2" fill="#bae6fd" opacity="0.9" />
    </svg>
  `;
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .lol-root {
      width: 100%;
      height: 100%;
      min-height: 100%;
      overflow-y: auto;
      overflow-x: hidden;
      background: linear-gradient(155deg, #ecfeff 0%, #f0f9ff 52%, #eef2ff 100%);
      color: #0f172a;
      font-family: system-ui, -apple-system, 'Hiragino Sans', 'Noto Sans JP', sans-serif;
      padding: 8px 12px 14px;
      box-sizing: border-box;
    }
    .lol-root *, .lol-root *::before, .lol-root *::after {
      box-sizing: border-box;
    }
    .lol-shell {
      max-width: 860px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 7px;
      min-width: 0;
    }
    .lol-shell.is-narrow {
      max-width: 780px;
    }
    .lol-card {
      background: #ffffff;
      border: 2px solid #a5f3fc;
      border-radius: 16px;
      box-shadow: 0 8px 22px rgba(6, 182, 212, 0.08);
      padding: 14px 16px;
    }
    .lol-hero {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 9px;
      padding: 18px 18px;
    }
    .lol-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 999px;
      background: #cffafe;
      border: 1.5px solid #67e8f9;
      color: #155e75;
      font-size: 12px;
      font-weight: 800;
    }
    .lol-title {
      margin: 0;
      font-size: clamp(20px, 3.6vw, 26px);
      font-weight: 900;
      color: #0f172a;
      letter-spacing: -0.02em;
    }
    .lol-sub {
      margin: 0;
      font-size: 13.5px;
      color: #475569;
      line-height: 1.55;
      max-width: 620px;
    }
    .lol-course-grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px;
    }
    .lol-course-btn {
      text-align: left;
      background: #f8feff;
      border: 2px solid #a5f3fc;
      border-radius: 14px;
      padding: 11px 13px;
      cursor: pointer;
      transition: transform 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .lol-course-btn:hover {
      transform: translateY(-2px);
      border-color: #06b6d4;
      box-shadow: 0 6px 14px rgba(6, 182, 212, 0.16);
    }
    .lol-course-btn.is-all {
      background: linear-gradient(135deg, #ecfeff 0%, #e0e7ff 100%);
      border-color: #6366f1;
    }
    .lol-course-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .lol-course-name { font-size: 14px; font-weight: 900; color: #0f172a; }
    .lol-course-tag {
      font-size: 10.5px;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 999px;
      background: #cffafe;
      color: #155e75;
      white-space: nowrap;
    }
    .lol-course-desc { font-size: 12px; color: #475569; line-height: 1.4; }

    .lol-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px;
      background: #ffffff;
      border: 2px solid #e2e8f0;
      border-radius: 13px;
      padding: 6px 10px;
    }
    .lol-pills {
      display: flex;
      align-items: center;
      gap: 5px;
      flex-wrap: wrap;
    }
    .lol-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 800;
      background: #f1f5f9;
      color: #0f172a;
    }
    .lol-pill.cyan { background: #cffafe; color: #155e75; }
    .lol-pill.amber { background: #fef3c7; color: #b45309; }
    .lol-pill.empty { background: #fee2e2; color: #b91c1c; }
    .lol-pill.green { background: #d1fae5; color: #047857; }
    .lol-mini-btn {
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      border-radius: 9px;
      padding: 4px 9px;
      font-size: 11.5px;
      font-weight: 800;
      cursor: pointer;
    }
    .lol-mini-btn:hover { background: #f8fafc; border-color: #94a3b8; }
    .lol-mini-btn.active { background: #cffafe; border-color: #06b6d4; color: #155e75; }

    .lol-mission {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px;
      background: #ecfeff;
      border: 1.5px solid #67e8f9;
      border-radius: 11px;
      padding: 6px 11px;
      font-size: 13px;
      font-weight: 900;
      color: #0f172a;
    }
    .lol-hint-box {
      background: #fffbeb;
      border: 1.5px solid #fcd34d;
      border-radius: 10px;
      padding: 6px 10px;
      font-size: 12px;
      font-weight: 700;
      color: #92400e;
    }

    /* プレイエリア：PCは左パレット＋右盤面、スマホ縦は盤面＋下パレット */
    .lol-stage-area {
      display: flex;
      align-items: stretch;
      justify-content: center;
      gap: 10px;
      width: 100%;
      min-width: 0;
    }

    .lol-palette {
      width: 196px;
      flex: 0 0 196px;
      background: #ffffff;
      border: 2px solid #a5f3fc;
      border-radius: 15px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      box-shadow: 0 8px 20px rgba(6, 182, 212, 0.08);
      transition: border-color 0.14s ease, background-color 0.14s ease, box-shadow 0.14s ease;
    }
    .lol-palette.is-drop-retrieve {
      border-color: #f59e0b;
      background: #fffbeb;
      box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.24);
    }
    .lol-palette.is-shake {
      animation: lol-shake 0.28s ease;
    }
    @keyframes lol-shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-4px); }
      75% { transform: translateX(4px); }
    }

    .lol-palette-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
    }
    .lol-palette-title {
      font-size: 12.5px;
      font-weight: 900;
      color: #0f172a;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .lol-palette-count {
      font-size: 11px;
      font-weight: 900;
      padding: 2px 7px;
      border-radius: 999px;
      background: #fef3c7;
      color: #b45309;
      white-space: nowrap;
    }
    .lol-palette-count.is-empty {
      background: #fee2e2;
      color: #b91c1c;
    }

    .lol-palette-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 7px;
    }
    .lol-palette-card {
      appearance: none;
      border: 2px solid #cbd5e1;
      background: #f8fafc;
      border-radius: 12px;
      padding: 6px 4px 5px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      cursor: grab;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
      transition: transform 0.1s ease, border-color 0.12s ease, background-color 0.12s ease, box-shadow 0.12s ease;
    }
    .lol-palette-card:hover:not(.is-disabled) {
      border-color: #06b6d4;
      background: #ecfeff;
      transform: translateY(-1px);
    }
    .lol-palette-card:active:not(.is-disabled) {
      cursor: grabbing;
    }
    .lol-palette-card.is-selected {
      border-color: #0284c7;
      background: #e0f2fe;
      box-shadow: 0 0 0 2px rgba(2, 132, 199, 0.22);
    }
    .lol-palette-card.is-disabled {
      opacity: 0.44;
      cursor: not-allowed;
      filter: grayscale(0.35);
    }
    .lol-palette-card-label {
      font-size: 11px;
      font-weight: 900;
      color: #0f172a;
      line-height: 1.15;
    }
    .lol-palette-card-sub {
      font-size: 10px;
      font-weight: 800;
      color: #0369a1;
      line-height: 1.1;
    }

    .lol-palette-legend {
      margin-top: auto;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 7px 8px;
      font-size: 10.5px;
      font-weight: 700;
      color: #334155;
      line-height: 1.45;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .lol-legend-row {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .lol-swatch-front {
      width: 11px;
      height: 11px;
      border-radius: 3px;
      background: linear-gradient(135deg, #e0f2fe 0%, #38bdf8 100%);
      border: 1px solid #0284c7;
      flex-shrink: 0;
    }
    .lol-swatch-back {
      width: 11px;
      height: 11px;
      border-radius: 3px;
      background: repeating-linear-gradient(
        -45deg,
        #1e293b,
        #1e293b 2px,
        #475569 2px,
        #475569 4px
      );
      border: 1px solid #475569;
      flex-shrink: 0;
    }
    .lol-palette-status {
      font-size: 10.5px;
      font-weight: 800;
      color: #b45309;
      background: #fffbeb;
      border: 1px dashed #fbbf24;
      border-radius: 8px;
      padding: 5px 7px;
      text-align: center;
      line-height: 1.35;
    }

    .lol-board-wrap {
      flex: 1 1 0;
      min-width: 0;
      max-width: 640px;
      background: #0f172a;
      border: 3px solid #22d3ee;
      border-radius: 15px;
      overflow: hidden;
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.16);
      position: relative;
      align-self: center;
      width: 100%;
    }
    .lol-canvas {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 640 / 420;
      cursor: pointer;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }
    .lol-canvas.is-dragging {
      cursor: grabbing;
    }

    .lol-drag-ghost {
      position: fixed;
      left: 0;
      top: 0;
      width: 58px;
      height: 58px;
      pointer-events: none;
      z-index: 9999;
      transform: translate(-50%, -50%) scale(1.06);
      filter: drop-shadow(0 8px 16px rgba(15, 23, 42, 0.42));
      opacity: 0.94;
      display: none;
    }
    .lol-drag-ghost.is-visible {
      display: block;
    }
    .lol-drag-ghost.is-retrieve {
      opacity: 0.78;
      filter: drop-shadow(0 6px 14px rgba(245, 158, 11, 0.55));
    }

    .lol-dock {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px 12px;
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 7px 11px;
      font-size: 11.5px;
      font-weight: 800;
      color: #334155;
    }
    .lol-feedback {
      border-radius: 12px;
      padding: 9px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 13px;
      font-weight: 800;
      background: #ecfdf5;
      border: 2px solid #34d399;
      color: #065f46;
      line-height: 1.45;
    }

    .lol-btn-primary {
      border: none;
      background: linear-gradient(135deg, #06b6d4 0%, #0284c7 100%);
      color: #ffffff;
      border-radius: 11px;
      padding: 8px 16px;
      font-size: 13.5px;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(6, 182, 212, 0.28);
      white-space: nowrap;
    }
    .lol-btn-primary:hover { filter: brightness(1.06); }
    .lol-btn-secondary {
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      border-radius: 11px;
      padding: 7px 13px;
      font-size: 12.5px;
      font-weight: 800;
      cursor: pointer;
    }
    .lol-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }

    .lol-guide-grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px;
      text-align: left;
    }
    .lol-guide-item {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 12.5px;
      line-height: 1.5;
    }

    /* タブレット縦・スマホ縦画面：盤面の下にコンパクトな4列パレット（横はみ出しゼロ） */
    @media (max-width: 720px) {
      .lol-root {
        padding: 6px 8px 12px;
      }
      .lol-stage-area {
        flex-direction: column;
        gap: 7px;
      }
      .lol-board-wrap {
        order: 1;
        flex: 0 0 auto;
        width: 100%;
        max-width: 100%;
        border-width: 2.5px;
      }
      .lol-palette {
        order: 2;
        width: 100%;
        flex: 0 0 auto;
        padding: 8px 9px;
        gap: 6px;
      }
      .lol-palette-grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 6px;
      }
      .lol-palette-card {
        padding: 5px 2px 4px;
      }
      .lol-palette-card svg {
        width: 40px;
        height: 40px;
      }
      .lol-palette-card-label {
        font-size: 10px;
      }
      .lol-palette-card-sub {
        font-size: 9.5px;
      }
      .lol-palette-legend {
        flex-direction: row;
        flex-wrap: wrap;
        justify-content: center;
        gap: 4px 12px;
        padding: 5px 8px;
      }
      .lol-topbar {
        padding: 5px 8px;
      }
      .lol-mission {
        font-size: 12px;
        padding: 6px 9px;
      }
      .lol-dock {
        font-size: 11px;
        padding: 6px 9px;
      }
    }

    @media (max-width: 620px) {
      .lol-course-grid,
      .lol-guide-grid {
        grid-template-columns: 1fr;
      }
    }
  `;
  document.head.appendChild(style);
}

/**
 * Canvas上に片面鏡1枚を描画する（表：輝く銀・シアン反射面 / 裏：暗い金属背面＋ハッチ）
 */
function drawOneSidedMirror(ctx, cx, cy, ori, opts = {}) {
  const { alpha = 1, backHit = false, isPreview = false } = opts;
  const def = MIRROR_ORIENTATIONS[ori] || MIRROR_ORIENTATIONS[0];
  const r = 19.5;
  const x1 = cx - r;
  const y1 = def.slash === 'slash' ? cy + r : cy - r;
  const x2 = cx + r;
  const y2 = def.slash === 'slash' ? cy - r : cy + r;

  const nx = def.normal.x * Math.SQRT1_2;
  const ny = def.normal.y * Math.SQRT1_2;

  ctx.save();
  ctx.globalAlpha = alpha;

  // マス枠
  ctx.fillStyle = backHit
    ? 'rgba(251, 146, 60, 0.14)'
    : isPreview
      ? 'rgba(56, 189, 248, 0.16)'
      : 'rgba(56, 189, 248, 0.11)';
  ctx.strokeStyle = backHit
    ? 'rgba(251, 146, 60, 0.85)'
    : isPreview
      ? '#7dd3fc'
      : '#38bdf8';
  ctx.lineWidth = backHit ? 2.1 : 1.8;
  if (isPreview) ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.roundRect(cx - 26, cy - 25, 52, 50, 10);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  // 1) 表側（反射面）のやさしいシアン光彩エリア
  const glowDepth = 15;
  const grad = ctx.createLinearGradient(
    cx - nx * 1,
    cy - ny * 1,
    cx + nx * glowDepth,
    cy + ny * glowDepth
  );
  grad.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x2 + nx * glowDepth, y2 + ny * glowDepth);
  ctx.lineTo(x1 + nx * glowDepth, y1 + ny * glowDepth);
  ctx.closePath();
  ctx.fill();

  // 2) 裏側（反射しない暗い金属裏板＋厚み＋ハッチ）
  const backDepth = 9.5;
  ctx.fillStyle = '#243247';
  ctx.strokeStyle = backHit ? '#fb923c' : '#475569';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x2 - nx * backDepth, y2 - ny * backDepth);
  ctx.lineTo(x1 - nx * backDepth, y1 - ny * backDepth);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 裏板ハッチライン
  ctx.strokeStyle = backHit ? 'rgba(253, 186, 116, 0.55)' : 'rgba(148, 163, 184, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  for (const t of [0.2, 0.4, 0.6, 0.8]) {
    const mx = x1 + (x2 - x1) * t;
    const my = y1 + (y2 - y1) * t;
    ctx.beginPath();
    ctx.moveTo(mx - nx * 1.6, my - ny * 1.6);
    ctx.lineTo(mx - nx * (backDepth - 1.4), my - ny * (backDepth - 1.4));
    ctx.stroke();
  }

  // 3) 表側（輝く銀・シアン反射面）
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(x1 + nx * 1.2, y1 + ny * 1.2);
  ctx.lineTo(x2 + nx * 1.2, y2 + ny * 1.2);
  ctx.stroke();

  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x1 + nx * 2.3, y1 + ny * 2.3);
  ctx.lineTo(x2 + nx * 2.3, y2 + ny * 2.3);
  ctx.stroke();

  // 表側の小さな光沢キラリ点
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(cx + nx * 11, cy + ny * 11, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawOpticalBoard(canvas, stg, playerMirrors, trace, showAngles, phase, dragVisual = null) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = BOARD_W;
  const H = BOARD_H;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
    canvas.width = W * dpr;
    canvas.height = H * dpr;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cellW = (W - PAD_X * 2) / COLS;
  const cellH = (H - PAD_Y * 2) / ROWS;

  const cxOf = (c) => PAD_X + (c + 0.5) * cellW;
  const cyOf = (r) => PAD_Y + (r + 0.5) * cellH;

  // 実験ベンチ背景（レーザーが映える落ち着いたスレートブルー）
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, H);

  // グリッド線
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 1;
  for (let c = 0; c <= COLS; c++) {
    const x = PAD_X + c * cellW;
    ctx.beginPath();
    ctx.moveTo(x, PAD_Y);
    ctx.lineTo(x, H - PAD_Y);
    ctx.stroke();
  }
  for (let r = 0; r <= ROWS; r++) {
    const y = PAD_Y + r * cellH;
    ctx.beginPath();
    ctx.moveTo(PAD_X, y);
    ctx.lineTo(W - PAD_X, y);
    ctx.stroke();
  }

  // ドラッグ中のスナップ先ハイライト
  if (dragVisual && dragVisual.hoverCell) {
    const { c, r, valid } = dragVisual.hoverCell;
    if (c >= 0 && c < COLS && r >= 0 && r < ROWS) {
      const x = PAD_X + c * cellW + 3;
      const y = PAD_Y + r * cellH + 3;
      ctx.save();
      ctx.fillStyle = valid ? 'rgba(34, 211, 238, 0.16)' : 'rgba(248, 113, 113, 0.16)';
      ctx.strokeStyle = valid ? '#22d3ee' : 'rgba(248, 113, 113, 0.72)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.roundRect(x, y, cellW - 6, cellH - 6, 10);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // 遮光ブロック（壁）
  stg.walls.forEach((w) => {
    const x = PAD_X + w.c * cellW + 4;
    const y = PAD_Y + w.r * cellH + 4;
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, cellW - 8, cellH - 8, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + cellH - 16);
    ctx.lineTo(x + cellW - 16, y + 8);
    ctx.stroke();
  });

  // レーザービーム描画（外光グロー＋コア＋パルス粒）
  ctx.save();
  ctx.lineCap = 'round';
  trace.segments.forEach((seg) => {
    const x1 = cxOf(seg.c1);
    const y1 = cyOf(seg.r1);
    const x2 = cxOf(seg.c2);
    const y2 = cyOf(seg.r2);

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.28)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = '#ecfeff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len > 10) {
      const spacing = 42;
      const offset = (phase * 110) % spacing;
      ctx.fillStyle = '#ffffff';
      for (let d = offset; d < len; d += spacing) {
        const t = d / len;
        ctx.beginPath();
        ctx.arc(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
  ctx.restore();

  // 入射角＝反射角の法線ガイド（ON時・表反射のみ表示）
  if (showAngles) {
    trace.bounces.forEach((b) => {
      const bx = cxOf(b.c);
      const by = cyOf(b.r);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
      ctx.lineWidth = 1.6;
      const d = 24;
      ctx.beginPath();
      if (b.kind === 'slash') {
        ctx.moveTo(bx - d, by - d);
        ctx.lineTo(bx + d, by + d);
      } else {
        ctx.moveTo(bx - d, by + d);
        ctx.lineTo(bx + d, by - d);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#fde047';
      ctx.font = '900 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('45°=45°', bx, Math.max(11, by - 28));
      ctx.restore();
    });
  }

  // 固定分岐プリズム（ハーフミラー）
  stg.fixed.forEach((f) => {
    const cx = cxOf(f.c);
    const cy = cyOf(f.r);
    const r = 21;
    ctx.save();
    ctx.strokeStyle = '#c084fc';
    ctx.fillStyle = 'rgba(192, 132, 252, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - 25, cy - 25, 50, 50, 10);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.setLineDash([7, 4]);
    ctx.beginPath();
    if (f.kind === 'split-slash') {
      ctx.moveTo(cx - r, cy + r);
      ctx.lineTo(cx + r, cy - r);
    } else {
      ctx.moveTo(cx - r, cy - r);
      ctx.lineTo(cx + r, cy + r);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#f5d0fe';
    ctx.font = '900 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💎分岐', cx, cy + 20);
    ctx.restore();
  });

  // プレイヤーが置いた片面鏡
  const blockedCellSet = new Set(trace.blockedHits.map((h) => `${h.c},${h.r}`));
  playerMirrors.forEach((m) => {
    const isLifted =
      dragVisual &&
      dragVisual.liftedFrom &&
      dragVisual.liftedFrom.c === m.c &&
      dragVisual.liftedFrom.r === m.r;
    const cx = cxOf(m.c);
    const cy = cyOf(m.r);
    if (isLifted) {
      // 持ち上げ中の元マスは薄いプレースホルダー表示
      drawOneSidedMirror(ctx, cx, cy, m.ori, { alpha: 0.25, isPreview: true });
      return;
    }
    drawOneSidedMirror(ctx, cx, cy, m.ori, {
      backHit: blockedCellSet.has(`${m.c},${m.r}`),
    });
  });

  // ドラッグ中に有効な空きマスへスナップしているときの半透明プレビュー
  if (dragVisual && dragVisual.hoverCell && dragVisual.hoverCell.valid) {
    const { c, r } = dragVisual.hoverCell;
    const isSameOrigin =
      dragVisual.liftedFrom &&
      dragVisual.liftedFrom.c === c &&
      dragVisual.liftedFrom.r === r;
    if (!isSameOrigin) {
      drawOneSidedMirror(ctx, cxOf(c), cyOf(r), dragVisual.ori, {
        alpha: 0.62,
        isPreview: true,
      });
    }
  }

  // 裏面ヒット吸収反応（落ち着いたオレンジ点＋控えめな短い吸収リング）
  trace.blockedHits.forEach((hit) => {
    const hx = cxOf(hit.hitC);
    const hy = cyOf(hit.hitR);
    const pulse = 0.5 + 0.5 * Math.sin(phase * 4.5);

    ctx.save();
    // 落ち着いたオレンジの吸収ハロー
    const haloR = 9 + pulse * 3;
    const grad = ctx.createRadialGradient(hx, hy, 1, hx, hy, haloR);
    grad.addColorStop(0, 'rgba(251, 146, 60, 0.72)');
    grad.addColorStop(0.55, 'rgba(234, 88, 12, 0.28)');
    grad.addColorStop(1, 'rgba(234, 88, 12, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(hx, hy, haloR, 0, Math.PI * 2);
    ctx.fill();

    // 控えめな吸収リング
    ctx.strokeStyle = `rgba(253, 186, 116, ${(0.55 - pulse * 0.2).toFixed(2)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(hx, hy, 6 + pulse * 2.2, 0, Math.PI * 2);
    ctx.stroke();

    // 中心の落ち着いたオレンジ点
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(hx, hy, 3.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffedd5';
    ctx.beginPath();
    ctx.arc(hx, hy, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });

  // ゴールセンサー（⭐）
  stg.targets.forEach((t) => {
    const cx = cxOf(t.c);
    const cy = cyOf(t.r);
    const lit = trace.hitTargets.has(`${t.c},${t.r}`);
    ctx.save();
    if (lit) {
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
      grad.addColorStop(0, 'rgba(250, 204, 21, 0.9)');
      grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.fillStyle = lit ? '#fef08a' : '#1e293b';
    ctx.fill();
    ctx.strokeStyle = lit ? '#f59e0b' : '#64748b';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = '20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lit ? '🌟' : '⭐', cx, cy + 1);
    ctx.restore();
  });

  // レーザー発射器（🔦）
  {
    const cx = cxOf(stg.emitter.c);
    const cy = cyOf(stg.emitter.r);
    const { dx, dy } = DIR_VEC[stg.emitter.dir];
    ctx.save();
    ctx.fillStyle = '#0284c7';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(cx - 22, cy - 22, 44, 44, 11);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(cx + dx * 20, cy + dy * 20, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LASER', cx, cy);
    ctx.restore();
  }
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

  let screen = 'title'; // 'title' | 'guide' | 'play' | 'result'
  let courseId = 'basic';
  let stageList = [];
  let stageIdx = 0;
  let score = 0;
  let clearedCount = 0;
  let playerMirrors = []; // { c, r, ori: 0|1|2|3 }
  let selectedOri = 0;
  let showAngles = true;
  let hintOpen = false;
  let hintUsed = false;
  let stageCleared = false;
  let destroyed = false;

  // ドラッグ状態（Pointer Events・マウス＆タッチ両対応）
  // { source: 'palette'|'board'|'board-empty', ori, fromC?, fromR?, startX, startY, curX, curY, pointerId, moved }
  let drag = null;

  let rafId = null;
  let animPhase = 0;
  let lastTime = performance.now();

  const root = document.createElement('div');
  root.className = 'lol-root';
  container.innerHTML = '';
  container.appendChild(root);

  function getClientCell(canvas, clientX, clientY) {
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return null;
    }
    const x = ((clientX - rect.left) / rect.width) * BOARD_W;
    const y = ((clientY - rect.top) / rect.height) * BOARD_H;
    const cellW = (BOARD_W - PAD_X * 2) / COLS;
    const cellH = (BOARD_H - PAD_Y * 2) / ROWS;
    const c = Math.floor((x - PAD_X) / cellW);
    const r = Math.floor((y - PAD_Y) / cellH);
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return null;
    return { c, r };
  }

  function computeDragVisual(stg) {
    if (!drag || !drag.moved || drag.source === 'board-empty') return null;
    const canvas = root.querySelector('[data-el="canvas"]');
    const cell = getClientCell(canvas, drag.curX, drag.curY);
    const liftedFrom =
      drag.source === 'board' ? { c: drag.fromC, r: drag.fromR } : null;

    let hoverCell = null;
    if (cell) {
      let valid = !isCellBlocked(stg, cell.c, cell.r);
      if (valid) {
        const occupied = playerMirrors.some(
          (m) =>
            m.c === cell.c &&
            m.r === cell.r &&
            !(liftedFrom && liftedFrom.c === m.c && liftedFrom.r === m.r)
        );
        if (occupied) valid = false;
      }
      hoverCell = { c: cell.c, r: cell.r, valid };
    }
    return {
      ori: drag.ori,
      liftedFrom,
      hoverCell,
    };
  }

  function isPointerOverRetrieveZone(clientX, clientY) {
    if (!drag || !drag.moved || drag.source !== 'board') return false;
    const canvas = root.querySelector('[data-el="canvas"]');
    const cell = getClientCell(canvas, clientX, clientY);
    if (!cell) return true; // 盤面外へドラッグ → 回収
    const palette = root.querySelector('[data-el="palette"]');
    if (palette) {
      const rect = palette.getBoundingClientRect();
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        return true;
      }
    }
    return false;
  }

  function syncDragDom() {
    const ghost = root.querySelector('[data-el="drag-ghost"]');
    const palette = root.querySelector('[data-el="palette"]');
    const canvas = root.querySelector('[data-el="canvas"]');

    if (drag && drag.moved && drag.source !== 'board-empty') {
      const retrieving = isPointerOverRetrieveZone(drag.curX, drag.curY);
      if (ghost) {
        if (ghost.dataset.ori !== String(drag.ori)) {
          ghost.innerHTML = renderMirrorSvg(drag.ori, 56, 'g');
          ghost.dataset.ori = String(drag.ori);
        }
        ghost.style.left = `${drag.curX}px`;
        ghost.style.top = `${drag.curY}px`;
        ghost.classList.add('is-visible');
        ghost.classList.toggle('is-retrieve', retrieving);
      }
      if (palette) {
        palette.classList.toggle('is-drop-retrieve', retrieving);
      }
      if (canvas) {
        canvas.classList.add('is-dragging');
      }
    } else {
      if (ghost) {
        ghost.classList.remove('is-visible', 'is-retrieve');
      }
      if (palette) {
        palette.classList.remove('is-drop-retrieve');
      }
      if (canvas) {
        canvas.classList.remove('is-dragging');
      }
    }
  }

  function pulseEmptyPalette() {
    const palette = root.querySelector('[data-el="palette"]');
    if (!palette) return;
    palette.classList.remove('is-shake');
    void palette.offsetWidth;
    palette.classList.add('is-shake');
  }

  function redrawBoardNow() {
    if (screen !== 'play') return;
    const canvas = root.querySelector('[data-el="canvas"]');
    const stg = stageList[stageIdx];
    if (!canvas || !stg) return;
    const dragVisual = computeDragVisual(stg);
    const trace = traceLasers(stg.emitter, stg.walls, stg.fixed, playerMirrors, stg.targets);
    drawOpticalBoard(canvas, stg, playerMirrors, trace, showAngles, animPhase, dragVisual);
  }

  function startAnim() {
    if (rafId !== null) return;
    lastTime = performance.now();
    const tick = (now) => {
      if (destroyed) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      animPhase += dt;
      if (screen === 'play') {
        redrawBoardNow();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function stopAnim() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function loadStage(idx) {
    stageIdx = idx;
    playerMirrors = [];
    selectedOri = 0;
    drag = null;
    hintOpen = false;
    hintUsed = false;
    stageCleared = false;
  }

  function startCourse(id) {
    courseId = id;
    stageList = id === 'all' ? STAGES.slice() : STAGES.filter((s) => s.course === id);
    score = 0;
    clearedCount = 0;
    screen = 'play';
    loadStage(0);
    sound.play('click');
    render();
    startAnim();
  }

  function commitMirrorChange(nextMirrors, sfx = 'click') {
    const stg = stageList[stageIdx];
    playerMirrors = nextMirrors;
    const trace = traceLasers(stg.emitter, stg.walls, stg.fixed, playerMirrors, stg.targets);
    if (!stageCleared && trace.hitTargets.size === stg.targets.length) {
      stageCleared = true;
      clearedCount += 1;
      score += hintUsed ? 100 : 150;
      sound.play('correct');
    } else if (sfx) {
      sound.play(sfx);
    }
    render();
  }

  function handleWindowPointerMove(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    drag.curX = e.clientX;
    drag.curY = e.clientY;
    if (!drag.moved) {
      const dist = Math.hypot(drag.curX - drag.startX, drag.curY - drag.startY);
      if (dist > 6) {
        drag.moved = true;
      }
    }
    if (drag.moved && drag.source !== 'board-empty') {
      syncDragDom();
      redrawBoardNow();
    }
  }

  function handleWindowPointerUp(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const currentDrag = drag;
    drag = null;
    syncDragDom();

    if (screen !== 'play' || stageCleared) return;
    const stg = stageList[stageIdx];
    if (!stg) return;

    const canvas = root.querySelector('[data-el="canvas"]');
    const dropCell = getClientCell(canvas, e.clientX, e.clientY);

    if (currentDrag.source === 'palette') {
      if (currentDrag.moved) {
        if (dropCell) {
          const res = placeMirror(stg, playerMirrors, dropCell.c, dropCell.r, currentDrag.ori);
          if (res.ok) {
            selectedOri = currentDrag.ori;
            commitMirrorChange(res.mirrors, 'click');
            return;
          }
          sound.play('wrong');
        }
        redrawBoardNow();
      } else {
        // パレットタップ：向きを選択して空きマスタップ配置モードに切り替え
        selectedOri = currentDrag.ori;
        sound.play('click');
        render();
      }
      return;
    }

    if (currentDrag.source === 'board') {
      if (currentDrag.moved) {
        if (!dropCell) {
          // 盤面外（左パレット側など）へドラッグ → 回収して残り枚数を戻す
          const res = removeMirrorAt(playerMirrors, currentDrag.fromC, currentDrag.fromR);
          if (res.ok) {
            commitMirrorChange(res.mirrors, 'drop');
            return;
          }
        } else {
          const res = moveMirror(
            stg,
            playerMirrors,
            currentDrag.fromC,
            currentDrag.fromR,
            dropCell.c,
            dropCell.r
          );
          if (res.ok) {
            if (res.reason !== 'same-cell') {
              commitMirrorChange(res.mirrors, 'click');
              return;
            }
          } else {
            sound.play('wrong');
          }
        }
        redrawBoardNow();
      } else {
        // 盤面上の鏡をクリック／タップ → その場で時計回りに90°回転
        const res = rotateMirrorAt(playerMirrors, currentDrag.fromC, currentDrag.fromR);
        if (res.ok) {
          commitMirrorChange(res.mirrors, 'click');
        }
      }
      return;
    }

    if (currentDrag.source === 'board-empty') {
      // 空きマスタップ → パレットで選択中の向きの鏡を配置
      if (
        !currentDrag.moved &&
        dropCell &&
        dropCell.c === currentDrag.fromC &&
        dropCell.r === currentDrag.fromR
      ) {
        const res = placeMirror(stg, playerMirrors, dropCell.c, dropCell.r, selectedOri);
        if (res.ok) {
          commitMirrorChange(res.mirrors, 'click');
        } else if (res.reason === 'empty-hand') {
          sound.play('wrong');
          pulseEmptyPalette();
        }
      }
    }
  }

  function handleWindowPointerCancel(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    drag = null;
    syncDragDom();
    redrawBoardNow();
  }

  function nextStage() {
    if (stageIdx + 1 >= stageList.length) {
      screen = 'result';
      const res = scoreApi.submit(meta.id, score);
      sound.play(res.isNewRecord || clearedCount === stageList.length ? 'fanfare' : 'win');
      render(res);
      return;
    }
    loadStage(stageIdx + 1);
    sound.play('click');
    render();
  }

  function render(resultMeta = null) {
    if (destroyed) return;
    const best = scoreApi.getBest(meta.id) || 0;
    const season = scoreApi.getSeasonInfo().label || '今月';

    if (screen === 'title') {
      root.innerHTML = `
        <div class="lol-shell is-narrow">
          <section class="lol-card lol-hero">
            <span class="lol-badge">🔦 中学理科「光の反射」体感パズル（全12問）</span>
            <h1 class="lol-title">レーザー反射・光学ラボ</h1>
            <p class="lol-sub">
              パレットから表裏のある鏡をドラッグ（または選択タップ）で配置し、90°回転でレーザーを🌟ゴールへ導こう！<br>
              「入射角 ＝ 反射角」「光の直進・分岐・交差」がリアルタイム光線追跡で楽しく身につきます。
            </p>

            <div class="lol-course-grid">
              ${COURSES.map((c) => `
                <button type="button" class="lol-course-btn ${c.id === 'all' ? 'is-all' : ''}" data-course="${c.id}">
                  <div class="lol-course-top">
                    <span class="lol-course-name">${c.emoji} ${c.name}</span>
                    <span class="lol-course-tag">${c.badge}</span>
                  </div>
                  <div class="lol-course-desc">${c.desc}</div>
                </button>
              `).join('')}
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:2px;">
              <button type="button" class="lol-btn-secondary" data-action="guide">📖 1分でわかる光の反射まとめ</button>
            </div>

            <div style="font-size:12px;font-weight:800;color:#64748b;">
              🏆 ${season}ベスト：${best.toLocaleString()} pts ／ ドラッグ＆選択タップ配置・タップで90°回転・盤面外ドラッグで回収
            </div>
          </section>
        </div>
      `;

      root.querySelectorAll('[data-course]').forEach((btn) => {
        btn.addEventListener('click', () => startCourse(btn.dataset.course));
      });
      root.querySelector('[data-action="guide"]').addEventListener('click', () => {
        screen = 'guide';
        sound.play('click');
        render();
      });
      return;
    }

    if (screen === 'guide') {
      root.innerHTML = `
        <div class="lol-shell is-narrow">
          <section class="lol-card lol-hero">
            <span class="lol-badge">📖 1分でわかる！中学理科「光の性質」</span>
            <h2 class="lol-title">光の反射・直進 4つのポイント</h2>
            <div class="lol-guide-grid">
              <div class="lol-guide-item">
                <b>📐 ① 光の反射の法則（表と裏）</b><br>
                鏡の<b>光る表（反射面）</b>に光が当たると、<b>入射角 ＝ 反射角</b> で90°跳ね返ります。暗い裏板に当たると反射せずピタッと止まります！
              </div>
              <div class="lol-guide-item">
                <b>➡️ ② 光の直進性</b><br>
                同じ物質（空気など）の中では、光は必ずまっすぐ進みます。遮光ブロック（壁）に当たるとそこで止まります。
              </div>
              <div class="lol-guide-item">
                <b>💎 ③ ハーフミラー（分岐）</b><br>
                光の一部を通して、残りを反射する特別な鏡。1本のレーザーを2方向に分けて使えます！
              </div>
              <div class="lol-guide-item">
                <b>✨ ④ 光の独立性（交差）</b><br>
                2本の光が途中でぶつかって交差しても、お互いに邪魔をせずそのまま真っすぐ通り抜けます。
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
              <button type="button" class="lol-btn-primary" data-action="start-basic">🪞 基本コースから挑戦！</button>
              <button type="button" class="lol-btn-secondary" data-action="back">← タイトルに戻る</button>
            </div>
          </section>
        </div>
      `;
      root.querySelector('[data-action="start-basic"]').addEventListener('click', () => startCourse('basic'));
      root.querySelector('[data-action="back"]').addEventListener('click', () => {
        screen = 'title';
        sound.play('click');
        render();
      });
      return;
    }

    if (screen === 'play') {
      const stg = stageList[stageIdx];
      const trace = traceLasers(stg.emitter, stg.walls, stg.fixed, playerMirrors, stg.targets);
      const remain = getRemainingMirrors(stg, playerMirrors);
      const isDepleted = remain <= 0;

      root.innerHTML = `
        <div class="lol-shell">
          <div class="lol-topbar">
            <div class="lol-pills">
              <span class="lol-pill cyan">${stg.badge}：${stg.title}</span>
              <span class="lol-pill">実験 ${stageIdx + 1} / ${stageList.length}</span>
              <span class="lol-pill ${isDepleted ? 'empty' : 'amber'}" data-el="remain-pill">🪞 残り鏡：${remain} / ${stg.hand}枚</span>
              <span class="lol-pill green">⚡ ${score} pts</span>
            </div>
            <div class="lol-pills">
              <button type="button" class="lol-mini-btn ${showAngles ? 'active' : ''}" data-action="angles">📐 角度${showAngles ? 'ON' : 'OFF'}</button>
              <button type="button" class="lol-mini-btn ${hintOpen ? 'active' : ''}" data-action="hint">💡 ヒント</button>
              <button type="button" class="lol-mini-btn" data-action="reset">↺ リセット</button>
              <button type="button" class="lol-mini-btn" data-action="quit">タイトル</button>
            </div>
          </div>

          <div class="lol-mission">
            <span>🎯 ${stg.mission}</span>
            <span class="lol-pill ${trace.hitTargets.size === stg.targets.length ? 'green' : ''}">⭐ 点灯 ${trace.hitTargets.size} / ${stg.targets.length}</span>
          </div>

          ${hintOpen ? `<div class="lol-hint-box">💡 ${stg.tip}</div>` : ''}

          <div class="lol-stage-area">
            <aside class="lol-palette" data-el="palette" aria-label="鏡ブロックパレット">
              <div class="lol-palette-head">
                <span class="lol-palette-title">🪞 鏡パレット</span>
                <span class="lol-palette-count ${isDepleted ? 'is-empty' : ''}" data-el="palette-count">残り ${remain} / ${stg.hand} 枚</span>
              </div>

              <div class="lol-palette-grid">
                ${MIRROR_ORIENTATIONS.map((m) => `
                  <button
                    type="button"
                    class="lol-palette-card ${selectedOri === m.ori ? 'is-selected' : ''} ${isDepleted || stageCleared ? 'is-disabled' : ''}"
                    data-ori="${m.ori}"
                    aria-pressed="${selectedOri === m.ori ? 'true' : 'false'}"
                    aria-disabled="${isDepleted || stageCleared ? 'true' : 'false'}"
                    title="${m.title}（${m.pairText}に反射）"
                  >
                    ${renderMirrorSvg(m.ori, 48, 'p')}
                    <span class="lol-palette-card-label">${m.title}</span>
                    <span class="lol-palette-card-sub">${m.pairText}</span>
                  </button>
                `).join('')}
              </div>

              ${isDepleted && !stageCleared ? `
                <div class="lol-palette-status">残り0枚：盤面の鏡をドラッグ移動・回転・回収できます</div>
              ` : ''}

              <div class="lol-palette-legend">
                <div class="lol-legend-row"><span class="lol-swatch-front"></span><span>表（光る面）：90°反射</span></div>
                <div class="lol-legend-row"><span class="lol-swatch-back"></span><span>裏（暗い板）：光が停止</span></div>
              </div>
            </aside>

            <div class="lol-board-wrap">
              <canvas class="lol-canvas" data-el="canvas"></canvas>
            </div>
          </div>

          ${stageCleared ? `
            <div class="lol-feedback">
              <div style="flex:1;min-width:200px;">⭕ クリア！ ${stg.explain}</div>
              <button type="button" class="lol-btn-primary" data-action="next">
                ${stageIdx + 1 >= stageList.length ? '🏆 結果を見る (Enter)' : '▶ 次の実験へ (Enter)'}
              </button>
            </div>
          ` : `
            <div class="lol-dock">
              <span>🪞 パレットからドラッグ（または選択して空きマスタップ）で配置</span>
              <span>🔄 盤面の鏡タップ：90°回転 ／ ドラッグ：移動</span>
              <span>↩ 盤面外へドラッグ・右クリック：回収</span>
            </div>
          `}

          <div class="lol-drag-ghost" data-el="drag-ghost" aria-hidden="true"></div>
        </div>
      `;

      // パレットカード（PointerDown でドラッグ開始 または 選択タップ / キーボード選択対応）
      root.querySelectorAll('[data-ori]').forEach((card) => {
        card.addEventListener('pointerdown', (e) => {
          if (e.button !== undefined && e.button !== 0) return;
          if (stageCleared) return;
          const ori = Number(card.dataset.ori);
          const curRemain = getRemainingMirrors(stg, playerMirrors);
          if (curRemain <= 0) {
            sound.play('wrong');
            pulseEmptyPalette();
            return;
          }
          e.preventDefault();
          drag = {
            source: 'palette',
            ori,
            startX: e.clientX,
            startY: e.clientY,
            curX: e.clientX,
            curY: e.clientY,
            pointerId: e.pointerId,
            moved: false,
          };
        });
        card.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          if (stageCleared) return;
          const curRemain = getRemainingMirrors(stg, playerMirrors);
          if (curRemain <= 0) {
            sound.play('wrong');
            pulseEmptyPalette();
            return;
          }
          selectedOri = Number(card.dataset.ori);
          sound.play('click');
          render();
        });
      });

      const canvas = root.querySelector('[data-el="canvas"]');
      if (canvas) {
        drawOpticalBoard(canvas, stg, playerMirrors, trace, showAngles, animPhase, null);

        canvas.addEventListener('pointerdown', (e) => {
          if (e.button !== undefined && e.button !== 0) return;
          if (stageCleared) return;
          const cell = getClientCell(canvas, e.clientX, e.clientY);
          if (!cell) return;

          const existing = playerMirrors.find((m) => m.c === cell.c && m.r === cell.r);
          if (existing) {
            e.preventDefault();
            drag = {
              source: 'board',
              ori: existing.ori,
              fromC: cell.c,
              fromR: cell.r,
              startX: e.clientX,
              startY: e.clientY,
              curX: e.clientX,
              curY: e.clientY,
              pointerId: e.pointerId,
              moved: false,
            };
            return;
          }

          if (!isCellBlocked(stg, cell.c, cell.r)) {
            e.preventDefault();
            drag = {
              source: 'board-empty',
              ori: selectedOri,
              fromC: cell.c,
              fromR: cell.r,
              startX: e.clientX,
              startY: e.clientY,
              curX: e.clientX,
              curY: e.clientY,
              pointerId: e.pointerId,
              moved: false,
            };
          }
        });

        canvas.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          if (stageCleared) return;
          const cell = getClientCell(canvas, e.clientX, e.clientY);
          if (!cell) return;
          const res = removeMirrorAt(playerMirrors, cell.c, cell.r);
          if (res.ok) {
            commitMirrorChange(res.mirrors, 'drop');
          }
        });
      }

      root.querySelector('[data-action="angles"]').addEventListener('click', () => {
        showAngles = !showAngles;
        sound.play('click');
        render();
      });
      root.querySelector('[data-action="hint"]').addEventListener('click', () => {
        hintOpen = !hintOpen;
        if (hintOpen) hintUsed = true;
        sound.play('click');
        render();
      });
      root.querySelector('[data-action="reset"]').addEventListener('click', () => {
        if (stageCleared) return;
        playerMirrors = [];
        drag = null;
        sound.play('drop');
        render();
      });
      root.querySelector('[data-action="quit"]').addEventListener('click', () => {
        screen = 'title';
        drag = null;
        sound.play('click');
        render();
      });
      const nextBtn = root.querySelector('[data-action="next"]');
      if (nextBtn) nextBtn.addEventListener('click', nextStage);
      return;
    }

    if (screen === 'result') {
      const course = COURSES.find((c) => c.id === courseId) || COURSES[0];
      const isNew = Boolean(resultMeta && resultMeta.isNewRecord && score > 0);
      root.innerHTML = `
        <div class="lol-shell is-narrow">
          <section class="lol-card lol-hero">
            <span class="lol-badge">${course.emoji} ${course.name} クリア！</span>
            ${isNew ? '<span class="lol-pill amber">🎉 今月の NEW RECORD!</span>' : ''}
            <h2 class="lol-title">🏆 ${score.toLocaleString()} pts</h2>
            <p class="lol-sub">
              クリア実験数：<b>${clearedCount} / ${stageList.length} 問</b>（今月ベスト：${Math.max(best, score).toLocaleString()} pts）<br>
              片面鏡の表裏と90°回転・光の分岐と交差をバッチリ体感できたね！
            </p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px;">
              <button type="button" class="lol-btn-primary" data-action="retry">🔄 もういちど挑戦</button>
              <button type="button" class="lol-btn-secondary" data-action="courses">📚 コース選択</button>
              <button type="button" class="lol-btn-secondary" data-action="share">📋 結果をコピー</button>
            </div>
            <div data-el="toast" style="font-size:12px;font-weight:800;color:#059669;min-height:16px;"></div>
          </section>
        </div>
      `;

      root.querySelector('[data-action="retry"]').addEventListener('click', () => startCourse(courseId));
      root.querySelector('[data-action="courses"]').addEventListener('click', () => {
        screen = 'title';
        sound.play('click');
        render();
      });
      root.querySelector('[data-action="share"]').addEventListener('click', async () => {
        sound.play('click');
        const ok = await shareApi.copyResult({
          gameTitle: meta.title,
          scoreText: `${score.toLocaleString()} pts`,
          rank: clearedCount === stageList.length ? 'S' : 'A',
          extra: `${course.name} 全${clearedCount}/${stageList.length}問クリア`,
        });
        const t = root.querySelector('[data-el="toast"]');
        if (t) t.textContent = ok ? '✅ 結果をコピーしました！' : '⚠️ コピーできませんでした';
      });
    }
  }

  function handleKeyDown(e) {
    if (destroyed || screen !== 'play') return;
    if (stageCleared && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      nextStage();
    }
  }

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('pointermove', handleWindowPointerMove);
  window.addEventListener('pointerup', handleWindowPointerUp);
  window.addEventListener('pointercancel', handleWindowPointerCancel);
  render();

  return {
    destroy() {
      destroyed = true;
      drag = null;
      stopAnim();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('pointercancel', handleWindowPointerCancel);
      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
      container.innerHTML = '';
    },
  };
}
