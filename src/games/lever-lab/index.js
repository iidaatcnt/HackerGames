/**
 * HackerGames 学習ゲーム（24本目）
 * 『てこ・輪軸・滑車 大実験室』
 *
 * てこの原理・輪軸・滑車とモーメントを体感でマスターする中学理科物理パズル
 * - 明るく爽やかな理科実験室デザイン（Canvas 2D + ライト＆ポップUI、CSSプレフィックス lvlb-）
 * - 外部ライブラリ・外部画像ゼロ（100% Vanilla JS + Canvas 2D + Scoped CSS）
 * - 3単元・全22ステージ（てこ 10問 / 輪軸 6問 / 滑車 6問 ＋ 総合マスターコース）
 * - バネ・ダンパー物理による滑らかなアニメーション＆重さ別の色分けおもり
 * - スマホ/タブレット（タップ＆配置）＆ PC（キーボード完全操作）両対応
 * - 計算ヒント機能・ノーヒントボーナス・スピードボーナス・月間ハイスコア・Discord結果コピー
 */

export const meta = {
  id: 'lever-lab',
  title: 'てこ・輪軸・滑車 大実験室',
  subtitle: 'てこ・輪軸・滑車のつり合いを体感でマスターする中学理科パズル（全22問）',
  category: 'study',
  grade: ['jhs1', 'jhs2', 'jhs3'],
  playTime: 'medium',
  tags: ['理科', 'てこ', '輪軸', '滑車', '物理パズル'],
  controls: 'タップ＆配置 / キーボード対応',
  accent: '#f59e0b',
  emoji: '⚖️',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: false,
  },
};

const STYLE_ID = 'hg-lever-lab-styles';
const SLOTS = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
const MAX_STACK_PER_HOOK = 3;

const WEIGHT_COLORS = {
  10: { bg: '#0ea5e9', dark: '#0369a1', light: '#e0f2fe', text: '#ffffff' },
  20: { bg: '#10b981', dark: '#047857', light: '#d1fae5', text: '#ffffff' },
  30: { bg: '#f59e0b', dark: '#b45309', light: '#fef3c7', text: '#ffffff' },
  35: { bg: '#64748b', dark: '#334155', light: '#f1f5f9', text: '#ffffff' },
  40: { bg: '#8b5cf6', dark: '#6d28d9', light: '#ede9fe', text: '#ffffff' },
  50: { bg: '#ef4444', dark: '#b91c1c', light: '#fee2e2', text: '#ffffff' },
  60: { bg: '#4f46e5', dark: '#3730a3', light: '#e0e7ff', text: '#ffffff' },
  90: { bg: '#db2777', dark: '#9d174d', light: '#fce7f3', text: '#ffffff' },
  100: { bg: '#0f766e', dark: '#115e59', light: '#ccfbf1', text: '#ffffff' },
  120: { bg: '#7c2d12', dark: '#431407', light: '#ffedd5', text: '#ffffff' },
};

function getWeightStyle(g) {
  return WEIGHT_COLORS[g] || { bg: '#64748b', dark: '#334155', light: '#f1f5f9', text: '#ffffff' };
}

/**
 * 単元A：てこ（全10ステージ）
 */
const LEVER_STAGES = [
  {
    id: 'L1',
    type: 'lever',
    badge: 'てこ 1',
    title: 'はじめてのつり合い',
    mission: '左のおもりと同じ「重さ×距離」をつくろう！',
    tip: '支点から同じ距離に同じ重さを掛けるとピタッと水平になるよ。',
    fulcrum: 0,
    leftItems: [{ slot: -3, weight: 20 }],
    hand: [20, 10],
  },
  {
    id: 'L2',
    type: 'lever',
    badge: 'てこ 2',
    title: '距離が2倍なら重さは半分！',
    mission: '40gのおもりがない！遠くのフックを活用しよう',
    tip: '距離を2倍にすると、半分の重さでも同じはたらき（モーメント）になるよ！',
    fulcrum: 0,
    leftItems: [{ slot: -2, weight: 40 }],
    hand: [20, 10, 10],
  },
  {
    id: 'L3',
    type: 'lever',
    badge: 'てこ 3',
    title: '重いおもりは支点の近くに',
    mission: '左のモーメントは 30×4 = 120！60gをどこに掛ける？',
    tip: '重いおもりを支点の近くに置くと、小さくコンパクトにつり合うよ。',
    fulcrum: 0,
    leftItems: [{ slot: -4, weight: 30 }],
    hand: [60, 20],
  },
  {
    id: 'L4',
    type: 'lever',
    badge: 'てこ 4',
    title: '2つのおもりで力を合わせる',
    mission: '1個だけではつり合わない！2つのおもりの合計で140をつくろう',
    tip: '右側のモーメントは「それぞれのおもりの 重さ×距離 の足し算」だよ！',
    fulcrum: 0,
    leftItems: [{ slot: -4, weight: 35 }],
    hand: [30, 20, 10],
  },
  {
    id: 'L5',
    type: 'lever',
    badge: 'てこ 5',
    title: '左にも2つ！合計モーメントを見抜く',
    mission: '左にある2つのおもりの合計モーメントを計算しよう',
    tip: '左側も「重さ×距離」を全部足し算するだけ！20×4 + 30×2 = ?',
    fulcrum: 0,
    leftItems: [
      { slot: -4, weight: 20 },
      { slot: -2, weight: 30 },
    ],
    hand: [50, 20, 10],
  },
  {
    id: 'L6',
    type: 'lever',
    badge: 'てこ 6',
    title: '3つのおもりで精密バランス',
    mission: '3つのおもりを自由に組み合わせて合計230をつくろう',
    tip: '大きいおもりを先に遠くへ置いて、残りを小さいおもりで微調整すると簡単！',
    fulcrum: 0,
    leftItems: [
      { slot: -5, weight: 40 },
      { slot: -1, weight: 30 },
    ],
    hand: [50, 30, 20],
  },
  {
    id: 'L7',
    type: 'lever',
    badge: 'てこ 7',
    title: '支点が左にズレた！',
    mission: '支点の位置が変わった。「支点からの距離」を数えてつり合わせよう',
    tip: '目盛り上の数字が「支点からの距離」だよ。右は距離6まで使える！',
    fulcrum: -1,
    leftItems: [{ slot: -4, weight: 40 }],
    hand: [30, 20],
  },
  {
    id: 'L8',
    type: 'lever',
    badge: 'てこ 8',
    title: '短い腕の逆転バランス',
    mission: '支点が右にズレて右の腕が短い！重いおもりや重ね掛けで対抗しよう',
    tip: '同じフックに複数のおもりを重ねて掛けることもできるよ（最大3個）！',
    fulcrum: 1,
    leftItems: [
      { slot: -4, weight: 30 },
      { slot: -1, weight: 20 },
    ],
    hand: [50, 30, 10],
  },
  {
    id: 'L9',
    type: 'lever',
    badge: 'てこ 9',
    title: '複数おもり×ズレた支点',
    mission: '支点が左にズレた状態で、2つのおもりの合計モーメントをつり合わせよう',
    tip: '左は距離4と距離2。合計モーメントを出してから50gを軸に組み立てよう！',
    fulcrum: -1,
    leftItems: [
      { slot: -5, weight: 50 },
      { slot: -3, weight: 40 },
    ],
    hand: [50, 30, 20, 10],
  },
  {
    id: 'L10',
    type: 'lever',
    badge: 'てこ 最終',
    title: '3連おもりの完全つり合い',
    mission: '左の3つのおもりの合計モーメントをすべてつり合わせよう！',
    tip: '左のモーメント合計は 60×5 + 40×3 + 30×1 = 450！複数の正解があるよ！',
    isFinal: true,
    fulcrum: 0,
    leftItems: [
      { slot: -5, weight: 60 },
      { slot: -3, weight: 40 },
      { slot: -1, weight: 30 },
    ],
    hand: [50, 50, 40, 30, 20],
  },
];

/**
 * 単元B：輪軸（全6ステージ）
 * - rings: 使用する同心円の半径配列（例: [1, 2] または [1, 2, 3]）
 * - leftItems: [{ slot: radius, weight }]（slot に半径を入れる）
 */
const WHEEL_STAGES = [
  {
    id: 'W1',
    type: 'wheel',
    badge: '輪軸 1',
    title: '大きな輪は小さな力で動く！',
    mission: '半径1の輪に40g。半径2の輪なら何gでつり合う？',
    tip: '輪軸も「重さ × 半径」のつり合い！半径が2倍の輪なら、半分の重さでつり合うよ。',
    rings: [1, 2],
    leftItems: [{ slot: 1, weight: 40 }],
    hand: [20, 10, 30],
  },
  {
    id: 'W2',
    type: 'wheel',
    badge: '輪軸 2',
    title: '半径3倍の力くらべ',
    mission: '左は半径3の輪に20g。右の半径1の輪でつり合わせよう',
    tip: '左は 20g × 半径3 = 60。右の半径1の輪には何gを掛ければいい？',
    rings: [1, 3],
    leftItems: [{ slot: 3, weight: 20 }],
    hand: [60, 30, 10],
  },
  {
    id: 'W3',
    type: 'wheel',
    badge: '輪軸 3',
    title: '3段輪軸のバランス',
    mission: '左は半径2の輪に60g（モーメント120）。どの輪に掛ける？',
    tip: '半径1・2・3の3つの輪から選べるよ。120 ÷ 半径 で考えてみよう！',
    rings: [1, 2, 3],
    leftItems: [{ slot: 2, weight: 60 }],
    hand: [40, 30, 20],
  },
  {
    id: 'W4',
    type: 'wheel',
    badge: '輪軸 4',
    title: '2つの輪に力を分散！',
    mission: '左は半径3の輪に50g（合計150）。複数の輪を組み合わせてつり合わせよう',
    tip: '右側の「重さ × 半径」の合計が150になればOK！同じ輪に重ね掛けもできるよ。',
    rings: [1, 2, 3],
    leftItems: [{ slot: 3, weight: 50 }],
    hand: [40, 30, 20, 10],
  },
  {
    id: 'W5',
    type: 'wheel',
    badge: '輪軸 5',
    title: '左にも2つのおもり！',
    mission: '半径3に30g、半径1に40g。左の合計モーメントを計算しよう',
    tip: '左の合計は 30×3 + 40×1 = 130！右の輪を組み合わせて130をつくろう。',
    rings: [1, 2, 3],
    leftItems: [
      { slot: 3, weight: 30 },
      { slot: 1, weight: 40 },
    ],
    hand: [50, 30, 20, 10],
  },
  {
    id: 'W6',
    type: 'wheel',
    badge: '輪軸 最終',
    title: '大輪(半径4)のマスター試験',
    mission: '半径4に30g、半径2に50g（合計220）。輪軸を完全マスターしよう！',
    tip: '左は 30×4 + 50×2 = 220！半径4に50gを掛けると200、あと20をどこに掛ける？',
    isFinal: true,
    rings: [1, 2, 4],
    leftItems: [
      { slot: 4, weight: 30 },
      { slot: 2, weight: 50 },
    ],
    hand: [50, 40, 20, 10],
  },
];

/**
 * 単元C：滑車（全6ステージ）
 * - pulleyType: 'fixed' | 'movable' | 'block3' | 'double_movable'
 * - loadWeight: 左に吊るされた荷物の重さ(g)
 * - pulleyWeight: 動滑車自身の重さ(g)（0なら軽くて無視できる）
 * - requiredWeight: 右側のフックに必要な合計重さ(g)
 */
const PULLEY_STAGES = [
  {
    id: 'P1',
    type: 'pulley',
    pulleyType: 'fixed',
    badge: '滑車 1',
    title: '定滑車のしくみ',
    mission: '定滑車は「力の向きを変える」だけ！40gを安全に持ち上げる力は？',
    tip: '定滑車では必要な力は変わらないよ。40gの荷物ならちょうど同じ力を設定して引っ張ろう！',
    loadWeight: 40,
    pulleyWeight: 0,
    requiredWeight: 40,
    hand: [40, 20, 10],
  },
  {
    id: 'P2',
    type: 'pulley',
    pulleyType: 'movable',
    badge: '滑車 2',
    title: '動滑車で力は半分！',
    mission: '動滑車は2本のひもで支えるよ。60gの荷物を安全に持ち上げる力は？',
    tip: '動滑車（重さ無視）は2本のひもで半分ずつ支えるので、必要な力は 60g ÷ 2！',
    loadWeight: 60,
    pulleyWeight: 0,
    requiredWeight: 30,
    hand: [60, 30, 20],
  },
  {
    id: 'P3',
    type: 'pulley',
    pulleyType: 'movable',
    badge: '滑車 3',
    title: '重い100gを動滑車で持ち上げる',
    mission: '100gの荷物を動滑車で支えているよ。ちょうどいい力を計算して引っ張ろう',
    tip: '動滑車は2本のひもで支えるから、100g ÷ 2 の力で安全に持ち上がるよ！',
    loadWeight: 100,
    pulleyWeight: 0,
    requiredWeight: 50,
    hand: [30, 20, 10, 40],
  },
  {
    id: 'P4',
    type: 'pulley',
    pulleyType: 'movable',
    badge: '滑車 4',
    title: '動滑車の重さも考えよう！',
    mission: '荷物60g＋動滑車20g！中学理科の超頻出パターンに挑戦',
    tip: '動滑車もいっしょに持ち上げるので、(荷物60g + 動滑車20g) ÷ 2 で計算しよう！',
    loadWeight: 60,
    pulleyWeight: 20,
    requiredWeight: 40,
    hand: [40, 30, 20, 10],
  },
  {
    id: 'P5',
    type: 'pulley',
    pulleyType: 'block3',
    badge: '滑車 5',
    title: '3本がけ滑車で力は 1/3！',
    mission: '動滑車を3本のひもで支えているよ。90gをつり合わせる重さは？',
    tip: '動滑車を上向きに支えるひもが3本あるから、必要な力は 90g ÷ 3 になるよ！',
    loadWeight: 90,
    pulleyWeight: 0,
    requiredWeight: 30,
    hand: [50, 30, 20, 10],
  },
  {
    id: 'P6',
    type: 'pulley',
    pulleyType: 'double_movable',
    badge: '滑車 最終',
    title: '2連の動滑車で力は 1/4！',
    mission: '動滑車を2段重ねた強力システム！120gをつり合わせよう',
    tip: '1段目で半分（120÷2=60g）、2段目でさらに半分（60÷2=30g）になるよ！',
    isFinal: true,
    loadWeight: 120,
    pulleyWeight: 0,
    requiredWeight: 30,
    hand: [60, 40, 20, 10],
  },
];

