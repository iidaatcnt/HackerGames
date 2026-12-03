/**
 * HackerGames 26本目・ストーリー謎解き脱出ゲーム
 * 『放課後の旧校舎・謎解き脱出』
 *
 * - 温かみのある夕暮れの学校ミステリーデザイン（怖すぎない青春謎解きテイスト）
 * - 外部ライブラリ・外部画像ゼロ（100% SVGイラスト + Vanilla JS + Scoped CSS `ose-`）
 * - 4つのエリアを左右矢印／エリアタブ／キーボード(←→)で自由に探索
 * - 論理的で理不尽ゼロの「7つの連動謎解き」＋ アイテム取得＆使用システム
 * - 3段階のやさしいヒント機能＆自動で貯まる「探偵ノート」
 * - 放送スピーカーの本物の音階チャイム（ドレミ＝CDEFG）演奏ギミック
 * - クリアタイム＆ノーヒントボーナスでランク（S/A/B/C）・探偵称号・月間ハイスコア・Discord結果コピー対応
 */

export const meta = {
  id: 'old-school-escape',
  title: '放課後の旧校舎・謎解き脱出',
  subtitle: '夕暮れの教室に隠された7つの暗号を解き明かせ！学校ミステリー',
  category: 'story',
  grade: ['all'],
  playTime: 'medium',
  tags: ['脱出ゲーム', '謎解き', 'ミステリー', 'ストーリー'],
  controls: 'タップ / クリック探索',
  accent: '#8b5cf6',
  emoji: '🗝️',
  concierge: {
    isStudy: false,
    isAction: false,
    isThinking: true,
    isQuick: false,
  },
};

const STYLE_ID = 'hg-old-school-escape-styles';

// 4つの探索エリア定義
const ROOMS = [
  { id: 'blackboard', name: '① 黒板と教卓', short: '黒板側', emoji: '📋' },
  { id: 'lockers',    name: '② 後ろのロッカー', short: 'ロッカー', emoji: '🚪' },
  { id: 'window',     name: '③ 窓際と理科棚', short: '窓・理科棚', emoji: '🧪' },
  { id: 'door',       name: '④ 昇降口ドア', short: '出口ドア', emoji: '🔐' },
];

// アイテムマスターデータ
const ITEMS_DB = {
  eraser: {
    id: 'eraser',
    name: '黒板消し',
    emoji: '🧽',
    desc: 'きれいな黒板消し。チョークの粉をスッキリ拭き取れそうだ。',
  },
  scienceMemo: {
    id: 'scienceMemo',
    name: '理科室のメモ',
    emoji: '📄',
    desc: '「夕焼けの空から海へ：左から 赤 → 橙 → 黄 → 青 の順にビーカーを並べよ」と書かれている。',
  },
  driver: {
    id: 'driver',
    name: 'プラスドライバー',
    emoji: '🪛',
    desc: '細めのプラスドライバー。小さなネジを外すのに使えそうだ。',
  },
  battery: {
    id: 'battery',
    name: '単三電池',
    emoji: '🔋',
    desc: '新品の乾電池。止まっている時計を動かせそうだ。',
  },
  brassKey: {
    id: 'brassKey',
    name: '小さな真鍮の鍵',
    emoji: '🗝️',
    desc: '時計の裏から出てきた小さな鍵。教卓の引き出しに合いそうだ。',
  },
  musicMemo: {
    id: 'musicMemo',
    name: '音楽部の楽譜メモ',
    emoji: '🎵',
    desc: '「放課後の合言葉：C(ド) → E(ミ) → G(ソ) → C+(高いド) を放送スピーカーで鳴らせ！」端に【青＝2】の文字。',
  },
  masterCard: {
    id: 'masterCard',
    name: 'マスターカード',
    emoji: '💳',
    desc: '旧校舎の昇降口ドアのロック解除パネルに差し込むICカード。裏に【緑＝9】と書いてある！',
  },
};

// ビーカー定義
const BEAKERS_META = {
  red:    { id: 'red',    label: '赤', color: '#ef4444', liquid: '#f87171', border: '#b91c1c' },
  orange: { id: 'orange', label: '橙', color: '#f97316', liquid: '#fb923c', border: '#c2410c' },
  yellow: { id: 'yellow', label: '黄', color: '#eab308', liquid: '#fde047', border: '#a16207' },
  blue:   { id: 'blue',   label: '青', color: '#3b82f6', liquid: '#60a5fa', border: '#1d4ed8' },
};

// 音階鍵盤定義（放送スピーカー用）
const PIANO_KEYS = [
  { id: 'C',  note: 'C',  ja: 'ド',   freq: 523.25 },
  { id: 'D',  note: 'D',  ja: 'レ',   freq: 587.33 },
  { id: 'E',  note: 'E',  ja: 'ミ',   freq: 659.25 },
  { id: 'F',  note: 'F',  ja: 'ファ', freq: 698.46 },
  { id: 'G',  note: 'G',  ja: 'ソ',   freq: 783.99 },
  { id: 'A',  note: 'A',  ja: 'ラ',   freq: 880.00 },
  { id: 'B',  note: 'B',  ja: 'シ',   freq: 987.77 },
  { id: 'C2', note: 'C+', ja: '高ド', freq: 1046.50 },
];

