/**
 * HackerGames 学習ゲーム
 * 『電気回路・オームの法則ラボ』
 *
 * 中学2〜3年理科の最重要単元「オームの法則（V = I × R）」「直列・並列の合成抵抗」「電力（W = V × I）」を、
 * 電圧(V)と抵抗(Ω)を調整しながら電流計(A/mA)・電圧計(V)・電流アニメーションで体感マスターする実験パズル！
 * - 明るく爽やかな理科実験室デザイン（Canvas 2D + ライト＆ポップUI、CSSプレフィックス ocl-）
 * - 外部ライブラリ・外部画像ゼロ（100% Vanilla JS + Canvas 2D + Scoped CSS）
 * - 3コース全12ステージ ＋ 全12問マスター ＋ 自由実験モード ＋ 1分公式まとめ（V-I-R三角形）
 * - 13インチMacBookでもスクロールなしで1画面フィット設計
 */

export const meta = {
  id: 'ohm-circuit-lab',
  title: '電気回路・オームの法則ラボ',
  subtitle: '電圧V・電流A・抵抗Ωを実験でマスター！直列・並列・電力まで1画面で体感する中学理科ラボ（全12問）',
  category: 'study',
  grade: ['jhs2', 'jhs3'],
  playTime: 'short',
  tags: ['理科', 'オームの法則', '電気回路', '中2理科', '実験'],
  controls: 'タップで電圧・抵抗を調整 / Enterで実験',
  accent: '#eab308',
  emoji: '🔋',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-ohm-circuit-lab-styles';

const COURSES = [
  {
    id: 'basic',
    emoji: '⚡',
    name: 'オームの法則の基本（全4問）',
    desc: 'V = I × R と 1A = 1000mA の関係を、電流計を見ながらパッと暗算！',
    badge: '基本①',
  },
  {
    id: 'series',
    emoji: '🔗',
    name: '直列回路の計算（全4問）',
    desc: '合成抵抗 R = R₁ + R₂ と「電流はどこも同じ・電圧は分け合う」を体感！',
    badge: '基本②',
  },
  {
    id: 'parallel',
    emoji: '🌿',
    name: '並列回路＆電力W（全4問）',
    desc: '「電圧はどこも同じ・電流は合計」＋ 電力 W = V × I のテスト必出問題！',
    badge: '応用・入試',
  },
  {
    id: 'all',
    emoji: '🏆',
    name: '全12問マスターコース',
    desc: '基本・直列・並列・電力の全12実験を通してオームの法則を完全制覇！',
    badge: '総合',
  },
];

const STAGES = [
  // --- コース1: オームの法則の基本 ---
  {
    id: 'E1',
    course: 'basic',
    badge: '基本 1',
    title: '電圧を決めて電流を合わせよう',
    mission: '抵抗 10Ω の回路に、ちょうど 0.5A（500mA）の電流を流そう！電源は何V？',
    goalText: '目標電流：0.5A (500mA)',
    tip: 'オームの法則：V ＝ I × R！ 0.5A × 10Ω ＝ ？V になるよ。',
    explain: 'V ＝ I × R ＝ 0.5A × 10Ω ＝ 5V！ 0.5A は 500mA と同じです。',
    mode: 'single',
    init: { v: 2, r1: 10, r2: 10 },
    controls: { vOptions: [2, 3, 5, 8, 10] },
    fuseA: 1.5,
    check: (sim) => Math.abs(sim.iTotal - 0.5) < 0.001 && !sim.blown,
  },
  {
    id: 'E2',
    course: 'basic',
    badge: '基本 2',
    title: '抵抗を選んで電流をコントロール',
    mission: '電源 6V で、ちょうど 0.3A（300mA）を流したい！抵抗は何Ωを選ぶ？',
    goalText: '目標電流：0.3A (300mA)',
    tip: 'R ＝ V ÷ I！ 6V ÷ 0.3A ＝ 60 ÷ 3 ＝ ？Ω だよ。',
    explain: 'R ＝ V ÷ I ＝ 6V ÷ 0.3A ＝ 20Ω！抵抗が大きいほど電流は小さくなります。',
    mode: 'single',
    init: { v: 6, r1: 10, r2: 10 },
    controls: { r1Options: [10, 15, 20, 30] },
    fuseA: 1.5,
    check: (sim) => Math.abs(sim.iTotal - 0.3) < 0.001 && !sim.blown,
  },
  {
    id: 'E3',
    course: 'basic',
    badge: '基本 3',
    title: '600mA を流す抵抗を見つけよう',
    mission: '電源 12V で、ちょうど 600mA（0.6A）の電流を流そう！抵抗は何Ω？',
    goalText: '目標電流：600mA (0.6A)',
    tip: 'まず 600mA ＝ 0.6A に直そう！ R ＝ 12V ÷ 0.6A ＝ ？Ω。',
    explain: '600mA ＝ 0.6A。R ＝ 12V ÷ 0.6A ＝ 20Ω！テストでは mA → A の変換が超重要です。',
    mode: 'single',
    init: { v: 12, r1: 30, r2: 10 },
    controls: { r1Options: [10, 20, 30, 40] },
    fuseA: 1.5,
    check: (sim) => Math.abs(sim.iTotal - 0.6) < 0.001 && !sim.blown,
  },
  {
    id: 'E4',
    course: 'basic',
    badge: '基本 4',
    title: 'ヒューズを守れ！安全最大パワー',
    mission: '1.0A を超えるとヒューズが切れる！抵抗 6Ω でちょうど 1.0A を流す電圧は？',
    goalText: 'ヒューズを守って 1.0A',
    tip: 'V ＝ 1.0A × 6Ω ＝ ？V。それより高い電圧をかけると過電流でヒューズが飛ぶよ！',
    explain: '6V ÷ 6Ω ＝ 1.0A でピッタリ安全最大出力！9Vや12Vだと1.0Aを超えてヒューズが切れます。',
    mode: 'single',
    init: { v: 3, r1: 6, r2: 10 },
    controls: { vOptions: [3, 6, 9, 12] },
    fuseA: 1.05,
    check: (sim) => Math.abs(sim.iTotal - 1.0) < 0.001 && !sim.blown,
  },

  // --- コース2: 直列回路 ---
  {
    id: 'E5',
    course: 'series',
    badge: '直列 1',
    title: '直列の合成抵抗 R = R₁ + R₂',
    mission: '10Ω と 20Ω の直列回路に、ちょうど 0.2A（200mA）を流そう！電源は何V？',
    goalText: '目標電流：0.2A (200mA)',
    tip: '直列の合成抵抗はたし算！ 10Ω ＋ 20Ω ＝ 30Ω。V ＝ 0.2A × 30Ω ＝ ？V。',
    explain: '直列回路の合成抵抗は 10＋20＝30Ω。よって V ＝ 0.2A × 30Ω ＝ 6V です！',
    mode: 'series',
    init: { v: 3, r1: 10, r2: 20 },
    controls: { vOptions: [3, 6, 9, 12] },
    fuseA: 1.5,
    check: (sim) => Math.abs(sim.iTotal - 0.2) < 0.001 && !sim.blown,
  },
  {
    id: 'E6',
    course: 'series',
    badge: '直列 2',
    title: '直列の電圧の分け合い',
    mission: '電源 10V、抵抗A 20Ω の直列回路。抵抗Bにかかる電圧をちょうど 6V にするには抵抗Bは何Ω？',
    goalText: '抵抗Bの電圧 V₂ ＝ 6V',
    tip: '直列は電圧を抵抗の比で分け合うよ！ V₁=4V、V₂=6V（比 2:3）にするなら、20Ω : ？Ω ＝ 2 : 3！',
    explain: '抵抗Bを 30Ω にすると合計 50Ω → 電流 0.2A。V₁ ＝ 0.2×20 ＝ 4V、V₂ ＝ 0.2×30 ＝ 6V（合計10V）！',
    mode: 'series',
    init: { v: 10, r1: 20, r2: 10 },
    controls: { r2Options: [10, 20, 30, 40] },
    fuseA: 1.5,
    check: (sim) => Math.abs(sim.v2 - 6) < 0.01 && !sim.blown,
  },
  {
    id: 'E7',
    course: 'series',
    badge: '直列 3',
    title: '全体の抵抗から逆算しよう',
    mission: '電源 12V、抵抗A 10Ω の直列回路。回路全体の電流を 0.4A（400mA）にする抵抗Bは？',
    goalText: '目標電流：0.4A (400mA)',
    tip: '全体の抵抗は 12V ÷ 0.4A ＝ 30Ω！抵抗Aが 10Ω だから、残りの抵抗Bは？',
    explain: '全体の抵抗 R ＝ 12 ÷ 0.4 ＝ 30Ω。よって R₂ ＝ 30 − 10 ＝ 20Ω です！',
    mode: 'series',
    init: { v: 12, r1: 10, r2: 10 },
    controls: { r2Options: [10, 20, 30, 50] },
    fuseA: 1.5,
    check: (sim) => Math.abs(sim.iTotal - 0.4) < 0.001 && !sim.blown,
  },
  {
    id: 'E8',
    course: 'series',
    badge: '直列 4',
    title: '直列回路でピッタリ 500mA！',
    mission: '15Ω と 5Ω が直列につながっているよ。ちょうど 500mA（0.5A）流す電圧は？',
    goalText: '目標電流：500mA (0.5A)',
    tip: '合成抵抗は 15Ω ＋ 5Ω ＝ 20Ω！ 0.5A × 20Ω ＝ ？V だよ。',
    explain: '合成抵抗 20Ω × 0.5A ＝ 10V！直列はまず「抵抗を足す」のが鉄則です。',
    mode: 'series',
    init: { v: 4, r1: 15, r2: 5 },
    controls: { vOptions: [4, 6, 8, 10, 12] },
    fuseA: 1.5,
    check: (sim) => Math.abs(sim.iTotal - 0.5) < 0.001 && !sim.blown,
  },

  // --- コース3: 並列回路＆電力 ---
  {
    id: 'E9',
    course: 'parallel',
    badge: '並列 1',
    title: '並列はどちらの枝にも同じ電圧！',
    mission: '10Ω と 20Ω の並列回路。全体の電流をちょうど 0.9A（900mA）にする電源電圧は？',
    goalText: '全体電流：0.9A (900mA)',
    tip: '並列は両方の枝に同じ電圧がかかるよ！6Vなら 6÷10＝0.6A と 6÷20＝0.3A で合計は…？',
    explain: '6Vのとき、枝Aは 6÷10＝0.6A、枝Bは 6÷20＝0.3A。並列の全体電流はたし算で 0.6＋0.3＝0.9A！',
    mode: 'parallel',
    init: { v: 2, r1: 10, r2: 20 },
    controls: { vOptions: [2, 4, 6, 8, 10] },
    fuseA: 2.0,
    check: (sim) => Math.abs(sim.iTotal - 0.9) < 0.001 && !sim.blown,
  },
  {
    id: 'E10',
    course: 'parallel',
    badge: '並列 2',
    title: '枝Bの抵抗を決めて合計 1.0A！',
    mission: '電源 12V の並列回路（枝Aは 20Ω）。全体の電流をちょうど 1.0A にする枝Bの抵抗は？',
    goalText: '全体電流：1.0A (1000mA)',
    tip: '枝Aの電流は 12V ÷ 20Ω ＝ 0.6A。全体 1.0A にするには枝Bに 0.4A 流したい！ 12 ÷ 0.4 ＝ ？Ω',
    explain: '枝Aが 0.6A なので、枝Bは 1.0 − 0.6 ＝ 0.4A。よって R₂ ＝ 12V ÷ 0.4A ＝ 30Ω です！',
    mode: 'parallel',
    init: { v: 12, r1: 20, r2: 20 },
    controls: { r2Options: [15, 20, 30, 60] },
    fuseA: 2.0,
    check: (sim) => Math.abs(sim.iTotal - 1.0) < 0.001 && !sim.blown,
  },
  {
    id: 'E11',
    course: 'parallel',
    badge: '電力 1',
    title: '電力 W = V × I を合わせよう！',
    mission: '抵抗 10Ω の電熱線で、ちょうど 3.6W の電力を出そう！電源は何Vにする？',
    goalText: '目標電力：3.6 W',
    tip: '電力 W ＝ 電圧 V × 電流 I！ 6V なら電流は 0.6A なので、6V × 0.6A ＝ ？W。',
    explain: '6V のとき電流は 0.6A。電力 W ＝ 6V × 0.6A ＝ 3.6W です！電圧が2倍になると電力は4倍になります。',
    mode: 'single',
    init: { v: 3, r1: 10, r2: 10 },
    controls: { vOptions: [3, 4, 6, 8, 10] },
    fuseA: 2.0,
    check: (sim) => Math.abs(sim.watts - 3.6) < 0.01 && !sim.blown,
  },
  {
    id: 'E12',
    course: 'parallel',
    badge: '最終試験',
    title: '並列回路＋電力 3.6W マスター！',
    mission: '15Ω と 30Ω の並列回路で、回路全体の電力をちょうど 3.6W にする電圧は？',
    goalText: '目標電力：3.6 W（電流 0.6A）',
    tip: '6V のとき、枝Aは 6÷15＝0.4A、枝Bは 6÷30＝0.2A。合計 0.6A なので電力は 6V × 0.6A ＝ ？W！',
    explain: 'お見事！15Ωと30Ωの並列は合成抵抗 10Ω と同じ！6Vで 0.6A が流れ、電力 3.6W になります。',
    mode: 'parallel',
    init: { v: 3, r1: 15, r2: 30 },
    controls: { vOptions: [3, 6, 9, 12] },
    fuseA: 2.0,
    check: (sim) => Math.abs(sim.watts - 3.6) < 0.01 && !sim.blown,
  },
];

function simulateOhm(st, fuseA = 2.0) {
  if (!st.switchOn) {
    return { iTotal: 0, i1: 0, i2: 0, v1: 0, v2: 0, rEq: 0, watts: 0, blown: false };
  }
  let rEq = st.r1;
  let iTotal = 0;
  let i1 = 0;
  let i2 = 0;
  let v1 = 0;
  let v2 = 0;

  if (st.mode === 'single') {
    rEq = st.r1;
    iTotal = st.v / rEq;
    i1 = iTotal;
    v1 = st.v;
  } else if (st.mode === 'series') {
    rEq = st.r1 + st.r2;
    iTotal = st.v / rEq;
    i1 = iTotal;
    i2 = iTotal;
    v1 = iTotal * st.r1;
    v2 = iTotal * st.r2;
  } else {
    rEq = (st.r1 * st.r2) / (st.r1 + st.r2);
    i1 = st.v / st.r1;
    i2 = st.v / st.r2;
    iTotal = i1 + i2;
    v1 = st.v;
    v2 = st.v;
  }

  const blown = iTotal > fuseA;
  if (blown) {
    return { iTotal: 0, i1: 0, i2: 0, v1: 0, v2: 0, rEq, watts: 0, blown: true, rawI: iTotal };
  }
  const watts = st.v * iTotal;
  return { iTotal, i1, i2, v1, v2, rEq, watts, blown: false };
}

function fmtA(a) {
  return `${a.toFixed(2).replace(/\.?0+$/, '') || '0'} A`;
}
function fmtmA(a) {
  return `${Math.round(a * 1000)} mA`;
}
function fmtV(v) {
  return `${v.toFixed(1).replace(/\.0$/, '')} V`;
}
function fmtW(w) {
  return `${w.toFixed(2).replace(/\.?0+$/, '') || '0'} W`;
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .ocl-root {
      width: 100%;
      height: 100%;
      min-height: 100%;
      overflow-y: auto;
      background: linear-gradient(155deg, #fefce8 0%, #f0f9ff 52%, #ecfdf5 100%);
      color: #0f172a;
      font-family: system-ui, -apple-system, 'Hiragino Sans', 'Noto Sans JP', sans-serif;
      padding: 8px 12px 16px;
      box-sizing: border-box;
    }
    .ocl-shell {
      max-width: 780px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .ocl-card {
      background: #ffffff;
      border: 2px solid #fde047;
      border-radius: 16px;
      box-shadow: 0 8px 22px rgba(234, 179, 8, 0.08);
      padding: 14px 16px;
    }
    .ocl-hero {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 9px;
      padding: 18px;
    }
    .ocl-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 999px;
      background: #fef9c3;
      border: 1.5px solid #facc15;
      color: #854d0e;
      font-size: 12px;
      font-weight: 800;
    }
    .ocl-title {
      margin: 0;
      font-size: clamp(20px, 3.6vw, 26px);
      font-weight: 900;
      color: #0f172a;
    }
    .ocl-sub {
      margin: 0;
      font-size: 13.5px;
      color: #475569;
      line-height: 1.55;
      max-width: 600px;
    }
    .ocl-course-grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px;
    }
    .ocl-course-btn {
      text-align: left;
      background: #fffef5;
      border: 2px solid #fde047;
      border-radius: 14px;
      padding: 11px 13px;
      cursor: pointer;
      transition: transform 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .ocl-course-btn:hover {
      transform: translateY(-2px);
      border-color: #eab308;
      box-shadow: 0 6px 14px rgba(234, 179, 8, 0.18);
    }
    .ocl-course-btn.is-all {
      background: linear-gradient(135deg, #fefce8 0%, #e0f2fe 100%);
      border-color: #38bdf8;
    }
    .ocl-course-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .ocl-course-name { font-size: 14px; font-weight: 900; color: #0f172a; }
    .ocl-course-tag {
      font-size: 10.5px;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 999px;
      background: #fef3c7;
      color: #92400e;
      white-space: nowrap;
    }
    .ocl-course-desc { font-size: 12px; color: #475569; line-height: 1.4; }

    .ocl-topbar {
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
    .ocl-pills { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    .ocl-pill {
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
    .ocl-pill.amber { background: #fef3c7; color: #b45309; }
    .ocl-pill.sky { background: #e0f2fe; color: #0369a1; }
    .ocl-pill.green { background: #d1fae5; color: #047857; }
    .ocl-mini-btn {
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      border-radius: 9px;
      padding: 4px 9px;
      font-size: 11.5px;
      font-weight: 800;
      cursor: pointer;
    }
    .ocl-mini-btn:hover { background: #f8fafc; border-color: #94a3b8; }
    .ocl-mini-btn.active { background: #fef3c7; border-color: #f59e0b; color: #92400e; }

    .ocl-mission {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px;
      background: #fffbeb;
      border: 1.5px solid #fcd34d;
      border-radius: 11px;
      padding: 7px 11px;
      font-size: 13px;
      font-weight: 900;
      color: #0f172a;
    }
    .ocl-goal-chip {
      font-size: 11.5px;
      font-weight: 900;
      padding: 3px 10px;
      border-radius: 999px;
      background: #0284c7;
      color: #ffffff;
      white-space: nowrap;
    }
    .ocl-hint-box {
      background: #eff6ff;
      border: 1.5px solid #93c5fd;
      border-radius: 10px;
      padding: 6px 10px;
      font-size: 12px;
      font-weight: 700;
      color: #1e40af;
    }

    .ocl-canvas-wrap {
      width: 100%;
      background: #f8fafc;
      border: 2px solid #cbd5e1;
      border-radius: 14px;
      overflow: hidden;
    }
    .ocl-canvas {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 680 / 245;
    }

    .ocl-meters {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
      gap: 7px;
    }
    .ocl-meter {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 11px;
      padding: 6px 9px;
      text-align: center;
    }
    .ocl-meter-k { font-size: 11px; font-weight: 800; color: #64748b; }
    .ocl-meter-v { font-size: 14.5px; font-weight: 900; color: #0f172a; margin-top: 1px; }

    .ocl-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 13px;
      padding: 9px 12px;
    }
    .ocl-ctrl-groups { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    .ocl-ctrl-group { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    .ocl-ctrl-label { font-size: 12px; font-weight: 900; color: #475569; }
    .ocl-seg-btn {
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      border-radius: 9px;
      padding: 6px 10px;
      font-size: 12.5px;
      font-weight: 800;
      cursor: pointer;
    }
    .ocl-seg-btn:hover { border-color: #eab308; background: #fefce8; }
    .ocl-seg-btn.active { background: #0f172a; border-color: #0f172a; color: #ffffff; }

    .ocl-btn-primary {
      border: none;
      background: linear-gradient(135deg, #eab308 0%, #ea580c 100%);
      color: #ffffff;
      border-radius: 11px;
      padding: 9px 16px;
      font-size: 13.5px;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(234, 88, 12, 0.25);
      white-space: nowrap;
    }
    .ocl-btn-primary:hover { filter: brightness(1.06); }
    .ocl-btn-primary.is-on {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      box-shadow: 0 4px 12px rgba(5, 150, 105, 0.25);
    }
    .ocl-btn-secondary {
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      border-radius: 11px;
      padding: 7px 13px;
      font-size: 12.5px;
      font-weight: 800;
      cursor: pointer;
    }
    .ocl-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }

    .ocl-feedback {
      border-radius: 12px;
      padding: 9px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 13px;
      font-weight: 800;
      line-height: 1.45;
    }
    .ocl-feedback.ok { background: #ecfdf5; border: 2px solid #34d399; color: #065f46; }
    .ocl-feedback.ng { background: #fef2f2; border: 2px solid #fca5a5; color: #991b1b; }

    .ocl-guide-grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px;
      text-align: left;
    }
    .ocl-guide-item {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 12.5px;
      line-height: 1.5;
    }

    @media (max-width: 620px) {
      .ocl-course-grid,
      .ocl-guide-grid {
        grid-template-columns: 1fr;
      }
      .ocl-controls { flex-direction: column; align-items: stretch; }
    }
  `;
  document.head.appendChild(style);
}

function drawOhmCanvas(canvas, st, sim, phase) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = 680;
  const H = 245;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
    canvas.width = W * dpr;
    canvas.height = H * dpr;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // 背景グリッド
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  for (let x = 20; x < W; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 20; y < H; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  const leftX = 110;
  const rightX = 530;
  const topY = 48;
  const botY = 198;
  const midY = (topY + botY) / 2;

  function drawWire(pts, current) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = current > 0 ? '#ea580c' : '#64748b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    if (current > 0) {
      let totalLen = 0;
      const segs = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const dx = pts[i + 1][0] - pts[i][0];
        const dy = pts[i + 1][1] - pts[i][1];
        const len = Math.hypot(dx, dy);
        segs.push({ x1: pts[i][0], y1: pts[i][1], dx, dy, len, start: totalLen });
        totalLen += len;
      }
      const spacing = 28;
      const offset = (phase * 58 * Math.min(2.2, Math.max(0.35, current))) % spacing;
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.2;
      for (let d = offset; d < totalLen; d += spacing) {
        const seg = segs.find((s) => d >= s.start && d <= s.start + s.len);
        if (!seg || seg.len === 0) continue;
        const t = (d - seg.start) / seg.len;
        ctx.beginPath();
        ctx.arc(seg.x1 + seg.dx * t, seg.y1 + seg.dy * t, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawResistor(cx, cy, ohm, label, subText, heatRatio) {
    ctx.save();
    const w = 66;
    const h = 28;
    // 発熱オーラ
    if (heatRatio > 0) {
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 44);
      grad.addColorStop(0, `rgba(251, 146, 60, ${Math.min(0.65, heatRatio * 0.5)})`);
      grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${ohm} Ω`, cx, cy);

    ctx.font = '800 11px system-ui, sans-serif';
    ctx.fillStyle = '#334155';
    ctx.fillText(label, cx, cy - 22);
    if (subText) {
      ctx.fillStyle = '#0369a1';
      ctx.fillText(subText, cx, cy + 23);
    }
    ctx.restore();
  }

  function drawMeter(cx, cy, symbol, text, color) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = '900 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, cx, cy - 4);
    ctx.font = '800 9.5px system-ui, sans-serif';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(text, cx, cy + 10);
    ctx.restore();
  }

  // 外周導線
  drawWire([[leftX, topY], [rightX, topY]], sim.iTotal);
  drawWire([[rightX, botY], [leftX, botY]], sim.iTotal);
  drawWire([[leftX, botY], [leftX, topY]], sim.iTotal);

  // 左側：電源装置（V）
  ctx.save();
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(leftX - 34, midY - 34, 68, 68, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.font = '900 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('電源装置', leftX, midY - 14);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText(`${st.v} V`, leftX, midY + 11);
  ctx.fillStyle = '#334155';
  ctx.font = '900 11px system-ui, sans-serif';
  ctx.fillText('+ 上 / − 下', leftX, midY + 48);
  ctx.restore();

  // 中央上：電流計（A）＆ ヒューズ
  drawMeter(265, topY, 'A', sim.blown ? '断!' : fmtA(sim.iTotal), sim.blown ? '#dc2626' : '#0284c7');

  // スイッチ状態バッジ（中央下）
  ctx.save();
  ctx.fillStyle = sim.blown ? '#fee2e2' : st.switchOn ? '#dcfce7' : '#f1f5f9';
  ctx.strokeStyle = sim.blown ? '#dc2626' : st.switchOn ? '#10b981' : '#94a3b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(245, botY - 14, 150, 28, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = sim.blown ? '#991b1b' : st.switchOn ? '#065f46' : '#475569';
  ctx.font = '900 11.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(sim.blown ? '💥 過電流ヒューズ断！' : st.switchOn ? '⚡ スイッチ ON（通電中）' : '🔌 スイッチ OFF', 320, botY);
  ctx.restore();

  // 右側：抵抗回路
  if (st.mode === 'single') {
    drawWire([[rightX, topY], [rightX, botY]], sim.i1);
    drawResistor(rightX, midY, st.r1, '抵抗 R', st.switchOn && !sim.blown ? `${fmtV(sim.v1)} / ${fmtA(sim.i1)}` : '', sim.i1);
  } else if (st.mode === 'series') {
    drawWire([[rightX, topY], [rightX, botY]], sim.iTotal);
    drawResistor(rightX, topY + 44, st.r1, '抵抗 A (直列)', st.switchOn && !sim.blown ? `V₁=${fmtV(sim.v1)}` : '', sim.i1);
    drawResistor(rightX, botY - 44, st.r2, '抵抗 B (直列)', st.switchOn && !sim.blown ? `V₂=${fmtV(sim.v2)}` : '', sim.i2);
  } else {
    const ax = rightX - 66;
    const bx = rightX + 66;
    drawWire([[rightX, topY], [bx, topY], [bx, botY], [rightX, botY]], sim.i2);
    drawWire([[ax, topY], [ax, botY]], sim.i1);
    drawResistor(ax, midY, st.r1, '枝A (並列)', st.switchOn && !sim.blown ? `I₁=${fmtA(sim.i1)}` : '', sim.i1);
    drawResistor(bx, midY, st.r2, '枝B (並列)', st.switchOn && !sim.blown ? `I₂=${fmtA(sim.i2)}` : '', sim.i2);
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

  let screen = 'title'; // 'title' | 'guide' | 'play' | 'free' | 'result'
  let courseId = 'basic';
  let stageList = [];
  let stageIdx = 0;
  let score = 0;
  let clearedCount = 0;
  let hintOpen = false;
  let hintUsed = false;
  let stageCleared = false;
  let testedOnce = false;
  let lastFeedback = '';
  let destroyed = false;

  let circuit = { mode: 'single', v: 6, r1: 10, r2: 20, switchOn: false };

  let rafId = null;
  let animPhase = 0;
  let lastTime = performance.now();

  const root = document.createElement('div');
  root.className = 'ocl-root';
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
      if (screen === 'play' || screen === 'free') {
        const canvas = root.querySelector('[data-el="canvas"]');
        if (canvas) {
          const fuse = screen === 'play' ? stageList[stageIdx].fuseA : 3.0;
          const sim = simulateOhm(circuit, fuse);
          drawOhmCanvas(canvas, circuit, sim, animPhase);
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
    const stg = stageList[stageIdx];
    hintOpen = false;
    hintUsed = false;
    stageCleared = false;
    testedOnce = false;
    lastFeedback = '';
    circuit = { mode: stg.mode, ...stg.init, switchOn: false };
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

  function startFreeLab() {
    screen = 'free';
    circuit = { mode: 'single', v: 6, r1: 10, r2: 20, switchOn: true };
    sound.play('click');
    render();
    startAnim();
  }

  function runExperiment() {
    if (screen !== 'play') return;
    const stg = stageList[stageIdx];
    circuit.switchOn = true;
    testedOnce = true;
    const sim = simulateOhm(circuit, stg.fuseA);

    if (sim.blown) {
      sound.play('wrong');
      lastFeedback = `💥 電流が ${fmtA(sim.rawI)} 流れてヒューズが飛んでしまった！（上限 ${fmtA(stg.fuseA)}）電圧を下げるか抵抗を大きくしよう。`;
      render();
      return;
    }

    if (stg.check(sim)) {
      if (!stageCleared) {
        stageCleared = true;
        clearedCount += 1;
        score += hintUsed ? 100 : 150;
      }
      sound.play('correct');
      lastFeedback = `⭕ 実験大成功！ ${stg.explain}`;
    } else {
      sound.play('drop');
      lastFeedback = `❌ おしい！今は 電流 ${fmtA(sim.iTotal)}（${fmtmA(sim.iTotal)}）・電力 ${fmtW(sim.watts)} だよ。目標（${stg.goalText}）に合わせてみよう！`;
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

  function updateCircuit(patch) {
    Object.assign(circuit, patch);
    if (screen === 'play' && !stageCleared) {
      circuit.switchOn = false;
      testedOnce = false;
      lastFeedback = '';
    }
    sound.play('click');
    render();
  }

  function render(resultMeta = null) {
    if (destroyed) return;
    const best = scoreApi.getBest(meta.id) || 0;
    const season = scoreApi.getSeasonInfo().label || '今月';

    if (screen === 'title') {
      root.innerHTML = `
        <div class="ocl-shell">
          <section class="ocl-card ocl-hero">
            <span class="ocl-badge">🔋 中2・中3理科 定期テスト＆高校入試 必出単元</span>
            <h1 class="ocl-title">電気回路・オームの法則ラボ</h1>
            <p class="ocl-sub">
              「V ＝ I × R」「直列・並列の合成抵抗」「電力 W ＝ V × I」を、<br>
              実際に電圧と抵抗を切り替えながら電流計＆アニメーションで体感マスターしよう！
            </p>

            <div class="ocl-course-grid">
              ${COURSES.map((c) => `
                <button type="button" class="ocl-course-btn ${c.id === 'all' ? 'is-all' : ''}" data-course="${c.id}">
                  <div class="ocl-course-top">
                    <span class="ocl-course-name">${c.emoji} ${c.name}</span>
                    <span class="ocl-course-tag">${c.badge}</span>
                  </div>
                  <div class="ocl-course-desc">${c.desc}</div>
                </button>
              `).join('')}
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:2px;">
              <button type="button" class="ocl-btn-primary" data-action="free">🧪 自由実験モード（フリーラボ）</button>
              <button type="button" class="ocl-btn-secondary" data-action="guide">📖 1分でわかる公式まとめ</button>
            </div>

            <div style="font-size:12px;font-weight:800;color:#64748b;">
              🏆 ${season}ベスト：${best.toLocaleString()} pts ／ EnterキーでスイッチON＆次へ
            </div>
          </section>
        </div>
      `;

      root.querySelectorAll('[data-course]').forEach((b) => {
        b.addEventListener('click', () => startCourse(b.dataset.course));
      });
      root.querySelector('[data-action="free"]').addEventListener('click', startFreeLab);
      root.querySelector('[data-action="guide"]').addEventListener('click', () => {
        screen = 'guide';
        sound.play('click');
        render();
      });
      return;
    }

    if (screen === 'guide') {
      root.innerHTML = `
        <div class="ocl-shell">
          <section class="ocl-card ocl-hero">
            <span class="ocl-badge">📖 1分でわかる！オームの法則＆回路の公式</span>
            <h2 class="ocl-title">これだけ覚えればテスト満点 4つの公式</h2>
            <div class="ocl-guide-grid">
              <div class="ocl-guide-item">
                <b>⚡ ① オームの法則（V・I・Rの三角形）</b><br>
                <b>V ＝ I × R</b> ／ <b>I ＝ V ÷ R</b> ／ <b>R ＝ V ÷ I</b><br>
                ※単位注意：<b>1 A ＝ 1000 mA</b>（例：500mA ＝ 0.5A）
              </div>
              <div class="ocl-guide-item">
                <b>🔗 ② 直列回路のルール</b><br>
                ・電流は<b>どこも同じ</b>（I ＝ I₁ ＝ I₂）<br>
                ・電圧は<b>たし算</b>（V ＝ V₁ ＋ V₂）<br>
                ・全体の抵抗は<b>たし算</b>（R ＝ R₁ ＋ R₂）
              </div>
              <div class="ocl-guide-item">
                <b>🌿 ③ 並列回路のルール</b><br>
                ・電圧は<b>どこも同じ</b>（V ＝ V₁ ＝ V₂）<br>
                ・電流は<b>たし算</b>（I ＝ I₁ ＋ I₂）<br>
                ・それぞれの枝でオームの法則を使って足すのがコツ！
              </div>
              <div class="ocl-guide-item">
                <b>🔥 ④ 電力（W：ワット）</b><br>
                <b>電力(W) ＝ 電圧(V) × 電流(A)</b><br>
                例：6V で 0.6A 流れたら 6 × 0.6 ＝ <b>3.6 W</b>！
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px;">
              <button type="button" class="ocl-btn-primary" data-action="start-basic">⚡ 基本コースから実験！</button>
              <button type="button" class="ocl-btn-secondary" data-action="back">← タイトルに戻る</button>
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

    if (screen === 'play' || screen === 'free') {
      const isFree = screen === 'free';
      const stg = isFree ? null : stageList[stageIdx];
      const sim = simulateOhm(circuit, isFree ? 3.0 : stg.fuseA);
      const ctrl = isFree
        ? { modeSwitch: true, vOptions: [3, 6, 9, 12], r1Options: [5, 10, 15, 20, 30], r2Options: circuit.mode !== 'single' ? [5, 10, 20, 30] : false }
        : stg.controls;

      root.innerHTML = `
        <div class="ocl-shell">
          <div class="ocl-topbar">
            <div class="ocl-pills">
              ${isFree
                ? '<span class="ocl-pill amber">🧪 自由実験モード（オームの法則）</span>'
                : `<span class="ocl-pill amber">${stg.badge}：${stg.title}</span>
                   <span class="ocl-pill sky">実験 ${stageIdx + 1} / ${stageList.length}</span>
                   <span class="ocl-pill green">⚡ ${score} pts</span>`
              }
            </div>
            <div class="ocl-pills">
              ${!isFree ? `<button type="button" class="ocl-mini-btn ${hintOpen ? 'active' : ''}" data-action="hint">💡 公式ヒント</button>` : ''}
              <button type="button" class="ocl-mini-btn" data-action="quit">タイトル</button>
            </div>
          </div>

          ${!isFree ? `
            <div class="ocl-mission">
              <span>🎯 ${stg.mission}</span>
              <span class="ocl-goal-chip">${stg.goalText}</span>
            </div>
            ${hintOpen ? `<div class="ocl-hint-box">💡 ${stg.tip}</div>` : ''}
          ` : ''}

          <div class="ocl-canvas-wrap">
            <canvas class="ocl-canvas" data-el="canvas"></canvas>
          </div>

          <div class="ocl-meters">
            <div class="ocl-meter">
              <div class="ocl-meter-k">⚡ 電源電圧 (V)</div>
              <div class="ocl-meter-v">${circuit.v} V</div>
            </div>
            <div class="ocl-meter">
              <div class="ocl-meter-k">🔵 全体電流 (A / mA)</div>
              <div class="ocl-meter-v">${circuit.switchOn ? (sim.blown ? '💥 過電流' : `${fmtA(sim.iTotal)} (${fmtmA(sim.iTotal)})`) : 'スイッチOFF'}</div>
            </div>
            <div class="ocl-meter">
              <div class="ocl-meter-k">🔥 消費電力 (W)</div>
              <div class="ocl-meter-v">${circuit.switchOn && !sim.blown ? fmtW(sim.watts) : '待機中'}</div>
            </div>
          </div>

          <div class="ocl-controls">
            <div class="ocl-ctrl-groups">
              ${ctrl.modeSwitch ? `
                <div class="ocl-ctrl-group">
                  <span class="ocl-ctrl-label">回路:</span>
                  <button type="button" class="ocl-seg-btn ${circuit.mode === 'single' ? 'active' : ''}" data-mode="single">1個</button>
                  <button type="button" class="ocl-seg-btn ${circuit.mode === 'series' ? 'active' : ''}" data-mode="series">直列</button>
                  <button type="button" class="ocl-seg-btn ${circuit.mode === 'parallel' ? 'active' : ''}" data-mode="parallel">並列</button>
                </div>
              ` : ''}

              ${ctrl.vOptions ? `
                <div class="ocl-ctrl-group">
                  <span class="ocl-ctrl-label">🔋 電圧:</span>
                  ${ctrl.vOptions.map((v) => `
                    <button type="button" class="ocl-seg-btn ${circuit.v === v ? 'active' : ''}" data-v="${v}">${v}V</button>
                  `).join('')}
                </div>
              ` : ''}

              ${ctrl.r1Options ? `
                <div class="ocl-ctrl-group">
                  <span class="ocl-ctrl-label">🎚️ 抵抗${circuit.mode === 'single' ? '' : 'A'}:</span>
                  ${ctrl.r1Options.map((r) => `
                    <button type="button" class="ocl-seg-btn ${circuit.r1 === r ? 'active' : ''}" data-r1="${r}">${r}Ω</button>
                  `).join('')}
                </div>
              ` : ''}

              ${ctrl.r2Options ? `
                <div class="ocl-ctrl-group">
                  <span class="ocl-ctrl-label">🎚️ 抵抗B:</span>
                  ${ctrl.r2Options.map((r) => `
                    <button type="button" class="ocl-seg-btn ${circuit.r2 === r ? 'active' : ''}" data-r2="${r}">${r}Ω</button>
                  `).join('')}
                </div>
              ` : ''}
            </div>

            ${isFree ? `
              <button type="button" class="ocl-btn-primary ${circuit.switchOn ? 'is-on' : ''}" data-action="toggle">
                ${circuit.switchOn ? '⚡ スイッチ ON中' : '⚡ スイッチ ONにする'}
              </button>
            ` : `
              <button type="button" class="ocl-btn-primary" data-action="run">
                ⚡ スイッチ ON！（計測する）
              </button>
            `}
          </div>

          ${!isFree && testedOnce && lastFeedback ? `
            <div class="ocl-feedback ${stageCleared ? 'ok' : 'ng'}">
              <div style="flex:1;min-width:200px;">${lastFeedback}</div>
              ${stageCleared ? `
                <button type="button" class="ocl-btn-primary is-on" data-action="next">
                  ${stageIdx + 1 >= stageList.length ? '🏆 結果を見る (Enter)' : '▶ 次の実験へ (Enter)'}
                </button>
              ` : ''}
            </div>
          ` : ''}
        </div>
      `;

      const canvas = root.querySelector('[data-el="canvas"]');
      if (canvas) drawOhmCanvas(canvas, circuit, sim, animPhase);

      const hintBtn = root.querySelector('[data-action="hint"]');
      if (hintBtn) {
        hintBtn.addEventListener('click', () => {
          hintOpen = !hintOpen;
          if (hintOpen) hintUsed = true;
          sound.play('click');
          render();
        });
      }
      root.querySelector('[data-action="quit"]').addEventListener('click', () => {
        screen = 'title';
        sound.play('click');
        render();
      });
      root.querySelectorAll('[data-mode]').forEach((b) => {
        b.addEventListener('click', () => updateCircuit({ mode: b.dataset.mode }));
      });
      root.querySelectorAll('[data-v]').forEach((b) => {
        b.addEventListener('click', () => updateCircuit({ v: Number(b.dataset.v) }));
      });
      root.querySelectorAll('[data-r1]').forEach((b) => {
        b.addEventListener('click', () => updateCircuit({ r1: Number(b.dataset.r1) }));
      });
      root.querySelectorAll('[data-r2]').forEach((b) => {
        b.addEventListener('click', () => updateCircuit({ r2: Number(b.dataset.r2) }));
      });
      const toggleBtn = root.querySelector('[data-action="toggle"]');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          circuit.switchOn = !circuit.switchOn;
          sound.play('click');
          render();
        });
      }
      const runBtn = root.querySelector('[data-action="run"]');
      if (runBtn) runBtn.addEventListener('click', runExperiment);
      const nextBtn = root.querySelector('[data-action="next"]');
      if (nextBtn) nextBtn.addEventListener('click', nextStage);
      return;
    }

    if (screen === 'result') {
      const course = COURSES.find((c) => c.id === courseId) || COURSES[0];
      const isNew = Boolean(resultMeta && resultMeta.isNewRecord && score > 0);
      root.innerHTML = `
        <div class="ocl-shell">
          <section class="ocl-card ocl-hero">
            <span class="ocl-badge">${course.emoji} ${course.name} クリア！</span>
            ${isNew ? '<span class="ocl-pill amber">🎉 今月の NEW RECORD!</span>' : ''}
            <h2 class="ocl-title">🏆 ${score.toLocaleString()} pts</h2>
            <p class="ocl-sub">
              クリア実験数：<b>${clearedCount} / ${stageList.length} 問</b>（今月ベスト：${Math.max(best, score).toLocaleString()} pts）<br>
              V＝I×R・直列・並列・電力の計算がバッチリ身についたね！
            </p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
              <button type="button" class="ocl-btn-primary" data-action="retry">🔄 もういちど実験</button>
              <button type="button" class="ocl-btn-secondary" data-action="free">🧪 自由実験モード</button>
              <button type="button" class="ocl-btn-secondary" data-action="courses">📚 コース選択</button>
              <button type="button" class="ocl-btn-secondary" data-action="share">📋 結果をコピー</button>
            </div>
            <div data-el="toast" style="font-size:12px;font-weight:800;color:#059669;min-height:16px;"></div>
          </section>
        </div>
      `;

      root.querySelector('[data-action="retry"]').addEventListener('click', () => startCourse(courseId));
      root.querySelector('[data-action="free"]').addEventListener('click', startFreeLab);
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
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (stageCleared) nextStage();
      else runExperiment();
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
