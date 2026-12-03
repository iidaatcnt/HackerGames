/**
 * HackerGames 学習ゲーム（24本目）
 * 『てこ＆モーメント大実験室』
 *
 * おもりをつり合わせて巨大ロボを起動せよ！体感物理パズル
 * - 明るく爽やかな理科実験室デザイン（Canvas 2D + ライト＆ポップUI、CSSプレフィックス lvlb-）
 * - 外部ライブラリ・外部画像ゼロ（100% Vanilla JS + Canvas 2D + Scoped CSS）
 * - バネ・ダンパー物理による滑らかな天秤の傾き＆重力方向に垂れるおもりアニメーション
 * - 水準器（気泡レベル）＆エネルギー充填パーティクル＆巨大ロボ起動ドック演出
 * - 全10ステージ（入門 → 複数おもり → 支点がズレる応用 → 最終ボス「超巨大ロボ起動！」）
 * - スマホ/タブレット（タップ＆配置）＆ PC（キーボード完全操作）両対応
 * - 計算ヒント機能・ノーヒントボーナス・スピードボーナス・月間ハイスコア・Discord結果コピー
 */

export const meta = {
  id: 'lever-lab',
  title: 'てこ＆モーメント大実験室',
  subtitle: 'おもりをつり合わせて巨大ロボを起動せよ！体感物理パズル',
  category: 'study',
  grade: ['jhs1', 'jhs2', 'jhs3'],
  playTime: 'medium',
  tags: ['理科', 'てこの原理', '物理パズル', '実験'],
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
  40: { bg: '#8b5cf6', dark: '#6d28d9', light: '#ede9fe', text: '#ffffff' },
  50: { bg: '#ef4444', dark: '#b91c1c', light: '#fee2e2', text: '#ffffff' },
  60: { bg: '#4f46e5', dark: '#3730a3', light: '#e0e7ff', text: '#ffffff' },
};

function getWeightStyle(g) {
  return WEIGHT_COLORS[g] || { bg: '#64748b', dark: '#334155', light: '#f1f5f9', text: '#ffffff' };
}

/**
 * 全10ステージ定義（全ステージ数学的に解の存在を検算済み）
 * - fulcrum: 支点のスロット位置（通常0、応用ステージで -1 や +1 にズレる）
 * - leftItems: [{ slot, weight, emoji, name }]
 * - hand: プレイヤーに配られるおもりの配列（g）
 */