const COURSES = {
  lever: {
    id: 'lever',
    emoji: '⚖️',
    name: 'てこコース',
    shortName: 'てこ',
    desc: '基本のつり合い〜ズレた支点・3連おもり',
    formula: '左の「重さ × 距離」 ＝ 右の「重さ × 距離」',
    stages: LEVER_STAGES,
  },
  wheel: {
    id: 'wheel',
    emoji: '🎡',
    name: '輪軸コース',
    shortName: '輪軸',
    desc: '大小の輪で力くらべ・3段輪軸の応用',
    formula: '左の「重さ × 半径」 ＝ 右の「重さ × 半径」',
    stages: WHEEL_STAGES,
  },
  pulley: {
    id: 'pulley',
    emoji: '🪝',
    name: '滑車コース',
    shortName: '滑車',
    desc: '定滑車・動滑車・滑車の重さ・2連滑車',
    formula: '動滑車は支えるひもの本数で割る（滑車の重さも足す）',
    stages: PULLEY_STAGES,
  },
  all: {
    id: 'all',
    emoji: '🎓',
    name: '総合マスター',
    shortName: '全22問',
    desc: 'てこ(10) → 輪軸(6) → 滑車(6) を完全制覇！',
    formula: 'てこ・輪軸・滑車の3大原理をまとめて制覇しよう！',
    stages: [...LEVER_STAGES, ...WHEEL_STAGES, ...PULLEY_STAGES],
  },
};

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .lvlb-root {
      position: relative;
      width: 100%;
      min-height: 100%;
      box-sizing: border-box;
      font-family: 'Hiragino Maru Gothic ProN', 'Yu Gothic', 'Meiryo', system-ui, -apple-system, sans-serif;
      color: #1e293b;
      background: linear-gradient(180deg, #f0f9ff 0%, #fffbeb 52%, #fef3c7 100%);
      display: flex;
      flex-direction: column;
      overflow-x: hidden;
      user-select: none;
      -webkit-user-select: none;
    }
    .lvlb-root *, .lvlb-root *::before, .lvlb-root *::after {
      box-sizing: border-box;
    }

    /* ヘッダー */
    .lvlb-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 14px;
      background: rgba(255, 255, 255, 0.92);
      border-bottom: 2px solid #fde68a;
      box-shadow: 0 2px 8px rgba(245, 158, 11, 0.08);
      flex-wrap: wrap;
      z-index: 5;
    }
    .lvlb-header-left {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .lvlb-btn-exit {
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      border-radius: 10px;
      padding: 6px 11px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: transform 0.12s, background 0.12s;
    }
    .lvlb-btn-exit:hover {
      background: #f1f5f9;
      transform: translateY(-1px);
    }
    .lvlb-brand {
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 800;
      font-size: 15px;
      color: #92400e;
    }
    .lvlb-header-stats {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .lvlb-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      background: #fffbeb;
      border: 1.5px solid #fcd34d;
      color: #92400e;
    }
    .lvlb-pill-blue {
      background: #e0f2fe;
      border-color: #7dd3fc;
      color: #0369a1;
    }
    .lvlb-pill-green {
      background: #d1fae5;
      border-color: #6ee7b7;
      color: #047857;
    }
    .lvlb-btn-mute {
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      border-radius: 999px;
      width: 32px;
      height: 32px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 15px;
      cursor: pointer;
    }

    /* メイン領域 */
    .lvlb-main {
      flex: 1;
      width: 100%;
      max-width: 960px;
      margin: 0 auto;
      padding: 12px 12px 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    /* タイトル画面 */
    .lvlb-card {
      background: rgba(255, 255, 255, 0.96);
      border: 2.5px solid #fcd34d;
      border-radius: 22px;
      padding: 20px;
      box-shadow: 0 10px 26px rgba(245, 158, 11, 0.12);
    }
    .lvlb-title-hero {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 12px 6px;
    }
    .lvlb-title-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: linear-gradient(135deg, #fef3c7, #fde68a);
      color: #92400e;
      font-weight: 800;
      font-size: 13px;
      padding: 5px 14px;
      border-radius: 999px;
      border: 1.5px solid #f59e0b;
    }
    .lvlb-title-h1 {
      margin: 0;
      font-size: clamp(24px, 5vw, 34px);
      font-weight: 900;
      color: #0f172a;
      letter-spacing: -0.02em;
      line-height: 1.25;
    }
    .lvlb-title-sub {
      margin: 0;
      font-size: 14px;
      color: #475569;
      font-weight: 600;
      max-width: 560px;
      line-height: 1.5;
    }
    .lvlb-formula-banner {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: center;
      background: #eff6ff;
      border: 2px dashed #38bdf8;
      border-radius: 14px;
      padding: 10px 16px;
      font-size: 14px;
      font-weight: 800;
      color: #0369a1;
    }
    .lvlb-howto-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 10px;
      width: 100%;
      margin-top: 4px;
    }
    .lvlb-howto-item {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 14px;
      padding: 12px;
      text-align: left;
    }
    .lvlb-howto-title {
      font-size: 13px;
      font-weight: 800;
      color: #0f172a;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .lvlb-howto-desc {
      font-size: 12px;
      color: #475569;
      line-height: 1.45;
      margin: 0;
    }
    .lvlb-btn-primary {
      border: none;
      background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%);
      color: #ffffff;
      font-weight: 900;
      font-size: 17px;
      padding: 14px 32px;
      border-radius: 16px;
      cursor: pointer;
      box-shadow: 0 6px 0 #b45309, 0 10px 20px rgba(234, 88, 12, 0.25);
      transition: transform 0.12s, box-shadow 0.12s;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    .lvlb-btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 0 #b45309, 0 14px 24px rgba(234, 88, 12, 0.3);
    }
    .lvlb-btn-primary:active {
      transform: translateY(3px);
      box-shadow: 0 3px 0 #b45309;
    }
    .lvlb-btn-secondary {
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      font-weight: 800;
      font-size: 14px;
      padding: 10px 18px;
      border-radius: 12px;
      cursor: pointer;
      transition: transform 0.12s, background 0.12s, border-color 0.12s;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }
    .lvlb-btn-secondary:hover {
      background: #f8fafc;
      border-color: #94a3b8;
      transform: translateY(-1px);
    }
    .lvlb-btn-hint {
      border: 2px solid #fbbf24;
      background: #fffbeb;
      color: #92400e;
    }
    .lvlb-btn-hint.lvlb-active {
      background: #fef08a;
      border-color: #d97706;
    }

    /* ステージ情報バー */
    .lvlb-stage-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: rgba(255, 255, 255, 0.95);
      border: 2px solid #fde68a;
      border-radius: 16px;
      padding: 10px 14px;
      flex-wrap: wrap;
    }
    .lvlb-stage-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      flex: 1;
      min-width: 200px;
    }
    .lvlb-stage-head {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .lvlb-stage-tag {
      font-size: 11px;
      font-weight: 900;
      padding: 3px 9px;
      border-radius: 999px;
      background: #f59e0b;
      color: #ffffff;
    }
    .lvlb-stage-tag.lvlb-boss {
      background: linear-gradient(135deg, #ef4444, #f97316);
    }
    .lvlb-stage-title {
      font-size: 16px;
      font-weight: 900;
      color: #0f172a;
    }
    .lvlb-stage-mission {
      font-size: 13px;
      font-weight: 700;
      color: #475569;
    }
    .lvlb-stage-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .lvlb-btn-mini {
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      font-size: 12px;
      font-weight: 800;
      padding: 7px 11px;
      border-radius: 10px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      transition: transform 0.1s, background 0.1s;
    }
    .lvlb-btn-mini:hover {
      background: #f1f5f9;
      transform: translateY(-1px);
    }
    .lvlb-btn-mini.lvlb-hint-btn {
      border-color: #f59e0b;
      background: #fffbeb;
      color: #92400e;
    }
    .lvlb-btn-mini.lvlb-hint-btn.lvlb-on {
      background: #fde047;
      border-color: #ca8a04;
      color: #713f12;
    }

    /* キャンバスラッパー */
    .lvlb-canvas-wrap {
      position: relative;
      width: 100%;
      background: #ffffff;
      border: 2.5px solid #bae6fd;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 8px 22px rgba(14, 165, 233, 0.12);
    }
    .lvlb-canvas {
      display: block;
      width: 100%;
      height: 350px;
      touch-action: manipulation;
      cursor: pointer;
    }
    @media (max-width: 640px) {
      .lvlb-canvas {
        height: 295px;
      }
    }

    /* ヒント計算パネル */
    .lvlb-hint-panel {
      display: none;
      background: #fffbeb;
      border: 2px solid #fbbf24;
      border-radius: 14px;
      padding: 9px 14px;
      font-size: 13px;
      font-weight: 800;
      color: #78350f;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .lvlb-hint-panel.lvlb-show {
      display: flex;
    }
    .lvlb-hint-eq {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .lvlb-hint-badge {
      padding: 3px 9px;
      border-radius: 8px;
      background: #ffffff;
      border: 1.5px solid #fcd34d;
    }
    .lvlb-hint-diff {
      color: #dc2626;
    }
    .lvlb-hint-diff.lvlb-ok {
      color: #059669;
    }

    /* 手持ちおもりトレイ */
    .lvlb-tray {
      background: rgba(255, 255, 255, 0.96);
      border: 2px solid #cbd5e1;
      border-radius: 18px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05);
    }
    .lvlb-tray-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .lvlb-tray-label {
      font-size: 13px;
      font-weight: 800;
      color: #334155;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .lvlb-tray-guide {
      font-size: 12px;
      font-weight: 700;
      color: #0284c7;
      background: #e0f2fe;
      padding: 3px 10px;
      border-radius: 999px;
    }
    .lvlb-weights-row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      min-height: 66px;
    }
    .lvlb-weight-card {
      position: relative;
      min-width: 76px;
      height: 62px;
      border-radius: 14px;
      border: 2.5px solid transparent;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      cursor: pointer;
      font-weight: 900;
      color: #ffffff;
      box-shadow: 0 4px 0 rgba(0, 0, 0, 0.2);
      transition: transform 0.14s, box-shadow 0.14s, opacity 0.14s;
      padding: 4px 12px;
    }
    .lvlb-weight-card:hover:not(:disabled) {
      transform: translateY(-3px);
      box-shadow: 0 7px 0 rgba(0, 0, 0, 0.2);
    }
    .lvlb-weight-card.lvlb-selected {
      transform: translateY(-6px) scale(1.06);
      border-color: #0f172a;
      box-shadow: 0 0 0 4px #fde047, 0 8px 0 rgba(0, 0, 0, 0.25);
    }
    .lvlb-weight-card:disabled {
      opacity: 0.32;
      cursor: default;
      transform: none;
      box-shadow: none;
      filter: grayscale(0.4);
    }
    .lvlb-weight-val {
      font-size: 20px;
      line-height: 1;
    }
    .lvlb-weight-sub {
      font-size: 10px;
      opacity: 0.92;
      font-weight: 800;
    }
    .lvlb-key-badge {
      position: absolute;
      top: 4px;
      left: 6px;
      font-size: 10px;
      font-weight: 900;
      background: rgba(15, 23, 42, 0.28);
      padding: 1px 5px;
      border-radius: 5px;
    }

    /* クリアオーバーレイ */
    .lvlb-overlay {
      position: absolute;
      inset: 0;
      background: rgba(15, 23, 42, 0.5);
      backdrop-filter: blur(4px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 20;
    }
    .lvlb-overlay.lvlb-open {
      display: flex;
      animation: lvlb-fade-in 0.22s ease-out;
    }
    @keyframes lvlb-fade-in {
      from { opacity: 0; transform: scale(0.96); }
      to { opacity: 1; transform: scale(1); }
    }
    .lvlb-modal {
      width: 100%;
      max-width: 500px;
      background: #ffffff;
      border: 3px solid #f59e0b;
      border-radius: 22px;
      padding: 20px 22px;
      text-align: center;
      box-shadow: 0 20px 50px rgba(15, 23, 42, 0.28);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .lvlb-modal-title {
      margin: 0;
      font-size: 22px;
      font-weight: 900;
      color: #b45309;
    }
    .lvlb-modal-sub {
      margin: 0;
      font-size: 14px;
      font-weight: 700;
      color: #334155;
    }
    .lvlb-eq-box {
      background: #f0fdf4;
      border: 2px solid #86efac;
      border-radius: 14px;
      padding: 12px;
      font-size: 13px;
      font-weight: 800;
      color: #065f46;
      line-height: 1.7;
      text-align: left;
    }
    .lvlb-score-breakdown {
      display: flex;
      justify-content: center;
      gap: 8px;
      flex-wrap: wrap;
      font-size: 12px;
      font-weight: 800;
    }
    .lvlb-bd-chip {
      background: #fffbeb;
      border: 1.5px solid #fcd34d;
      color: #92400e;
      padding: 4px 10px;
      border-radius: 999px;
    }

    /* リザルト画面 */
    .lvlb-result-rank {
      font-size: 56px;
      font-weight: 900;
      line-height: 1;
      background: linear-gradient(135deg, #f59e0b, #ef4444);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin: 4px 0;
    }
    .lvlb-result-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
      gap: 10px;
      width: 100%;
    }
    .lvlb-stat-box {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 14px;
      padding: 12px 10px;
      text-align: center;
    }
    .lvlb-stat-label {
      font-size: 11px;
      font-weight: 800;
      color: #64748b;
    }
    .lvlb-stat-val {
      font-size: 20px;
      font-weight: 900;
      color: #0f172a;
      margin-top: 2px;
    }
    .lvlb-new-record {
      display: inline-block;
      background: linear-gradient(135deg, #f59e0b, #ef4444);
      color: #ffffff;
      font-size: 12px;
      font-weight: 900;
      padding: 4px 12px;
      border-radius: 999px;
      letter-spacing: 0.04em;
    }
    .lvlb-btn-row {
      display: flex;
      gap: 10px;
      justify-content: center;
      flex-wrap: wrap;
      margin-top: 4px;
    }
    .lvlb-copy-toast {
      font-size: 12px;
      font-weight: 800;
      color: #059669;
      min-height: 18px;
    }
    .lvlb-kbd-help {
      font-size: 11px;
      font-weight: 700;
      color: #64748b;
      text-align: center;
    }
    .lvlb-course-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
      gap: 10px;
      width: 100%;
      margin-top: 6px;
    }
    .lvlb-course-card {
      appearance: none;
      border: 2px solid #cbd5e1;
      background: #ffffff;
      border-radius: 16px;
      padding: 13px 12px;
      text-align: left;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 4px;
      transition: transform 0.12s, border-color 0.15s, box-shadow 0.15s, background 0.15s;
      font-family: inherit;
    }
    .lvlb-course-card:hover {
      transform: translateY(-2px);
      border-color: #f59e0b;
      box-shadow: 0 8px 18px rgba(245, 158, 11, 0.16);
      background: #fffbeb;
    }
    .lvlb-course-card.lvlb-course-all {
      border-color: #38bdf8;
      background: linear-gradient(135deg, #f0f9ff 0%, #fffbeb 100%);
    }
    .lvlb-course-card.lvlb-course-all:hover {
      border-color: #0284c7;
      box-shadow: 0 8px 18px rgba(14, 165, 233, 0.18);
    }
    .lvlb-course-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .lvlb-course-name {
      font-size: 15px;
      font-weight: 900;
      color: #0f172a;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .lvlb-course-count {
      font-size: 11px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
      background: #fef3c7;
      color: #92400e;
      border: 1px solid #fcd34d;
    }
    .lvlb-course-all .lvlb-course-count {
      background: #e0f2fe;
      color: #0369a1;
      border-color: #7dd3fc;
    }
    .lvlb-course-desc {
      font-size: 11.5px;
      font-weight: 600;
      color: #475569;
      line-height: 1.4;
    }
    .lvlb-course-cta {
      margin-top: 4px;
      font-size: 12px;
      font-weight: 900;
      color: #d97706;
    }
    .lvlb-course-all .lvlb-course-cta {
      color: #0284c7;
    }
    .lvlb-pulley-panel {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 8px;
      padding: 4px 0;
    }
    .lvlb-force-step {
      appearance: none;
      border: 2px solid #cbd5e1;
      background: #f8fafc;
      color: #1e293b;
      border-radius: 12px;
      padding: 8px 12px;
      font-size: 13px;
      font-weight: 900;
      cursor: pointer;
      font-family: inherit;
      transition: transform 0.1s, background 0.12s, border-color 0.12s;
    }
    .lvlb-force-step:hover:not(:disabled) {
      background: #e0f2fe;
      border-color: #38bdf8;
    }
    .lvlb-force-step:active:not(:disabled) {
      transform: scale(0.95);
    }
    .lvlb-force-readout {
      min-width: 112px;
      text-align: center;
      background: #fffbeb;
      border: 2.5px solid #f59e0b;
      border-radius: 14px;
      padding: 6px 14px;
      font-size: 20px;
      font-weight: 900;
      color: #92400e;
      font-variant-numeric: tabular-nums;
    }
    .lvlb-btn-pull {
      appearance: none;
      border: none;
      background: linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%);
      color: #ffffff;
      border-radius: 14px;
      padding: 10px 20px;
      font-size: 15px;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 0 4px 0 #1d4ed8, 0 6px 14px rgba(37, 99, 235, 0.28);
      font-family: inherit;
      transition: transform 0.1s, box-shadow 0.1s;
    }
    .lvlb-btn-pull:hover:not(:disabled) {
      transform: translateY(-1px);
    }
    .lvlb-btn-pull:active:not(:disabled) {
      transform: translateY(2px);
      box-shadow: 0 2px 0 #1d4ed8;
    }
    .lvlb-btn-pull:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
  `;
  document.head.appendChild(style);
}

function getRank(score, clearedCount, totalStages) {
  if (totalStages <= 0) return 'C';
  const maxPossible = totalStages * 1000;
  const ratio = score / maxPossible;
  if (clearedCount === totalStages && ratio >= 0.88) return 'S+';
  if (clearedCount === totalStages && ratio >= 0.74) return 'S';
  if (ratio >= 0.58) return 'A';
  if (ratio >= 0.35) return 'B';
  return 'C';
}

export function mount(container, ctx) {
  injectStyles();

  // タイマー・アニメーション・リスナー管理（destroyで完全解放）
  let rafId = 0;
  let destroyed = false;
  const timers = new Set();
  const safeTimeout = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id);
      if (!destroyed) fn();
    }, ms);
    timers.add(id);
    return id;
  };

  // ゲーム状態
  let screen = 'title'; // 'title' | 'play' | 'result'
  let currentCourseId = 'lever'; // 'lever' | 'wheel' | 'pulley' | 'all'
  let stageIndex = 0;
  let totalScore = 0;
  let clearedCount = 0;
  let noHintCount = 0;
  let stageStartTime = 0;
  let hintUsedThisStage = false;
  let hintVisible = false;
  let selectedHandIdx = -1; // 手持ち配列のインデックス
  let kbCursorSlot = 1; // キーボード用右フックカーソル
  let stageClearedLock = false;
  let balanceHoldTime = 0; // つり合いキープ時間（秒）
  let chargeSoundPlayed = false;

  // 現在ステージの配置状態
  // placedRight: [{ handIdx, weight, slot }]
  let placedRight = [];
  // 履歴スタック（1つ戻す用）
  let actionHistory = [];

  // 物理シミュレーション状態
  let beamAngle = 0;       // てこ傾き / 輪軸回転（正＝右が重い、負＝左が重い）
  let beamAngularVel = 0;
  let pulseTime = 0;
  let lastFrameTs = 0;
  let particles = [];
  let energyBeams = [];
  let hookHitBoxes = []; // [{ slot, x, y, rx, ry }] 毎フレーム更新
  let hoveredSlot = null;

  // 滑車コース専用の「引く力 → 持ち上げ実験」状態
  let pulleyForce = 0;          // 設定中の引く力 (g)
  let pulleyAnimState = 'idle'; // 'idle' | 'short' | 'over' | 'success'
  let pulleyAnimTime = 0;
  let pulleyLift = 0;           // 0=床の上, 1=目標高さ, 1.55=天井激突
  let pulleyAttempts = 0;
  let pulleyFeedback = '';

  // DOM生成
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'lvlb-root';
  container.appendChild(root);

  const seasonInfo = ctx.score.getSeasonInfo();
  let monthlyBest = ctx.score.getBest(meta.id);

  // コンパクト上部バー（play/result時にコース切替・進捗・スコアを表示）
  const header = document.createElement('header');
  header.className = 'lvlb-header';
  root.appendChild(header);

  const main = document.createElement('main');
  main.className = 'lvlb-main';
  root.appendChild(main);

  // ステージクリア用モーダル（play画面で再利用）
  const overlay = document.createElement('div');
  overlay.className = 'lvlb-overlay';
  root.appendChild(overlay);

  // Canvas参照（play画面で生成）
  let canvas = null;
  let c2d = null;
  let hintPanelEl = null;
  let trayWeightsEl = null;
  let trayGuideEl = null;
  let hintBtnEl = null;

  function activeCourse() {
    return COURSES[currentCourseId] || COURSES.lever;
  }

  function activeStages() {
    return activeCourse().stages;
  }

  function renderHeader() {
    if (screen === 'title') {
      header.style.display = 'none';
      return;
    }
    header.style.display = 'flex';
    const course = activeCourse();
    const stages = activeStages();
    header.innerHTML = `
      <div class="lvlb-header-left">
        <button type="button" class="lvlb-btn-exit" data-action="courses">📚 コース選択</button>
        <div class="lvlb-brand">
          <span>${course.emoji}</span>
          <span>${course.name}</span>
        </div>
      </div>
      <div class="lvlb-header-stats">
        ${screen === 'play' ? `<span class="lvlb-pill lvlb-pill-blue">Stage ${stageIndex + 1} / ${stages.length}</span>` : ''}
        <span class="lvlb-pill">⚡ スコア ${totalScore.toLocaleString()}</span>
        <span class="lvlb-pill lvlb-pill-green">🏆 今月BEST ${monthlyBest.toLocaleString()}</span>
      </div>
    `;
    header.querySelector('[data-action="courses"]').addEventListener('click', () => {
      ctx.sound.play('click');
      renderTitle();
    });
  }

  function currentStage() {
    const stages = activeStages();
    return stages[stageIndex] || stages[0];
  }

  function getRightSlots(stage) {
    if (stage.type === 'wheel') return stage.rings;
    if (stage.type === 'pulley') return [1];
    return SLOTS.filter((s) => s > stage.fulcrum);
  }

  function calcMoments(stage) {
    if (stage.type === 'wheel') {
      let left = 0;
      for (const item of stage.leftItems) {
        left += item.weight * item.slot; // slot = radius
      }
      let right = 0;
      for (const p of placedRight) {
        right += p.weight * p.slot;
      }
      return { left, right, diff: right - left };
    }
    if (stage.type === 'pulley') {
      const left = stage.requiredWeight;
      const right = pulleyForce;
      return { left, right, diff: right - left };
    }
    let left = 0;
    for (const item of stage.leftItems) {
      const dist = Math.abs(item.slot - stage.fulcrum);
      left += item.weight * dist;
    }
    let right = 0;
    for (const p of placedRight) {
      const dist = Math.abs(p.slot - stage.fulcrum);
      right += p.weight * dist;
    }
    return { left, right, diff: right - left };
  }

  function formatStageFormulas(stage) {
    if (stage.type === 'wheel') {
      const leftTerms = stage.leftItems.map((it) => `${it.weight}g × 半径${it.slot}`);
      const leftSum = stage.leftItems.reduce((a, it) => a + it.weight * it.slot, 0);
      const rightTerms = placedRight.map((p) => `${p.weight}g × 半径${p.slot}`);
      const rightSum = placedRight.reduce((a, p) => a + p.weight * p.slot, 0);
      return {
        leftLabel: '左',
        leftEq: `${leftTerms.join(' + ')} = ${leftSum}`,
        rightLabel: '右',
        rightEq: rightTerms.length ? `${rightTerms.join(' + ')} = ${rightSum}` : '0',
        unit: '',
      };
    }
    if (stage.type === 'pulley') {
      let leftEq = `${stage.loadWeight}g`;
      if (stage.pulleyType === 'movable') {
        leftEq = stage.pulleyWeight > 0
          ? `(${stage.loadWeight}g + 滑車${stage.pulleyWeight}g) ÷ 2 = ${stage.requiredWeight}g`
          : `${stage.loadWeight}g ÷ 2 = ${stage.requiredWeight}g`;
      } else if (stage.pulleyType === 'block3') {
        leftEq = `${stage.loadWeight}g ÷ 3 = ${stage.requiredWeight}g`;
      } else if (stage.pulleyType === 'double_movable') {
        leftEq = `${stage.loadWeight}g ÷ 2 ÷ 2 = ${stage.requiredWeight}g`;
      }
      const rightEq = `${pulleyForce}g`;
      return {
        leftLabel: 'ちょうどいい力',
        leftEq,
        rightLabel: '設定中の力',
        rightEq,
        unit: 'g',
      };
    }
    const leftTerms = stage.leftItems.map((it) => `${it.weight}g × ${Math.abs(it.slot - stage.fulcrum)}`);
    const leftSum = stage.leftItems.reduce((acc, it) => acc + it.weight * Math.abs(it.slot - stage.fulcrum), 0);
    const rightTerms = placedRight.map((it) => `${it.weight}g × ${Math.abs(it.slot - stage.fulcrum)}`);
    const rightSum = placedRight.reduce((acc, it) => acc + it.weight * Math.abs(it.slot - stage.fulcrum), 0);
    return {
      leftLabel: '左',
      leftEq: leftTerms.length ? `${leftTerms.join(' + ')} = ${leftSum}` : '0',
      rightLabel: '右',
      rightEq: rightTerms.length ? `${rightTerms.join(' + ')} = ${rightSum}` : '0',
      unit: '',
    };
  }

  function isHandUsed(handIdx) {
    return placedRight.some((p) => p.handIdx === handIdx);
  }

  function getPlacedAtSlot(slot) {
    return placedRight.filter((p) => p.slot === slot);
  }

  function selectNextAvailableHand() {
    const st = currentStage();
    for (let i = 0; i < st.hand.length; i++) {
      if (!isHandUsed(i)) {
        selectedHandIdx = i;
        return;
      }
    }
    selectedHandIdx = -1;
  }

  function spawnParticles(x, y, count, colors) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 70 + Math.random() * 190;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        size: 4 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 0.7 + Math.random() * 0.5,
        maxLife: 1.2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
      });
    }
  }

  function spawnEnergyBeams(fromX, fromY, toX, toY) {
    for (let i = 0; i < 14; i++) {
      energyBeams.push({
        t: -i * 0.04,
        fromX,
        fromY,
        toX,
        toY,
        ctrlX: (fromX + toX) * 0.5 + (Math.random() - 0.5) * 90,
        ctrlY: Math.min(fromY, toY) - 40 - Math.random() * 60,
        color: i % 2 === 0 ? '#f59e0b' : '#10b981',
      });
    }
  }

  // ===== タイトル画面（コース選択） =====
  function renderTitle() {
    screen = 'title';
    overlay.classList.remove('lvlb-open');
    renderHeader();

    const courseList = [COURSES.lever, COURSES.wheel, COURSES.pulley, COURSES.all];

    main.innerHTML = `
      <section class="lvlb-card">
        <div class="lvlb-title-hero">
          <span class="lvlb-title-badge">🔬 中学理科・物理 体感ラボ ／ 全22ステージ</span>
          <h1 class="lvlb-title-h1">⚖️ てこ・輪軸・滑車 大実験室</h1>
          <p class="lvlb-title-sub">
            おもりを掛けてピタッとつり合わせよう！てこ・輪軸・滑車の3大原理を体感でマスターできる実験パズル。
          </p>

          <div class="lvlb-course-grid">
            ${courseList.map((c) => `
              <button type="button" class="lvlb-course-card ${c.id === 'all' ? 'lvlb-course-all' : ''}" data-course="${c.id}">
                <div class="lvlb-course-top">
                  <span class="lvlb-course-name">${c.emoji} ${c.name}</span>
                  <span class="lvlb-course-count">${c.stages.length}問</span>
                </div>
                <div class="lvlb-course-desc">${c.desc}</div>
                <div class="lvlb-course-cta">▶ このコースを始める</div>
              </button>
            `).join('')}
          </div>

          <div class="lvlb-formula-banner" style="margin-top: 4px;">
            <span>📐 基本ルール：</span>
            <span>おもりを選んで右のフックへ配置 ／ 迷ったら「💡 計算ヒント」も使えるよ！</span>
          </div>

          <div class="lvlb-kbd-help">
            PCキーボード対応：1〜5でおもり選択 ／ ←→でフック移動 ／ Space・Enterで配置 ／ Hでヒント
          </div>
        </div>
      </section>
    `;

    main.querySelectorAll('[data-course]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.sound.play('click');
        startNewGame(btn.dataset.course);
      });
    });
  }

  function startNewGame(courseId = currentCourseId) {
    currentCourseId = COURSES[courseId] ? courseId : 'lever';
    stageIndex = 0;
    totalScore = 0;
    clearedCount = 0;
    noHintCount = 0;
    loadStage(0);
  }

  function loadStage(idx) {
    stageIndex = idx;
    const st = currentStage();
    placedRight = [];
    actionHistory = [];
    hintUsedThisStage = false;
    hintVisible = false;
    stageClearedLock = false;
    balanceHoldTime = 0;
    chargeSoundPlayed = false;
    stageStartTime = performance.now();
    selectedHandIdx = st.hand.length > 0 ? 0 : -1;
    const rightSlots = getRightSlots(st);
    kbCursorSlot = rightSlots[0] ?? 1;

    // 初期の傾き（左に重いので少し左傾きからスタート）
    beamAngle = -0.18;
    beamAngularVel = -0.35;
    particles = [];
    energyBeams = [];

    // 滑車ステージ専用の状態リセット（荷物は床の上からスタート）
    pulleyForce = 0;
    pulleyAnimState = 'idle';
    pulleyAnimTime = 0;
    pulleyLift = 0;
    pulleyAttempts = 0;
    pulleyFeedback = '';

    renderPlayScreen();
  }

  // ===== プレイ画面 =====
  function renderPlayScreen() {
    screen = 'play';
    overlay.classList.remove('lvlb-open');
    renderHeader();

    const st = currentStage();
    const isPulley = st.type === 'pulley';
    main.innerHTML = `
      <div class="lvlb-stage-bar">
        <div class="lvlb-stage-info">
          <div class="lvlb-stage-head">
            <span class="lvlb-stage-tag ${st.isFinal ? 'lvlb-boss' : ''}">${st.badge}</span>
            <span class="lvlb-stage-title">${st.title}</span>
          </div>
          <div class="lvlb-stage-mission">${st.mission}</div>
        </div>
        <div class="lvlb-stage-actions">
          <button type="button" class="lvlb-btn-mini lvlb-hint-btn" data-action="hint">💡 計算ヒント</button>
          ${isPulley ? '' : '<button type="button" class="lvlb-btn-mini" data-action="undo">↩ 1つ戻す</button>'}
          <button type="button" class="lvlb-btn-mini" data-action="reset">🔄 やり直し</button>
          <button type="button" class="lvlb-btn-mini" data-action="finish">🏁 結果へ</button>
        </div>
      </div>

      <div class="lvlb-hint-panel" data-el="hint-panel"></div>

      <div class="lvlb-canvas-wrap">
        <canvas class="lvlb-canvas" data-el="canvas"></canvas>
      </div>

      <div class="lvlb-tray">
        <div class="lvlb-tray-head">
          <div class="lvlb-tray-label">${isPulley ? '💪 引く力を決めて引っ張ろう！（弱いと上がらない・強すぎると天井に激突して危険！）' : '🏋️ 手持ちのおもり（タップで選択 → 右のフックをタップ！）'}</div>
          <div class="lvlb-tray-guide" data-el="tray-guide"></div>
        </div>
        <div class="lvlb-weights-row" data-el="weights-row"></div>
        <div class="lvlb-kbd-help">💡 ポイント：${st.tip}</div>
      </div>
    `;

    canvas = main.querySelector('[data-el="canvas"]');
    c2d = canvas.getContext('2d');
    hintPanelEl = main.querySelector('[data-el="hint-panel"]');
    trayWeightsEl = main.querySelector('[data-el="weights-row"]');
    trayGuideEl = main.querySelector('[data-el="tray-guide"]');
    hintBtnEl = main.querySelector('[data-action="hint"]');

    hintBtnEl.addEventListener('click', toggleHint);
    const undoBtn = main.querySelector('[data-action="undo"]');
    if (undoBtn) undoBtn.addEventListener('click', undoLastAction);
    main.querySelector('[data-action="reset"]').addEventListener('click', resetStageWeights);
    main.querySelector('[data-action="finish"]').addEventListener('click', () => {
      ctx.sound.play('click');
      showFinalResult();
    });

    canvas.addEventListener('pointerdown', handleCanvasPointerDown);
    canvas.addEventListener('pointermove', handleCanvasPointerMove);
    canvas.addEventListener('pointerleave', () => { hoveredSlot = null; });

    resizeCanvas();
    updateTrayUI();
    updateHintUI();
  }

  function resizeCanvas() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
  }

  function toggleHint() {
    if (stageClearedLock) return;
    ctx.sound.play('click');
    hintVisible = !hintVisible;
    if (hintVisible) hintUsedThisStage = true;
    updateHintUI();
  }

  function updateHintUI() {
    if (!hintPanelEl || !hintBtnEl) return;
    hintBtnEl.classList.toggle('lvlb-on', hintVisible);
    hintBtnEl.textContent = hintVisible ? '💡 ヒント表示中' : '💡 計算ヒント';
    hintPanelEl.classList.toggle('lvlb-show', hintVisible);
    if (!hintVisible) return;

    const st = currentStage();
    const { diff } = calcMoments(st);
    const f = formatStageFormulas(st);
    const hasInput = st.type === 'pulley' ? pulleyForce > 0 : placedRight.length > 0;
    let diffText = '';
    if (diff === 0 && hasInput) {
      diffText = '✨ ピタッと一致！';
    } else if (diff < 0) {
      diffText = `あと +${Math.abs(diff)}${f.unit} たりないよ`;
    } else {
      diffText = `${diff}${f.unit} 強すぎるよ`;
    }

    hintPanelEl.innerHTML = `
      <div class="lvlb-hint-eq">
        <span class="lvlb-hint-badge">${f.leftLabel}：${f.leftEq}</span>
        <span>⚖️</span>
        <span class="lvlb-hint-badge">${f.rightLabel}：${f.rightEq}</span>
      </div>
      <span class="lvlb-hint-diff ${diff === 0 && hasInput ? 'lvlb-ok' : ''}">${diffText}</span>
    `;
  }

  function adjustPulleyForce(delta) {
    if (stageClearedLock) return;
    pulleyForce = Math.max(0, Math.min(150, pulleyForce + delta));
    if (pulleyAnimState !== 'idle') {
      pulleyAnimState = 'idle';
      pulleyAnimTime = 0;
    }
    ctx.sound.play('click');
    updateTrayUI();
    updateHintUI();
  }

  function executePulleyPull() {
    if (stageClearedLock) return;
    const st = currentStage();
    if (st.type !== 'pulley') return;

    if (pulleyForce <= 0) {
      pulleyFeedback = 'まず「+10g / +50g」で引く力を設定してから引っ張ろう！';
      ctx.sound.play('wrong');
      updateTrayUI();
      return;
    }

    pulleyAttempts += 1;
    pulleyAnimTime = 0;

    if (pulleyForce < st.requiredWeight) {
      pulleyAnimState = 'short';
      pulleyFeedback = `😓 ${pulleyForce}g では力が足りず持ち上がらない！もう少し強く引こう`;
      ctx.sound.play('wrong');
    } else if (pulleyForce > st.requiredWeight) {
      pulleyAnimState = 'over';
      pulleyFeedback = `⚠️ ${pulleyForce}g は強すぎる！勢いよく天井にぶつかって危険だよ！`;
      ctx.sound.play('wrong');
    } else {
      pulleyAnimState = 'success';
      pulleyFeedback = `✅ ${pulleyForce}g で安全に持ち上がった！ちょうどいい力だ！`;
      ctx.sound.play('powerup');
    }
    updateTrayUI();
    updateHintUI();
  }

  function updateTrayUI() {
    if (!trayWeightsEl || !trayGuideEl) return;
    const st = currentStage();
    trayWeightsEl.innerHTML = '';

    if (st.type === 'pulley') {
      const panel = document.createElement('div');
      panel.className = 'lvlb-pulley-panel';
      panel.innerHTML = `
        <button type="button" class="lvlb-force-step" data-delta="-50" ${stageClearedLock || pulleyForce <= 0 ? 'disabled' : ''}>−50g</button>
        <button type="button" class="lvlb-force-step" data-delta="-10" ${stageClearedLock || pulleyForce <= 0 ? 'disabled' : ''}>−10g</button>
        <div class="lvlb-force-readout">${pulleyForce} g</div>
        <button type="button" class="lvlb-force-step" data-delta="10" ${stageClearedLock || pulleyForce >= 150 ? 'disabled' : ''}>+10g</button>
        <button type="button" class="lvlb-force-step" data-delta="50" ${stageClearedLock || pulleyForce >= 150 ? 'disabled' : ''}>+50g</button>
        <button type="button" class="lvlb-btn-pull" data-action="pull-now" ${stageClearedLock ? 'disabled' : ''}>💪 この力で引っ張る！</button>
      `;
      panel.querySelectorAll('[data-delta]').forEach((b) => {
        b.addEventListener('click', () => adjustPulleyForce(Number(b.dataset.delta)));
      });
      panel.querySelector('[data-action="pull-now"]').addEventListener('click', executePulleyPull);
      trayWeightsEl.appendChild(panel);

      trayGuideEl.textContent = pulleyFeedback || `試行回数：${pulleyAttempts}回 ／ ←→で±10g・Enterで引っ張る`;
      return;
    }

    st.hand.forEach((weight, idx) => {
      const used = isHandUsed(idx);
      const selected = !used && selectedHandIdx === idx;
      const ws = getWeightStyle(weight);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `lvlb-weight-card ${selected ? 'lvlb-selected' : ''}`;
      btn.disabled = used || stageClearedLock;
      btn.style.background = `linear-gradient(180deg, ${ws.bg} 0%, ${ws.dark} 100%)`;
      btn.innerHTML = `
        <span class="lvlb-key-badge">${idx + 1}</span>
        <span class="lvlb-weight-val">${weight}g</span>
        <span class="lvlb-weight-sub">${used ? '配置済み' : selected ? '選択中！' : 'タップ'}</span>
      `;
      btn.addEventListener('click', () => {
        if (used || stageClearedLock) return;
        ctx.sound.play('click');
        selectedHandIdx = selectedHandIdx === idx ? -1 : idx;
        updateTrayUI();
      });
      trayWeightsEl.appendChild(btn);
    });

    if (selectedHandIdx >= 0 && !isHandUsed(selectedHandIdx)) {
      const targetWord = st.type === 'wheel' ? '右側の輪のフック' : st.type === 'pulley' ? '右の引きひもフック' : '右側のフック';
      trayGuideEl.textContent = `${st.hand[selectedHandIdx]}g を選択中 → ${targetWord}をタップ！`;
    } else if (placedRight.length > 0) {
      trayGuideEl.textContent = '外すときは掛けたフックをタップ！';
    } else {
      trayGuideEl.textContent = 'おもりを選んでスタート！';
    }
  }

  function placeOrRemoveAtSlot(slot) {
    if (stageClearedLock) return;
    const st = currentStage();
    if (st.type === 'pulley') return;
    const rightSlots = getRightSlots(st);
    if (!rightSlots.includes(slot)) return; // 右側の有効フックのみ操作可能

    const existing = getPlacedAtSlot(slot);

    if (selectedHandIdx >= 0 && !isHandUsed(selectedHandIdx)) {
      if (existing.length >= MAX_STACK_PER_HOOK) {
        ctx.sound.play('wrong');
        return;
      }
      const weight = st.hand[selectedHandIdx];
      const entry = { handIdx: selectedHandIdx, weight, slot };
      placedRight.push(entry);
      actionHistory.push({ type: 'place', entry });
      ctx.sound.play('drop');
      // 少し下に衝撃を与える（物理感！）
      const factor = st.type === 'lever' ? Math.abs(slot - st.fulcrum) : st.type === 'wheel' ? slot : 2;
      beamAngularVel += Math.min(0.65, (weight * factor) / 260);
      selectNextAvailableHand();
    } else if (existing.length > 0) {
      // 未選択なら一番下（最後）のおもりを外す
      const last = existing[existing.length - 1];
      const idx = placedRight.indexOf(last);
      if (idx >= 0) {
        placedRight.splice(idx, 1);
        actionHistory.push({ type: 'remove', entry: last });
        selectedHandIdx = last.handIdx;
        ctx.sound.play('move');
        beamAngularVel -= 0.2;
      }
    }

    balanceHoldTime = 0;
    chargeSoundPlayed = false;
    updateTrayUI();
    updateHintUI();
  }

  function undoLastAction() {
    if (stageClearedLock || actionHistory.length === 0) return;
    const act = actionHistory.pop();
    if (act.type === 'place') {
      const idx = placedRight.indexOf(act.entry);
      if (idx >= 0) placedRight.splice(idx, 1);
      selectedHandIdx = act.entry.handIdx;
    } else if (act.type === 'remove') {
      placedRight.push(act.entry);
      selectNextAvailableHand();
    }
    ctx.sound.play('move');
    balanceHoldTime = 0;
    chargeSoundPlayed = false;
    updateTrayUI();
    updateHintUI();
  }

  function resetStageWeights() {
    if (stageClearedLock) return;
    const st = currentStage();
    if (st.type === 'pulley') {
      pulleyForce = 0;
      pulleyAnimState = 'idle';
      pulleyAnimTime = 0;
      pulleyLift = 0;
      pulleyFeedback = '';
      ctx.sound.play('move');
      updateTrayUI();
      updateHintUI();
      return;
    }
    if (placedRight.length === 0) return;
    placedRight = [];
    actionHistory = [];
    selectedHandIdx = 0;
    balanceHoldTime = 0;
    chargeSoundPlayed = false;
    ctx.sound.play('move');
    updateTrayUI();
    updateHintUI();
  }

  function findHitHook(clientX, clientY) {
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let best = null;
    let bestDist = Infinity;
    for (const hb of hookHitBoxes) {
      const dx = x - hb.x;
      const dy = y - hb.y;
      // 縦方向はフックからおもり下部まで広く拾う
      if (Math.abs(dx) <= hb.rx && dy >= -36 && dy <= hb.ry) {
        const d = Math.hypot(dx, dy * 0.5);
        if (d < bestDist) {
          bestDist = d;
          best = hb.slot;
        }
      }
    }
    return best;
  }

  function handleCanvasPointerDown(e) {
    if (screen !== 'play' || stageClearedLock) return;
    const hitSlot = findHitHook(e.clientX, e.clientY);
    if (hitSlot !== null) {
      kbCursorSlot = hitSlot;
      placeOrRemoveAtSlot(hitSlot);
    }
  }

  function handleCanvasPointerMove(e) {
    if (screen !== 'play' || stageClearedLock) {
      hoveredSlot = null;
      return;
    }
    hoveredSlot = findHitHook(e.clientX, e.clientY);
  }

  // ===== ステージクリア処理 =====
  function triggerStageClear() {
    if (stageClearedLock) return;
    stageClearedLock = true;
    const st = currentStage();
    const elapsedSec = (performance.now() - stageStartTime) / 1000;

    const basePt = 500;
    const noHintPt = hintUsedThisStage ? 0 : 300;
    const speedPt = Math.max(0, Math.min(200, Math.round(200 - Math.max(0, elapsedSec - 3) * 5)));
    const stagePt = basePt + noHintPt + speedPt;

    totalScore += stagePt;
    clearedCount += 1;
    if (!hintUsedThisStage) noHintCount += 1;

    ctx.sound.play(st.isFinal ? 'fanfare' : 'correct');
    renderHeader();

    // パーティクル＆エネルギービーム演出
    if (canvas) {
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      spawnParticles(w * 0.5, h * 0.48, 34, ['#f59e0b', '#10b981', '#0ea5e9', '#ef4444', '#fbbf24']);
      spawnEnergyBeams(w * 0.5, h * 0.52, w - 70, 42);
    }

    const f = formatStageFormulas(st);
    const stages = activeStages();
    const course = activeCourse();
    const isLast = stageIndex === stages.length - 1;
    const clearIcon = st.type === 'wheel' ? '🎡' : st.type === 'pulley' ? '🪝' : '⚖️';

    safeTimeout(() => {
      overlay.innerHTML = `
        <div class="lvlb-modal">
          <div style="font-size: 40px; line-height: 1;">${isLast ? `${clearIcon}🏆🎉` : `${clearIcon}✨`}</div>
          <h2 class="lvlb-modal-title">${isLast ? `${course.name} 完全制覇！` : 'つり合い成功！'}</h2>
          <p class="lvlb-modal-sub">
            ${isLast ? `${course.name}（全${stages.length}問）を完全マスター！` : `${st.badge} クリア！（クリア ${clearedCount}/${stages.length}）`}
          </p>
          <div class="lvlb-eq-box">
            <div>✅ ピタッとつり合い！確認式：</div>
            <div>${f.leftLabel}：${f.leftEq}</div>
            <div>${f.rightLabel}：${f.rightEq}</div>
          </div>
          <div class="lvlb-score-breakdown">
            <span class="lvlb-bd-chip">基本 +${basePt}</span>
            <span class="lvlb-bd-chip">${noHintPt > 0 ? `ノーヒント +${noHintPt}` : 'ヒント使用 +0'}</span>
            <span class="lvlb-bd-chip">スピード +${speedPt}</span>
            <span class="lvlb-bd-chip" style="background:#fef08a; border-color:#d97706;">合計 +${stagePt}点</span>
          </div>
          <div class="lvlb-btn-row">
            <button type="button" class="lvlb-btn-primary" data-action="next">
              ${isLast ? '🏆 最終結果を見る！' : `▶ Stage ${stageIndex + 2} へ進む`}
            </button>
          </div>
        </div>
      `;
      overlay.classList.add('lvlb-open');
      overlay.querySelector('[data-action="next"]').addEventListener('click', () => {
        ctx.sound.play('click');
        overlay.classList.remove('lvlb-open');
        if (isLast) {
          showFinalResult();
        } else {
          loadStage(stageIndex + 1);
        }
      });
    }, 650);
  }

  // ===== 最終リザルト画面 =====
  function showFinalResult() {
    screen = 'result';
    overlay.classList.remove('lvlb-open');

    const stages = activeStages();
    const course = activeCourse();
    const res = ctx.score.submit(meta.id, totalScore);
    monthlyBest = res.best;
    const rank = getRank(totalScore, clearedCount, stages.length);
    if (clearedCount === stages.length) {
      ctx.sound.play('win');
    }
    renderHeader();

    main.innerHTML = `
      <section class="lvlb-card">
        <div class="lvlb-title-hero">
          <span class="lvlb-title-badge">🔬 ${course.name} 実験レポート ／ ${seasonInfo.label}</span>
          ${res.isNewRecord && totalScore > 0 ? '<span class="lvlb-new-record">🎉 NEW MONTHLY RECORD!</span>' : ''}
          <h2 class="lvlb-title-h1">${clearedCount === stages.length ? `🏆 ${course.name} 全${stages.length}問制覇おめでとう！` : `${course.emoji} 実験おつかれさま！`}</h2>
          <div class="lvlb-result-rank">RANK ${rank}</div>
          <div class="lvlb-result-grid">
            <div class="lvlb-stat-box">
              <div class="lvlb-stat-label">総合スコア</div>
              <div class="lvlb-stat-val">${totalScore.toLocaleString()} 点</div>
            </div>
            <div class="lvlb-stat-box">
              <div class="lvlb-stat-label">クリアステージ</div>
              <div class="lvlb-stat-val">${clearedCount} / ${stages.length}</div>
            </div>
            <div class="lvlb-stat-box">
              <div class="lvlb-stat-label">ノーヒント達成</div>
              <div class="lvlb-stat-val">${noHintCount} 回</div>
            </div>
            <div class="lvlb-stat-box">
              <div class="lvlb-stat-label">今月のハイスコア</div>
              <div class="lvlb-stat-val">${monthlyBest.toLocaleString()} 点</div>
            </div>
          </div>

          <div class="lvlb-copy-toast" data-el="copy-toast"></div>

          <div class="lvlb-btn-row">
            <button type="button" class="lvlb-btn-primary" data-action="retry">🔄 このコースにもう一度</button>
            <button type="button" class="lvlb-btn-secondary" data-action="title">📚 別のコースを選ぶ</button>
            <button type="button" class="lvlb-btn-secondary" data-action="share">📋 Discord用に結果をコピー</button>
          </div>
        </div>
      </section>
    `;

    main.querySelector('[data-action="retry"]').addEventListener('click', () => {
      ctx.sound.play('click');
      startNewGame(currentCourseId);
    });
    main.querySelector('[data-action="title"]').addEventListener('click', () => {
      ctx.sound.play('click');
      renderTitle();
    });
    main.querySelector('[data-action="share"]').addEventListener('click', async () => {
      ctx.sound.play('click');
      const ok = await ctx.share.copyResult({
        gameTitle: meta.title,
        scoreText: `${totalScore.toLocaleString()}点`,
        rank,
        extra: `${course.name} クリア ${clearedCount}/${stages.length}問（ノーヒント ${noHintCount}回）`,
      });
      const toast = main.querySelector('[data-el="copy-toast"]');
      if (toast) {
        toast.textContent = ok ? '✅ 結果をクリップボードにコピーしました！Discordに貼り付けてね' : '⚠️ コピーできませんでした';
      }
    });
  }

  // ===== Canvas 2D 物理更新＆描画 =====
  function updatePhysics(dt) {
    pulseTime += dt;

    if (screen === 'play') {
      const st = currentStage();
      if (st.type === 'pulley') {
        pulleyAnimTime += dt;
        if (pulleyAnimState === 'idle') {
          pulleyLift += (0 - pulleyLift) * Math.min(1, dt * 8);
          beamAngle += (0 - beamAngle) * Math.min(1, dt * 8);
          balanceHoldTime = 0;
        } else if (pulleyAnimState === 'short') {
          // 力が足りず床の上でブルブル震えるだけ
          const shake = pulleyAnimTime < 0.7 ? Math.abs(Math.sin(pulleyAnimTime * 34)) * 0.05 : 0;
          pulleyLift = shake;
          beamAngle = shake * 0.3;
          balanceHoldTime = 0;
        } else if (pulleyAnimState === 'over') {
          // 力が強すぎて勢いよく天井に衝突！
          const target = pulleyAnimTime < 0.85 ? 1.48 : 0;
          const speed = pulleyAnimTime < 0.85 ? 18 : 6;
          pulleyLift += (target - pulleyLift) * Math.min(1, dt * speed);
          beamAngle = pulleyLift * 0.45;
          balanceHoldTime = 0;
        } else if (pulleyAnimState === 'success') {
          // ちょうどいい力で床から安全に持ち上がってピタッと静止！
          pulleyLift += (1.0 - pulleyLift) * Math.min(1, dt * 5.2);
          beamAngle = pulleyLift * 0.35;
          if (!stageClearedLock && pulleyLift > 0.92) {
            balanceHoldTime += dt;
            if (balanceHoldTime >= 0.42) {
              triggerStageClear();
            }
          }
        }
      } else {
        const { diff } = calcMoments(st);
        const isBalanced = diff === 0 && placedRight.length > 0;

        let targetAngle = 0;
        if (!isBalanced) {
          if (st.type === 'wheel') {
            targetAngle = Math.max(-0.30, Math.min(0.30, diff / 180));
          } else {
            targetAngle = Math.max(-0.20, Math.min(0.20, diff / 340));
          }
        }
        const stiffness = 28;
        const damping = 5.6;
        const acc = (targetAngle - beamAngle) * stiffness - beamAngularVel * damping;
        beamAngularVel += acc * dt;
        beamAngle += beamAngularVel * dt;

        if (isBalanced && !stageClearedLock) {
          if (Math.abs(beamAngle) < 0.045) {
            if (!chargeSoundPlayed) {
              chargeSoundPlayed = true;
              ctx.sound.play('powerup');
            }
            balanceHoldTime += dt;
            if (balanceHoldTime >= 0.42) {
              triggerStageClear();
            }
          }
        } else if (!stageClearedLock) {
          balanceHoldTime = Math.max(0, balanceHoldTime - dt * 2);
        }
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
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }

    // エネルギービーム更新
    for (let i = energyBeams.length - 1; i >= 0; i--) {
      const b = energyBeams[i];
      b.t += dt * 1.9;
      if (b.t >= 1) {
        energyBeams.splice(i, 1);
      }
    }
  }

  function drawRoundedRect(g, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + rr, y);
    g.arcTo(x + w, y, x + w, y + h, rr);
    g.arcTo(x + w, y + h, x, y + h, rr);
    g.arcTo(x, y + h, x, y, rr);
    g.arcTo(x, y, x + w, y, rr);
    g.closePath();
  }

  function drawProgressGauge(g, w, cleared, chargingRatio) {
    const total = activeStages().length;
    const dockW = 132;
    const dockH = 54;
    const x = w - dockW - 12;
    const y = 12;

    g.save();
    drawRoundedRect(g, x, y, dockW, dockH, 12);
    g.fillStyle = 'rgba(255, 255, 255, 0.92)';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = chargingRatio > 0 ? '#10b981' : '#bae6fd';
    g.stroke();

    // ラベル＆クリア数
    g.fillStyle = '#0369a1';
    g.font = '800 11px sans-serif';
    g.textAlign = 'left';
    g.fillText('進捗', x + 10, y + 19);
    g.fillStyle = '#0f172a';
    g.textAlign = 'right';
    g.fillText(`${cleared} / ${total}`, x + dockW - 10, y + 19);

    const innerW = dockW - 20;
    const segY = y + 29;
    const segH = 12;

    if (total <= 10) {
      const stepGap = 2.5;
      const segW = (innerW - stepGap * (total - 1)) / total;
      for (let i = 0; i < total; i++) {
        const sx = x + 10 + i * (segW + stepGap);
        let color = '#e2e8f0';
        if (i < cleared) color = '#10b981';
        else if (i === cleared && chargingRatio > 0.1) color = '#f59e0b';
        g.fillStyle = color;
        drawRoundedRect(g, sx, segY, segW, segH, 3);
        g.fill();
      }
    } else {
      // 全22問コースは滑らかなプログレスバー表示
      g.fillStyle = '#e2e8f0';
      drawRoundedRect(g, x + 10, segY, innerW, segH, 6);
      g.fill();
      const fillW = Math.max(0, Math.min(innerW, ((cleared + chargingRatio) / total) * innerW));
      if (fillW > 2) {
        g.fillStyle = chargingRatio > 0.1 ? '#f59e0b' : '#10b981';
        drawRoundedRect(g, x + 10, segY, fillW, segH, 6);
        g.fill();
      }
    }

    g.restore();
  }

  // 共通：色分け分銅1個を描画
  function drawWeightBlock(g, cx, topY, weight, bw = 46, bh = 30) {
    const ws = getWeightStyle(weight);
    // 上部リング
    g.beginPath();
    g.arc(cx, topY, 4, Math.PI, 0);
    g.strokeStyle = ws.dark;
    g.lineWidth = 2.2;
    g.stroke();

    drawRoundedRect(g, cx - bw / 2, topY, bw, bh, 8);
    g.fillStyle = ws.bg;
    g.fill();
    g.lineWidth = 2.2;
    g.strokeStyle = ws.dark;
    g.stroke();

    g.fillStyle = ws.text;
    g.font = `900 ${weight >= 100 ? 11 : 12.5}px sans-serif`;
    g.textAlign = 'center';
    g.fillText(`${weight}g`, cx, topY + bh * 0.65);
  }

  // 共通：右側の操作フック＋配置ガイド＋重ね掛け分銅を描画
  function drawInteractiveRightHook(g, hookX, hookY, slot, labelText, hasSelectedHand, isKbMode) {
    hookHitBoxes.push({
      slot,
      x: hookX,
      y: hookY + 26,
      rx: 28,
      ry: 112,
    });

    const isHover = hoveredSlot === slot || (isKbMode && kbCursorSlot === slot);
    const placedHere = getPlacedAtSlot(slot);

    g.save();
    g.strokeStyle = isHover ? '#0284c7' : '#64748b';
    g.lineWidth = isHover ? 3.2 : 2.4;
    g.beginPath();
    g.moveTo(hookX, hookY - 2);
    g.lineTo(hookX, hookY + 11);
    g.arc(hookX, hookY + 14.5, 4.8, -Math.PI * 0.5, Math.PI * 1.15);
    g.stroke();

    // フックの小さなラベル（輪軸の半径表示など）
    if (labelText) {
      g.fillStyle = isHover ? '#0369a1' : '#475569';
      g.font = '800 11px sans-serif';
      g.textAlign = 'center';
      g.fillText(labelText, hookX, hookY - 6);
    }

    // 配置可能ガイド
    if (!stageClearedLock && (hasSelectedHand || isHover) && placedHere.length < MAX_STACK_PER_HOOK) {
      const guideY = hookY + 25 + placedHere.length * 32;
      const pulse = 0.55 + 0.35 * Math.sin(pulseTime * 6);
      g.beginPath();
      g.arc(hookX, guideY, isHover ? 16 : 12, 0, Math.PI * 2);
      g.fillStyle = isHover
        ? 'rgba(14, 165, 233, 0.24)'
        : `rgba(14, 165, 233, ${0.09 + pulse * 0.1})`;
      g.fill();
      g.setLineDash([4, 3]);
      g.strokeStyle = isHover ? '#0284c7' : 'rgba(2, 132, 199, 0.55)';
      g.lineWidth = isHover ? 2.5 : 1.5;
      g.stroke();
      g.setLineDash([]);
      if (isHover && hasSelectedHand) {
        g.fillStyle = '#0369a1';
        g.font = '900 12px sans-serif';
        g.textAlign = 'center';
        g.fillText('＋', hookX, guideY + 4);
      }
    }

    // 配置済みおもり（最大3段）
    placedHere.forEach((p, idx) => {
      const wy = hookY + 18 + idx * 32;
      if (idx > 0) {
        g.strokeStyle = '#64748b';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(hookX, wy - 6);
        g.lineTo(hookX, wy);
        g.stroke();
      }
      drawWeightBlock(g, hookX, wy, p.weight, 44, 27);
    });

    g.restore();
  }

  // ===== 輪軸（Wheel & Axle）描画 =====
  function renderWheelApparatus(g, st, w, h, tableY, isBalanced, hasSelectedHand, isKbMode) {
    const cx = w * 0.5;
    const cy = Math.max(108, Math.min(tableY - 140, Math.round(h * 0.40)));
    const maxRingVal = Math.max(...st.rings);
    const maxRadiusPx = Math.min(108, (w * 0.34), cy - 32);
    const unitR = maxRadiusPx / maxRingVal;

    // 輪の色（半径別に見やすく色分け）
    const RING_PALETTE = {
      1: { fill: '#e0f2fe', stroke: '#0284c7', text: '#0369a1' },
      2: { fill: '#fef3c7', stroke: '#d97706', text: '#92400e' },
      3: { fill: '#d1fae5', stroke: '#059669', text: '#065f46' },
      4: { fill: '#ede9fe', stroke: '#7c3aed', text: '#5b21b6' },
    };

    // 支柱（天井から中心軸へ）
    g.save();
    g.fillStyle = '#cbd5e1';
    g.fillRect(0, 0, w, 10);
    g.fillStyle = '#94a3b8';
    g.fillRect(0, 10, w, 3);
    g.strokeStyle = '#64748b';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(cx, 12);
    g.lineTo(cx, cy);
    g.stroke();
    g.restore();

    // 水平基準の点線ガイド（赤い針がこの線にピタッと重なればクリア！）
    g.save();
    g.setLineDash([6, 6]);
    g.strokeStyle = isBalanced ? 'rgba(16, 185, 129, 0.75)' : 'rgba(148, 163, 184, 0.55)';
    g.lineWidth = isBalanced ? 2.5 : 1.5;
    g.beginPath();
    g.moveTo(cx - maxRadiusPx - 36, cy);
    g.lineTo(cx + maxRadiusPx + 36, cy);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = isBalanced ? '#047857' : '#64748b';
    g.font = '800 10.5px sans-serif';
    g.textAlign = 'left';
    g.fillText(isBalanced ? '✅ 水平OK!' : '🎯 水平ライン', cx + maxRadiusPx + 8, cy - 6);
    g.restore();

    // 同心円（大きい輪から順に描画）
    const sortedRings = [...st.rings].sort((a, b) => b - a);
    g.save();
    g.translate(cx, cy);
    g.rotate(beamAngle);

    for (const rVal of sortedRings) {
      const rPx = rVal * unitR;
      const pal = RING_PALETTE[rVal] || RING_PALETTE[1];
      g.beginPath();
      g.arc(0, 0, rPx, 0, Math.PI * 2);
      g.fillStyle = isBalanced ? '#d1fae5' : pal.fill;
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = isBalanced ? '#059669' : pal.stroke;
      g.stroke();

      // スポーク（回転が目で見てわかるように）
      g.strokeStyle = isBalanced ? 'rgba(5, 150, 105, 0.35)' : 'rgba(100, 116, 139, 0.28)';
      g.lineWidth = 1.6;
      for (let k = 0; k < 4; k++) {
        const ang = (Math.PI / 2) * k;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(Math.cos(ang) * rPx, Math.sin(ang) * rPx);
        g.stroke();
      }
    }

    // 水平基準マーカー（回転軸上の赤い針 → つり合うと緑で水平！）
    g.strokeStyle = isBalanced ? '#059669' : '#ef4444';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-maxRadiusPx * 0.92, 0);
    g.lineTo(maxRadiusPx * 0.92, 0);
    g.stroke();

    // 中心軸ピン
    g.beginPath();
    g.arc(0, 0, 8, 0, Math.PI * 2);
    g.fillStyle = '#ffffff';
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#334155';
    g.stroke();
    g.restore();

    // 各輪の上部に「半径◯」ラベルを表示（回転せず見やすく固定）
    for (const rVal of sortedRings) {
      const rPx = rVal * unitR;
      const pal = RING_PALETTE[rVal] || RING_PALETTE[1];
      g.save();
      const lx = cx;
      const ly = cy - rPx + 12;
      drawRoundedRect(g, lx - 22, ly - 9, 44, 17, 6);
      g.fillStyle = 'rgba(255,255,255,0.92)';
      g.fill();
      g.lineWidth = 1.4;
      g.strokeStyle = pal.stroke;
      g.stroke();
      g.fillStyle = pal.text;
      g.font = '900 10.5px sans-serif';
      g.textAlign = 'center';
      g.fillText(`半径${rVal}`, lx, ly + 3.5);
      g.restore();
    }

    // 左側の固定おもり（接点 cx - rPx から真下に垂れる）
    const baseRopeY = cy + maxRadiusPx + 16;
    for (const item of st.leftItems) {
      const rPx = item.slot * unitR;
      const ropeX = cx - rPx;
      // 回転角に応じて左のひもが上下（beamAngle負＝左重い＝左が下がる）
      const dy = -beamAngle * rPx * 0.65;
      const weightTopY = Math.min(tableY - 40, Math.max(cy + 20, baseRopeY + dy));

      g.save();
      g.strokeStyle = '#475569';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(ropeX, cy);
      g.lineTo(ropeX, weightTopY);
      g.stroke();

      // 接点ドット
      g.beginPath();
      g.arc(ropeX, cy, 4, 0, Math.PI * 2);
      g.fillStyle = '#475569';
      g.fill();

      drawWeightBlock(g, ropeX, weightTopY, item.weight, 48, 32);
      g.restore();
    }

    // 右側の操作フック（各輪の右接点 cx + rPx から真下に垂れる）
    for (const rVal of st.rings) {
      const rPx = rVal * unitR;
      const ropeX = cx + rPx;
      const dy = beamAngle * rPx * 0.65;
      const hookY = Math.min(tableY - 96, Math.max(cy + 16, baseRopeY - 12 + dy));

      g.save();
      g.strokeStyle = '#0284c7';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(ropeX, cy);
      g.lineTo(ropeX, hookY);
      g.stroke();

      g.beginPath();
      g.arc(ropeX, cy, 4, 0, Math.PI * 2);
      g.fillStyle = '#0284c7';
      g.fill();
      g.restore();

      drawInteractiveRightHook(g, ropeX, hookY, rVal, `r=${rVal}`, hasSelectedHand, isKbMode);
    }
  }

  // ===== 滑車（Pulley）描画ヘルパー =====
  function drawPulleyWheel(g, px, py, radius, rotAngle, isBalanced, labelText) {
    g.save();
    g.translate(px, py);
    g.rotate(rotAngle);

    // 外輪
    g.beginPath();
    g.arc(0, 0, radius, 0, Math.PI * 2);
    g.fillStyle = isBalanced ? '#d1fae5' : '#fef3c7';
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = isBalanced ? '#059669' : '#d97706';
    g.stroke();

    // 溝の内輪
    g.beginPath();
    g.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
    g.lineWidth = 1.6;
    g.strokeStyle = isBalanced ? '#10b981' : '#f59e0b';
    g.stroke();

    // スポーク
    g.strokeStyle = '#92400e';
    g.lineWidth = 1.8;
    for (let k = 0; k < 3; k++) {
      const a = (Math.PI * 2 * k) / 3;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * radius * 0.72, Math.sin(a) * radius * 0.72);
      g.stroke();
    }

    // 軸
    g.beginPath();
    g.arc(0, 0, 5, 0, Math.PI * 2);
    g.fillStyle = '#ffffff';
    g.fill();
    g.lineWidth = 2.2;
    g.strokeStyle = '#334155';
    g.stroke();
    g.restore();

    if (labelText) {
      g.save();
      g.font = '800 10.5px sans-serif';
      const tw = g.measureText(labelText).width + 12;
      drawRoundedRect(g, px - tw / 2, py - radius - 22, tw, 17, 6);
      g.fillStyle = 'rgba(255,255,255,0.92)';
      g.fill();
      g.lineWidth = 1.4;
      g.strokeStyle = '#f59e0b';
      g.stroke();
      g.fillStyle = '#92400e';
      g.textAlign = 'center';
      g.fillText(labelText, px, py - radius - 10);
      g.restore();
    }
  }

  // ===== 滑車用：ひもを引く人（シンプルピクトグラム・結果リアクション付き） =====
  function drawPullerFigure(g, px, tableY, handX, handY, animState) {
    g.save();
    const isSuccess = animState === 'success';
    const isDanger = animState === 'over';
    const color = isSuccess ? '#059669' : isDanger ? '#dc2626' : '#0284c7';
    const fill = isSuccess ? '#d1fae5' : isDanger ? '#fee2e2' : '#e0f2fe';
    const footY = tableY - 2;

    // 力が強すぎる時は後ろに尻もち・傾く演出
    const lean = isDanger ? 0.28 : animState === 'short' ? -0.08 : isSuccess ? 0.06 : 0;
    g.translate(px, footY);
    g.rotate(lean);
    g.translate(-px, -footY);

    const bodyBottomY = footY - 18;
    const bodyTopY = bodyBottomY - 26;
    const headY = bodyTopY - 12;

    // 脚
    g.strokeStyle = color;
    g.lineWidth = 3.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(px - 6, bodyBottomY);
    g.lineTo(px - 10, footY);
    g.moveTo(px + 6, bodyBottomY);
    g.lineTo(px + 10, footY);
    g.stroke();

    // 胴体
    drawRoundedRect(g, px - 13, bodyTopY, 26, 26, 7);
    g.fillStyle = fill;
    g.fill();
    g.lineWidth = 2.6;
    g.strokeStyle = color;
    g.stroke();

    // 頭
    g.beginPath();
    g.arc(px, headY, 10, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
    g.lineWidth = 2.6;
    g.strokeStyle = color;
    g.stroke();

    // 腕（ロープを握る手へ伸ばす）
    g.strokeStyle = color;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(px - 8, bodyTopY + 7);
    g.lineTo(handX, handY);
    g.stroke();

    // 手
    g.beginPath();
    g.arc(handX, handY, 4.2, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();

    g.restore();

    // 足元ラベル（回転せず水平に表示）
    g.save();
    g.fillStyle = isSuccess ? '#047857' : isDanger ? '#dc2626' : '#0369a1';
    g.font = '800 10.5px sans-serif';
    g.textAlign = 'center';
    const figLabel = isSuccess ? '安全に持ち上げた！' : isDanger ? '⚠ 勢い余って危険！' : animState === 'short' ? 'うぅ…重い！' : '引く人';
    g.fillText(figLabel, px, tableY + 13);
    g.restore();
  }

  // ===== 滑車用：荷物の目標高さライン =====
  function drawPulleyTargetLine(g, leftX, targetY, isSuccess) {
    g.save();
    const lineLeft = Math.max(18, leftX - 74);
    const lineRight = leftX + 74;
    g.setLineDash([6, 5]);
    g.strokeStyle = isSuccess ? '#10b981' : 'rgba(2, 132, 199, 0.55)';
    g.lineWidth = isSuccess ? 2.6 : 1.6;
    g.beginPath();
    g.moveTo(lineLeft, targetY);
    g.lineTo(lineRight, targetY);
    g.stroke();
    g.setLineDash([]);

    g.fillStyle = isSuccess ? '#047857' : '#0369a1';
    g.font = '800 10.5px sans-serif';
    g.textAlign = 'left';
    g.fillText(isSuccess ? '✅ 安全に持ち上がった！' : '🎯 ここまで持ち上げよう', lineLeft, targetY - 6);
    g.restore();
  }

  function renderPulleyApparatus(g, st, w, h, tableY) {
    const ceilY = 18;
    // 左上ステータスバッジ・右上進捗メーターと絶対に被らない中央の天井ビーム
    const bL = Math.max(274, w * 0.31);
    const bR = Math.min(w - 156, w * 0.72);
    const beamLeft = bR - bL > 120 ? bL : w * 0.28;
    const beamRight = bR - bL > 120 ? bR : w * 0.72;

    g.save();
    g.fillStyle = '#e2e8f0';
    g.fillRect(beamLeft, 0, beamRight - beamLeft, ceilY);
    g.strokeStyle = '#94a3b8';
    g.lineWidth = 1.4;
    for (let hx = beamLeft + 4; hx < beamRight - 8; hx += 14) {
      g.beginPath();
      g.moveTo(hx, ceilY);
      g.lineTo(hx + 8, 2);
      g.stroke();
    }
    g.fillStyle = '#64748b';
    g.fillRect(beamLeft, ceilY - 3, beamRight - beamLeft, 3.5);
    g.restore();

    const isSuccess = pulleyAnimState === 'success';
    const isDanger = pulleyAnimState === 'over';
    const cx = (beamLeft + beamRight) * 0.5;
    const ropeColor = isSuccess ? '#059669' : isDanger ? '#dc2626' : '#475569';
    const r = 22;
    const loadH = 34;

    // 荷物は最初、床（tableY）の上に置かれている！
    const floorLoadTopY = tableY - loadH;
    // 目標の持ち上げ高さ（床から約62px上）
    const liftDist = Math.min(68, Math.max(46, (tableY - ceilY) * 0.24));
    const targetLoadTopY = floorLoadTopY - liftDist;
    const currentLoadTopY = Math.max(ceilY + 54, floorLoadTopY - pulleyLift * liftDist);

    // 右下に斜めにひもを引く人
    const pullerX = Math.min(w - 58, Math.max(cx + 165, w * 0.79));
    const pullerHandX = pullerX - 18 + (isDanger ? 10 : isSuccess ? 6 : 0);
    const pullerHandY = tableY - 46 + (isDanger ? 8 : 0);

    // 斜めロープ＋引く力の矢印＆数値バッジ（空中に重りは浮かべない！）
    const drawSlantedPullRope = (fixX, fixY, fixR) => {
      const dx = pullerHandX - fixX;
      const dy = pullerHandY - fixY;
      const dist = Math.hypot(dx, dy) || 1;
      const dirAngle = Math.atan2(dy, dx);
      const tangentAngle = dirAngle - Math.acos(Math.min(0.99, fixR / dist));
      const tx = fixX + Math.cos(tangentAngle) * fixR;
      const ty = fixY + Math.sin(tangentAngle) * fixR;

      g.save();
      g.strokeStyle = ropeColor;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(tx, ty);
      g.lineTo(pullerHandX, pullerHandY);
      g.stroke();

      // ロープに沿って「引く力」方向を示す矢印＆力ラベル
      const midX = (tx + pullerHandX) * 0.5;
      const midY = (ty + pullerHandY) * 0.5;
      const ux = (pullerHandX - tx) / dist;
      const uy = (pullerHandY - ty) / dist;
      const nx = -uy;
      const ny = ux;
      const arrowStartX = midX - ux * 26 + nx * 16;
      const arrowStartY = midY - uy * 26 + ny * 16;
      const arrowEndX = midX + ux * 26 + nx * 16;
      const arrowEndY = midY + uy * 26 + ny * 16;

      const arrowColor = isSuccess ? '#059669' : isDanger ? '#dc2626' : '#ef4444';
      g.strokeStyle = arrowColor;
      g.fillStyle = arrowColor;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(arrowStartX, arrowStartY);
      g.lineTo(arrowEndX, arrowEndY);
      g.stroke();

      // 矢じり
      const headLen = 9;
      g.beginPath();
      g.moveTo(arrowEndX, arrowEndY);
      g.lineTo(arrowEndX - ux * headLen + nx * 5, arrowEndY - uy * headLen + ny * 5);
      g.lineTo(arrowEndX - ux * headLen - nx * 5, arrowEndY - uy * headLen - ny * 5);
      g.closePath();
      g.fill();

      // 引く力ラベルバッジ
      const badgeX = midX + nx * 32;
      const badgeY = midY + ny * 32;
      const forceTxt = `引く力 ${pulleyForce}g`;
      g.font = '900 12px sans-serif';
      const tw = g.measureText(forceTxt).width + 16;
      drawRoundedRect(g, badgeX - tw / 2, badgeY - 12, tw, 24, 9);
      g.fillStyle = isSuccess ? '#d1fae5' : isDanger ? '#fee2e2' : '#ffffff';
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = arrowColor;
      g.stroke();
      g.fillStyle = isSuccess ? '#047857' : isDanger ? '#b91c1c' : '#dc2626';
      g.textAlign = 'center';
      g.fillText(forceTxt, badgeX, badgeY + 4);
      g.restore();

      drawPullerFigure(g, pullerX, tableY, pullerHandX, pullerHandY, pulleyAnimState);
      return { tangentAngle };
    };

    // 荷物が持ち上がるときの「危険！激突」または「持ち上げ方向」インジケーター
    const drawLoadFeedback = (lx, loadTopY) => {
      if (isDanger && pulleyAnimTime < 0.9) {
        g.save();
        g.font = '900 13px sans-serif';
        const txt = '💥 強すぎて危険！';
        const tw = g.measureText(txt).width + 16;
        drawRoundedRect(g, lx - tw / 2, Math.max(ceilY + 8, loadTopY - 30), tw, 24, 8);
        g.fillStyle = '#fee2e2';
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = '#dc2626';
        g.stroke();
        g.fillStyle = '#b91c1c';
        g.textAlign = 'center';
        g.fillText(txt, lx, Math.max(ceilY + 8, loadTopY - 30) + 16);
        g.restore();
      } else if (pulleyAnimState === 'short' && pulleyAnimTime < 0.85) {
        g.save();
        g.font = '900 12px sans-serif';
        const txt = '😓 持ち上がらない！';
        const tw = g.measureText(txt).width + 14;
        drawRoundedRect(g, lx - tw / 2, loadTopY - 28, tw, 22, 8);
        g.fillStyle = '#fef3c7';
        g.fill();
        g.lineWidth = 1.8;
        g.strokeStyle = '#d97706';
        g.stroke();
        g.fillStyle = '#92400e';
        g.textAlign = 'center';
        g.fillText(txt, lx, loadTopY - 13);
        g.restore();
      }
    };

    if (st.pulleyType === 'fixed') {
      const py = ceilY + 52;
      const leftX = cx - r;
      const loadY = Math.max(py + r + 10, currentLoadTopY);

      drawPulleyTargetLine(g, leftX, targetLoadTopY, isSuccess);
      const { tangentAngle } = drawSlantedPullRope(cx, py, r);

      g.save();
      g.strokeStyle = '#64748b';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(cx, ceilY);
      g.lineTo(cx, py);
      g.stroke();

      g.strokeStyle = ropeColor;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(leftX, loadY);
      g.lineTo(leftX, py);
      g.arc(cx, py, r, Math.PI, tangentAngle, false);
      g.stroke();
      g.restore();

      drawPulleyWheel(g, cx, py, r, beamAngle * 3.5, isSuccess, '定滑車');
      drawWeightBlock(g, leftX, loadY, st.loadWeight, 56, loadH);
      drawLoadFeedback(leftX, loadY);
    } else if (st.pulleyType === 'movable') {
      const movX = cx - 28;
      const fixX = movX + r * 2;
      const fixY = ceilY + 48;
      const loadY = Math.max(ceilY + r * 2 + 28, currentLoadTopY);
      const movY = loadY - r - 12;

      drawPulleyTargetLine(g, movX, targetLoadTopY, isSuccess);
      const { tangentAngle } = drawSlantedPullRope(fixX, fixY, r);

      g.save();
      g.strokeStyle = '#64748b';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(fixX, ceilY);
      g.lineTo(fixX, fixY);
      g.stroke();

      g.strokeStyle = ropeColor;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(movX - r, ceilY);
      g.lineTo(movX - r, movY);
      g.arc(movX, movY, r, Math.PI, 0, true);
      g.lineTo(fixX - r, fixY);
      g.arc(fixX, fixY, r, Math.PI, tangentAngle, false);
      g.stroke();

      g.strokeStyle = '#64748b';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(movX, movY);
      g.lineTo(movX, loadY);
      g.stroke();

      g.fillStyle = '#0284c7';
      g.font = '800 11px sans-serif';
      g.textAlign = 'center';
      g.fillText('①', movX - r - 12, (ceilY + movY) * 0.5);
      g.fillText('②', movX + r + 12, (fixY + movY) * 0.5 + 8);
      g.restore();

      const movLabel = st.pulleyWeight > 0 ? `動滑車 ${st.pulleyWeight}g` : '動滑車 (軽)';
      drawPulleyWheel(g, movX, movY, r, -beamAngle * 3, isSuccess, movLabel);
      drawPulleyWheel(g, fixX, fixY, r, beamAngle * 3.5, isSuccess, '定滑車');
      drawWeightBlock(g, movX, loadY, st.loadWeight, 56, loadH);
      drawLoadFeedback(movX, loadY);
    } else if (st.pulleyType === 'block3') {
      const movX = cx - 34;
      const fixX = cx + 38;
      const fixY = ceilY + 48;
      const loadY = Math.max(ceilY + r * 2 + 28, currentLoadTopY);
      const movY = loadY - r - 12;

      drawPulleyTargetLine(g, movX, targetLoadTopY, isSuccess);
      const { tangentAngle } = drawSlantedPullRope(fixX, fixY, r);

      g.save();
      g.strokeStyle = '#64748b';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(fixX, ceilY);
      g.lineTo(fixX, fixY);
      g.stroke();

      g.strokeStyle = ropeColor;
      g.lineWidth = 2.8;
      g.beginPath();
      g.moveTo(movX - r, ceilY);
      g.lineTo(movX - r, movY);
      g.stroke();
      g.beginPath();
      g.moveTo(movX, ceilY);
      g.lineTo(movX, movY - r);
      g.stroke();
      g.beginPath();
      g.moveTo(movX - r, movY);
      g.arc(movX, movY, r, Math.PI, 0, true);
      g.lineTo(fixX - r, fixY);
      g.arc(fixX, fixY, r, Math.PI, tangentAngle, false);
      g.stroke();

      g.strokeStyle = '#64748b';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(movX, movY);
      g.lineTo(movX, loadY);
      g.stroke();

      g.fillStyle = '#0284c7';
      g.font = '800 11px sans-serif';
      g.textAlign = 'center';
      g.fillText('①', movX - r - 11, ceilY + 48);
      g.fillText('②', movX + 10, ceilY + 48);
      g.fillText('③', movX + r + 14, ceilY + 66);
      g.restore();

      drawPulleyWheel(g, movX, movY, r, -beamAngle * 2.5, isSuccess, '3本がけ動滑車');
      drawPulleyWheel(g, fixX, fixY, r, beamAngle * 3.5, isSuccess, '定滑車');
      drawWeightBlock(g, movX, loadY, st.loadWeight, 56, loadH);
      drawLoadFeedback(movX, loadY);
    } else {
      // double_movable: 2連の動滑車＋定滑車（1/2 × 1/2 = 1/4）
      const rSm = 19;
      const m1X = cx - 46;
      const m2X = m1X + rSm * 2;
      const fixX = m2X + rSm * 2;
      const fixY = ceilY + 46;
      const loadY = Math.max(ceilY + rSm * 4 + 34, currentLoadTopY);
      const m1Y = loadY - rSm - 10;
      const m2Y = Math.max(ceilY + rSm + 26, m1Y - 40);

      drawPulleyTargetLine(g, m1X, targetLoadTopY, isSuccess);
      const { tangentAngle } = drawSlantedPullRope(fixX, fixY, rSm);

      g.save();
      g.strokeStyle = '#64748b';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(fixX, ceilY);
      g.lineTo(fixX, fixY);
      g.stroke();

      g.strokeStyle = ropeColor;
      g.lineWidth = 2.8;
      g.beginPath();
      g.moveTo(m1X - rSm, ceilY);
      g.lineTo(m1X - rSm, m1Y);
      g.arc(m1X, m1Y, rSm, Math.PI, 0, true);
      g.lineTo(m2X, m2Y);
      g.stroke();

      g.beginPath();
      g.moveTo(m2X - rSm, ceilY);
      g.lineTo(m2X - rSm, m2Y);
      g.arc(m2X, m2Y, rSm, Math.PI, 0, true);
      g.lineTo(fixX - rSm, fixY);
      g.arc(fixX, fixY, rSm, Math.PI, tangentAngle, false);
      g.stroke();

      g.strokeStyle = '#64748b';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(m1X, m1Y);
      g.lineTo(m1X, loadY);
      g.stroke();

      g.fillStyle = '#0284c7';
      g.font = '800 10.5px sans-serif';
      g.textAlign = 'center';
      g.fillText('1/2', m1X + rSm + 12, m1Y - 8);
      g.fillText('1/4', m2X + rSm + 12, m2Y - 8);
      g.restore();

      drawPulleyWheel(g, m1X, m1Y, rSm, -beamAngle * 2, isSuccess, '動滑車1');
      drawPulleyWheel(g, m2X, m2Y, rSm, -beamAngle * 2.8, isSuccess, '動滑車2');
      drawPulleyWheel(g, fixX, fixY, rSm, beamAngle * 3.5, isSuccess, '定滑車');
      drawWeightBlock(g, m1X, loadY, st.loadWeight, 56, loadH);
      drawLoadFeedback(m1X, loadY);
    }
  }

  function renderCanvas() {
    if (screen !== 'play' || !canvas || !c2d) return;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w <= 0 || h <= 0) return;

    const dpr = canvas.width / w;
    const g = c2d;
    g.save();
    g.scale(dpr, dpr);

    // 1. 明るい理科実験室背景
    const bgGrad = g.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#f0f9ff');
    bgGrad.addColorStop(0.68, '#ffffff');
    bgGrad.addColorStop(1, '#fef3c7');
    g.fillStyle = bgGrad;
    g.fillRect(0, 0, w, h);

    // 方眼ノート風の薄いグリッド
    g.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    g.lineWidth = 1;
    const gridStep = 28;
    for (let gx = 0; gx < w; gx += gridStep) {
      g.beginPath();
      g.moveTo(gx, 0);
      g.lineTo(gx, h);
      g.stroke();
    }
    for (let gy = 0; gy < h; gy += gridStep) {
      g.beginPath();
      g.moveTo(0, gy);
      g.lineTo(w, gy);
      g.stroke();
    }

    // 実験台の天板（下部）
    const tableY = h - 20;
    g.fillStyle = '#fde68a';
    g.fillRect(0, tableY, w, 20);
    g.fillStyle = '#f59e0b';
    g.fillRect(0, tableY, w, 4);

    const st = currentStage();
    const { diff } = calcMoments(st);
    const isBalanced = st.type === 'pulley'
      ? pulleyAnimState === 'success'
      : (diff === 0 && placedRight.length > 0);
    const chargingRatio = stageClearedLock ? 1 : Math.min(1, balanceHoldTime / 0.42);

    // 左上ステータスバッジ（つり合いインジケーター）
    g.save();
    g.font = '800 13px sans-serif';
    g.textAlign = 'left';
    let statusTxt = '';
    if (st.type === 'pulley') {
      if (pulleyAnimState === 'success') statusTxt = '✅ 安全に持ち上がった！ CLEAR!';
      else if (pulleyAnimState === 'over') statusTxt = '⚠️ 強すぎて危険！（力を下げよう）';
      else if (pulleyAnimState === 'short') statusTxt = '😓 力が足りない！（力を上げよう）';
      else statusTxt = '💪 引く力を決めて引っ張ろう';
    } else {
      statusTxt = isBalanced
        ? '✨ つり合い成功！ CLEAR!'
        : diff < 0
          ? '↙ 左が重い（右を増やそう）'
          : '↘ 右が重い（軽くしよう）';
    }
    const isPulleyDanger = st.type === 'pulley' && pulleyAnimState === 'over';
    const badgeW = Math.max(164, Math.ceil(g.measureText(statusTxt).width) + 22);
    drawRoundedRect(g, 12, 12, badgeW, 34, 12);
    g.fillStyle = isBalanced ? '#d1fae5' : isPulleyDanger ? '#fee2e2' : 'rgba(255, 255, 255, 0.92)';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = isBalanced ? '#10b981' : isPulleyDanger ? '#ef4444' : '#cbd5e1';
    g.stroke();
    g.fillStyle = isBalanced ? '#047857' : isPulleyDanger ? '#b91c1c' : '#334155';
    g.fillText(statusTxt, 22, 34);
    g.restore();

    // 右上：進捗メーター
    drawProgressGauge(g, w, clearedCount, chargingRatio);

    hookHitBoxes = [];
    const hasSelectedHand = selectedHandIdx >= 0 && !isHandUsed(selectedHandIdx);
    const isKbMode = ctx.input.getMode() === 'keyboard';

    if (st.type === 'wheel') {
      renderWheelApparatus(g, st, w, h, tableY, isBalanced, hasSelectedHand, isKbMode);
    } else if (st.type === 'pulley') {
      renderPulleyApparatus(g, st, w, h, tableY);
    } else {
    // 天秤ジオメトリ計算
    const marginX = Math.max(38, w * 0.08);
    const beamSpan = Math.min(w - marginX * 2, 700);
    const slotStep = beamSpan / 10; // -5..+5 で10等分
    const centerZeroX = w * 0.5;
    const pivotX = centerZeroX + st.fulcrum * slotStep;
    // 支点を高めに配置し、左右に傾いても目盛り5のおもりまで確実に見える余白を確保
    const pivotY = Math.max(96, Math.min(tableY - 128, Math.round(h * 0.44)));

    // 水平ガイドの点線
    g.save();
    g.setLineDash([6, 6]);
    g.strokeStyle = isBalanced ? 'rgba(16, 185, 129, 0.6)' : 'rgba(148, 163, 184, 0.45)';
    g.lineWidth = isBalanced ? 2.5 : 1.5;
    g.beginPath();
    g.moveTo(centerZeroX - beamSpan / 2 - 14, pivotY);
    g.lineTo(centerZeroX + beamSpan / 2 + 14, pivotY);
    g.stroke();
    g.restore();

    // 支点（三角形の土台）
    g.save();
    const triGrad = g.createLinearGradient(pivotX, pivotY, pivotX, tableY);
    triGrad.addColorStop(0, '#f59e0b');
    triGrad.addColorStop(1, '#d97706');
    g.beginPath();
    g.moveTo(pivotX, pivotY);
    g.lineTo(pivotX - 30, tableY);
    g.lineTo(pivotX + 30, tableY);
    g.closePath();
    g.fillStyle = triGrad;
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#92400e';
    g.stroke();

    // 支点ラベル
    g.fillStyle = '#ffffff';
    g.font = '900 12px sans-serif';
    g.textAlign = 'center';
    g.fillText('支点', pivotX, tableY - 12);
    g.restore();

    // バーの回転描画
    const leftEndLocalX = (-5 - st.fulcrum) * slotStep - 18;
    const rightEndLocalX = (5 - st.fulcrum) * slotStep + 18;
    const beamLen = rightEndLocalX - leftEndLocalX;

    g.save();
    g.translate(pivotX, pivotY);
    g.rotate(beamAngle);

    // バー本体
    drawRoundedRect(g, leftEndLocalX, -11, beamLen, 22, 11);
    const barGrad = g.createLinearGradient(0, -11, 0, 11);
    if (isBalanced) {
      barGrad.addColorStop(0, '#34d399');
      barGrad.addColorStop(1, '#059669');
    } else {
      barGrad.addColorStop(0, '#fef3c7');
      barGrad.addColorStop(1, '#fbbf24');
    }
    g.fillStyle = barGrad;
    g.fill();
    g.lineWidth = 2.5;
    g.strokeStyle = isBalanced ? '#065f46' : '#b45309';
    g.stroke();

    // 水準器（気泡レベルゲージ：支点の真上に設置）
    drawRoundedRect(g, -28, -28, 56, 14, 7);
    g.fillStyle = '#e0f2fe';
    g.fill();
    g.lineWidth = 1.8;
    g.strokeStyle = '#0284c7';
    g.stroke();
    // 中央の2本線
    g.strokeStyle = '#0369a1';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-6, -28);
    g.lineTo(-6, -14);
    g.moveTo(6, -28);
    g.lineTo(6, -14);
    g.stroke();
    // 気泡（傾きと逆側に浮く）
    const bubbleX = Math.max(-19, Math.min(19, -beamAngle * 68));
    g.beginPath();
    g.arc(bubbleX, -21, 5, 0, Math.PI * 2);
    g.fillStyle = isBalanced ? '#10b981' : '#38bdf8';
    g.fill();

    // 支点ピン
    g.beginPath();
    g.arc(0, 0, 7, 0, Math.PI * 2);
    g.fillStyle = '#ffffff';
    g.fill();
    g.lineWidth = 2.5;
    g.strokeStyle = '#92400e';
    g.stroke();

    // 目盛り＆距離数字（バー上）
    for (const slot of SLOTS) {
      const lx = (slot - st.fulcrum) * slotStep;
      const dist = Math.abs(slot - st.fulcrum);
      if (dist === 0) continue;

      // 穴
      g.beginPath();
      g.arc(lx, 0, 3.5, 0, Math.PI * 2);
      g.fillStyle = slot > st.fulcrum ? '#0369a1' : '#92400e';
      g.fill();

      // 距離バッジ（バーの上）
      g.fillStyle = slot > st.fulcrum ? '#0284c7' : '#b45309';
      g.font = '900 12px sans-serif';
      g.textAlign = 'center';
      g.fillText(`${dist}`, lx, -16);
    }

    g.restore();

    // 各フックのワールド座標を計算し、重力方向（真下）におもりを描画＆ヒットボックス記録
    const cosA = Math.cos(beamAngle);
    const sinA = Math.sin(beamAngle);

    for (const slot of SLOTS) {
      const dist = Math.abs(slot - st.fulcrum);
      if (dist === 0) continue;

      const lx = (slot - st.fulcrum) * slotStep;
      const hookX = pivotX + lx * cosA;
      const hookY = pivotY + lx * sinA + 11;

      const isRight = slot > st.fulcrum;

      if (isRight) {
        hookHitBoxes.push({
          slot,
          x: hookX,
          y: hookY + 22,
          rx: Math.max(18, slotStep * 0.48),
          ry: 95,
        });

        // フック金具
        const isHover = hoveredSlot === slot || (isKbMode && kbCursorSlot === slot);
        const placedHere = getPlacedAtSlot(slot);

        g.save();
        g.strokeStyle = isHover ? '#0284c7' : '#64748b';
        g.lineWidth = isHover ? 3.2 : 2.2;
        g.beginPath();
        g.moveTo(hookX, hookY - 2);
        g.lineTo(hookX, hookY + 12);
        g.arc(hookX, hookY + 15, 4.5, -Math.PI * 0.5, Math.PI * 1.15);
        g.stroke();

        // 配置可能ガイド（おもり選択中 or ホバー中）
        if (!stageClearedLock && (hasSelectedHand || isHover) && placedHere.length < MAX_STACK_PER_HOOK) {
          const guideY = hookY + 24 + placedHere.length * 34;
          const pulse = 0.55 + 0.35 * Math.sin(pulseTime * 6);
          g.beginPath();
          g.arc(hookX, guideY, isHover ? 16 : 12, 0, Math.PI * 2);
          g.fillStyle = isHover
            ? 'rgba(14, 165, 233, 0.24)'
            : `rgba(14, 165, 233, ${0.08 + pulse * 0.1})`;
          g.fill();
          g.setLineDash([4, 3]);
          g.strokeStyle = isHover ? '#0284c7' : 'rgba(2, 132, 199, 0.55)';
          g.lineWidth = isHover ? 2.5 : 1.5;
          g.stroke();
          g.setLineDash([]);
          if (isHover && hasSelectedHand) {
            g.fillStyle = '#0369a1';
            g.font = '900 11px sans-serif';
            g.textAlign = 'center';
            g.fillText('＋', hookX, guideY + 4);
          }
        }

        // 配置済みの右側おもり（最大3段）
        placedHere.forEach((p, idx) => {
          const wy = hookY + 18 + idx * 34;
          const ws = getWeightStyle(p.weight);
          // 連結フック
          if (idx > 0) {
            g.strokeStyle = '#64748b';
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(hookX, wy - 6);
            g.lineTo(hookX, wy);
            g.stroke();
          }
          // 分銅本体
          const bw = 42;
          const bh = 28;
          drawRoundedRect(g, hookX - bw / 2, wy, bw, bh, 8);
          g.fillStyle = ws.bg;
          g.fill();
          g.lineWidth = 2;
          g.strokeStyle = ws.dark;
          g.stroke();

          g.fillStyle = ws.text;
          g.font = '900 12px sans-serif';
          g.textAlign = 'center';
          g.fillText(`${p.weight}g`, hookX, wy + 18);
        });
        g.restore();
      } else {
        // 左側の固定おもり描画（手元・右側のおもりと色を完全一致させる）
        const leftHere = st.leftItems.filter((it) => it.slot === slot);
        if (leftHere.length > 0) {
          g.save();
          g.strokeStyle = '#64748b';
          g.lineWidth = 2.4;
          g.beginPath();
          g.moveTo(hookX, hookY - 2);
          g.lineTo(hookX, hookY + 14);
          g.stroke();

          leftHere.forEach((item, idx) => {
            const wy = hookY + 14 + idx * 38;
            const ws = getWeightStyle(item.weight);
            const bw = 48;
            const bh = 32;

            // 連結線（複数段の場合）
            if (idx > 0) {
              g.strokeStyle = '#64748b';
              g.lineWidth = 2;
              g.beginPath();
              g.moveTo(hookX, wy - 6);
              g.lineTo(hookX, wy);
              g.stroke();
            }

            // 分銅上部のリング
            g.beginPath();
            g.arc(hookX, wy, 4, Math.PI, 0);
            g.strokeStyle = ws.dark;
            g.lineWidth = 2.2;
            g.stroke();

            // 分銅本体（手元・右側と同一カラー）
            drawRoundedRect(g, hookX - bw / 2, wy, bw, bh, 9);
            g.fillStyle = ws.bg;
            g.fill();
            g.lineWidth = 2.2;
            g.strokeStyle = ws.dark;
            g.stroke();

            // 重さテキスト
            g.fillStyle = ws.text;
            g.font = '900 13px sans-serif';
            g.textAlign = 'center';
            g.fillText(`${item.weight}g`, hookX, wy + 21);
          });
          g.restore();
        }
      }
    }
    } // end else (lever)

    // エネルギービーム描画
    for (const b of energyBeams) {
      if (b.t < 0 || b.t > 1) continue;
      const u = 1 - b.t;
      const bx = u * u * b.fromX + 2 * u * b.t * b.ctrlX + b.t * b.t * b.toX;
      const by = u * u * b.fromY + 2 * u * b.t * b.ctrlY + b.t * b.t * b.toY;
      g.save();
      g.beginPath();
      g.arc(bx, by, 6, 0, Math.PI * 2);
      g.fillStyle = b.color;
      g.fill();
      g.beginPath();
      g.arc(bx, by, 10, 0, Math.PI * 2);
      g.fillStyle = 'rgba(251, 191, 36, 0.3)';
      g.fill();
      g.restore();
    }

    // パーティクル描画
    for (const p of particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      g.save();
      g.globalAlpha = alpha;
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.color;
      g.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
      g.restore();
    }

    // つり合い成功・クリア確定バナー（どの単元でもクリアが一目でわかる！）
    if (isBalanced && chargingRatio > 0.05) {
      g.save();
      const bw = 216;
      const bh = 42;
      const bx = (w - bw) * 0.5;
      const by = Math.max(20, tableY - 56);
      drawRoundedRect(g, bx, by, bw, bh, 14);
      g.fillStyle = 'rgba(16, 185, 129, 0.94)';
      g.fill();
      g.lineWidth = 2.5;
      g.strokeStyle = '#ffffff';
      g.stroke();

      g.fillStyle = '#ffffff';
      g.font = '900 14px sans-serif';
      g.textAlign = 'center';
      g.fillText(stageClearedLock ? '✅ つり合い成功！ CLEAR!' : '✨ つり合いOK！キープ中…', bx + bw * 0.5, by + 20);

      // チャージゲージ
      const barW = bw - 28;
      drawRoundedRect(g, bx + 14, by + 28, barW, 7, 4);
      g.fillStyle = 'rgba(255, 255, 255, 0.35)';
      g.fill();
      drawRoundedRect(g, bx + 14, by + 28, barW * chargingRatio, 7, 4);
      g.fillStyle = '#fef08a';
      g.fill();
      g.restore();
    }

    g.restore();
  }

  // ===== メインループ =====
  function loop(ts) {
    if (destroyed) return;
    const dt = lastFrameTs ? Math.min(0.05, (ts - lastFrameTs) / 1000) : 0.016;
    lastFrameTs = ts;
    updatePhysics(dt);
    renderCanvas();
    rafId = requestAnimationFrame(loop);
  }

  // ===== キーボード操作 =====
  function handleKeyDown(e) {
    if (destroyed) return;
    if (screen === 'title') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        ctx.sound.play('click');
        startNewGame();
      }
      return;
    }

    if (screen !== 'play') return;

    // モーダル表示中なら Enter / Space で次へ
    if (overlay.classList.contains('lvlb-open')) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const nextBtn = overlay.querySelector('[data-action="next"]');
        if (nextBtn) nextBtn.click();
      }
      return;
    }

    const st = currentStage();

    // 滑車ステージのキーボード操作（←→で±10g、↑↓で±50g、Enter/Spaceで引っ張る！）
    if (st.type === 'pulley') {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        adjustPulleyForce(-10);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        adjustPulleyForce(10);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        adjustPulleyForce(50);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        adjustPulleyForce(-50);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        executePulleyPull();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        resetStageWeights();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        toggleHint();
      }
      return;
    }

    const rightSlots = getRightSlots(st);

    // 数字キー 1..5 でおもり選択
    if (e.key >= '1' && e.key <= '9') {
      const idx = Number(e.key) - 1;
      if (idx < st.hand.length && !isHandUsed(idx)) {
        e.preventDefault();
        ctx.sound.play('click');
        selectedHandIdx = selectedHandIdx === idx ? -1 : idx;
        updateTrayUI();
      }
      return;
    }

    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      const curIdx = rightSlots.indexOf(kbCursorSlot);
      const nextIdx = curIdx > 0 ? curIdx - 1 : rightSlots.length - 1;
      kbCursorSlot = rightSlots[nextIdx];
      ctx.sound.play('move');
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      const curIdx = rightSlots.indexOf(kbCursorSlot);
      const nextIdx = curIdx >= 0 && curIdx < rightSlots.length - 1 ? curIdx + 1 : 0;
      kbCursorSlot = rightSlots[nextIdx];
      ctx.sound.play('move');
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      placeOrRemoveAtSlot(kbCursorSlot);
    } else if (e.key === 'Backspace' || e.key === 'z' || e.key === 'Z') {
      e.preventDefault();
      undoLastAction();
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      resetStageWeights();
    } else if (e.key === 'h' || e.key === 'H') {
      e.preventDefault();
      toggleHint();
    }
  }

  function handleResize() {
    if (screen === 'play') resizeCanvas();
  }

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('resize', handleResize);
  const unsubInputMode = ctx.input.onModeChange(() => {
    // モード切替時にキーボードカーソル表示を反映（次フレームで自動描画）
  });

  // 起動
  renderTitle();
  rafId = requestAnimationFrame(loop);

  // 完全クリーンアップ
  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      for (const id of timers) clearTimeout(id);
      timers.clear();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      if (typeof unsubInputMode === 'function') unsubInputMode();
      if (canvas) {
        canvas.removeEventListener('pointerdown', handleCanvasPointerDown);
        canvas.removeEventListener('pointermove', handleCanvasPointerMove);
      }
      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl) styleEl.remove();
      container.innerHTML = '';
    },
  };
}