// 7つの謎の3段階ヒントデータ
const HINTS_DATA = {
  1: {
    title: '謎1：黒板の白い粉',
    steps: [
      '【どこを調べる？】「② 後ろのロッカー」側の机の上に、何か忘れ物が置いてあるよ。まず拾ってみよう！',
      '【考え方のコツ】手に入れた「黒板消し」を下のアイテム欄でタップして選択し、「① 黒板と教卓」のチョークの粉まみれの黒板をタップしよう。',
      '【答えの導き方】「② 後ろのロッカー」で黒板消しを入手 → アイテム欄で黒板消しを選択 → 「① 黒板と教卓」の黒板中央をタップすると隠しメッセージが現れるよ！',
    ],
  },
  2: {
    title: '謎2：時間割と3桁ロッカー',
    steps: [
      '【どこを調べる？】黒板に現れたメッセージと、「① 黒板と教卓」の右側にある時間割表をじっくり見比べてみよう。',
      '【考え方のコツ】「数・理・音」はそれぞれ何時間目かな？その3つの数字を順番に並べると、「② 後ろのロッカー」の3桁ダイヤル錠の番号になるよ！',
      '【答えの導き方】時間割は「3限：数学 / 5限：理科 / 6限：音楽」なので、ロッカーのダイヤル錠に「356」を入力しよう！',
    ],
  },
  3: {
    title: '謎3：理科棚の4色ビーカー',
    steps: [
      '【どこを調べる？】ロッカーから出た「理科室のメモ」を読んでから、「③ 窓際と理科棚」の下段にあるカラフルなビーカー棚を調べてみよう。',
      '【考え方のコツ】メモには「夕焼けの空から海へ：左から 赤 → 橙 → 黄 → 青」とあるよ。ビーカーを2つタップすると場所を入れ替えられる！',
      '【答えの導き方】理科棚のビーカーを左から「赤・橙・黄・青」の順番に並べ替えると隠し引き出しが開くよ！',
    ],
  },
  4: {
    title: '謎4：止まった壁掛け時計',
    steps: [
      '【どこを調べる？】「① 黒板と教卓」の黒板の上にある壁掛け時計が止まっているよ。持ち物の中に使えそうな道具がないかな？',
      '【考え方のコツ】まずは「プラスドライバー」で時計の電池カバーを開けて、次に「単三電池」を入れて動かしてみよう！',
      '【答えの導き方】①アイテム欄で「プラスドライバー」を選択→時計をタップ。②次に「単三電池」を選択→時計をタップすると、時計が動き出して鍵と暗号が手に入るよ！',
    ],
  },
  5: {
    title: '謎5：教卓の鍵付き引き出し',
    steps: [
      '【どこを調べる？】時計から出てきた「小さな真鍮の鍵」が合いそうな引き出しが、「① 黒板と教卓」にあるよ。',
      '【考え方のコツ】アイテム欄で「小さな真鍮の鍵」を選択して、黒板の前にある木製の教卓をタップしよう！',
      '【答えの導き方】「小さな真鍮の鍵」を選択した状態で「① 黒板と教卓」の教卓（引き出し）をタップすると、音楽部の楽譜メモが見つかるよ！',
    ],
  },
  6: {
    title: '謎6：放送スピーカーの音階暗号',
    steps: [
      '【どこを調べる？】教卓から見つけた「音楽部の楽譜メモ」を見て、「③ 窓際と理科棚」の上にある放送室スピーカーを調べてみよう。',
      '【考え方のコツ】ド＝C、ミ＝E、ソ＝G、高いド＝C+ だよ。スピーカーの鍵盤を4音続けて弾いてみよう！',
      '【答えの導き方】放送スピーカーの鍵盤で「C(ド) → E(ミ) → G(ソ) → C+(高ド)」の順にタップするとロックが解除され、マスターカードが手に入るよ！',
    ],
  },
  7: {
    title: '謎7：昇降口ドアのマスターキー',
    steps: [
      '【どこを調べる？】「④ 昇降口ドア」の横にあるマスターロックパネルを調べよう。まずは手に入れたカードが必要だよ！',
      '【考え方のコツ】「マスターカード」をスキャンしたら、これまでに見つけた4色の数字（赤・青・黄・緑）を順番に入力しよう。「📓 ノート」で見返せるよ！',
      '【答えの導き方】マスターカードをパネルに使って、4桁コード「7259」（赤=7、青=2、黄=5、緑=9）を入力すれば脱出成功！',
    ],
  },
};

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .ose-root {
      --ose-bg: #fff8f0;
      --ose-panel: #ffffff;
      --ose-sunset-1: #ffedd5;
      --ose-sunset-2: #fed7aa;
      --ose-wood: #92400e;
      --ose-accent: #8b5cf6;
      --ose-accent-dark: #6d28d9;
      --ose-orange: #ea580c;
      --ose-text: #292524;
      --ose-muted: #78716c;
      --ose-border: #f3dcc4;
      --ose-success: #16a34a;
      --ose-danger: #dc2626;

      position: relative;
      width: 100%;
      height: 100%;
      min-height: 540px;
      background: linear-gradient(160deg, #fff7ed 0%, #fef3c7 48%, #f5f3ff 100%);
      color: var(--ose-text);
      font-family: 'Hiragino Maru Gothic ProN', 'Rounded Mplus 1c', 'Yu Gothic', system-ui, sans-serif;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      user-select: none;
      -webkit-user-select: none;
      box-sizing: border-box;
    }
    .ose-root *, .ose-root *::before, .ose-root *::after {
      box-sizing: border-box;
    }

    /* ヘッダーバー */
    .ose-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 12px;
      background: rgba(255, 255, 255, 0.92);
      border-bottom: 2px solid var(--ose-border);
      box-shadow: 0 2px 8px rgba(146, 64, 14, 0.06);
      flex-shrink: 0;
      flex-wrap: wrap;
      z-index: 10;
    }
    .ose-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 800;
      font-size: 15px;
      color: #4c1d95;
    }
    .ose-stats {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .ose-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      background: #fef3c7;
      color: #92400e;
      border: 1.5px solid #fcd34d;
    }
    .ose-pill.purple {
      background: #f3e8ff;
      color: #6d28d9;
      border-color: #d8b4fe;
    }
    .ose-btn-sm {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 5px 11px;
      border-radius: 10px;
      border: 2px solid var(--ose-border);
      background: #ffffff;
      color: var(--ose-text);
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      transition: transform 0.12s, background 0.15s, border-color 0.15s;
    }
    .ose-btn-sm:hover {
      background: #fff7ed;
      border-color: #fb923c;
      transform: translateY(-1px);
    }
    .ose-btn-sm:active { transform: translateY(0); }
    .ose-btn-sm.hint {
      background: #fef9c3;
      border-color: #facc15;
      color: #854d0e;
    }
    .ose-btn-sm.note {
      background: #f3e8ff;
      border-color: #c4b5fd;
      color: #5b21b6;
    }

    /* エリアタブバー */
    .ose-tabs {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 6px 10px;
      background: rgba(255, 247, 237, 0.9);
      border-bottom: 1.5px solid var(--ose-border);
      flex-shrink: 0;
      overflow-x: auto;
    }
    .ose-tab {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 12px;
      border-radius: 999px;
      border: 2px solid transparent;
      background: rgba(255, 255, 255, 0.85);
      color: #57534e;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.16s;
    }
    .ose-tab:hover {
      background: #ffffff;
      border-color: #fdba74;
      color: #9a3412;
    }
    .ose-tab.active {
      background: linear-gradient(135deg, #8b5cf6, #7c3aed);
      color: #ffffff;
      border-color: #6d28d9;
      box-shadow: 0 3px 10px rgba(124, 58, 237, 0.28);
    }

    /* メインステージ（ビジュアルパネル＋左右矢印） */
    .ose-stage-wrap {
      position: relative;
      flex: 1;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 8px 10px;
      overflow: hidden;
    }
    .ose-scene-frame {
      position: relative;
      width: 100%;
      max-width: 860px;
      height: 100%;
      max-height: 470px;
      aspect-ratio: 800 / 460;
      background: #fde68a;
      border-radius: 18px;
      border: 3px solid #d97706;
      box-shadow: 0 10px 28px rgba(120, 53, 15, 0.16);
      overflow: hidden;
    }
    .ose-scene-svg {
      width: 100%;
      height: 100%;
      display: block;
    }

    /* ホットスポット共通スタイル */
    .ose-spot {
      cursor: pointer;
      transition: filter 0.15s, opacity 0.15s;
    }
    .ose-spot:hover {
      filter: drop-shadow(0 0 8px rgba(255, 251, 235, 0.95)) brightness(1.06);
    }
    .ose-spot:active {
      filter: brightness(0.95);
    }

    /* 左右移動矢印 */
    .ose-nav-arrow {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: 44px;
      height: 56px;
      border-radius: 14px;
      border: 2.5px solid #ffffff;
      background: rgba(109, 40, 217, 0.86);
      color: #ffffff;
      font-size: 22px;
      font-weight: 900;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(76, 29, 149, 0.35);
      transition: transform 0.14s, background 0.14s;
      z-index: 6;
    }
    .ose-nav-arrow:hover {
      background: #7c3aed;
      transform: translateY(-50%) scale(1.06);
    }
    .ose-nav-arrow:active {
      transform: translateY(-50%) scale(0.96);
    }
    .ose-nav-arrow.left { left: 10px; }
    .ose-nav-arrow.right { right: 10px; }

    /* メッセージバナー（シーン下部） */
    .ose-msg-bar {
      width: 100%;
      max-width: 860px;
      margin: 0 auto 6px;
      padding: 8px 14px;
      background: rgba(255, 255, 255, 0.95);
      border: 2px solid #e9d5ff;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 700;
      color: #3b0764;
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 38px;
      box-shadow: 0 2px 8px rgba(109, 40, 217, 0.08);
      flex-shrink: 0;
    }
    .ose-msg-icon { font-size: 17px; flex-shrink: 0; }
    .ose-msg-text { flex: 1; line-height: 1.4; }

    /* アイテムバー */
    .ose-inv-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      background: rgba(255, 255, 255, 0.96);
      border-top: 2px solid var(--ose-border);
      flex-shrink: 0;
      overflow-x: auto;
      min-height: 64px;
    }
    .ose-inv-label {
      font-size: 11px;
      font-weight: 800;
      color: #78716c;
      white-space: nowrap;
      padding-right: 4px;
      border-right: 2px solid var(--ose-border);
    }
    .ose-inv-empty {
      font-size: 12px;
      color: #a8a29e;
      font-weight: 600;
    }
    .ose-item-chip {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 11px;
      border-radius: 12px;
      border: 2px solid #e7e5e4;
      background: #fafaf9;
      color: #292524;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.14s;
    }
    .ose-item-chip:hover {
      border-color: #c4b5fd;
      background: #f5f3ff;
    }
    .ose-item-chip.selected {
      border-color: #7c3aed;
      background: linear-gradient(135deg, #f3e8ff, #ede9fe);
      color: #4c1d95;
      box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.25);
      transform: translateY(-1px);
    }
    .ose-item-badge {
      font-size: 10px;
      background: #7c3aed;
      color: #fff;
      padding: 1px 5px;
      border-radius: 6px;
      margin-left: 2px;
    }
    .ose-item-inspect {
      margin-left: auto;
      flex-shrink: 0;
    }

    /* トースト（謎解決ポップアップ） */
    .ose-toast {
      position: absolute;
      top: 56px;
      left: 50%;
      transform: translateX(-50%) translateY(-16px);
      background: linear-gradient(135deg, #7c3aed, #ea580c);
      color: #ffffff;
      padding: 10px 20px;
      border-radius: 999px;
      font-weight: 800;
      font-size: 14px;
      box-shadow: 0 8px 24px rgba(124, 58, 237, 0.4);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.25s, transform 0.25s;
      z-index: 40;
      white-space: nowrap;
    }
    .ose-toast.show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }

    /* モーダル共通 */
    .ose-modal-backdrop {
      position: absolute;
      inset: 0;
      background: rgba(41, 37, 36, 0.56);
      backdrop-filter: blur(3px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 14px;
      z-index: 30;
      animation: oseFadeIn 0.18s ease-out;
    }
    @keyframes oseFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .ose-modal {
      width: 100%;
      max-width: 470px;
      max-height: 92%;
      overflow-y: auto;
      background: #fffdfb;
      border: 3px solid #ddd6fe;
      border-radius: 20px;
      padding: 18px 20px;
      box-shadow: 0 18px 44px rgba(28, 25, 23, 0.35);
      color: var(--ose-text);
    }
    .ose-modal-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 2px dashed #e9d5ff;
    }
    .ose-modal-title {
      font-size: 17px;
      font-weight: 900;
      color: #4c1d95;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .ose-close-btn {
      width: 32px;
      height: 32px;
      border-radius: 10px;
      border: 2px solid #e7e5e4;
      background: #f5f5f4;
      color: #57534e;
      font-size: 16px;
      font-weight: 900;
      cursor: pointer;
    }
    .ose-close-btn:hover { background: #fee2e2; color: #b91c1c; border-color: #fca5a5; }

    /* 汎用ボタン */
    .ose-btn-primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 11px 20px;
      border-radius: 14px;
      border: none;
      background: linear-gradient(135deg, #8b5cf6, #6d28d9);
      color: #ffffff;
      font-size: 15px;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(109, 40, 217, 0.32);
      transition: transform 0.12s, box-shadow 0.12s;
    }
    .ose-btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 18px rgba(109, 40, 217, 0.4);
    }
    .ose-btn-primary:active { transform: translateY(0); }
    .ose-btn-orange {
      background: linear-gradient(135deg, #f97316, #ea580c);
      box-shadow: 0 4px 14px rgba(234, 88, 12, 0.32);
    }
    .ose-btn-secondary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 10px 16px;
      border-radius: 12px;
      border: 2px solid #d6d3d1;
      background: #ffffff;
      color: #44403c;
      font-size: 14px;
      font-weight: 800;
      cursor: pointer;
    }
    .ose-btn-secondary:hover { background: #f5f5f4; }

    /* ダイヤル錠 UI */
    .ose-dial-row {
      display: flex;
      justify-content: center;
      gap: 14px;
      margin: 14px 0;
    }
    .ose-dial-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .ose-dial-tag {
      font-size: 12px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
      color: #fff;
    }
    .ose-dial-btn {
      width: 48px;
      height: 32px;
      border-radius: 8px;
      border: 2px solid #d8b4fe;
      background: #f5f3ff;
      color: #5b21b6;
      font-weight: 900;
      font-size: 16px;
      cursor: pointer;
    }
    .ose-dial-btn:hover { background: #ede9fe; }
    .ose-dial-num {
      width: 52px;
      height: 54px;
      border-radius: 12px;
      border: 3px solid #7c3aed;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      font-weight: 900;
      color: #3b0764;
      box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.08);
    }

    /* ビーカーパズル UI */
    .ose-beaker-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin: 14px 0;
    }
    .ose-beaker-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      padding: 12px 6px;
      border-radius: 14px;
      border: 2.5px solid #e7e5e4;
      background: #ffffff;
      cursor: pointer;
      transition: transform 0.14s, border-color 0.14s, box-shadow 0.14s;
    }
    .ose-beaker-card:hover { transform: translateY(-2px); border-color: #c4b5fd; }
    .ose-beaker-card.picked {
      border-color: #7c3aed;
      background: #f5f3ff;
      box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.26);
      transform: translateY(-4px);
    }
    .ose-beaker-glass {
      width: 44px;
      height: 56px;
      border-radius: 4px 4px 12px 12px;
      border: 3px solid #78716c;
      border-top: 4px solid #a8a29e;
      position: relative;
      overflow: hidden;
      background: rgba(255, 255, 255, 0.85);
    }
    .ose-beaker-liquid {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 68%;
      transition: background 0.2s;
    }

    /* 音階キーボード UI */
    .ose-piano-wrap {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      gap: 4px;
      margin: 14px 0;
    }
    .ose-piano-key {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      height: 92px;
      padding-bottom: 8px;
      border-radius: 0 0 10px 10px;
      border: 2px solid #cbd5e1;
      background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
      color: #334155;
      cursor: pointer;
      font-weight: 800;
      transition: transform 0.08s, background 0.1s;
    }
    .ose-piano-key:hover { background: #f3e8ff; border-color: #a78bfa; }
    .ose-piano-key:active, .ose-piano-key.lit {
      background: #8b5cf6;
      color: #ffffff;
      border-color: #6d28d9;
      transform: translateY(2px);
    }
    .ose-piano-note { font-size: 13px; font-weight: 900; }
    .ose-piano-ja { font-size: 10px; opacity: 0.85; }
    .ose-seq-slots {
      display: flex;
      justify-content: center;
      gap: 8px;
      margin: 10px 0;
    }
    .ose-seq-slot {
      width: 56px;
      height: 40px;
      border-radius: 10px;
      border: 2px dashed #c4b5fd;
      background: #faf5ff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
      font-size: 15px;
      color: #5b21b6;
    }
    .ose-seq-slot.filled {
      border-style: solid;
      border-color: #7c3aed;
      background: #ede9fe;
    }

    /* 時間割表 */
    .ose-timetable {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0;
      font-size: 14px;
    }
    .ose-timetable th, .ose-timetable td {
      border: 2px solid #fed7aa;
      padding: 8px 10px;
      text-align: center;
      font-weight: 700;
    }
    .ose-timetable th {
      background: #ffedd5;
      color: #9a3412;
    }
    .ose-timetable td {
      background: #fffbeb;
    }

    /* タイトル＆クリアオーバーレイ画面 */
    .ose-full-screen {
      position: absolute;
      inset: 0;
      z-index: 25;
      background: linear-gradient(155deg, #fff7ed 0%, #ffedd5 42%, #ede9fe 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      overflow-y: auto;
    }
    .ose-card {
      width: 100%;
      max-width: 540px;
      background: rgba(255, 255, 255, 0.96);
      border: 3px solid #ddd6fe;
      border-radius: 24px;
      padding: 24px 22px;
      text-align: center;
      box-shadow: 0 18px 40px rgba(109, 40, 217, 0.15);
    }
    .ose-title-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 999px;
      background: #ffedd5;
      color: #c2410c;
      font-size: 12px;
      font-weight: 800;
      margin-bottom: 8px;
    }
    .ose-title-h1 {
      margin: 4px 0 8px;
      font-size: clamp(22px, 4vw, 28px);
      font-weight: 900;
      color: #3b0764;
      line-height: 1.25;
    }
    .ose-story-box {
      text-align: left;
      background: #fffbeb;
      border: 2px solid #fde68a;
      border-radius: 14px;
      padding: 12px 14px;
      font-size: 13px;
      line-height: 1.65;
      color: #44403c;
      margin: 12px 0 16px;
    }
    .ose-rank-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 76px;
      height: 76px;
      border-radius: 22px;
      font-size: 40px;
      font-weight: 900;
      color: #ffffff;
      background: linear-gradient(135deg, #f59e0b, #ea580c);
      box-shadow: 0 8px 20px rgba(234, 88, 12, 0.35);
      margin-bottom: 8px;
    }
    .ose-rank-badge.S { background: linear-gradient(135deg, #8b5cf6, #ec4899); }
    .ose-rank-badge.A { background: linear-gradient(135deg, #f59e0b, #ea580c); }
    .ose-rank-badge.B { background: linear-gradient(135deg, #10b981, #059669); }
    .ose-rank-badge.C { background: linear-gradient(135deg, #3b82f6, #2563eb); }

    .ose-score-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin: 14px 0;
      text-align: left;
    }
    .ose-score-cell {
      background: #faf5ff;
      border: 1.5px solid #e9d5ff;
      border-radius: 12px;
      padding: 8px 12px;
    }
    .ose-score-label { font-size: 11px; color: #6b21a8; font-weight: 700; }
    .ose-score-val { font-size: 17px; color: #292524; font-weight: 900; }

    .ose-hint-box {
      background: #fefce8;
      border: 2px solid #fde047;
      border-radius: 12px;
      padding: 10px 12px;
      margin-bottom: 8px;
      font-size: 13px;
      line-height: 1.55;
      color: #422006;
    }
    .ose-note-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      background: #f5f3ff;
      border: 1.5px solid #ddd6fe;
      border-radius: 10px;
      padding: 8px 10px;
      margin-bottom: 7px;
      font-size: 13px;
      font-weight: 700;
      color: #3b0764;
    }
    .ose-btn-row {
      display: flex;
      gap: 8px;
      justify-content: center;
      flex-wrap: wrap;
      margin-top: 12px;
    }

    @media (max-width: 600px) {
      .ose-header { padding: 6px 8px; }
      .ose-brand { font-size: 13px; }
      .ose-nav-arrow { width: 36px; height: 48px; font-size: 18px; }
      .ose-msg-bar { font-size: 12px; padding: 6px 10px; }
      .ose-piano-key { height: 78px; }
      .ose-piano-note { font-size: 11px; }
    }
  `;
  document.head.appendChild(style);
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function mount(container, ctx) {
  injectStyles();

  // ゲーム状態
  let state = null;
  let timerId = null;
  let toastTimerId = null;
  let audioCtx = null;
  let destroyed = false;

  const root = document.createElement('div');
  root.className = 'ose-root';
  container.innerHTML = '';
  container.appendChild(root);

  function createInitialState() {
    return {
      screen: 'title', // 'title' | 'play' | 'clear'
      roomIndex: 0,
      elapsedSec: 0,
      inventory: [],
      selectedItem: null,
      solved: { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false },
      flags: {
        gotEraser: false,
        clockOpened: false,
        cardScanned: false,
      },
      beakers: ['yellow', 'blue', 'red', 'orange'],
      pickedBeakerIdx: null,
      lockerDial: [0, 0, 0],
      masterDial: [0, 0, 0, 0],
      pianoInput: [],
      message: '夕暮れの旧校舎に閉じ込められた！怪しい場所をタップして脱出の手がかりを探そう。',
      messageIcon: '🌅',
      modal: null, // null | { type, ... }
      hintsUsed: 0,
      hintLevelMap: {}, // { [puzzleId]: 0..3 }
      notes: [
        '先輩の挑戦状：旧校舎に隠された「7つの謎」を解けば昇降口ドアが開く！',
      ],
      toastText: '',
      result: null,
      shareCopied: false,
    };
  }

  function playSfx(name) {
    try {
      ctx?.sound?.play?.(name);
    } catch (_) {}
  }

  // 放送スピーカー用：Web Audio API で本物のドレミ音を鳴らす
  function playTone(freq) {
    try {
      if (ctx?.sound?.isMuted?.()) return;
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) {
        playSfx('click');
        return;
      }
      if (!audioCtx) audioCtx = new AudioCtor();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.22, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    } catch (_) {
      playSfx('click');
    }
  }

  function getSolvedCount() {
    return Object.values(state.solved).filter(Boolean).length;
  }

  function getNextPuzzleId() {
    for (let i = 1; i <= 7; i++) {
      if (!state.solved[i]) return i;
    }
    return 7;
  }

  function addItem(itemId) {
    if (!state.inventory.includes(itemId)) {
      state.inventory.push(itemId);
    }
  }

  function removeItem(itemId) {
    state.inventory = state.inventory.filter((id) => id !== itemId);
    if (state.selectedItem === itemId) {
      state.selectedItem = null;
    }
  }

  function addNote(text) {
    if (!state.notes.includes(text)) {
      state.notes.push(text);
    }
  }

  function setMsg(text, icon = '🔎') {
    state.message = text;
    state.messageIcon = icon;
  }

  function showToast(text) {
    state.toastText = text;
    if (toastTimerId) clearTimeout(toastTimerId);
    toastTimerId = setTimeout(() => {
      if (destroyed) return;
      state.toastText = '';
      const el = root.querySelector('.ose-toast');
      if (el) el.classList.remove('show');
    }, 2600);
  }

  function markSolved(num, label) {
    if (state.solved[num]) return;
    state.solved[num] = true;
    playSfx('powerup');
    showToast(`✨ 謎${num} 解決！ ${label}`);
  }

  function startTimer() {
    stopTimer();
    timerId = setInterval(() => {
      if (destroyed || state.screen !== 'play') return;
      state.elapsedSec += 1;
      const tEl = root.querySelector('[data-ose-timer]');
      if (tEl) tEl.textContent = formatTime(state.elapsedSec);
    }, 1000);
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startGame() {
    state = createInitialState();
    state.screen = 'play';
    playSfx('click');
    startTimer();
    render();
  }

  function finishEscape() {
    stopTimer();
    playSfx('fanfare');

    const baseScore = 5000;
    const timeBonus = Math.max(0, Math.round(3500 - state.elapsedSec * 5));
    let hintBonus = 0;
    if (state.hintsUsed === 0) hintBonus = 1500;
    else if (state.hintsUsed <= 2) hintBonus = 800;
    else if (state.hintsUsed <= 5) hintBonus = 300;

    const totalScore = baseScore + timeBonus + hintBonus;

    let rank = 'C';
    let title = '🌅 夕暮れの見習い探偵';
    if (totalScore >= 8500) {
      rank = 'S';
      title = '🏆 伝説の放課後名探偵';
    } else if (totalScore >= 6800) {
      rank = 'A';
      title = '🔎 旧校舎マスター探偵';
    } else if (totalScore >= 5600) {
      rank = 'B';
      title = '🗝️ 頼れるミステリー部員';
    }

    let submitRes = { isNewRecord: false, best: totalScore };
    try {
      if (ctx?.score?.submit) {
        submitRes = ctx.score.submit(meta.id, totalScore) || submitRes;
      }
    } catch (_) {}

    state.result = {
      baseScore,
      timeBonus,
      hintBonus,
      totalScore,
      rank,
      title,
      isNewRecord: !!submitRes.isNewRecord,
      best: submitRes.best ?? totalScore,
    };
    state.modal = null;
    state.screen = 'clear';
    render();
  }

  function moveRoom(delta) {
    if (state.screen !== 'play' || state.modal) return;
    playSfx('move');
    state.roomIndex = (state.roomIndex + delta + ROOMS.length) % ROOMS.length;
    setMsg(`${ROOMS[state.roomIndex].name} に移動した。気になる場所をタップしよう！`, ROOMS[state.roomIndex].emoji);
    render();
  }

  // ===== ホットスポット操作ハンドラ =====
  function handleSpot(spotId) {
    if (state.screen !== 'play') return;
    const sel = state.selectedItem;

    switch (spotId) {
      // --- エリア① 黒板と教卓 ---
      case 'blackboard': {
        if (!state.solved[1]) {
          if (sel === 'eraser') {
            removeItem('eraser');
            markSolved(1, '黒板の隠しメッセージを発見！');
            addNote('黒板の暗号：「時間割の『数・理・音』を並べよ → ロッカーの3桁」');
            setMsg('黒板消しでチョークの粉を拭いた！「時間割の『数・理・音』を並べよ → ロッカーの3桁」の文字が現れた！', '✨');
            render();
            return;
          }
          playSfx('click');
          if (state.inventory.includes('eraser')) {
            setMsg('黒板に白いチョークの粉がびっしり！下のアイテム欄から「🧽 黒板消し」を選んでタップしてみよう。', '🧽');
          } else {
            setMsg('黒板にチョークの粉がべったりついて文字が読めない…どこかに黒板消しがないかな？', '📋');
          }
        } else {
          playSfx('click');
          setMsg('黒板の文字：「時間割の『数・理・音』を並べよ → ロッカーの3桁」／隅に「赤い★＝時計を見よ」とある。', '📋');
        }
        render();
        break;
      }

      case 'timetable': {
        playSfx('click');
        state.modal = { type: 'timetable' };
        setMsg('黒板の横にある時間割表を近くで見てみよう。', '📅');
        render();
        break;
      }

      case 'clock': {
        if (state.solved[4]) {
          playSfx('click');
          setMsg('壁掛け時計は夕暮れの「5時00分」でカチコチ動いている。文字盤の【黄＝5】が夕日に光っている！', '🕔');
          render();
          return;
        }
        if (!state.flags.clockOpened) {
          if (sel === 'driver') {
            removeItem('driver');
            state.flags.clockOpened = true;
            playSfx('correct');
            setMsg('プラスドライバーで時計の電池カバーを開けた！電池が空っぽだ。電池を入れれば動きそう！', '🪛');
            render();
            return;
          }
          playSfx('click');
          if (state.inventory.includes('driver')) {
            setMsg('時計が止まっている。裏の電池カバーにネジがあるよ！アイテム欄の「🪛 プラスドライバー」を選んで使おう。', '🕰️');
          } else {
            setMsg('壁掛け時計が止まっている。電池カバーが小さなネジで留められているようだ。', '🕰️');
          }
          render();
          return;
        }
        // カバーが開いている状態
        if (sel === 'battery') {
          removeItem('battery');
          addItem('brassKey');
          markSolved(4, '壁掛け時計が5時に動き出した！');
          addNote('壁掛け時計の暗号：【黄＝5】（5時の夕暮れチャイム）');
          setMsg('電池を入れると針が「5時00分」を指して光った！【黄＝5】の文字と「🗝️ 小さな真鍮の鍵」を手に入れた！', '🕔');
          render();
          return;
        }
        playSfx('click');
        if (state.inventory.includes('battery')) {
          setMsg('電池カバーは開いている！アイテム欄の「🔋 単三電池」を選んで時計をタップしよう。', '🔋');
        } else {
          setMsg('時計の電池カバーを開けたけれど、中に入れる電池がない。理科棚のあたりにないかな？', '🕰️');
        }
        render();
        break;
      }

      case 'desk': {
        if (state.solved[5]) {
          playSfx('click');
          setMsg('教卓の引き出しはもう開いている。音楽部の楽譜メモを見つけた場所だ。', '🏫');
          render();
          return;
        }
        if (sel === 'brassKey') {
          removeItem('brassKey');
          addItem('musicMemo');
          markSolved(5, '教卓の引き出しから楽譜メモを発見！');
          addNote('音楽部の楽譜：C(ド) → E(ミ) → G(ソ) → C+(高ド) を放送スピーカーで鳴らせ');
          addNote('楽譜メモの暗号：【青＝2】（二分音符）');
          setMsg('真鍮の鍵で教卓の引き出しが開いた！「🎵 音楽部の楽譜メモ」を入手！端には【青＝2】の文字が！', '🎵');
          render();
          return;
        }
        playSfx('click');
        if (state.inventory.includes('brassKey')) {
          setMsg('教卓の引き出しに小さな鍵穴がある！アイテム欄の「🗝️ 小さな真鍮の鍵」を選んでタップしよう。', '🗝️');
        } else {
          setMsg('教卓の引き出しには小さな鍵がかかっている。どこかに合う鍵があるはずだ。', '🔒');
        }
        render();
        break;
      }

      // --- エリア② 後ろのロッカー ---
      case 'eraserSpot': {
        if (state.flags.gotEraser) return;
        state.flags.gotEraser = true;
        addItem('eraser');
        playSfx('correct');
        setMsg('後ろの棚の上から「🧽 黒板消し」を手に入れた！アイテム欄をタップして使えるよ。', '🧽');
        render();
        break;
      }

      case 'lockerLock': {
        if (state.solved[2]) {
          playSfx('click');
          setMsg('「3-A 謎研」ロッカーはすでに開いている。中には「理科室のメモ」と「ドライバー」が入っていた。', '📂');
          render();
          return;
        }
        playSfx('click');
        state.modal = { type: 'locker' };
        setMsg('3桁のダイヤル錠がついたロッカーだ。番号を合わせてみよう。', '🔢');
        render();
        break;
      }

      case 'board': {
        playSfx('click');
        state.modal = { type: 'board' };
        setMsg('学級掲示板に部活のお知らせが貼ってある。', '📌');
        render();
        break;
      }

      // --- エリア③ 窓際と理科棚 ---
      case 'sunsetWindow': {
        playSfx('click');
        setMsg('窓の外はきれいな夕焼け空！赤・橙・黄から青い海へとグラデーションが広がっている。', '🌇');
        render();
        break;
      }

      case 'beakers': {
        if (state.solved[3]) {
          playSfx('click');
          setMsg('ビーカーが「赤 → 橙 → 黄 → 青」にきれいに並んでいる！隠し引き出しのメモは【赤＝7】だった。', '🧪');
          render();
          return;
        }
        playSfx('click');
        state.pickedBeakerIdx = null;
        state.modal = { type: 'beakers' };
        setMsg('4色のビーカーが並んでいる。正しい順番に並べ替えてみよう！', '🧪');
        render();
        break;
      }

      case 'speaker': {
        if (state.solved[6]) {
          playSfx('click');
          setMsg('放送室スピーカーから優しいチャイムが流れた。手に入れたマスターカードの裏には【緑＝9】とある！', '🔊');
          render();
          return;
        }
        playSfx('click');
        state.pianoInput = [];
        state.modal = { type: 'speaker' };
        setMsg('放送室スピーカーの下に小さな音階鍵盤がついている。正しいメロディを弾いてみよう！', '🎹');
        render();
        break;
      }

      // --- エリア④ 昇降口ドア ---
      case 'poster': {
        playSfx('click');
        state.modal = { type: 'poster' };
        setMsg('先輩からの挑戦状ポスターが貼られている。', '📜');
        render();
        break;
      }

      case 'doorPanel': {
        playSfx('click');
        if (!state.flags.cardScanned && sel === 'masterCard') {
          removeItem('masterCard');
          state.flags.cardScanned = true;
          playSfx('correct');
          setMsg('ピッ！マスターカードを認証した！あとは4色の暗号コードを入力しよう！', '💳');
        }
        state.modal = { type: 'master' };
        render();
        break;
      }

      case 'exitDoor': {
        playSfx('click');
        setMsg('昇降口へ続く大きなドアはしっかり施錠されている。右横のマスターロックパネルを解除しよう！', '🚪');
        render();
        break;
      }
    }
  }

  // ===== 各エリアの温かみあるSVGイラスト描画 =====
  function renderSceneSvg() {
    const room = ROOMS[state.roomIndex].id;

    if (room === 'blackboard') {
      const bbClean = state.solved[1];
      const clockDone = state.solved[4];
      const deskDone = state.solved[5];
      return `
        <svg class="ose-scene-svg" viewBox="0 0 800 460" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="教室の黒板側">
          <defs>
            <linearGradient id="oseWall1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fef3c7"/>
              <stop offset="55%" stop-color="#ffedd5"/>
              <stop offset="100%" stop-color="#fed7aa"/>
            </linearGradient>
            <linearGradient id="oseFloor1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#d97706"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
            <linearGradient id="oseSunRay" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fb923c" stop-opacity="0.28"/>
              <stop offset="100%" stop-color="#fb923c" stop-opacity="0"/>
            </linearGradient>
          </defs>

          <!-- 壁・腰板・床 -->
          <rect width="800" height="350" fill="url(#oseWall1)"/>
          <rect y="285" width="800" height="65" fill="#e7c39b" stroke="#c28e5c" stroke-width="2"/>
          <rect y="350" width="800" height="110" fill="url(#oseFloor1)"/>
          <line x1="0" y1="385" x2="800" y2="385" stroke="#92400e" stroke-opacity="0.35" stroke-width="2"/>
          <line x1="0" y1="422" x2="800" y2="422" stroke="#92400e" stroke-opacity="0.35" stroke-width="2"/>

          <!-- 夕焼けの差し込み光 -->
          <polygon points="0,0 240,0 520,460 120,460" fill="url(#oseSunRay)"/>

          <!-- 壁掛け時計（ホットスポット） -->
          <g class="ose-spot" data-spot="clock">
            <circle cx="400" cy="56" r="38" fill="#fffbeb" stroke="${clockDone ? '#eab308' : '#78350f'}" stroke-width="6"/>
            <circle cx="400" cy="56" r="31" fill="${clockDone ? '#fef9c3' : '#ffffff'}" stroke="#fde68a" stroke-width="1.5"/>
            <text x="400" y="34" text-anchor="middle" font-size="10" font-weight="800" fill="#78716c">12</text>
            <text x="424" y="60" text-anchor="middle" font-size="10" font-weight="800" fill="#78716c">3</text>
            <text x="400" y="84" text-anchor="middle" font-size="10" font-weight="800" fill="#78716c">6</text>
            <text x="376" y="60" text-anchor="middle" font-size="10" font-weight="800" fill="#78716c">9</text>
            ${clockDone ? `
              <!-- 5時00分を指して光る -->
              <circle cx="414" cy="78" r="9" fill="#facc15" opacity="0.85"/>
              <text x="414" y="82" text-anchor="middle" font-size="11" font-weight="900" fill="#854d0e">5</text>
              <line x1="400" y1="56" x2="400" y2="32" stroke="#b45309" stroke-width="3" stroke-linecap="round"/>
              <line x1="400" y1="56" x2="412" y2="74" stroke="#dc2626" stroke-width="4" stroke-linecap="round"/>
            ` : `
              <!-- 止まった針 -->
              <line x1="400" y1="56" x2="383" y2="48" stroke="#57534e" stroke-width="3" stroke-linecap="round"/>
              <line x1="400" y1="56" x2="416" y2="44" stroke="#57534e" stroke-width="2.5" stroke-linecap="round"/>
              <text x="454" y="48" font-size="12" font-weight="800" fill="#b91c1c">${state.flags.clockOpened ? '🔋?' : '停止中'}</text>
            `}
            <circle cx="400" cy="56" r="3.5" fill="#78350f"/>
          </g>

          <!-- 黒板（ホットスポット） -->
          <g class="ose-spot" data-spot="blackboard">
            <rect x="115" y="108" width="490" height="198" rx="8" fill="#166534" stroke="#92400e" stroke-width="10"/>
            <rect x="122" y="115" width="476" height="184" rx="4" fill="#14532d" opacity="0.5"/>
            <!-- チョーク受け -->
            <rect x="108" y="302" width="504" height="14" rx="4" fill="#b45309" stroke="#78350f" stroke-width="2"/>
            <rect x="160" y="297" width="26" height="6" rx="2" fill="#f8fafc"/>
            <rect x="194" y="297" width="22" height="6" rx="2" fill="#fde047"/>

            ${bbClean ? `
              <!-- 拭かれた後：隠しメッセージ -->
              <text x="360" y="168" text-anchor="middle" font-size="22" font-weight="900" fill="#fef08a">時間割の「数・理・音」を並べよ</text>
              <text x="360" y="206" text-anchor="middle" font-size="20" font-weight="800" fill="#ffffff">→ ロッカーの 3桁ダイヤル</text>
              <line x1="185" y1="224" x2="535" y2="224" stroke="#bbf7d0" stroke-width="2" stroke-dasharray="6 4"/>
              <text x="360" y="262" text-anchor="middle" font-size="16" font-weight="800" fill="#fda4af">★ ヒント：止まった時計に電池を入れよ</text>
            ` : `
              <!-- 粉まみれ状態 -->
              <ellipse cx="355" cy="202" rx="175" ry="62" fill="#f8fafc" opacity="0.72"/>
              <ellipse cx="320" cy="188" rx="120" ry="42" fill="#ffffff" opacity="0.78"/>
              <ellipse cx="410" cy="218" rx="110" ry="38" fill="#f1f5f9" opacity="0.8"/>
              <text x="360" y="205" text-anchor="middle" font-size="18" font-weight="900" fill="#475569">チョークの粉で文字が隠れている…</text>
              <text x="360" y="232" text-anchor="middle" font-size="13" font-weight="700" fill="#64748b">（黒板消しで拭けそう！）</text>
            `}
          </g>

          <!-- 時間割表（ホットスポット） -->
          <g class="ose-spot" data-spot="timetable">
            <rect x="632" y="122" width="128" height="164" rx="8" fill="#fffbeb" stroke="#d97706" stroke-width="4"/>
            <rect x="640" y="130" width="112" height="24" rx="4" fill="#fb923c"/>
            <text x="696" y="147" text-anchor="middle" font-size="13" font-weight="900" fill="#ffffff">📅 時間割表</text>
            <text x="650" y="174" font-size="12" font-weight="700" fill="#57534e">1限：国語</text>
            <text x="650" y="193" font-size="12" font-weight="700" fill="#57534e">2限：英語</text>
            <text x="650" y="212" font-size="12" font-weight="800" fill="#9a3412">3限：数学</text>
            <text x="650" y="231" font-size="12" font-weight="700" fill="#57534e">4限：社会</text>
            <text x="650" y="250" font-size="12" font-weight="800" fill="#9a3412">5限：理科</text>
            <text x="650" y="269" font-size="12" font-weight="800" fill="#9a3412">6限：音楽</text>
          </g>

          <!-- 教卓（ホットスポット） -->
          <g class="ose-spot" data-spot="desk">
            <rect x="275" y="328" width="190" height="106" rx="8" fill="#b45309" stroke="#78350f" stroke-width="4"/>
            <rect x="266" y="320" width="208" height="18" rx="5" fill="#d97706" stroke="#78350f" stroke-width="3"/>
            <!-- 引き出し -->
            <rect x="298" y="352" width="144" height="36" rx="5" fill="${deskDone ? '#fde68a' : '#92400e'}" stroke="#78350f" stroke-width="2.5"/>
            <circle cx="370" cy="370" r="6" fill="#fbbf24" stroke="#78350f" stroke-width="2"/>
            <text x="370" y="416" text-anchor="middle" font-size="13" font-weight="800" fill="#fef3c7">${deskDone ? '教卓（開封済）' : '🔒 教卓の引き出し'}</text>
          </g>

          <!-- エリアラベル -->
          <rect x="16" y="14" width="148" height="30" rx="15" fill="rgba(255,255,255,0.88)" stroke="#fdba74" stroke-width="2"/>
          <text x="90" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="#9a3412">① 黒板と教卓</text>
        </svg>
      `;
    }

    if (room === 'lockers') {
      const lockerOpen = state.solved[2];
      const gotEraser = state.flags.gotEraser;
      return `
        <svg class="ose-scene-svg" viewBox="0 0 800 460" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="後ろのロッカー側">
          <defs>
            <linearGradient id="oseWall2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#ffedd5"/>
              <stop offset="100%" stop-color="#fef3c7"/>
            </linearGradient>
          </defs>

          <rect width="800" height="350" fill="url(#oseWall2)"/>
          <rect y="350" width="800" height="110" fill="#c26b25"/>
          <line x1="0" y1="392" x2="800" y2="392" stroke="#78350f" stroke-opacity="0.3" stroke-width="2"/>

          <!-- 学級掲示板（ホットスポット） -->
          <g class="ose-spot" data-spot="board">
            <rect x="64" y="64" width="230" height="162" rx="10" fill="#15803d" stroke="#a16207" stroke-width="8"/>
            <rect x="82" y="84" width="90" height="72" rx="4" fill="#fffbeb" transform="rotate(-2 127 120)"/>
            <text x="127" y="106" text-anchor="middle" font-size="11" font-weight="900" fill="#b45309">放送部より</text>
            <text x="127" y="124" text-anchor="middle" font-size="10" font-weight="700" fill="#57534e">放課後チャイム</text>
            <text x="127" y="140" text-anchor="middle" font-size="10" font-weight="700" fill="#57534e">音階テスト中♪</text>
            <rect x="184" y="96" width="92" height="84" rx="4" fill="#f3e8ff" transform="rotate(2 230 138)"/>
            <text x="230" y="120" text-anchor="middle" font-size="11" font-weight="900" fill="#6d28d9">謎解き研</text>
            <text x="230" y="138" text-anchor="middle" font-size="10" font-weight="700" fill="#4c1d95">合言葉は</text>
            <text x="230" y="155" text-anchor="middle" font-size="10" font-weight="700" fill="#4c1d95">夕暮れの教室！</text>
            <text x="179" y="210" text-anchor="middle" font-size="12" font-weight="800" fill="#dcfce7">📌 学級掲示板（タップ）</text>
          </g>

          <!-- 後ろの棚＆忘れ物の黒板消し -->
          <rect x="64" y="268" width="230" height="94" rx="8" fill="#d97706" stroke="#78350f" stroke-width="4"/>
          <line x1="64" y1="312" x2="294" y2="312" stroke="#78350f" stroke-width="3"/>
          ${!gotEraser ? `
            <g class="ose-spot" data-spot="eraserSpot">
              <rect x="142" y="238" width="76" height="30" rx="6" fill="#2563eb" stroke="#1e3a8a" stroke-width="3"/>
              <rect x="142" y="256" width="76" height="12" rx="3" fill="#fde68a" stroke="#b45309" stroke-width="2"/>
              <rect x="164" y="232" width="32" height="8" rx="3" fill="#1d4ed8"/>
              <text x="180" y="224" text-anchor="middle" font-size="12" font-weight="900" fill="#1e40af">✨ 黒板消し</text>
            </g>
          ` : `
            <text x="180" y="258" text-anchor="middle" font-size="12" font-weight="700" fill="#92400e">（黒板消しは回収済み）</text>
          `}

          <!-- ロッカー群 -->
          <rect x="348" y="66" width="396" height="296" rx="10" fill="#e5c199" stroke="#78350f" stroke-width="5"/>
          <!-- 左ロッカー（通常） -->
          <rect x="364" y="82" width="112" height="264" rx="6" fill="#f3d5b5" stroke="#92400e" stroke-width="3"/>
          <rect x="394" y="102" width="52" height="16" rx="4" fill="#ffffff" stroke="#b45309" stroke-width="1.5"/>
          <text x="420" y="114" text-anchor="middle" font-size="10" font-weight="800" fill="#78350f">3-A 1番</text>
          <circle cx="458" cy="214" r="6" fill="#92400e"/>

          <!-- 中央ロッカー（3桁ダイヤル錠：ホットスポット） -->
          <g class="ose-spot" data-spot="lockerLock">
            <rect x="490" y="82" width="116" height="264" rx="6" fill="${lockerOpen ? '#fef3c7' : '#ede9fe'}" stroke="#6d28d9" stroke-width="4"/>
            <rect x="512" y="100" width="72" height="20" rx="5" fill="#7c3aed"/>
            <text x="548" y="114" text-anchor="middle" font-size="11" font-weight="900" fill="#ffffff">3-A 謎研</text>
            ${lockerOpen ? `
              <text x="548" y="198" text-anchor="middle" font-size="26">📂</text>
              <text x="548" y="232" text-anchor="middle" font-size="13" font-weight="900" fill="#16a34a">解除済み！</text>
              <text x="548" y="254" text-anchor="middle" font-size="11" font-weight="700" fill="#78716c">番号：356</text>
            ` : `
              <rect x="518" y="182" width="60" height="58" rx="10" fill="#4c1d95" stroke="#c4b5fd" stroke-width="2.5"/>
              <text x="548" y="208" text-anchor="middle" font-size="18" font-weight="900" fill="#fde047">🔒</text>
              <text x="548" y="229" text-anchor="middle" font-size="12" font-weight="900" fill="#ffffff">3桁錠</text>
              <text x="548" y="276" text-anchor="middle" font-size="12" font-weight="800" fill="#5b21b6">タップで入力</text>
            `}
          </g>

          <!-- 右ロッカー（通常） -->
          <rect x="620" y="82" width="110" height="264" rx="6" fill="#f3d5b5" stroke="#92400e" stroke-width="3"/>
          <rect x="649" y="102" width="52" height="16" rx="4" fill="#ffffff" stroke="#b45309" stroke-width="1.5"/>
          <text x="675" y="114" text-anchor="middle" font-size="10" font-weight="800" fill="#78350f">3-A 3番</text>
          <circle cx="712" cy="214" r="6" fill="#92400e"/>

          <!-- エリアラベル -->
          <rect x="16" y="14" width="166" height="30" rx="15" fill="rgba(255,255,255,0.88)" stroke="#fdba74" stroke-width="2"/>
          <text x="99" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="#9a3412">② 後ろのロッカー</text>
        </svg>
      `;
    }

    if (room === 'window') {
      const beakerDone = state.solved[3];
      const speakerDone = state.solved[6];
      const bSvg = state.beakers.map((bId, idx) => {
        const b = BEAKERS_META[bId];
        const bx = 468 + idx * 66;
        return `
          <g>
            <rect x="${bx}" y="246" width="44" height="58" rx="6" fill="rgba(255,255,255,0.88)" stroke="#57534e" stroke-width="3"/>
            <rect x="${bx + 3}" y="266" width="38" height="35" rx="3" fill="${b.liquid}"/>
            <text x="${bx + 22}" y="290" text-anchor="middle" font-size="13" font-weight="900" fill="#ffffff">${b.label}</text>
          </g>
        `;
      }).join('');

      return `
        <svg class="ose-scene-svg" viewBox="0 0 800 460" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="窓際と理科棚">
          <defs>
            <linearGradient id="oseSunsetSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ef4444"/>
              <stop offset="35%" stop-color="#f97316"/>
              <stop offset="68%" stop-color="#fde047"/>
              <stop offset="100%" stop-color="#3b82f6"/>
            </linearGradient>
          </defs>

          <rect width="800" height="350" fill="#ffedd5"/>
          <rect y="350" width="800" height="110" fill="#c26b25"/>

          <!-- 大きな夕焼け窓（ホットスポット） -->
          <g class="ose-spot" data-spot="sunsetWindow">
            <rect x="46" y="64" width="340" height="234" rx="8" fill="url(#oseSunsetSky)" stroke="#92400e" stroke-width="10"/>
            <!-- 夕日と雲 -->
            <circle cx="216" cy="212" r="40" fill="#fef08a" opacity="0.92"/>
            <ellipse cx="130" cy="126" rx="44" ry="12" fill="#fed7aa" opacity="0.7"/>
            <ellipse cx="298" cy="148" rx="52" ry="13" fill="#ffedd5" opacity="0.65"/>
            <!-- 窓枠の桟 -->
            <line x1="216" y1="64" x2="216" y2="298" stroke="#92400e" stroke-width="7"/>
            <line x1="46" y1="180" x2="386" y2="180" stroke="#92400e" stroke-width="6"/>
            <rect x="38" y="294" width="356" height="14" rx="4" fill="#b45309"/>
          </g>

          <!-- 放送室スピーカー（ホットスポット） -->
          <g class="ose-spot" data-spot="speaker">
            <rect x="456" y="54" width="286" height="106" rx="14" fill="${speakerDone ? '#dcfce7' : '#f5f3ff'}" stroke="${speakerDone ? '#16a34a' : '#7c3aed'}" stroke-width="4"/>
            <!-- スピーカーメッシュ -->
            <rect x="472" y="70" width="96" height="74" rx="8" fill="#475569"/>
            <circle cx="520" cy="107" r="24" fill="#334155" stroke="#94a3b8" stroke-width="3"/>
            <circle cx="520" cy="107" r="8" fill="#cbd5e1"/>
            <!-- 音階パネル -->
            <rect x="582" y="72" width="144" height="70" rx="8" fill="#ffffff" stroke="#c4b5fd" stroke-width="2"/>
            <text x="654" y="96" text-anchor="middle" font-size="13" font-weight="900" fill="${speakerDone ? '#15803d' : '#5b21b6'}">${speakerDone ? '🎵 チャイム解除済' : '🎹 放送スピーカー'}</text>
            <text x="654" y="118" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">${speakerDone ? 'マスターカード取得済' : 'ドレミ鍵盤をタップ'}</text>
          </g>

          <!-- 理科実験机＆ビーカー棚（ホットスポット） -->
          <g class="ose-spot" data-spot="beakers">
            <rect x="444" y="196" width="310" height="168" rx="10" fill="#fffbeb" stroke="#b45309" stroke-width="5"/>
            <rect x="444" y="196" width="310" height="32" rx="6" fill="#fb923c"/>
            <text x="599" y="217" text-anchor="middle" font-size="13" font-weight="900" fill="#ffffff">🧪 理科棚のビーカー${beakerDone ? '（解除済・赤=7）' : '（並べ替え）'}</text>
            <!-- 4色ビーカー -->
            ${bSvg}
            <!-- 棚の下段 -->
            <rect x="456" y="314" width="286" height="36" rx="6" fill="${beakerDone ? '#dcfce7' : '#fed7aa'}" stroke="#d97706" stroke-width="2"/>
            <text x="599" y="337" text-anchor="middle" font-size="12" font-weight="800" fill="${beakerDone ? '#166534' : '#9a3412'}">${beakerDone ? '✨ 隠し引き出し開放済！【赤＝7】' : '🔒 隠し引き出し（ビーカーを正しく並べよ）'}</text>
          </g>

          <!-- エリアラベル -->
          <rect x="16" y="14" width="166" height="30" rx="15" fill="rgba(255,255,255,0.88)" stroke="#fdba74" stroke-width="2"/>
          <text x="99" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="#9a3412">③ 窓際と理科棚</text>
        </svg>
      `;
    }

    // room === 'door'
    const cardOk = state.flags.cardScanned;
    return `
      <svg class="ose-scene-svg" viewBox="0 0 800 460" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="出口の施錠ドア">
        <rect width="800" height="350" fill="#fef3c7"/>
        <rect y="350" width="800" height="110" fill="#b45309"/>

        <!-- 先輩からの挑戦状ポスター（ホットスポット） -->
        <g class="ose-spot" data-spot="poster">
          <rect x="52" y="96" width="164" height="202" rx="10" fill="#fffbeb" stroke="#8b5cf6" stroke-width="4"/>
          <rect x="66" y="110" width="136" height="28" rx="6" fill="#8b5cf6"/>
          <text x="134" y="129" text-anchor="middle" font-size="13" font-weight="900" fill="#ffffff">📜 先輩の挑戦状</text>
          <text x="134" y="164" text-anchor="middle" font-size="12" font-weight="800" fill="#4c1d95">旧校舎の</text>
          <text x="134" y="184" text-anchor="middle" font-size="14" font-weight="900" fill="#ea580c">7つの暗号を解け！</text>
          <text x="134" y="216" text-anchor="middle" font-size="11" font-weight="700" fill="#57534e">最後の4桁は</text>
          <text x="134" y="236" text-anchor="middle" font-size="12" font-weight="900" fill="#ef4444">赤・<tspan fill="#3b82f6">青</tspan>・<tspan fill="#ca8a04">黄</tspan>・<tspan fill="#16a34a">緑</tspan></text>
          <text x="134" y="274" text-anchor="middle" font-size="11" font-weight="800" fill="#7c3aed">タップで詳しく読む</text>
        </g>

        <!-- 昇降口ドア（ホットスポット） -->
        <g class="ose-spot" data-spot="exitDoor">
          <rect x="256" y="54" width="260" height="306" rx="10" fill="#92400e" stroke="#451a03" stroke-width="6"/>
          <rect x="276" y="74" width="220" height="124" rx="6" fill="#fdba74" stroke="#78350f" stroke-width="4"/>
          <line x1="386" y1="74" x2="386" y2="198" stroke="#78350f" stroke-width="4"/>
          <line x1="276" y1="136" x2="496" y2="136" stroke="#78350f" stroke-width="4"/>
          <!-- ドアプレート -->
          <rect x="316" y="216" width="140" height="36" rx="8" fill="#fef3c7" stroke="#78350f" stroke-width="2.5"/>
          <text x="386" y="240" text-anchor="middle" font-size="15" font-weight="900" fill="#78350f">昇降口 出口</text>
          <!-- 取っ手 -->
          <rect x="472" y="256" width="16" height="58" rx="6" fill="#fbbf24" stroke="#78350f" stroke-width="2.5"/>
          <text x="386" y="334" text-anchor="middle" font-size="13" font-weight="800" fill="#fde68a">🔒 マスターキーで施錠中</text>
        </g>

        <!-- マスターロック解除パネル（ホットスポット） -->
        <g class="ose-spot" data-spot="doorPanel">
          <rect x="556" y="114" width="194" height="202" rx="16" fill="#ffffff" stroke="#7c3aed" stroke-width="5"/>
          <rect x="572" y="130" width="162" height="44" rx="8" fill="#3b0764"/>
          <text x="653" y="157" text-anchor="middle" font-size="15" font-weight="900" fill="#fde047">🔐 MASTER LOCK</text>
          <!-- カードリーダー状態 -->
          <rect x="576" y="186" width="154" height="34" rx="8" fill="${cardOk ? '#dcfce7' : '#fef2f2'}" stroke="${cardOk ? '#16a34a' : '#f87171'}" stroke-width="2"/>
          <text x="653" y="208" text-anchor="middle" font-size="12" font-weight="900" fill="${cardOk ? '#15803d' : '#b91c1c'}">${cardOk ? '✅ カード認証OK' : '💳 カード未認証'}</text>
          <!-- 4色インジケータ -->
          <circle cx="598" cy="248" r="13" fill="#ef4444"/>
          <circle cx="634" cy="248" r="13" fill="#3b82f6"/>
          <circle cx="670" cy="248" r="13" fill="#eab308"/>
          <circle cx="706" cy="248" r="13" fill="#22c55e"/>
          <text x="653" y="294" text-anchor="middle" font-size="13" font-weight="900" fill="#6d28d9">タップして解除！</text>
        </g>

        <!-- エリアラベル -->
        <rect x="16" y="14" width="152" height="30" rx="15" fill="rgba(255,255,255,0.88)" stroke="#fdba74" stroke-width="2"/>
        <text x="92" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="#9a3412">④ 昇降口ドア</text>
      </svg>
    `;
  }

  // ===== モーダル描画 =====
  function renderModal() {
    if (!state.modal) return '';
    const m = state.modal;

    if (m.type === 'timetable') {
      return `
        <div class="ose-modal-backdrop" data-close-modal="1">
          <div class="ose-modal">
            <div class="ose-modal-head">
              <div class="ose-modal-title">📅 3年A組 時間割表</div>
              <button class="ose-close-btn" data-close-modal="1">✕</button>
            </div>
            <p style="font-size:13px; margin:0 0 8px; color:#57534e;">今日の時間割が貼られている。何時間目にどの教科があるかよく見よう！</p>
            <table class="ose-timetable">
              <thead><tr><th>時限</th><th>教科</th></tr></thead>
              <tbody>
                <tr><td>1限</td><td>国語</td></tr>
                <tr><td>2限</td><td>英語</td></tr>
                <tr><td style="background:#fef3c7;color:#b45309;">3限</td><td style="background:#fef3c7;color:#b45309;">数学</td></tr>
                <tr><td>4限</td><td>社会</td></tr>
                <tr><td style="background:#fef3c7;color:#b45309;">5限</td><td style="background:#fef3c7;color:#b45309;">理科</td></tr>
                <tr><td style="background:#fef3c7;color:#b45309;">6限</td><td style="background:#fef3c7;color:#b45309;">音楽</td></tr>
              </tbody>
            </table>
            <div class="ose-btn-row">
              <button class="ose-btn-secondary" data-close-modal="1">閉じる</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'board') {
      return `
        <div class="ose-modal-backdrop" data-close-modal="1">
          <div class="ose-modal">
            <div class="ose-modal-head">
              <div class="ose-modal-title">📌 学級掲示板</div>
              <button class="ose-close-btn" data-close-modal="1">✕</button>
            </div>
            <div class="ose-hint-box">
              <strong>📻 放送部からのお知らせ</strong><br>
              窓際の放送スピーカーに音階パネルを設置しました！<br>
              音階の対応：<strong>ド＝C / レ＝D / ミ＝E / ファ＝F / ソ＝G / ラ＝A / シ＝B / 高いド＝C+</strong>
            </div>
            <div class="ose-note-item">
              <span>🗝️</span>
              <span><strong>謎解き研・先輩より：</strong>「まずは黒板をキレイにするところから始めよう！ロッカーの鍵が開けば一気に進むぞ！」</span>
            </div>
            <div class="ose-btn-row">
              <button class="ose-btn-secondary" data-close-modal="1">閉じる</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'poster') {
      return `
        <div class="ose-modal-backdrop" data-close-modal="1">
          <div class="ose-modal">
            <div class="ose-modal-head">
              <div class="ose-modal-title">📜 先輩からの挑戦状</div>
              <button class="ose-close-btn" data-close-modal="1">✕</button>
            </div>
            <div class="ose-story-box" style="margin:0;">
              <strong>『放課後の旧校舎・脱出チャレンジへようこそ！』</strong><br><br>
              卒業前に、みんなの思い出として教室に<strong>7つの連動暗号</strong>を仕掛けておいたよ！<br>
              最後の昇降口ドアを開くには<strong>「マスターカード」</strong>と、教室のあちこちに隠された<strong>4色の数字（赤・青・黄・緑）</strong>が必要だ。<br><br>
              夕暮れが暮れる前に、キミのひらめきで脱出してみせてくれ！
            </div>
            <div class="ose-btn-row">
              <button class="ose-btn-secondary" data-close-modal="1">閉じる</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'locker') {
      return `
        <div class="ose-modal-backdrop" data-close-modal="1">
          <div class="ose-modal">
            <div class="ose-modal-head">
              <div class="ose-modal-title">🔢 3-A 謎研ロッカー（3桁ダイヤル）</div>
              <button class="ose-close-btn" data-close-modal="1">✕</button>
            </div>
            <p style="font-size:13px; text-align:center; margin:0; color:#57534e;">
              黒板の暗号と時間割から導いた <strong>3桁の数字</strong> を入力しよう！
            </p>
            <div class="ose-dial-row">
              ${state.lockerDial.map((n, i) => `
                <div class="ose-dial-col">
                  <button class="ose-dial-btn" data-locker-delta="1" data-dial-idx="${i}">▲</button>
                  <div class="ose-dial-num">${n}</div>
                  <button class="ose-dial-btn" data-locker-delta="-1" data-dial-idx="${i}">▼</button>
                </div>
              `).join('')}
            </div>
            ${m.error ? `<p style="text-align:center;color:#dc2626;font-weight:800;font-size:13px;margin:4px 0;">${m.error}</p>` : ''}
            <div class="ose-btn-row">
              <button class="ose-btn-primary" data-check-locker="1">🔓 ダイヤルを解除する</button>
              <button class="ose-btn-secondary" data-close-modal="1">閉じる</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'beakers') {
      return `
        <div class="ose-modal-backdrop" data-close-modal="1">
          <div class="ose-modal">
            <div class="ose-modal-head">
              <div class="ose-modal-title">🧪 理科棚のビーカー並べ替え</div>
              <button class="ose-close-btn" data-close-modal="1">✕</button>
            </div>
            <p style="font-size:13px; margin:0 0 8px; color:#57534e;">
              ビーカーを<strong>2つタップ</strong>すると場所を入れ替えられるよ！<br>
              ${state.inventory.includes('scienceMemo')
                ? '<strong style="color:#b45309;">📄 メモ：「夕焼けの空から海へ：左から 赤 → 橙 → 黄 → 青」</strong>'
                : '窓の外の夕焼けのグラデーション（空から海へ）か、ロッカーの中のメモをヒントにしよう！'}
            </p>
            <div class="ose-beaker-row">
              ${state.beakers.map((bId, idx) => {
                const b = BEAKERS_META[bId];
                const picked = state.pickedBeakerIdx === idx;
                return `
                  <button class="ose-beaker-card ${picked ? 'picked' : ''}" data-beaker-idx="${idx}">
                    <div class="ose-beaker-glass">
                      <div class="ose-beaker-liquid" style="background:${b.liquid};"></div>
                    </div>
                    <span style="font-weight:900;font-size:14px;color:${b.border};">${b.label}</span>
                  </button>
                `;
              }).join('')}
            </div>
            <div class="ose-btn-row">
              <button class="ose-btn-secondary" data-close-modal="1">閉じる</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'speaker') {
      return `
        <div class="ose-modal-backdrop" data-close-modal="1">
          <div class="ose-modal">
            <div class="ose-modal-head">
              <div class="ose-modal-title">🎹 放送室スピーカー・音階パネル</div>
              <button class="ose-close-btn" data-close-modal="1">✕</button>
            </div>
            <p style="font-size:13px; margin:0 0 8px; color:#57534e;">
              4音の合言葉メロディを弾こう！<br>
              ${state.inventory.includes('musicMemo')
                ? '<strong style="color:#6d28d9;">🎵 楽譜メモ：「C(ド) → E(ミ) → G(ソ) → C+(高いド)」</strong>'
                : '教卓の引き出しに楽譜メモが隠されているかも…？'}
            </p>
            <div class="ose-seq-slots">
              ${[0, 1, 2, 3].map((i) => {
                const kId = state.pianoInput[i];
                const kObj = PIANO_KEYS.find((k) => k.id === kId);
                return `<div class="ose-seq-slot ${kObj ? 'filled' : ''}">${kObj ? kObj.note : '？'}</div>`;
              }).join('')}
            </div>
            <div class="ose-piano-wrap">
              ${PIANO_KEYS.map((k) => `
                <button class="ose-piano-key" data-piano-key="${k.id}">
                  <span class="ose-piano-note">${k.note}</span>
                  <span class="ose-piano-ja">${k.ja}</span>
                </button>
              `).join('')}
            </div>
            ${m.error ? `<p style="text-align:center;color:#dc2626;font-weight:800;font-size:13px;margin:4px 0;">${m.error}</p>` : ''}
            <div class="ose-btn-row">
              <button class="ose-btn-secondary" data-piano-reset="1">🔄 やり直す</button>
              <button class="ose-btn-secondary" data-close-modal="1">閉じる</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'master') {
      const colors = [
        { label: '赤', bg: '#ef4444' },
        { label: '青', bg: '#3b82f6' },
        { label: '黄', bg: '#ca8a04' },
        { label: '緑', bg: '#16a34a' },
      ];
      const hasCard = state.inventory.includes('masterCard');
      return `
        <div class="ose-modal-backdrop" data-close-modal="1">
          <div class="ose-modal">
            <div class="ose-modal-head">
              <div class="ose-modal-title">🔐 昇降口マスターロック解除</div>
              <button class="ose-close-btn" data-close-modal="1">✕</button>
            </div>
            <div style="text-align:center;margin-bottom:10px;">
              ${state.flags.cardScanned ? `
                <span class="ose-pill" style="background:#dcfce7;color:#15803d;border-color:#86efac;">✅ マスターカード認証済み</span>
              ` : hasCard ? `
                <button class="ose-btn-primary ose-btn-orange" data-scan-card="1">💳 マスターカードをスキャンする</button>
              ` : `
                <span class="ose-pill" style="background:#fee2e2;color:#b91c1c;border-color:#fca5a5;">💳 マスターカードがまだ見つかっていません</span>
              `}
            </div>
            <p style="font-size:13px; text-align:center; margin:0; color:#57534e;">
              4色の暗号数字（赤・青・黄・緑）を合わせてロック解除！
            </p>
            <div class="ose-dial-row">
              ${state.masterDial.map((n, i) => `
                <div class="ose-dial-col">
                  <span class="ose-dial-tag" style="background:${colors[i].bg};">${colors[i].label}</span>
                  <button class="ose-dial-btn" data-master-delta="1" data-dial-idx="${i}">▲</button>
                  <div class="ose-dial-num">${n}</div>
                  <button class="ose-dial-btn" data-master-delta="-1" data-dial-idx="${i}">▼</button>
                </div>
              `).join('')}
            </div>
            ${m.error ? `<p style="text-align:center;color:#dc2626;font-weight:800;font-size:13px;margin:4px 0;">${m.error}</p>` : ''}
            <div class="ose-btn-row">
              <button class="ose-btn-primary" data-check-master="1">🚪 ロック解除して脱出！</button>
              <button class="ose-btn-secondary" data-close-modal="1">閉じる</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'hint') {
      const pid = getNextPuzzleId();
      const h = HINTS_DATA[pid];
      const unlocked = state.hintLevelMap[pid] || 0;
      return `
        <div class="ose-modal-backdrop" data-close-modal="1">
          <div class="ose-modal">
            <div class="ose-modal-head">
              <div class="ose-modal-title">💡 やさしい3段階ヒント</div>
              <button class="ose-close-btn" data-close-modal="1">✕</button>
            </div>
            <p style="font-size:13px; font-weight:800; color:#6d28d9; margin:0 0 10px;">
              現在のターゲット：${h.title}（進捗 ${getSolvedCount()}/7）
            </p>
            ${[0, 1, 2].map((lvl) => {
              if (lvl < unlocked) {
                return `<div class="ose-hint-box"><strong>ヒント${lvl + 1}</strong><br>${h.steps[lvl]}</div>`;
              }
              if (lvl === unlocked) {
                const labels = ['ヒント1：どこを調べる？を開く', 'ヒント2：考え方のコツを開く', 'ヒント3：答えの導き方を開く'];
                return `
                  <div style="margin-bottom:8px;">
                    <button class="ose-btn-primary ose-btn-orange" style="width:100%;font-size:13px;padding:9px;" data-open-hint="${pid}">
                      💡 ${labels[lvl]}
                    </button>
                  </div>
                `;
              }
              return `<div class="ose-hint-box" style="opacity:0.45;background:#f5f5f4;border-color:#d6d3d1;">🔒 ヒント${lvl + 1}（前のヒントを開くと解放）</div>`;
            }).join('')}
            <p style="font-size:11px;color:#78716c;margin:8px 0 0;text-align:center;">
              ※ヒント使用回数：${state.hintsUsed}回（0回クリアでノーヒントボーナス +1500pt！）
            </p>
            <div class="ose-btn-row">
              <button class="ose-btn-secondary" data-close-modal="1">探索に戻る</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'notes') {
      return `
        <div class="ose-modal-backdrop" data-close-modal="1">
          <div class="ose-modal">
            <div class="ose-modal-head">
              <div class="ose-modal-title">📓 探偵ノート（発見した手がかり）</div>
              <button class="ose-close-btn" data-close-modal="1">✕</button>
            </div>
            ${state.notes.map((txt, idx) => `
              <div class="ose-note-item">
                <span>${idx === 0 ? '📜' : '✨'}</span>
                <span>${txt}</span>
              </div>
            `).join('')}
            <div class="ose-btn-row">
              <button class="ose-btn-secondary" data-close-modal="1">閉じる</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'inspect' && m.itemId) {
      const it = ITEMS_DB[m.itemId];
      return `
        <div class="ose-modal-backdrop" data-close-modal="1">
          <div class="ose-modal">
            <div class="ose-modal-head">
              <div class="ose-modal-title">${it.emoji} ${it.name}</div>
              <button class="ose-close-btn" data-close-modal="1">✕</button>
            </div>
            <div class="ose-story-box" style="margin:0;font-size:14px;">
              ${it.desc}
            </div>
            <div class="ose-btn-row">
              <button class="ose-btn-secondary" data-close-modal="1">閉じる</button>
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }

  // ===== タイトル＆クリア画面 =====
  function renderOverlayScreen() {
    if (state.screen === 'title') {
      const best = ctx?.score?.getBest?.(meta.id) || 0;
      return `
        <div class="ose-full-screen">
          <div class="ose-card">
            <div class="ose-title-badge">🌅 青春学校ミステリー・全7つの連動暗号</div>
            <div style="font-size:46px;line-height:1;">🗝️🏫🌇</div>
            <h1 class="ose-title-h1">放課後の旧校舎・謎解き脱出</h1>
            <p style="font-size:13px;color:#6d28d9;font-weight:700;margin:0;">夕暮れの教室に隠された7つの暗号を解き明かせ！</p>
            <div class="ose-story-box">
              放課後のチャイムが鳴り響く旧校舎・3年A組。<br>
              謎解き研の先輩が卒業前に残した<strong>『7つの暗号チャレンジ』</strong>に挑戦中、なんと昇降口のドアがロックされてしまった！<br><br>
              黒板、ロッカー、理科棚、放送スピーカー…4つのエリアを探索し、アイテムとひらめきで夕暮れの旧校舎から脱出しよう！
            </div>
            ${best > 0 ? `<div style="margin-bottom:10px;"><span class="ose-pill purple">🏆 今月のベストスコア：${best.toLocaleString()} pt</span></div>` : ''}
            <div class="ose-btn-row">
              <button class="ose-btn-primary" data-start-game="1" style="padding:13px 30px;font-size:16px;">🔎 探索をスタートする</button>
            </div>
            <p style="font-size:11px;color:#78716c;margin:12px 0 0;">
              💡 詰まっても安心の「3段階ヒント」＆自動記録「探偵ノート」つき！
            </p>
          </div>
        </div>
      `;
    }

    if (state.screen === 'clear' && state.result) {
      const r = state.result;
      return `
        <div class="ose-full-screen">
          <div class="ose-card">
            <div class="ose-title-badge">🎉 夕暮れの旧校舎から脱出成功！</div>
            <div style="margin:6px 0;">
              <div class="ose-rank-badge ${r.rank}">${r.rank}</div>
            </div>
            <h1 class="ose-title-h1" style="margin-bottom:4px;">${r.title}</h1>
            <p style="font-size:13px;color:#57534e;margin:0 0 8px;">
              ガチャン！重いロックが外れ、オレンジ色の夕焼けが広がる校庭へ飛び出した！<br>
              「見事クリアだな！」先輩の笑顔のメモがポケットで光っていた。
            </p>
            ${r.isNewRecord ? `<div style="margin-bottom:8px;"><span class="ose-pill" style="background:#fef08a;color:#854d0e;border-color:#facc15;">🎊 今月のハイスコア更新！</span></div>` : ''}
            <div class="ose-score-grid">
              <div class="ose-score-cell">
                <div class="ose-score-label">総合スコア</div>
                <div class="ose-score-val" style="color:#6d28d9;">${r.totalScore.toLocaleString()} pt</div>
              </div>
              <div class="ose-score-cell">
                <div class="ose-score-label">クリアタイム</div>
                <div class="ose-score-val">⏱️ ${formatTime(state.elapsedSec)}</div>
              </div>
              <div class="ose-score-cell">
                <div class="ose-score-label">ヒント使用回数</div>
                <div class="ose-score-val">💡 ${state.hintsUsed}回（+${r.hintBonus}pt）</div>
              </div>
              <div class="ose-score-cell">
                <div class="ose-score-label">今月のベスト</div>
                <div class="ose-score-val">🏆 ${Number(r.best).toLocaleString()} pt</div>
              </div>
            </div>
            <div class="ose-btn-row">
              <button class="ose-btn-primary ose-btn-orange" data-copy-result="1">
                ${state.shareCopied ? '✅ コピーしました！' : '📋 Discordに結果をコピー'}
              </button>
              <button class="ose-btn-primary" data-start-game="1">🔄 もういちど挑戦</button>
              <button class="ose-btn-secondary" data-exit-game="1">🏠 ポータルへ</button>
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }

  // ===== 全体レンダリング =====
  function render() {
    if (destroyed) return;
    const solvedCount = getSolvedCount();

    root.innerHTML = `
      <div class="ose-header">
        <div class="ose-brand">
          <span>🗝️</span>
          <span>放課後の旧校舎</span>
        </div>
        <div class="ose-stats">
          <span class="ose-pill purple">🧩 謎 ${solvedCount}/7</span>
          <span class="ose-pill">⏱️ <span data-ose-timer>${formatTime(state.elapsedSec)}</span></span>
          <button class="ose-btn-sm note" data-open-notes="1">📓 ノート</button>
          <button class="ose-btn-sm hint" data-open-hint-modal="1">💡 ヒント</button>
        </div>
      </div>

      <div class="ose-tabs">
        ${ROOMS.map((r, i) => `
          <button class="ose-tab ${i === state.roomIndex ? 'active' : ''}" data-room-tab="${i}">
            <span>${r.emoji}</span>
            <span>${r.short}</span>
          </button>
        `).join('')}
      </div>

      <div class="ose-stage-wrap">
        <button class="ose-nav-arrow left" data-nav-room="-1" aria-label="左のエリアへ">◀</button>
        <div class="ose-scene-frame">
          ${renderSceneSvg()}
        </div>
        <button class="ose-nav-arrow right" data-nav-room="1" aria-label="右のエリアへ">▶</button>
      </div>

      <div class="ose-msg-bar">
        <span class="ose-msg-icon">${state.messageIcon}</span>
        <span class="ose-msg-text">${state.message}</span>
      </div>

      <div class="ose-inv-bar">
        <span class="ose-inv-label">🎒 もちもの</span>
        ${state.inventory.length === 0 ? `
          <span class="ose-inv-empty">まだアイテムを持っていません（怪しい場所をタップして探そう）</span>
        ` : state.inventory.map((id) => {
          const it = ITEMS_DB[id];
          const isSel = state.selectedItem === id;
          return `
            <button class="ose-item-chip ${isSel ? 'selected' : ''}" data-select-item="${id}">
              <span>${it.emoji}</span>
              <span>${it.name}</span>
              ${isSel ? '<span class="ose-item-badge">使用中</span>' : ''}
            </button>
          `;
        }).join('')}
        ${state.selectedItem ? `
          <button class="ose-btn-sm ose-item-inspect" data-inspect-item="${state.selectedItem}">🔍 詳しく見る</button>
        ` : ''}
      </div>

      <div class="ose-toast ${state.toastText ? 'show' : ''}" aria-live="polite">${state.toastText}</div>
      ${renderModal()}
      ${renderOverlayScreen()}
    `;
  }

  // ===== イベント委譲 =====
  function onRootClick(e) {
    const target = e.target.closest('[data-start-game],[data-exit-game],[data-copy-result],[data-room-tab],[data-nav-room],[data-spot],[data-select-item],[data-inspect-item],[data-open-notes],[data-open-hint-modal],[data-open-hint],[data-close-modal],[data-locker-delta],[data-check-locker],[data-beaker-idx],[data-piano-key],[data-piano-reset],[data-scan-card],[data-master-delta],[data-check-master]');
    if (!target) return;

    if (target.dataset.startGame) {
      startGame();
      return;
    }
    if (target.dataset.exitGame) {
      playSfx('click');
      ctx?.onExit?.();
      return;
    }
    if (target.dataset.copyResult) {
      const r = state.result;
      if (!r) return;
      playSfx('click');
      Promise.resolve(ctx?.share?.copyResult?.({
        gameTitle: meta.title,
        scoreText: `${r.totalScore.toLocaleString()}pt（タイム ${formatTime(state.elapsedSec)}）`,
        rank: `${r.rank}ランク｜${r.title}`,
        extra: `ヒント使用：${state.hintsUsed}回 / 7つの暗号を完全突破！`,
      })).then(() => {
        if (destroyed) return;
        state.shareCopied = true;
        render();
      }).catch(() => {});
      return;
    }
    if (target.dataset.closeModal) {
      // 背景クリック時はモーダル本体内クリックを除外
      if (target.classList.contains('ose-modal-backdrop') && e.target !== target) return;
      playSfx('click');
      state.modal = null;
      render();
      return;
    }
    if (target.dataset.roomTab !== undefined) {
      const idx = Number(target.dataset.roomTab);
      if (idx !== state.roomIndex) {
        playSfx('move');
        state.roomIndex = idx;
        setMsg(`${ROOMS[idx].name} に移動した。`, ROOMS[idx].emoji);
        render();
      }
      return;
    }
    if (target.dataset.navRoom !== undefined) {
      moveRoom(Number(target.dataset.navRoom));
      return;
    }
    if (target.dataset.spot) {
      handleSpot(target.dataset.spot);
      return;
    }
    if (target.dataset.selectItem) {
      const id = target.dataset.selectItem;
      playSfx('click');
      if (state.selectedItem === id) {
        state.selectedItem = null;
        setMsg(`「${ITEMS_DB[id].name}」の選択を解除した。`, '🎒');
      } else {
        state.selectedItem = id;
        setMsg(`「${ITEMS_DB[id].emoji} ${ITEMS_DB[id].name}」を選択中！使いたい場所をタップしよう。`, ITEMS_DB[id].emoji);
      }
      render();
      return;
    }
    if (target.dataset.inspectItem) {
      playSfx('click');
      state.modal = { type: 'inspect', itemId: target.dataset.inspectItem };
      render();
      return;
    }
    if (target.dataset.openNotes) {
      playSfx('click');
      state.modal = { type: 'notes' };
      render();
      return;
    }
    if (target.dataset.openHintModal) {
      playSfx('click');
      state.modal = { type: 'hint' };
      render();
      return;
    }
    if (target.dataset.openHint) {
      const pid = Number(target.dataset.openHint);
      const cur = state.hintLevelMap[pid] || 0;
      if (cur < 3) {
        state.hintLevelMap[pid] = cur + 1;
        state.hintsUsed += 1;
        playSfx('click');
        render();
      }
      return;
    }

    // ロッカー3桁ダイヤル
    if (target.dataset.lockerDelta !== undefined) {
      const idx = Number(target.dataset.dialIdx);
      const d = Number(target.dataset.lockerDelta);
      state.lockerDial[idx] = (state.lockerDial[idx] + d + 10) % 10;
      if (state.modal) state.modal.error = '';
      playSfx('click');
      render();
      return;
    }
    if (target.dataset.checkLocker) {
      const code = state.lockerDial.join('');
      if (code === '356') {
        addItem('scienceMemo');
        addItem('driver');
        state.modal = null;
        markSolved(2, 'ロッカーが開いた！');
        addNote('理科室のメモ：ビーカーを左から「赤 → 橙 → 黄 → 青」に並べよ');
        setMsg('カチッ！3-A謎研ロッカーが開いた！「📄 理科室のメモ」と「🪛 プラスドライバー」を入手！', '🎉');
        render();
      } else {
        playSfx('wrong');
        state.modal.error = '開かない…！黒板の「数・理・音」と時間割をもういちど見直そう。';
        render();
      }
      return;
    }

    // ビーカー並べ替えパズル
    if (target.dataset.beakerIdx !== undefined) {
      const idx = Number(target.dataset.beakerIdx);
      playSfx('click');
      if (state.pickedBeakerIdx === null) {
        state.pickedBeakerIdx = idx;
        render();
        return;
      }
      if (state.pickedBeakerIdx === idx) {
        state.pickedBeakerIdx = null;
        render();
        return;
      }
      // 入れ替え
      const tmp = state.beakers[state.pickedBeakerIdx];
      state.beakers[state.pickedBeakerIdx] = state.beakers[idx];
      state.beakers[idx] = tmp;
      state.pickedBeakerIdx = null;

      // 正解チェック：赤 → 橙 → 黄 → 青
      if (state.beakers.join(',') === 'red,orange,yellow,blue') {
        addItem('battery');
        state.modal = null;
        markSolved(3, 'ビーカー棚の隠し引き出しが開いた！');
        addNote('理科棚の暗号：【赤＝7】');
        setMsg('ガチャン！隠し引き出しが開いた！「🔋 単三電池」と暗号【赤＝7】を発見！', '🧪');
      }
      render();
      return;
    }

    // 放送スピーカー鍵盤
    if (target.dataset.pianoKey) {
      const kId = target.dataset.pianoKey;
      const kObj = PIANO_KEYS.find((k) => k.id === kId);
      if (kObj) playTone(kObj.freq);
      if (state.pianoInput.length < 4) {
        state.pianoInput.push(kId);
        if (state.modal) state.modal.error = '';
      }
      if (state.pianoInput.length === 4) {
        if (state.pianoInput.join('-') === 'C-E-G-C2') {
          addItem('masterCard');
          state.modal = null;
          markSolved(6, '放課後チャイムが鳴り響いた！');
          addNote('放送スピーカーの暗号：【緑＝9】（マスターカードの裏）');
          setMsg('キンコーン♪ 美しい和音が鳴り響き、「💳 マスターカード」を入手！裏には【緑＝9】とある！', '🎵');
        } else {
          playSfx('wrong');
          state.modal.error = '音が違うみたい…！楽譜の「C(ド) → E(ミ) → G(ソ) → C+(高ド)」を弾いてみよう。';
          state.pianoInput = [];
        }
      }
      render();
      return;
    }
    if (target.dataset.pianoReset) {
      playSfx('click');
      state.pianoInput = [];
      if (state.modal) state.modal.error = '';
      render();
      return;
    }

    // 最終マスターロック
    if (target.dataset.scanCard) {
      if (state.inventory.includes('masterCard')) {
        removeItem('masterCard');
        state.flags.cardScanned = true;
        playSfx('correct');
        if (state.modal) state.modal.error = '';
        render();
      }
      return;
    }
    if (target.dataset.masterDelta !== undefined) {
      const idx = Number(target.dataset.dialIdx);
      const d = Number(target.dataset.masterDelta);
      state.masterDial[idx] = (state.masterDial[idx] + d + 10) % 10;
      if (state.modal) state.modal.error = '';
      playSfx('click');
      render();
      return;
    }
    if (target.dataset.checkMaster) {
      if (!state.flags.cardScanned) {
        playSfx('wrong');
        state.modal.error = 'まずは「💳 マスターカード」をスキャンしよう！';
        render();
        return;
      }
      const code = state.masterDial.join('');
      if (code === '7259') {
        markSolved(7, '昇降口ドアのロック解除！');
        finishEscape();
      } else {
        playSfx('wrong');
        state.modal.error = 'ブーッ！番号が違うよ。「📓 ノート」で赤・青・黄・緑の数字を確認しよう！';
        render();
      }
      return;
    }
  }

  // PCキーボード対応（←→で部屋移動、Escでモーダル閉じ）
  function onKeyDown(e) {
    if (destroyed || !state || state.screen !== 'play') return;
    if (e.key === 'Escape' && state.modal) {
      e.preventDefault();
      state.modal = null;
      playSfx('click');
      render();
      return;
    }
    if (state.modal) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      moveRoom(-1);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      moveRoom(1);
    }
  }

  root.addEventListener('click', onRootClick);
  window.addEventListener('keydown', onKeyDown);

  state = createInitialState();
  render();

  return {
    destroy() {
      destroyed = true;
      stopTimer();
      if (toastTimerId) {
        clearTimeout(toastTimerId);
        toastTimerId = null;
      }
      root.removeEventListener('click', onRootClick);
      window.removeEventListener('keydown', onKeyDown);
      if (audioCtx) {
        try { audioCtx.close(); } catch (_) {}
        audioCtx = null;
      }
      const st = document.getElementById(STYLE_ID);
      if (st) st.remove();
      container.innerHTML = '';
    },
  };
}
