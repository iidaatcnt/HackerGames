/**
 * HackerGames 学習ゲーム
 * 『レーザー反射・光学ラボ』
 *
 * 鏡（ミラー）と分岐プリズムを配置・回転させてレーザーをゴールへ導く中学理科パズル。
 * 「入射角 ＝ 反射角」「光の直進・独立性」「光の分岐」をリアルタイム光線追跡アニメーションで体感！
 * - 明るく爽やかな理科実験室デザイン（Canvas 2D + ライト＆ポップUI、CSSプレフィックス lol-）
 * - 外部ライブラリ・外部画像ゼロ（100% Vanilla JS + Canvas 2D + Scoped CSS）
 * - 3コース全12ステージ ＋ 全12問マスター ＋ 自由光学ベンチ ＋ 基本まとめシート
 * - 13インチMacBookでもスクロールなしで1画面フィット設計
 */

export const meta = {
  id: 'laser-optics-lab',
  title: 'レーザー反射・光学ラボ',
  subtitle: '鏡の角度を調整してレーザーをゴールへ導け！光の反射と直進を体感する理科パズル（全12問）',
  category: 'study',
  grade: ['jhs1', 'jhs2', 'jhs3'],
  playTime: 'short',
  tags: ['理科', '光の反射', 'パズル', '物理', '実験'],
  controls: 'タップで鏡を配置・回転 / 右クリックで回収',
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
const COLS = 8;
const ROWS = 6;

const DIR_VEC = {
  E: { dx: 1, dy: 0 },
  W: { dx: -1, dy: 0 },
  N: { dx: 0, dy: -1 },
  S: { dx: 0, dy: 1 },
};

const REFLECT_SLASH = { E: 'N', N: 'E', W: 'S', S: 'W' };      // 「/」鏡
const REFLECT_BACK = { E: 'S', S: 'E', W: 'N', N: 'W' };       // 「\」鏡

const COURSES = [
  {
    id: 'basic',
    emoji: '🪞',
    name: '光の反射の基本（全4問）',
    desc: '鏡を置いて角度（／・＼）を切り替え、入射角＝反射角でゴールへ導こう！',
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

const STAGES = [
  // --- コース1: 光の反射の基本 ---
  {
    id: 'O1',
    course: 'basic',
    badge: '基本 1',
    title: 'はじめての反射',
    mission: '鏡を1枚置いて、レーザーを90°上に曲げて⭐ゴールに当てよう！',
    tip: 'レーザーがまっすぐ進む先（右から4マス目・下から3マス目）に「／」の鏡を置くと上に反射するよ！',
    explain: '光はまっすぐ進み、45°の鏡に当たると「入射角45°＝反射角45°」でちょうど90°向きを変えます！',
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
    tip: '壁の手前で「／」で上に曲げて、ゴールと同じ高さで「／」でもう一度右へ曲げよう！',
    explain: '遮光ブロック（壁）に当たった光は止まります。鏡を2枚組み合わせれば障害物をかんたんに迂回できます！',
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
    tip: '右向きを下に曲げるのは「＼」、下向きを右に曲げるのも「＼」だよ！',
    explain: '「＼」の鏡は右↔下・左↔上をつなぎます。2枚並べると光を平行移動（Z字反射）できます！',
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
    tip: '下→右（＼）、右→下（＼）、下→左（／）の3回反射で壁の裏側へ届けよう！',
    explain: '3枚の鏡でコの字に反射させれば、壁の真裏にも光を届けることができます！',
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
    tip: '分岐プリズム（💎）は光をまっすぐ通しながら、同時に90°反射もするよ。上に伸びた光を右へ曲げよう！',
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
    tip: '上の光を下に曲げ、下の光を右に曲げて十字にクロスさせよう！（どちらも「＼」の鏡だよ）',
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
    tip: '上へ進んで「／」で右→壁の手前で「＼」で下→「＼」で右→最後に「／」で上！',
    explain: '長い迷路でも1ステップずつ反射方向をたどれば必ずゴールへたどり着けます！',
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
    tip: '上の光は一番上で「／」で右へ、下の光は一番下で「／」で左へ曲げよう！',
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
    tip: '壁のすき間は上から3行目！まず「＼」で下に降りて、すき間の高さで「＼」で右へ通そう。',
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
    tip: 'まず上に逃げて（／）、一番上で右へ（／）、右端で下へ（＼）、下で左へ（／）の4枚ルート！',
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
    tip: '上の枝は「／」で右上の⭐へ。右の枝は壁の手前で下へ（＼）、一番下で右へ（＼）進めば2つ目の💎に届くよ！',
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
    tip: '右の枝は壁の前で「／」→「／」で右の💎へ。上の枝は壁の下で左へ（＼）→左端で上へ（＼）→左上で右へ（／）！',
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
 * 光線追跡エンジン（複数分岐・ループ防止・反射角情報つき）
 */
function traceLasers(emitter, walls, fixed, playerMirrors, targets) {
  const wallSet = new Set(walls.map((w) => `${w.c},${w.r}`));
  const fixedMap = new Map(fixed.map((f) => [`${f.c},${f.r}`, f.kind]));
  const mirrorMap = new Map(playerMirrors.map((m) => [`${m.c},${m.r}`, m.kind]));
  const targetSet = new Set(targets.map((t) => `${t.c},${t.r}`));

  const segments = []; // { c1, r1, c2, r2 }
  const bounces = [];  // { c, r, kind }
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
        // 壁の手前縁でストップ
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

      const fKind = fixedMap.get(key);
      const mKind = mirrorMap.get(key);
      const obj = mKind || fKind;

      if (obj === 'slash' || obj === 'back') {
        segments.push({ c1: c, r1: r, c2: nc, r2: nr });
        bounces.push({ c: nc, r: nr, kind: obj });
        const nextDir = obj === 'slash' ? REFLECT_SLASH[dir] : REFLECT_BACK[dir];
        queue.push({ c: nc, r: nr, dir: nextDir });
        break;
      }

      if (obj === 'split-slash' || obj === 'split-back') {
        segments.push({ c1: c, r1: r, c2: nc, r2: nr });
        const reflectDir = obj === 'split-slash' ? REFLECT_SLASH[dir] : REFLECT_BACK[dir];
        bounces.push({ c: nc, r: nr, kind: obj === 'split-slash' ? 'slash' : 'back' });
        queue.push({ c: nc, r: nr, dir });          // 透過光
        queue.push({ c: nc, r: nr, dir: reflectDir }); // 反射光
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

  return { segments, bounces, hitTargets };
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
      background: linear-gradient(155deg, #ecfeff 0%, #f0f9ff 52%, #eef2ff 100%);
      color: #0f172a;
      font-family: system-ui, -apple-system, 'Hiragino Sans', 'Noto Sans JP', sans-serif;
      padding: 8px 12px 14px;
      box-sizing: border-box;
    }
    .lol-shell {
      max-width: 780px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 7px;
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
      max-width: 600px;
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

    .lol-board-wrap {
      width: 100%;
      max-width: 640px;
      margin: 0 auto;
      background: #0f172a;
      border: 3px solid #22d3ee;
      border-radius: 15px;
      overflow: hidden;
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.16);
      position: relative;
    }
    .lol-canvas {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 640 / 420;
      cursor: pointer;
      touch-action: manipulation;
    }

    .lol-dock {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 7px 11px;
      font-size: 12px;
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

    @media (max-width: 620px) {
      .lol-course-grid,
      .lol-guide-grid {
        grid-template-columns: 1fr;
      }
    }
  `;
  document.head.appendChild(style);
}

function drawOpticalBoard(canvas, stg, playerMirrors, trace, showAngles, phase) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = 640;
  const H = 420;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
    canvas.width = W * dpr;
    canvas.height = H * dpr;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const padX = 24;
  const padY = 12;
  const cellW = (W - padX * 2) / COLS;
  const cellH = (H - padY * 2) / ROWS;

  const cxOf = (c) => padX + (c + 0.5) * cellW;
  const cyOf = (r) => padY + (r + 0.5) * cellH;

  // 実験ベンチ背景（レーザーが映える落ち着いたスレートブルー）
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, H);

  // グリッド線
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 1;
  for (let c = 0; c <= COLS; c++) {
    const x = padX + c * cellW;
    ctx.beginPath();
    ctx.moveTo(x, padY);
    ctx.lineTo(x, H - padY);
    ctx.stroke();
  }
  for (let r = 0; r <= ROWS; r++) {
    const y = padY + r * cellH;
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(W - padX, y);
    ctx.stroke();
  }

  // 遮光ブロック（壁）
  stg.walls.forEach((w) => {
    const x = padX + w.c * cellW + 4;
    const y = padY + w.r * cellH + 4;
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, cellW - 8, cellH - 8, 8);
    ctx.fill();
    ctx.stroke();
    // 斜線ハッチング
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

    // 光の粒アニメーション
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

  // 入射角＝反射角の法線ガイド（ON時）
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
      ctx.fillText('45°=45°', bx, by - 22);
      ctx.restore();
    });
  }

  // 固定分岐プリズム（ハーフミラー）
  stg.fixed.forEach((f) => {
    const cx = cxOf(f.c);
    const cy = cyOf(f.r);
    const r = 22;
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

  // プレイヤーが置いた鏡
  playerMirrors.forEach((m) => {
    const cx = cxOf(m.c);
    const cy = cyOf(m.r);
    const r = 21;
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(cx - 25, cy - 25, 50, 50, 10);
    ctx.fill();
    ctx.stroke();

    // 鏡の裏面（シルバー枠）
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (m.kind === 'slash') {
      ctx.moveTo(cx - r, cy + r);
      ctx.lineTo(cx + r, cy - r);
    } else {
      ctx.moveTo(cx - r, cy - r);
      ctx.lineTo(cx + r, cy + r);
    }
    ctx.stroke();

    // 鏡の反射面（キラキラ水色）
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (m.kind === 'slash') {
      ctx.moveTo(cx - r, cy + r);
      ctx.lineTo(cx + r, cy - r);
    } else {
      ctx.moveTo(cx - r, cy - r);
      ctx.lineTo(cx + r, cy + r);
    }
    ctx.stroke();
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

    // 発射口ノズル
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
  let playerMirrors = []; // { c, r, kind: 'slash' | 'back' }
  let showAngles = true;
  let hintOpen = false;
  let hintUsed = false;
  let stageCleared = false;
  let destroyed = false;

  let rafId = null;
  let animPhase = 0;
  let lastTime = performance.now();

  const root = document.createElement('div');
  root.className = 'lol-root';
  container.innerHTML = '';
  container.appendChild(root);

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
        const canvas = root.querySelector('[data-el="canvas"]');
        const stg = stageList[stageIdx];
        if (canvas && stg) {
          const trace = traceLasers(stg.emitter, stg.walls, stg.fixed, playerMirrors, stg.targets);
          drawOpticalBoard(canvas, stg, playerMirrors, trace, showAngles, animPhase);
        }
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

  function isCellBlocked(stg, c, r) {
    if (stg.emitter.c === c && stg.emitter.r === r) return true;
    if (stg.walls.some((w) => w.c === c && w.r === r)) return true;
    if (stg.fixed.some((f) => f.c === c && f.r === r)) return true;
    if (stg.targets.some((t) => t.c === c && t.r === r)) return true;
    return false;
  }

  function handleCellClick(c, r, isRightClick = false) {
    if (screen !== 'play' || stageCleared) return;
    const stg = stageList[stageIdx];
    if (!stg || c < 0 || c >= COLS || r < 0 || r >= ROWS) return;
    if (isCellBlocked(stg, c, r)) return;

    const existingIdx = playerMirrors.findIndex((m) => m.c === c && m.r === r);
    if (existingIdx >= 0) {
      if (isRightClick) {
        playerMirrors.splice(existingIdx, 1);
        sound.play('drop');
      } else {
        // ／ → ＼ → 回収 の3ステップサイクル（スマホ・片手タップでも超快適！）
        const cur = playerMirrors[existingIdx].kind;
        if (cur === 'slash') {
          playerMirrors[existingIdx].kind = 'back';
          sound.play('click');
        } else {
          playerMirrors.splice(existingIdx, 1);
          sound.play('drop');
        }
      }
    } else if (!isRightClick) {
      if (playerMirrors.length >= stg.hand) {
        sound.play('wrong');
        return;
      }
      playerMirrors.push({ c, r, kind: 'slash' });
      sound.play('click');
    }

    const trace = traceLasers(stg.emitter, stg.walls, stg.fixed, playerMirrors, stg.targets);
    if (trace.hitTargets.size === stg.targets.length) {
      stageCleared = true;
      clearedCount += 1;
      score += hintUsed ? 100 : 150;
      sound.play('correct');
    }
    render();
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
        <div class="lol-shell">
          <section class="lol-card lol-hero">
            <span class="lol-badge">🔦 中学理科「光の反射」体感パズル（全12問）</span>
            <h1 class="lol-title">レーザー反射・光学ラボ</h1>
            <p class="lol-sub">
              マスをタップして鏡を置き、角度（／・＼）を切り替えてレーザーを🌟ゴールへ導こう！<br>
              「入射角 ＝ 反射角」「光の直進・分岐・交差」がパズルで楽しく身につきます。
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
              🏆 ${season}ベスト：${best.toLocaleString()} pts ／ タップ：／配置 → ＼回転 → 回収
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
        <div class="lol-shell">
          <section class="lol-card lol-hero">
            <span class="lol-badge">📖 1分でわかる！中学理科「光の性質」</span>
            <h2 class="lol-title">光の反射・直進 4つのポイント</h2>
            <div class="lol-guide-grid">
              <div class="lol-guide-item">
                <b>📐 ① 光の反射の法則</b><br>
                鏡に光が当たると、<b>入射角 ＝ 反射角</b> になるように跳ね返ります（45°の鏡ならちょうど90°曲がる！）。
              </div>
              <div class="lol-guide-item">
                <b>➡️ ② 光の直進性</b><br>
                同じ物質（空気など）の中では、光は必ずまっすぐ進みます。壁に当たるとそこで止まります。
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
      const remain = stg.hand - playerMirrors.length;

      root.innerHTML = `
        <div class="lol-shell">
          <div class="lol-topbar">
            <div class="lol-pills">
              <span class="lol-pill cyan">${stg.badge}：${stg.title}</span>
              <span class="lol-pill">実験 ${stageIdx + 1} / ${stageList.length}</span>
              <span class="lol-pill amber">🪞 残り鏡：${remain} / ${stg.hand}枚</span>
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

          <div class="lol-board-wrap">
            <canvas class="lol-canvas" data-el="canvas"></canvas>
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
              <span>👆 空きマスをタップ：<b>／</b>配置 → もう一度タップ：<b>＼</b>に回転 → 3回目：回収</span>
              <span>右クリックでも回収できます</span>
            </div>
          `}
        </div>
      `;

      const canvas = root.querySelector('[data-el="canvas"]');
      if (canvas) {
        drawOpticalBoard(canvas, stg, playerMirrors, trace, showAngles, animPhase);
        const toCell = (e) => {
          const rect = canvas.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 640;
          const y = ((e.clientY - rect.top) / rect.height) * 420;
          const padX = 24;
          const padY = 12;
          const cellW = (640 - padX * 2) / COLS;
          const cellH = (420 - padY * 2) / ROWS;
          return {
            c: Math.floor((x - padX) / cellW),
            r: Math.floor((y - padY) / cellH),
          };
        };
        canvas.addEventListener('click', (e) => {
          const { c, r } = toCell(e);
          handleCellClick(c, r, false);
        });
        canvas.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          const { c, r } = toCell(e);
          handleCellClick(c, r, true);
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
        sound.play('drop');
        render();
      });
      root.querySelector('[data-action="quit"]').addEventListener('click', () => {
        screen = 'title';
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
        <div class="lol-shell">
          <section class="lol-card lol-hero">
            <span class="lol-badge">${course.emoji} ${course.name} クリア！</span>
            ${isNew ? '<span class="lol-pill amber">🎉 今月の NEW RECORD!</span>' : ''}
            <h2 class="lol-title">🏆 ${score.toLocaleString()} pts</h2>
            <p class="lol-sub">
              クリア実験数：<b>${clearedCount} / ${stageList.length} 問</b>（今月ベスト：${Math.max(best, score).toLocaleString()} pts）<br>
              入射角＝反射角・光の分岐と交差をバッチリ体感できたね！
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
  render();

  return {
    destroy() {
      destroyed = true;
      stopAnim();
      window.removeEventListener('keydown', handleKeyDown);
      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
      container.innerHTML = '';
    },
  };
}