const STAGES = [
  {
    id: 1,
    badge: '入門 1',
    title: 'はじめてのつり合い',
    mission: '左のミニ怪獣と同じ「重さ×距離」をつくろう！',
    tip: '支点から同じ距離に同じ重さを掛けるとピタッと水平になるよ。',
    partName: 'フットギア',
    fulcrum: 0,
    leftItems: [
      { slot: -3, weight: 20, emoji: '🦖', name: 'ミニ怪獣' },
    ],
    hand: [20, 10],
  },
  {
    id: 2,
    badge: '入門 2',
    title: '距離が2倍なら重さは半分！',
    mission: '40gのおもりがない！遠くのフックを活用しよう',
    tip: '距離を2倍にすると、半分の重さでも同じはたらき（モーメント）になるよ！',
    partName: 'レッグフレーム',
    fulcrum: 0,
    leftItems: [
      { slot: -2, weight: 40, emoji: '🧰', name: '宝箱' },
    ],
    hand: [20, 10, 10],
  },
  {
    id: 3,
    badge: '入門 3',
    title: '重いおもりは支点の近くに',
    mission: '左のモーメントは 30×4 = 120！60gをどこに掛ける？',
    tip: '重いおもりを支点の近くに置くと、小さくコンパクトにつり合うよ。',
    partName: 'パワーアーム',
    fulcrum: 0,
    leftItems: [
      { slot: -4, weight: 30, emoji: '🤖', name: 'ロボの腕' },
    ],
    hand: [60, 20],
  },
  {
    id: 4,
    badge: '基礎 4',
    title: '2つのおもりで力を合わせろ',
    mission: '1個だけではつり合わない！2つのおもりの合計で140をつくろう',
    tip: '右側のモーメントは「それぞれのおもりの 重さ×距離 の足し算」だよ！',
    partName: 'エネルギー電池',
    fulcrum: 0,
    leftItems: [
      { slot: -4, weight: 35, emoji: '🔋', name: 'パワー電池' },
    ],
    hand: [30, 20, 10],
  },
  {
    id: 5,
    badge: '基礎 5',
    title: '左にも2つ！合計モーメントを見抜け',
    mission: 'チビ怪獣と巨大ギアの合計モーメントを計算しよう',
    tip: '左側も「重さ×距離」を全部足し算するだけ！20×4 + 30×2 = ?',
    partName: 'タービンギア',
    fulcrum: 0,
    leftItems: [
      { slot: -4, weight: 20, emoji: '🦖', name: 'チビ怪獣' },
      { slot: -2, weight: 30, emoji: '⚙️', name: '巨大ギア' },
    ],
    hand: [50, 20, 10],
  },
  {
    id: 6,
    badge: '中級 6',
    title: 'ロボの心臓部へチャージ！',
    mission: '3つのおもりを自由に組み合わせて合計230をつくれ！',
    tip: '大きいおもりを先に遠くへ置いて、残りを小さいおもりで微調整すると簡単！',
    partName: 'エネルギータンク',
    fulcrum: 0,
    leftItems: [
      { slot: -5, weight: 40, emoji: '💎', name: '結晶コア' },
      { slot: -1, weight: 30, emoji: '🧲', name: '強力マグネット' },
    ],
    hand: [50, 30, 20],
  },
  {
    id: 7,
    badge: '応用 7',
    title: '支点が左にズレた！',
    mission: '注意！支点の位置が変わったぞ。「支点からの距離」を数えよう',
    tip: '目盛り下の数字が「支点からの距離」だよ。右は距離6まで使える！',
    partName: 'レーダーユニット',
    fulcrum: -1,
    leftItems: [
      { slot: -4, weight: 40, emoji: '🛸', name: 'UFOパーツ' },
    ],
    hand: [30, 20],
  },
  {
    id: 8,
    badge: '応用 8',
    title: '短い腕の逆転バランス',
    mission: '支点が右にズレて右の腕が短い！重いおもりで対抗しよう',
    tip: '同じフックに複数のおもりを重ねて掛けることもできるよ（最大3個）！',
    partName: 'シールド装甲',
    fulcrum: 1,
    leftItems: [
      { slot: -4, weight: 30, emoji: '🦖', name: 'メカ怪獣' },
      { slot: -1, weight: 20, emoji: '🧰', name: '工具箱' },
    ],
    hand: [50, 30, 10],
  },
  {
    id: 9,
    badge: '上級 9',
    title: 'ダブルコアとズレた支点',
    mission: 'ドラゴンコア＆プラズマ砲の強烈な重みをつり合わせろ！',
    tip: '左は距離4と距離2。合計モーメントを出してから50gを軸に組み立てよう！',
    partName: 'プラズマキャノン',
    fulcrum: -1,
    leftItems: [
      { slot: -5, weight: 50, emoji: '🐉', name: 'ドラゴンコア' },
      { slot: -3, weight: 40, emoji: '⚡', name: 'プラズマ砲' },
    ],
    hand: [50, 30, 20, 10],
  },
  {
    id: 10,
    badge: '最終ボス',
    title: '超巨大ロボ『GIGA-LEVER』起動！',
    mission: '全パーツ集結！3つの超重量コアをつり合わせてロボを起動せよ！',
    tip: '左のモーメント合計は 60×5 + 40×3 + 30×1 = 450！複数の正解があるぞ！',
    partName: 'GIGA-LEVER 起動コア',
    isBoss: true,
    fulcrum: 0,
    leftItems: [
      { slot: -5, weight: 60, emoji: '🦾', name: '超合金ボディ' },
      { slot: -3, weight: 40, emoji: '🧠', name: 'AIコア' },
      { slot: -1, weight: 30, emoji: '🚀', name: 'ブースター' },
    ],
    hand: [50, 50, 40, 30, 20],
  },
];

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
  `;
  document.head.appendChild(style);
}

function getRank(score, clearedCount) {
  if (clearedCount === STAGES.length && score >= 9000) return 'S+';
  if (clearedCount === STAGES.length && score >= 7800) return 'S';
  if (score >= 6000) return 'A';
  if (score >= 3800) return 'B';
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
  let balanceHoldTime = 0; // 水平キープ時間（秒）
  let chargeSoundPlayed = false;

  // 現在ステージの配置状態
  // placedRight: [{ handIdx, weight, slot }]
  let placedRight = [];
  // 履歴スタック（1つ戻す用）
  let actionHistory = [];

  // 物理シミュレーション状態
  let beamAngle = 0;       // ラジアン（正＝右に傾く、負＝左に傾く）
  let beamAngularVel = 0;
  let pulseTime = 0;
  let lastFrameTs = 0;
  let particles = [];
  let energyBeams = [];
  let hookHitBoxes = []; // [{ slot, x, y, r }] 毎フレーム更新
  let hoveredSlot = null;

  // DOM生成
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'lvlb-root';
  container.appendChild(root);

  const seasonInfo = ctx.score.getSeasonInfo();
  let monthlyBest = ctx.score.getBest(meta.id);

  // ヘッダー描画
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

  function renderHeader() {
    const muted = ctx.sound.isMuted();
    header.innerHTML = `
      <div class="lvlb-header-left">
        <button type="button" class="lvlb-btn-exit" data-action="exit">← もどる</button>
        <div class="lvlb-brand">
          <span>⚖️</span>
          <span>てこ＆モーメント大実験室</span>
        </div>
      </div>
      <div class="lvlb-header-stats">
        ${screen === 'play' ? `<span class="lvlb-pill lvlb-pill-blue">Stage ${stageIndex + 1} / ${STAGES.length}</span>` : ''}
        <span class="lvlb-pill">⚡ スコア ${totalScore.toLocaleString()}</span>
        <span class="lvlb-pill lvlb-pill-green">🏆 今月BEST ${monthlyBest.toLocaleString()}</span>
        <button type="button" class="lvlb-btn-mute" data-action="mute" title="サウンド切替">${muted ? '🔇' : '🔊'}</button>
      </div>
    `;
    header.querySelector('[data-action="exit"]').addEventListener('click', () => {
      ctx.sound.play('click');
      ctx.onExit();
    });
    header.querySelector('[data-action="mute"]').addEventListener('click', () => {
      ctx.sound.toggleMute();
      renderHeader();
    });
  }

  function currentStage() {
    return STAGES[stageIndex];
  }

  function getRightSlots(stage) {
    return SLOTS.filter((s) => s > stage.fulcrum);
  }

  function calcMoments(stage) {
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

  function formatSideFormula(items, fulcrum) {
    if (!items.length) return '0';
    const terms = items.map((it) => `${it.weight}g × ${Math.abs(it.slot - fulcrum)}`);
    const sum = items.reduce((acc, it) => acc + it.weight * Math.abs(it.slot - fulcrum), 0);
    return `${terms.join(' + ')} = ${sum}`;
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

  // ===== タイトル画面 =====
  function renderTitle() {
    screen = 'title';
    overlay.classList.remove('lvlb-open');
    renderHeader();

    main.innerHTML = `
      <section class="lvlb-card">
        <div class="lvlb-title-hero">
          <span class="lvlb-title-badge">🔬 理科・中学物理 体感パズル ／ ${seasonInfo.label}</span>
          <h1 class="lvlb-title-h1">⚖️ てこ＆モーメント大実験室</h1>
          <p class="lvlb-title-sub">
            左側の怪獣やロボットパーツとピタッと水平につり合わせて、巨大ロボ『GIGA-LEVER』を起動しよう！
          </p>
          <div class="lvlb-formula-banner">
            <span>📐 てこの公式：</span>
            <span>左の「重さ × 支点からの距離」 ＝ 右の「重さ × 支点からの距離」</span>
          </div>

          <div class="lvlb-howto-grid">
            <div class="lvlb-howto-item">
              <div class="lvlb-howto-title">1️⃣ おもりを選んでフックへ</div>
              <p class="lvlb-howto-desc">下のおもりカードをタップして、天秤の右フックをタップするだけ！外すときはフックをもう一度タップ。</p>
            </div>
            <div class="lvlb-howto-item">
              <div class="lvlb-howto-title">2️⃣ 全10ステージ＋巨大ロボ</div>
              <p class="lvlb-howto-desc">入門から複数おもり、支点がズレる応用問題、最終ボス「超巨大ロボ起動！」まで完全収録！</p>
            </div>
            <div class="lvlb-howto-item">
              <div class="lvlb-howto-title">3️⃣ ノーヒントで高得点！</div>
              <p class="lvlb-howto-desc">迷ったら「💡 計算ヒント」も使えるよ。ノーヒント＆スピードクリアで月間ハイスコアを狙おう！</p>
            </div>
          </div>

          <div class="lvlb-btn-row" style="margin-top: 8px;">
            <button type="button" class="lvlb-btn-primary" data-action="start">
              ⚡ 実験をスタート！（全10ステージ）
            </button>
          </div>
          <div class="lvlb-kbd-help">
            PCキーボード対応：1〜5でおもり選択 ／ ←→でフック移動 ／ Space・Enterで配置 ／ Hでヒント
          </div>
        </div>
      </section>
    `;

    main.querySelector('[data-action="start"]').addEventListener('click', () => {
      ctx.sound.play('click');
      startNewGame();
    });
  }

  function startNewGame() {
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

    renderPlayScreen();
  }

  // ===== プレイ画面 =====
  function renderPlayScreen() {
    screen = 'play';
    overlay.classList.remove('lvlb-open');
    renderHeader();

    const st = currentStage();
    main.innerHTML = `
      <div class="lvlb-stage-bar">
        <div class="lvlb-stage-info">
          <div class="lvlb-stage-head">
            <span class="lvlb-stage-tag ${st.isBoss ? 'lvlb-boss' : ''}">${st.badge}</span>
            <span class="lvlb-stage-title">${st.title}</span>
          </div>
          <div class="lvlb-stage-mission">${st.mission}</div>
        </div>
        <div class="lvlb-stage-actions">
          <button type="button" class="lvlb-btn-mini lvlb-hint-btn" data-action="hint">💡 計算ヒント</button>
          <button type="button" class="lvlb-btn-mini" data-action="undo">↩ 1つ戻す</button>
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
          <div class="lvlb-tray-label">🏋️ 手持ちのおもり（タップで選択 → 右のフックをタップ！）</div>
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
    main.querySelector('[data-action="undo"]').addEventListener('click', undoLastAction);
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
    const { left, right, diff } = calcMoments(st);
    const leftEq = formatSideFormula(st.leftItems, st.fulcrum);
    const rightEq = formatSideFormula(placedRight, st.fulcrum);
    let diffText = '';
    if (diff === 0 && placedRight.length > 0) {
      diffText = '✨ ピタッと一致！';
    } else if (diff < 0) {
      diffText = `右があと +${Math.abs(diff)} たりないよ`;
    } else {
      diffText = `右が ${diff} おもすぎるよ`;
    }

    hintPanelEl.innerHTML = `
      <div class="lvlb-hint-eq">
        <span class="lvlb-hint-badge">左：${leftEq}</span>
        <span>⚖️</span>
        <span class="lvlb-hint-badge">右：${rightEq}</span>
      </div>
      <span class="lvlb-hint-diff ${diff === 0 && placedRight.length > 0 ? 'lvlb-ok' : ''}">${diffText}</span>
    `;
  }

  function updateTrayUI() {
    if (!trayWeightsEl || !trayGuideEl) return;
    const st = currentStage();
    trayWeightsEl.innerHTML = '';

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
      trayGuideEl.textContent = `${st.hand[selectedHandIdx]}g を選択中 → 右側のフックをタップ！`;
    } else if (placedRight.length > 0) {
      trayGuideEl.textContent = '外すときは掛けたフックをタップ！';
    } else {
      trayGuideEl.textContent = 'おもりを選んでスタート！';
    }
  }

  function placeOrRemoveAtSlot(slot) {
    if (stageClearedLock) return;
    const st = currentStage();
    if (slot <= st.fulcrum) return; // 右側のみ操作可能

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
      const dist = Math.abs(slot - st.fulcrum);
      beamAngularVel += Math.min(0.65, (weight * dist) / 260);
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
    if (stageClearedLock || placedRight.length === 0) return;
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

    ctx.sound.play(st.isBoss ? 'fanfare' : 'correct');
    renderHeader();

    // パーティクル＆エネルギービーム演出
    if (canvas) {
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      spawnParticles(w * 0.5, h * 0.48, 34, ['#f59e0b', '#10b981', '#0ea5e9', '#ef4444', '#fbbf24']);
      spawnEnergyBeams(w * 0.5, h * 0.52, w - 70, 62);
    }

    const leftEq = formatSideFormula(st.leftItems, st.fulcrum);
    const rightEq = formatSideFormula(placedRight, st.fulcrum);
    const isLast = stageIndex === STAGES.length - 1;

    safeTimeout(() => {
      overlay.innerHTML = `
        <div class="lvlb-modal">
          <div style="font-size: 40px; line-height: 1;">${st.isBoss ? '🤖⚡🎉' : '⚡🤖✨'}</div>
          <h2 class="lvlb-modal-title">${st.isBoss ? '超巨大ロボ『GIGA-LEVER』完全起動！' : 'パワー充填！ロボパーツ起動！'}</h2>
          <p class="lvlb-modal-sub">
            ${st.isBoss ? 'すべての実験をクリア！きみは完璧な物理マスターだ！' : `「${st.partName}」が起動したよ！（クリア ${clearedCount}/${STAGES.length}）`}
          </p>
          <div class="lvlb-eq-box">
            <div>✅ ピタッと水平！つり合いの式：</div>
            <div>左：${leftEq}</div>
            <div>右：${rightEq}</div>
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

    const res = ctx.score.submit(meta.id, totalScore);
    monthlyBest = res.best;
    const rank = getRank(totalScore, clearedCount);
    if (clearedCount === STAGES.length) {
      ctx.sound.play('win');
    }
    renderHeader();

    main.innerHTML = `
      <section class="lvlb-card">
        <div class="lvlb-title-hero">
          <span class="lvlb-title-badge">🔬 実験レポート ／ ${seasonInfo.label}</span>
          ${res.isNewRecord && totalScore > 0 ? '<span class="lvlb-new-record">🎉 NEW MONTHLY RECORD!</span>' : ''}
          <h2 class="lvlb-title-h1">${clearedCount === STAGES.length ? '🤖 超巨大ロボ完全起動おめでとう！' : '⚖️ 実験おつかれさま！'}</h2>
          <div class="lvlb-result-rank">RANK ${rank}</div>
          <div class="lvlb-result-grid">
            <div class="lvlb-stat-box">
              <div class="lvlb-stat-label">総合スコア</div>
              <div class="lvlb-stat-val">${totalScore.toLocaleString()} 点</div>
            </div>
            <div class="lvlb-stat-box">
              <div class="lvlb-stat-label">クリアステージ</div>
              <div class="lvlb-stat-val">${clearedCount} / ${STAGES.length}</div>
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
            <button type="button" class="lvlb-btn-primary" data-action="retry">🔄 もういちど挑戦する</button>
            <button type="button" class="lvlb-btn-secondary" data-action="share">📋 Discord用に結果をコピー</button>
            <button type="button" class="lvlb-btn-secondary" data-action="title">🏠 タイトルへ</button>
          </div>
        </div>
      </section>
    `;

    main.querySelector('[data-action="retry"]').addEventListener('click', () => {
      ctx.sound.play('click');
      startNewGame();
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
        extra: `クリア ${clearedCount}/${STAGES.length}ステージ（ノーヒント ${noHintCount}回）`,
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
      const { diff } = calcMoments(st);
      const isBalanced = diff === 0 && placedRight.length > 0;

      // 目標角度（最大約 ±17度 = ±0.30rad）
      const targetAngle = isBalanced ? 0 : Math.max(-0.20, Math.min(0.20, diff / 340));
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

  function drawMiniRoboDock(g, w, cleared, chargingRatio) {
    const dockW = 104;
    const dockH = 88;
    const x = w - dockW - 12;
    const y = 10;

    g.save();
    drawRoundedRect(g, x, y, dockW, dockH, 14);
    g.fillStyle = 'rgba(255, 255, 255, 0.92)';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = chargingRatio > 0 ? '#10b981' : '#bae6fd';
    g.stroke();

    // ラベル
    g.fillStyle = '#0369a1';
    g.font = '800 10px sans-serif';
    g.textAlign = 'center';
    g.fillText('GIGA-LEVER', x + dockW / 2, y + 15);

    // ロボシルエット（クリア数に応じてパーツが色づく）
    const cx = x + dockW / 2;
    const lit = (n) => cleared >= n || (chargingRatio > 0.6 && cleared + 1 >= n);
    const activeColor = '#f59e0b';
    const dimColor = '#cbd5e1';

    // 脚（Stage 1-2）
    g.fillStyle = lit(1) ? '#0ea5e9' : dimColor;
    g.fillRect(cx - 14, y + 54, 10, 14);
    g.fillStyle = lit(2) ? '#0ea5e9' : dimColor;
    g.fillRect(cx + 4, y + 54, 10, 14);

    // 胴体（Stage 4-6）
    g.fillStyle = lit(4) ? activeColor : dimColor;
    drawRoundedRect(g, cx - 16, y + 34, 32, 21, 5);
    g.fill();

    // コアランプ（Stage 6）
    g.beginPath();
    g.arc(cx, y + 44, 5, 0, Math.PI * 2);
    g.fillStyle = lit(6) ? '#10b981' : '#94a3b8';
    g.fill();

    // 腕（Stage 3, 8）
    g.fillStyle = lit(3) ? '#f97316' : dimColor;
    g.fillRect(cx - 25, y + 36, 8, 16);
    g.fillStyle = lit(8) ? '#f97316' : dimColor;
    g.fillRect(cx + 17, y + 36, 8, 16);

    // 頭（Stage 7, 9, 10）
    g.fillStyle = lit(7) ? '#3b82f6' : dimColor;
    drawRoundedRect(g, cx - 11, y + 20, 22, 13, 4);
    g.fill();
    // 目
    g.fillStyle = lit(10) ? '#fde047' : lit(9) ? '#38bdf8' : '#e2e8f0';
    g.fillRect(cx - 7, y + 24, 5, 4);
    g.fillRect(cx + 2, y + 24, 5, 4);

    // パワーゲージ
    const barX = x + 12;
    const barY = y + 73;
    const barW = dockW - 24;
    g.fillStyle = '#e2e8f0';
    drawRoundedRect(g, barX, barY, barW, 8, 4);
    g.fill();
    const prog = Math.min(1, (cleared + chargingRatio) / STAGES.length);
    g.fillStyle = prog >= 1 ? '#10b981' : '#f59e0b';
    drawRoundedRect(g, barX, barY, Math.max(4, barW * prog), 8, 4);
    g.fill();

    g.restore();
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
    const isBalanced = diff === 0 && placedRight.length > 0;
    const chargingRatio = stageClearedLock ? 1 : Math.min(1, balanceHoldTime / 0.42);

    // 左上ステータスバッジ（傾きインジケーター）
    g.save();
    drawRoundedRect(g, 12, 12, 164, 34, 12);
    g.fillStyle = isBalanced ? '#d1fae5' : 'rgba(255, 255, 255, 0.92)';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = isBalanced ? '#10b981' : '#cbd5e1';
    g.stroke();
    g.fillStyle = isBalanced ? '#047857' : '#334155';
    g.font = '800 13px sans-serif';
    g.textAlign = 'left';
    const statusTxt = isBalanced
      ? '⚡ 水平ピッタリ！充電中'
      : diff < 0
        ? '↙ 左が重い（右を増やそう）'
        : '↘ 右が重い（軽くしよう）';
    g.fillText(statusTxt, 22, 34);
    g.restore();

    // 右上：巨大ロボ起動ドック
    drawMiniRoboDock(g, w, clearedCount, chargingRatio);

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
    hookHitBoxes = [];
    const cosA = Math.cos(beamAngle);
    const sinA = Math.sin(beamAngle);
    const hasSelectedHand = selectedHandIdx >= 0 && !isHandUsed(selectedHandIdx);
    const isKbMode = ctx.input.getMode() === 'keyboard';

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
        // 左側の固定アイテム描画
        const leftHere = st.leftItems.filter((it) => it.slot === slot);
        if (leftHere.length > 0) {
          g.save();
          g.strokeStyle = '#92400e';
          g.lineWidth = 2.5;
          g.beginPath();
          g.moveTo(hookX, hookY - 2);
          g.lineTo(hookX, hookY + 16);
          g.stroke();

          leftHere.forEach((item, idx) => {
            const wy = hookY + 16 + idx * 54;
            const bw = 56;
            const bh = 50;
            drawRoundedRect(g, hookX - bw / 2, wy, bw, bh, 12);
            g.fillStyle = '#ffffff';
            g.fill();
            g.lineWidth = 2.5;
            g.strokeStyle = '#f59e0b';
            g.stroke();

            // 絵文字
            g.font = '22px sans-serif';
            g.textAlign = 'center';
            g.fillText(item.emoji, hookX, wy + 25);

            // 重さバッジ
            drawRoundedRect(g, hookX - 22, wy + 30, 44, 16, 6);
            g.fillStyle = '#f59e0b';
            g.fill();
            g.fillStyle = '#ffffff';
            g.font = '900 11px sans-serif';
            g.fillText(`${item.weight}g`, hookX, wy + 42);
          });
          g.restore();
        }
      }
    }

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
