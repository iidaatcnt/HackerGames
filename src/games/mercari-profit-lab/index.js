/**
 * HackerGames 学習・実用トレーニング
 * 『メルカリせどり暗算トレーニング（利益・原価・仕入れ判断）』
 *
 * メルカリの基本ルール（販売手数料10%＋送料＋仕入れ値）に特化して、
 * 電卓なしで「利益いくら？」「いくらまで仕入れてOK？」「赤字にならない？」を
 * 感覚的にパッと計算できるようになる算数トレーニングアプリ。
 * - 4コース構成（利益＆原価計算 / 売値＆仕入れ上限の逆算 / 仕入れ＆値下げ判断 / 総合ミックス）
 * - 60秒タイムアタック（デフォルトON）＋じっくり8問練習の切替対応
 * - すべて暗算できるキリのいい数字のみランダム生成・ひっかけなし
 */

export const meta = {
  id: 'mercari-profit-lab',
  title: 'メルカリせどり暗算道場',
  subtitle: '手数料10%＋送料＋仕入れ値！損しないための利益計算＆仕入れ判断を暗算トレーニング',
  category: 'study',
  grade: ['all'],
  playTime: 'short',
  tags: ['メルカリ', 'せどり', '利益計算', '算数', 'ビジネス'],
  controls: 'タップ / 1〜4キー・Enter',
  accent: '#e11d48',
  emoji: '📦',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-mercari-profit-lab-styles';
const QUESTIONS_PER_RUN = 8;
const DURATION_SEC = 60;

const COURSES = [
  {
    id: 'profit',
    emoji: '💰',
    name: '利益＆1個原価（基本）',
    desc: '売値−手数料10%−送料−仕入れ値で利益をパッと暗算！まとめ買いの1個原価も',
    badge: '入門〜基礎',
  },
  {
    id: 'reverse',
    emoji: '🏷️',
    name: '仕入れ上限＆目標売値',
    desc: '「利益◯円残すにはいくらまで仕入れてOK？」「赤字にならない売値は？」を逆算',
    badge: '損しないコツ',
  },
  {
    id: 'judge',
    emoji: '🛒',
    name: '仕入れ＆値下げ判断',
    desc: 'お店の値札や値下げ交渉を見て「買う(黒字) / 見送る(赤字)」を即判断！',
    badge: '実戦シミュレーション',
  },
  {
    id: 'mix',
    emoji: '🏆',
    name: '総合ミックス（全範囲）',
    desc: '利益計算・逆算・仕入れ判断をランダム出題！せどり暗算力を総合チェック',
    badge: 'おすすめ',
  },
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fmtYen(n) {
  const v = Math.round(n);
  if (v >= 10000 && v % 10000 === 0) {
    return `${(v / 10000).toLocaleString()}万円`;
  }
  return `${v.toLocaleString()}円`;
}

function buildNumericChoices(correctVal, wrongVals, formatter = fmtYen) {
  const seen = new Set([formatter(correctVal)]);
  const options = [{ label: formatter(correctVal), isCorrect: true }];
  for (const w of wrongVals) {
    if (!Number.isFinite(w) || w < 0) continue;
    const label = formatter(w);
    if (seen.has(label)) continue;
    seen.add(label);
    options.push({ label, isCorrect: false });
    if (options.length === 4) break;
  }
  const fallbacks = [correctVal + 200, correctVal + 500, Math.max(100, correctVal - 200), correctVal + 1000];
  for (const fb of fallbacks) {
    if (options.length === 4) break;
    const label = formatter(fb);
    if (!seen.has(label)) {
      seen.add(label);
      options.push({ label, isCorrect: false });
    }
  }
  return shuffle(options);
}

// ============================================================
// 問題ジェネレーター（メルカリ手数料10%・暗算しやすい数字のみ）
// ============================================================

function genProfitQuestion() {
  const generators = [
    // 1. 基本の利益計算（送料あり）
    () => {
      const sell = pick([1000, 1500, 2000, 2500, 3000, 4000, 5000]);
      const fee = sell * 0.1;
      const ship = pick([200, 500]);
      const maxBuy = sell - fee - ship - 300;
      const buyOptions = [300, 500, 800, 1000, 1200, 1500, 2000, 2500].filter((b) => b <= maxBuy);
      const buy = pick(buyOptions.length ? buyOptions : [300]);
      const profit = sell - fee - ship - buy;
      return {
        tag: 'メルカリ利益計算（手数料10%）',
        prompt: `${fmtYen(buy)} で仕入れた商品が、メルカリで ${fmtYen(sell)} で売れました。\n手数料10%・送料 ${fmtYen(ship)} のとき、利益はいくら？`,
        kpiRow: [
          { k: '売値', v: fmtYen(sell) },
          { k: '手数料 (10%)', v: fmtYen(fee) },
          { k: '送料', v: fmtYen(ship) },
          { k: '仕入れ値', v: fmtYen(buy) },
        ],
        hint: '公式：利益 ＝ 売値 − 手数料(10%) − 送料 − 仕入れ値',
        explain: `${fmtYen(sell)} − 手数料${fmtYen(fee)} − 送料${fmtYen(ship)} − 仕入れ${fmtYen(buy)} ＝ 利益 ${fmtYen(profit)}`,
        choices: buildNumericChoices(profit, [profit + fee, profit + ship, Math.max(100, profit - 200), profit + 300]),
      };
    },
    // 2. 送料なし（シンプル版）
    () => {
      const sell = pick([1000, 2000, 3000, 5000, 10000]);
      const fee = sell * 0.1;
      const buyOptions = [500, 1000, 1500, 2000, 3000, 5000].filter((b) => b <= sell - fee - 200);
      const buy = pick(buyOptions.length ? buyOptions : [500]);
      const profit = sell - fee - buy;
      return {
        tag: '基本の利益計算（送料なし）',
        prompt: `${fmtYen(buy)} で仕入れて、メルカリで ${fmtYen(sell)} で売れました。\n手数料10%（送料は0円とする）のとき、利益はいくら？`,
        kpiRow: [
          { k: '売値', v: fmtYen(sell) },
          { k: '手数料 (10%)', v: fmtYen(fee) },
          { k: '仕入れ値', v: fmtYen(buy) },
          { k: '送料', v: '0円（考えない）' },
        ],
        hint: 'まずは売値の10%（手数料）を引いて、さらに仕入れ値を引こう！',
        explain: `${fmtYen(sell)} − 手数料${fmtYen(fee)} − 仕入れ${fmtYen(buy)} ＝ 利益 ${fmtYen(profit)}`,
        choices: buildNumericChoices(profit, [sell - buy, profit + 200, Math.max(100, profit - fee), profit + 500]),
      };
    },
    // 3. まとめ買いの1個あたり原価（算数・簿記の基礎）
    () => {
      const unitCost = pick([200, 300, 400, 500, 600, 800, 1000]);
      const qty = pick([4, 5, 10, 20]);
      const total = unitCost * qty;
      return {
        tag: 'まとめ買い・1個あたりの原価',
        prompt: `${qty}個セットの商品を合計 ${fmtYen(total)} で仕入れました（送料は考えない）。\n1個あたりの仕入れ原価はいくら？`,
        kpiRow: [
          { k: '仕入れ合計', v: fmtYen(total) },
          { k: '個数', v: `${qty}個` },
          { k: '1個の原価', v: '？' },
        ],
        hint: '公式：1個あたりの原価 ＝ 仕入れ合計 ÷ 個数',
        explain: `${fmtYen(total)} ÷ ${qty}個 ＝ 1個あたり ${fmtYen(unitCost)}`,
        choices: buildNumericChoices(unitCost, [unitCost * 2, unitCost * 0.5, unitCost + 100, unitCost + 200]),
      };
    },
    // 4. 仕入れ送料こみの1個あたり原価
    () => {
      const unitCost = pick([300, 400, 500, 600, 800]);
      const qty = pick([5, 10]);
      const shipIn = pick([500, 1000]);
      const itemTotal = unitCost * qty - shipIn;
      if (itemTotal <= 0) {
        // 安全フォールバック
        const t = 500 * 10;
        return {
          tag: '仕入れ送料こみ・1個原価',
          prompt: `10個を商品代 4,000円＋仕入れ送料 1,000円（合計 5,000円）で仕入れました。\n1個あたりの原価はいくら？`,
          kpiRow: [
            { k: '商品代', v: '4,000円' },
            { k: '仕入れ送料', v: '1,000円' },
            { k: '個数', v: '10個' },
          ],
          hint: '仕入れにかかった送料も原価に足してから、個数で割ろう！',
          explain: `(4,000円 + 1,000円) ÷ 10個 ＝ 1個あたり 500円`,
          choices: buildNumericChoices(500, [400, 600, 1000, 300]),
        };
      }
      return {
        tag: '仕入れ送料こみ・1個原価',
        prompt: `${qty}個を商品代 ${fmtYen(itemTotal)} ＋ 仕入れ送料 ${fmtYen(shipIn)} で仕入れました。\n送料こみの「1個あたりの原価」はいくら？`,
        kpiRow: [
          { k: '商品代', v: fmtYen(itemTotal) },
          { k: '仕入れ送料', v: fmtYen(shipIn) },
          { k: '個数', v: `${qty}個` },
        ],
        hint: '公式：1個原価 ＝ (商品代 ＋ 仕入れ送料) ÷ 個数',
        explain: `(${fmtYen(itemTotal)} ＋ ${fmtYen(shipIn)}) ÷ ${qty}個 ＝ 1個あたり ${fmtYen(unitCost)}`,
        choices: buildNumericChoices(unitCost, [itemTotal / qty, unitCost + 100, unitCost + 200, Math.max(100, unitCost - 100)]),
      };
    },
  ];
  return pick(generators)();
}

function genReverseQuestion() {
  const generators = [
    // 1. 売値と目標利益から「いくらまで仕入れてOK？」を逆算
    () => {
      const sell = pick([2000, 3000, 4000, 5000]);
      const fee = sell * 0.1;
      const ship = pick([200, 500]);
      const targetProfit = pick([500, 800, 1000]);
      const maxBuy = sell - fee - ship - targetProfit;
      return {
        tag: '逆算：仕入れ値の上限',
        prompt: `メルカリで ${fmtYen(sell)} で売れる商品（手数料10%・送料 ${fmtYen(ship)}）。\n利益を ${fmtYen(targetProfit)} 残すには、いくらまでで仕入れればいい？`,
        kpiRow: [
          { k: '見込み売値', v: fmtYen(sell) },
          { k: '手数料+送料', v: fmtYen(fee + ship) },
          { k: 'ほしい利益', v: fmtYen(targetProfit) },
          { k: '仕入れ上限', v: '？' },
        ],
        hint: '公式：仕入れ上限 ＝ 売値 − 手数料(10%) − 送料 − ほしい利益',
        explain: `${fmtYen(sell)} − 手数料${fmtYen(fee)} − 送料${fmtYen(ship)} − 利益${fmtYen(targetProfit)} ＝ ${fmtYen(maxBuy)} までOK！`,
        choices: buildNumericChoices(maxBuy, [maxBuy + fee, maxBuy + ship, Math.max(100, maxBuy - 200), maxBuy + 500]),
      };
    },
    // 2. 手数料10%で赤字にしない最低売値（キリのいい売値に必ずなるように設計）
    () => {
      const sell = pick([1000, 2000, 3000, 4000, 5000]);
      const net = sell * 0.9; // 900, 1800, 2700, 3600, 4500
      const ship = pick([200, 500]);
      const buy = net - ship;
      return {
        tag: '逆算：赤字にならない売値',
        prompt: `仕入れ値 ${fmtYen(buy)}・送料 ${fmtYen(ship)} の商品があります。\nメルカリ（手数料10%）で赤字にしない（利益0円の）売値はいくら？`,
        kpiRow: [
          { k: '仕入れ値', v: fmtYen(buy) },
          { k: '送料', v: fmtYen(ship) },
          { k: '手数料', v: '10%' },
          { k: 'トントン売値', v: '？' },
        ],
        hint: '売値の90%（売値 − 手数料10%）が「仕入れ値＋送料」と同じになればトントン！',
        explain: `仕入れ＋送料＝${fmtYen(net)}。${fmtYen(sell)}で売ると手数料${fmtYen(sell * 0.1)}を引かれて手取り${fmtYen(net)}でピッタリ！`,
        choices: buildNumericChoices(sell, [net, sell + 500, Math.max(500, sell - 500), sell + 1000]),
      };
    },
    // 3. ほしい利益を出すための出品価格（キリのいい売値になるように設計）
    () => {
      const sell = pick([2000, 3000, 4000, 5000]);
      const net = sell * 0.9; // 1800, 2700, 3600, 4500
      const ship = 200;
      const targetProfit = pick([500, 600, 1000]);
      const buy = net - ship - targetProfit;
      if (buy <= 0) {
        return {
          tag: '逆算：目標の出品価格',
          prompt: `仕入れ値 1,000円・送料 200円 の商品で、利益を 600円 出したい！\nメルカリ（手数料10%）でいくらで出品すればいい？`,
          kpiRow: [
            { k: '仕入れ+送料', v: '1,200円' },
            { k: 'ほしい利益', v: '600円' },
            { k: '手数料', v: '10%' },
            { k: '出品価格', v: '？' },
          ],
          hint: '必要な手取りは「仕入れ＋送料＋利益」。手取りが売値の90%になる金額を探そう！',
          explain: `必要手取り 1,800円。2,000円で売ると手数料200円を引かれて手取り1,800円（利益600円）！`,
          choices: buildNumericChoices(2000, [1800, 2200, 2500, 1500]),
        };
      }
      return {
        tag: '逆算：目標の出品価格',
        prompt: `仕入れ値 ${fmtYen(buy)}・送料 ${fmtYen(ship)} の商品で、利益を ${fmtYen(targetProfit)} 出したい。\nメルカリ（手数料10%）でいくらで出品すればいい？`,
        kpiRow: [
          { k: '仕入れ値', v: fmtYen(buy) },
          { k: '送料', v: fmtYen(ship) },
          { k: 'ほしい利益', v: fmtYen(targetProfit) },
          { k: '出品価格', v: '？' },
        ],
        hint: '必要な手取りは「仕入れ＋送料＋ほしい利益」。売値から10%引いてその金額になるのは？',
        explain: `必要手取りは ${fmtYen(net)}。${fmtYen(sell)} で売れば手数料 ${fmtYen(sell * 0.1)} を引いてピッタリ ${fmtYen(net)}！`,
        choices: buildNumericChoices(sell, [net, sell + 500, Math.max(500, sell - 500), sell + 1000]),
      };
    },
  ];
  return pick(generators)();
}

function genJudgeQuestion() {
  const generators = [
    // 1. 店舗での仕入れ判断（黒字か赤字か）
    () => {
      const sell = pick([2000, 3000, 4000, 5000]);
      const fee = sell * 0.1;
      const ship = pick([200, 500]);
      const breakEven = sell - fee - ship;
      const isProfitable = Math.random() < 0.5;
      const delta = pick([300, 500, 700]);
      const buy = isProfitable ? Math.max(200, breakEven - delta) : breakEven + delta;
      const profit = sell - fee - ship - buy;
      const correctLabel = isProfitable
        ? `仕入れOK！（＋${fmtYen(profit)} の黒字）`
        : `見送り！（${fmtYen(Math.abs(profit))} の赤字）`;
      const wrong1 = isProfitable
        ? `見送り！（${fmtYen(delta)} の赤字）`
        : `仕入れOK！（＋${fmtYen(delta)} の黒字）`;
      const wrong2 = `仕入れOK！（＋${fmtYen(Math.abs(sell - buy))} の黒字）`;
      const wrong3 = 'ちょうど0円（トントン）';
      return {
        tag: '現場判断：仕入れる？見送る？',
        prompt: `お店で ${fmtYen(buy)} の商品を発見！メルカリ相場は ${fmtYen(sell)}（手数料10%・送料 ${fmtYen(ship)}）。\nこれ、仕入れると黒字？赤字？`,
        kpiRow: [
          { k: 'お店の値札', v: fmtYen(buy) },
          { k: 'メルカリ相場', v: fmtYen(sell) },
          { k: '手数料+送料', v: fmtYen(fee + ship) },
        ],
        hint: 'まず「相場 − 手数料(10%) − 送料」で手取りを出して、お店の値札と比べてみよう！',
        explain: `手取りは ${fmtYen(sell)} − ${fmtYen(fee)} − ${fmtYen(ship)} ＝ ${fmtYen(breakEven)}。仕入れ ${fmtYen(buy)} を引くと ${profit >= 0 ? `＋${fmtYen(profit)} の黒字` : `${fmtYen(Math.abs(profit))} の赤字`}！`,
        choices: shuffle([
          { label: correctLabel, isCorrect: true },
          { label: wrong1, isCorrect: false },
          { label: wrong2, isCorrect: false },
          { label: wrong3, isCorrect: false },
        ]),
      };
    },
    // 2. 値下げ交渉の判断
    () => {
      const origSell = pick([2500, 3000, 4000]);
      const offerSell = origSell - pick([500, 1000]);
      const fee = offerSell * 0.1;
      const ship = 200;
      const breakEven = offerSell - fee - ship;
      const isOk = Math.random() < 0.5;
      const diff = pick([200, 400]);
      const buy = isOk ? Math.max(300, breakEven - diff) : breakEven + diff;
      const profit = offerSell - fee - ship - buy;
      const correctLabel = isOk
        ? `受けても黒字（＋${fmtYen(profit)}）`
        : `受けると赤字（−${fmtYen(Math.abs(profit))}）なので断る`;
      const wrong1 = isOk
        ? `受けると赤字（−${fmtYen(diff)}）なので断る`
        : `受けても黒字（＋${fmtYen(diff)}）`;
      const wrong2 = `受けても黒字（＋${fmtYen(Math.max(100, offerSell - buy))}）`;
      const wrong3 = 'ちょうど0円（トントン）';
      return {
        tag: '値下げ交渉の即判断',
        prompt: `${fmtYen(origSell)} で出品中（仕入れ ${fmtYen(buy)}・送料 ${fmtYen(ship)}・手数料10%）。\n「${fmtYen(offerSell)} に値下げして！」とコメントが来たら、受けるとどうなる？`,
        kpiRow: [
          { k: '値下げ後の売値', v: fmtYen(offerSell) },
          { k: '手数料 (10%)', v: fmtYen(fee) },
          { k: '送料+仕入れ', v: fmtYen(ship + buy) },
        ],
        hint: '値下げ後の売値から「手数料10%・送料・仕入れ値」を全部引いて確認しよう！',
        explain: `${fmtYen(offerSell)} − 手数料${fmtYen(fee)} − 送料${fmtYen(ship)} − 仕入れ${fmtYen(buy)} ＝ ${profit >= 0 ? `＋${fmtYen(profit)}（黒字）` : `−${fmtYen(Math.abs(profit))}（赤字）`}`,
        choices: shuffle([
          { label: correctLabel, isCorrect: true },
          { label: wrong1, isCorrect: false },
          { label: wrong2, isCorrect: false },
          { label: wrong3, isCorrect: false },
        ]),
      };
    },
  ];
  return pick(generators)();
}

function generateQuestionSet(courseId) {
  const list = [];
  const used = new Set();
  let guard = 0;
  while (list.length < QUESTIONS_PER_RUN && guard < 80) {
    guard++;
    let q;
    if (courseId === 'profit') q = genProfitQuestion();
    else if (courseId === 'reverse') q = genReverseQuestion();
    else if (courseId === 'judge') q = genJudgeQuestion();
    else {
      const r = list.length % 3;
      q = r === 0 ? genProfitQuestion() : r === 1 ? genReverseQuestion() : genJudgeQuestion();
    }
    if (used.has(q.prompt)) continue;
    used.add(q.prompt);
    list.push(q);
  }
  return list;
}

function getRank(correct, total, score) {
  const acc = total > 0 ? correct / total : 0;
  if (acc === 1 && score >= 1100) return { grade: 'S', label: 'せどり暗算マスター！', color: '#d97706', bg: '#fef3c7' };
  if (acc >= 0.85) return { grade: 'A', label: '損しない目利き力！', color: '#059669', bg: '#d1fae5' };
  if (acc >= 0.6) return { grade: 'B', label: '基本はバッチリ！', color: '#0284c7', bg: '#e0f2fe' };
  return { grade: 'C', label: '反復練習で伸びる！', color: '#475569', bg: '#f1f5f9' };
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .mpl-root {
      width: 100%;
      min-height: 100%;
      box-sizing: border-box;
      padding: 10px 12px 18px;
      background: linear-gradient(155deg, #fff1f2 0%, #ffffff 50%, #ecfdf5 100%);
      color: #0f172a;
      font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Yu Gothic UI", "Segoe UI", sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      user-select: none;
      -webkit-user-select: none;
    }
    .mpl-root *, .mpl-root *::before, .mpl-root *::after {
      box-sizing: border-box;
    }
    .mpl-shell {
      width: 100%;
      max-width: 780px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .mpl-card {
      background: #ffffff;
      border: 2px solid #fecdd3;
      border-radius: 18px;
      padding: 16px 18px;
      box-shadow: 0 8px 24px rgba(225, 29, 72, 0.08);
    }
    .mpl-hero {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    .mpl-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 12px;
      border-radius: 999px;
      background: #ffe4e6;
      color: #be123c;
      border: 1.5px solid #fda4af;
      font-size: 12px;
      font-weight: 800;
    }
    .mpl-title {
      margin: 0;
      font-size: clamp(20px, 4vw, 27px);
      font-weight: 900;
      color: #0f172a;
      line-height: 1.25;
    }
    .mpl-sub {
      margin: 0;
      font-size: 13px;
      font-weight: 600;
      color: #475569;
      line-height: 1.5;
    }
    .mpl-formula-strip {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 6px;
      margin-top: 2px;
    }
    .mpl-formula-chip {
      padding: 4px 10px;
      border-radius: 8px;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      font-size: 11.5px;
      font-weight: 800;
      color: #334155;
    }
    .mpl-mode-toggle {
      display: inline-flex;
      background: #f1f5f9;
      border: 1.5px solid #cbd5e1;
      border-radius: 12px;
      padding: 3px;
      gap: 4px;
    }
    .mpl-mode-opt {
      appearance: none;
      border: none;
      background: transparent;
      color: #475569;
      font-size: 12.5px;
      font-weight: 800;
      padding: 6px 12px;
      border-radius: 9px;
      cursor: pointer;
      font-family: inherit;
    }
    .mpl-mode-opt.active {
      background: #ffffff;
      color: #be123c;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.10);
    }
    .mpl-course-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      width: 100%;
      margin-top: 6px;
    }
    .mpl-course-btn {
      appearance: none;
      border: 2px solid #cbd5e1;
      background: #ffffff;
      border-radius: 14px;
      padding: 12px 14px;
      text-align: left;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-family: inherit;
      transition: transform 0.12s, border-color 0.15s, box-shadow 0.15s, background 0.15s;
    }
    .mpl-course-btn:hover {
      transform: translateY(-2px);
      border-color: #e11d48;
      background: #fff1f2;
      box-shadow: 0 8px 18px rgba(225, 29, 72, 0.12);
    }
    .mpl-course-btn.is-mix {
      border-color: #fb7185;
      background: linear-gradient(135deg, #fff1f2 0%, #ecfdf5 100%);
    }
    .mpl-course-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .mpl-course-name {
      font-size: 14.5px;
      font-weight: 900;
      color: #0f172a;
    }
    .mpl-course-tag {
      font-size: 10.5px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
      background: #ffe4e6;
      color: #be123c;
    }
    .mpl-course-desc {
      font-size: 11.5px;
      font-weight: 600;
      color: #475569;
      line-height: 1.4;
    }

    /* プレイ画面 */
    .mpl-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      background: #ffffff;
      border: 2px solid #e2e8f0;
      border-radius: 14px;
      padding: 8px 12px;
    }
    .mpl-pills {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .mpl-pill {
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      background: #f1f5f9;
      color: #334155;
      border: 1.5px solid #e2e8f0;
    }
    .mpl-pill.rose { background: #ffe4e6; color: #be123c; border-color: #fda4af; }
    .mpl-pill.blue { background: #e0f2fe; color: #0369a1; border-color: #7dd3fc; }
    .mpl-pill.green { background: #d1fae5; color: #047857; border-color: #6ee7b7; }
    .mpl-pill.amber { background: #fef3c7; color: #92400e; border-color: #fcd34d; }
    .mpl-pill.red { background: #fee2e2; color: #b91c1c; border-color: #fca5a5; }

    .mpl-timer-track {
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: #e2e8f0;
      overflow: hidden;
    }
    .mpl-timer-bar {
      height: 100%;
      background: linear-gradient(90deg, #e11d48, #f97316);
      transition: width 0.1s linear;
    }
    .mpl-timer-bar.low {
      background: linear-gradient(90deg, #dc2626, #ef4444);
    }

    .mpl-mini-btn {
      appearance: none;
      border: 1.5px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      border-radius: 9px;
      padding: 5px 10px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      font-family: inherit;
    }
    .mpl-mini-btn:hover { background: #f8fafc; border-color: #e11d48; }
    .mpl-mini-btn.active { background: #fef3c7; border-color: #f59e0b; color: #92400e; }

    .mpl-q-card {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .mpl-q-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .mpl-q-tag {
      padding: 3px 10px;
      border-radius: 999px;
      background: #ffe4e6;
      color: #be123c;
      font-size: 11.5px;
      font-weight: 900;
    }
    .mpl-q-num {
      font-size: 12px;
      font-weight: 800;
      color: #64748b;
    }
    .mpl-kpi-strip {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(115px, 1fr));
      gap: 8px;
    }
    .mpl-kpi-box {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 8px 10px;
      text-align: center;
    }
    .mpl-kpi-k {
      font-size: 11px;
      font-weight: 800;
      color: #64748b;
    }
    .mpl-kpi-v {
      font-size: 16px;
      font-weight: 900;
      color: #0f172a;
      margin-top: 2px;
      font-variant-numeric: tabular-nums;
    }
    .mpl-prompt {
      margin: 0;
      font-size: 16px;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.55;
      white-space: pre-line;
    }
    .mpl-hint-box {
      padding: 8px 12px;
      border-radius: 10px;
      background: #fffbeb;
      border: 1.5px solid #fcd34d;
      color: #92400e;
      font-size: 12.5px;
      font-weight: 800;
    }

    .mpl-choices {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .mpl-choice {
      appearance: none;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 13px 14px;
      border-radius: 14px;
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      font-size: 14.5px;
      font-weight: 800;
      text-align: left;
      cursor: pointer;
      font-family: inherit;
      box-shadow: 0 3px 0 #cbd5e1;
      transition: transform 0.08s, border-color 0.12s, background 0.12s;
    }
    .mpl-choice:hover:not(:disabled) {
      border-color: #e11d48;
      background: #fff1f2;
    }
    .mpl-choice:active:not(:disabled) {
      transform: translateY(2px);
      box-shadow: 0 1px 0 #cbd5e1;
    }
    .mpl-choice.is-correct {
      background: #d1fae5;
      border-color: #10b981;
      color: #065f46;
      box-shadow: 0 3px 0 #10b981;
    }
    .mpl-choice.is-wrong {
      background: #fee2e2;
      border-color: #ef4444;
      color: #991b1b;
      box-shadow: 0 3px 0 #ef4444;
    }
    .mpl-choice-num {
      flex: 0 0 auto;
      width: 24px;
      height: 24px;
      border-radius: 7px;
      background: #f1f5f9;
      color: #475569;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 900;
    }

    .mpl-feedback {
      border-radius: 14px;
      padding: 12px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      font-size: 13px;
      font-weight: 800;
    }
    .mpl-feedback.ok {
      background: #ecfdf5;
      border: 2px solid #6ee7b7;
      color: #065f46;
    }
    .mpl-feedback.ng {
      background: #fef2f2;
      border: 2px solid #fca5a5;
      color: #991b1b;
    }
    .mpl-btn-primary {
      appearance: none;
      border: none;
      background: linear-gradient(135deg, #e11d48 0%, #f43f5e 100%);
      color: #ffffff;
      border-radius: 12px;
      padding: 10px 18px;
      font-size: 14px;
      font-weight: 900;
      cursor: pointer;
      font-family: inherit;
      box-shadow: 0 4px 12px rgba(225, 29, 72, 0.28);
    }
    .mpl-btn-secondary {
      appearance: none;
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      border-radius: 12px;
      padding: 9px 16px;
      font-size: 13.5px;
      font-weight: 800;
      cursor: pointer;
      font-family: inherit;
    }

    .mpl-rank-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 64px;
      height: 64px;
      border-radius: 18px;
      font-size: 34px;
      font-weight: 900;
      border: 3px solid currentColor;
    }
    .mpl-result-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
      width: 100%;
    }
    .mpl-review-list {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 8px;
      text-align: left;
      margin-top: 6px;
    }
    .mpl-review-item {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 12.5px;
      line-height: 1.5;
    }

    @media (max-width: 620px) {
      .mpl-course-grid,
      .mpl-choices {
        grid-template-columns: 1fr;
      }
      .mpl-prompt {
        font-size: 14.5px;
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

  let screen = 'title'; // 'title' | 'play' | 'result'
  let courseId = 'mix';
  let timedMode = true;
  let questions = [];
  let qIndex = 0;
  let score = 0;
  let combo = 0;
  let correctCount = 0;
  let answeredCount = 0;
  let answered = false;
  let selectedIdx = -1;
  let hintOpen = false;
  let wrongLog = [];
  let timeLeft = DURATION_SEC;
  let isTimeUp = false;
  let timerId = null;
  let autoNextId = null;
  let destroyed = false;

  const root = document.createElement('div');
  root.className = 'mpl-root';
  container.innerHTML = '';
  container.appendChild(root);

  function clearTimers() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    if (autoNextId !== null) {
      clearTimeout(autoNextId);
      autoNextId = null;
    }
  }

  function nextRandomQuestion() {
    if (courseId === 'profit') return genProfitQuestion();
    if (courseId === 'reverse') return genReverseQuestion();
    if (courseId === 'judge') return genJudgeQuestion();
    const r = qIndex % 3;
    return r === 0 ? genProfitQuestion() : r === 1 ? genReverseQuestion() : genJudgeQuestion();
  }

  function startCourse(id) {
    clearTimers();
    courseId = id;
    questions = generateQuestionSet(id);
    qIndex = 0;
    score = 0;
    combo = 0;
    correctCount = 0;
    answeredCount = 0;
    answered = false;
    selectedIdx = -1;
    hintOpen = false;
    wrongLog = [];
    timeLeft = DURATION_SEC;
    isTimeUp = false;
    screen = 'play';
    sound.play('click');
    render();

    if (timedMode) {
      const startedAt = performance.now();
      timerId = setInterval(() => {
        if (destroyed || screen !== 'play') return;
        const elapsed = (performance.now() - startedAt) / 1000;
        timeLeft = Math.max(0, DURATION_SEC - elapsed);
        const $t = root.querySelector('[data-el="time"]');
        const $bar = root.querySelector('[data-el="tbar"]');
        if ($t) {
          $t.textContent = `⏱️ ${Math.ceil(timeLeft)}s`;
          $t.classList.toggle('red', timeLeft <= 10);
          $t.classList.toggle('blue', timeLeft > 10);
        }
        if ($bar) {
          $bar.style.width = `${(timeLeft / DURATION_SEC) * 100}%`;
          $bar.classList.toggle('low', timeLeft <= 10);
        }
        if (timeLeft <= 0) {
          triggerTimeUp();
        }
      }, 100);
    }
  }

  function triggerTimeUp() {
    if (destroyed || screen !== 'play' || isTimeUp) return;
    clearTimers();
    isTimeUp = true;
    answered = true;
    sound.play('drop');
    render();
    autoNextId = setTimeout(() => {
      if (!destroyed && screen === 'play') finishRun();
    }, 900);
  }

  function handleAnswer(idx) {
    if (screen !== 'play' || answered || isTimeUp) return;
    const q = questions[qIndex];
    if (!q || !q.choices[idx]) return;

    answered = true;
    answeredCount += 1;
    selectedIdx = idx;
    const isOk = Boolean(q.choices[idx].isCorrect);

    if (isOk) {
      correctCount += 1;
      combo += 1;
      const base = hintOpen ? 100 : 150;
      const bonus = Math.min(80, (combo - 1) * 20);
      score += base + bonus;
      sound.play(combo >= 3 ? 'powerup' : 'correct');
    } else {
      combo = 0;
      sound.play('wrong');
      const correctChoice = q.choices.find((c) => c.isCorrect);
      wrongLog.push({
        tag: q.tag,
        prompt: q.prompt,
        correctLabel: correctChoice ? correctChoice.label : '',
        explain: q.explain,
      });
    }
    render();

    if (timedMode && !isTimeUp) {
      autoNextId = setTimeout(() => {
        if (!destroyed && screen === 'play' && !isTimeUp) {
          nextQuestion(true);
        }
      }, isOk ? 650 : 1400);
    }
  }

  function nextQuestion(silent = false) {
    if (screen !== 'play' || isTimeUp) return;
    if (autoNextId !== null) {
      clearTimeout(autoNextId);
      autoNextId = null;
    }
    if (!timedMode && qIndex + 1 >= questions.length) {
      finishRun();
      return;
    }
    qIndex += 1;
    if (qIndex >= questions.length) {
      questions.push(nextRandomQuestion());
    }
    answered = false;
    selectedIdx = -1;
    hintOpen = false;
    if (!silent) sound.play('click');
    render();
  }

  function finishRun() {
    clearTimers();
    screen = 'result';
    const totalForRank = timedMode ? Math.max(1, answeredCount) : questions.length;
    const res = scoreApi.submit(meta.id, score);
    const rank = getRank(correctCount, totalForRank, score);
    sound.play(res.isNewRecord || rank.grade === 'S' || rank.grade === 'A' ? 'fanfare' : 'win');
    render(res);
  }

  function render(resultMeta = null) {
    if (destroyed) return;
    const best = scoreApi.getBest(meta.id) || 0;
    const season = scoreApi.getSeasonInfo().label || '今月';

    if (screen === 'title') {
      root.innerHTML = `
        <div class="mpl-shell">
          <section class="mpl-card mpl-hero">
            <span class="mpl-badge">📦 メルカリルール特化（販売手数料 10%）</span>
            <h1 class="mpl-title">メルカリせどり暗算道場</h1>
            <p class="mpl-sub">
              電卓なしでパッと「利益いくら？」「仕入れて黒字？赤字？」が分かる算数トレーニング！<br>
              損しないための基本計算を、くり返し練習して体にしみこませよう。
            </p>
            <div class="mpl-formula-strip">
              <span class="mpl-formula-chip">メルカリ手数料 ＝ 売値の 10%</span>
              <span class="mpl-formula-chip">利益 ＝ 売値 − 手数料 − 送料 − 仕入れ値</span>
              <span class="mpl-formula-chip">1個原価 ＝ 仕入れ合計 ÷ 個数</span>
            </div>

            <div class="mpl-mode-toggle" role="group" aria-label="タイマー設定">
              <button type="button" class="mpl-mode-opt ${timedMode ? 'active' : ''}" data-timed="1">⏱️ 60秒タイムアタック</button>
              <button type="button" class="mpl-mode-opt ${!timedMode ? 'active' : ''}" data-timed="0">📖 じっくり8問（タイマーなし）</button>
            </div>

            <div class="mpl-course-grid">
              ${COURSES.map((c) => `
                <button type="button" class="mpl-course-btn ${c.id === 'mix' ? 'is-mix' : ''}" data-course="${c.id}">
                  <div class="mpl-course-top">
                    <span class="mpl-course-name">${c.emoji} ${c.name}</span>
                    <span class="mpl-course-tag">${c.badge}</span>
                  </div>
                  <div class="mpl-course-desc">${c.desc}</div>
                </button>
              `).join('')}
            </div>

            <div style="font-size:12px;font-weight:800;color:#64748b;margin-top:4px;">
              🏆 ${season}ベスト：${best.toLocaleString()} pts ／ キーボード 1〜4 で回答・H でヒント・Enter で次へ
            </div>
          </section>
        </div>
      `;

      root.querySelectorAll('[data-timed]').forEach((btn) => {
        btn.addEventListener('click', () => {
          timedMode = btn.dataset.timed === '1';
          sound.play('click');
          render();
        });
      });
      root.querySelectorAll('[data-course]').forEach((btn) => {
        btn.addEventListener('click', () => startCourse(btn.dataset.course));
      });
      return;
    }

    if (screen === 'play') {
      const q = questions[qIndex];
      const course = COURSES.find((c) => c.id === courseId) || COURSES[3];
      const isOk = answered && !isTimeUp && selectedIdx >= 0 && q.choices[selectedIdx]?.isCorrect;

      root.innerHTML = `
        <div class="mpl-shell">
          <div class="mpl-topbar">
            <div class="mpl-pills">
              <span class="mpl-pill rose">${course.emoji} ${course.name}</span>
              ${timedMode
                ? `<span class="mpl-pill ${timeLeft <= 10 ? 'red' : 'blue'}" data-el="time">⏱️ ${Math.ceil(timeLeft)}s</span>`
                : `<span class="mpl-pill">Q.${qIndex + 1} / ${questions.length}</span>`
              }
              <span class="mpl-pill amber">⚡ ${score.toLocaleString()} pts</span>
              ${combo >= 2 ? `<span class="mpl-pill green">🔥 ${combo}連続</span>` : ''}
            </div>
            <div class="mpl-pills">
              <button type="button" class="mpl-mini-btn ${hintOpen ? 'active' : ''}" data-action="hint">
                💡 計算ヒント (H)
              </button>
              <button type="button" class="mpl-mini-btn" data-action="quit">コース選択</button>
            </div>
          </div>

          ${timedMode ? `
            <div class="mpl-timer-track">
              <div class="mpl-timer-bar ${timeLeft <= 10 ? 'low' : ''}" data-el="tbar" style="width:${(timeLeft / DURATION_SEC) * 100}%"></div>
            </div>
          ` : ''}

          <section class="mpl-card mpl-q-card">
            <div class="mpl-q-meta">
              <span class="mpl-q-tag">${q.tag}</span>
              <span class="mpl-q-num">Q.${qIndex + 1}（正解 ${correctCount} / ${answeredCount}）</span>
            </div>

            <div class="mpl-kpi-strip">
              ${q.kpiRow.map((item) => `
                <div class="mpl-kpi-box">
                  <div class="mpl-kpi-k">${item.k}</div>
                  <div class="mpl-kpi-v">${item.v}</div>
                </div>
              `).join('')}
            </div>

            <p class="mpl-prompt">${q.prompt}</p>

            ${hintOpen ? `<div class="mpl-hint-box">💡 ${q.hint}</div>` : ''}

            <div class="mpl-choices">
              ${q.choices.map((c, idx) => {
                let cls = 'mpl-choice';
                if (answered && !isTimeUp) {
                  if (c.isCorrect) cls += ' is-correct';
                  else if (idx === selectedIdx) cls += ' is-wrong';
                }
                return `
                  <button type="button" class="${cls}" data-idx="${idx}" ${answered ? 'disabled' : ''}>
                    <span class="mpl-choice-num">${idx + 1}</span>
                    <span>${c.label}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${isTimeUp ? `
              <div class="mpl-feedback ng">
                <div>⏱️ TIME UP!（60秒終了・結果を集計中…）</div>
              </div>
            ` : answered ? `
              <div class="mpl-feedback ${isOk ? 'ok' : 'ng'}">
                <div>
                  <div>${isOk ? '⭕ 正解！' : '❌ ざんねん！'} ${q.explain}</div>
                </div>
                <button type="button" class="mpl-btn-primary" data-action="next">
                  ${!timedMode && qIndex + 1 >= questions.length ? '🏆 結果を見る (Enter)' : '▶ 次の問題へ (Enter)'}
                </button>
              </div>
            ` : ''}
          </section>
        </div>
      `;

      root.querySelector('[data-action="hint"]').addEventListener('click', () => {
        if (isTimeUp) return;
        hintOpen = !hintOpen;
        sound.play('click');
        render();
      });
      root.querySelector('[data-action="quit"]').addEventListener('click', () => {
        clearTimers();
        screen = 'title';
        sound.play('click');
        render();
      });
      root.querySelectorAll('[data-idx]').forEach((btn) => {
        btn.addEventListener('click', () => handleAnswer(Number(btn.dataset.idx)));
      });
      const nextBtn = root.querySelector('[data-action="next"]');
      if (nextBtn) nextBtn.addEventListener('click', () => nextQuestion(false));
      return;
    }

    if (screen === 'result') {
      const totalSolved = timedMode ? answeredCount : questions.length;
      const rank = getRank(correctCount, Math.max(1, totalSolved), score);
      const acc = totalSolved > 0 ? Math.round((correctCount / totalSolved) * 100) : 0;
      const course = COURSES.find((c) => c.id === courseId) || COURSES[3];
      const isNew = Boolean(resultMeta && resultMeta.isNewRecord && score > 0);

      root.innerHTML = `
        <div class="mpl-shell">
          <section class="mpl-card mpl-hero">
            <span class="mpl-badge">${course.emoji} ${course.name}（${timedMode ? '⏱️ 60秒アタック' : '📖 8問練習'}）完了！</span>
            ${isNew ? '<span class="mpl-pill amber">🎉 今月の NEW RECORD!</span>' : ''}
            <div class="mpl-rank-badge" style="color:${rank.color};background:${rank.bg};">${rank.grade}</div>
            <div style="font-size:14px;font-weight:900;color:${rank.color};">${rank.label}</div>
            <h2 class="mpl-title">${score.toLocaleString()} pts</h2>

            <div class="mpl-result-grid">
              <div class="mpl-kpi-box">
                <div class="mpl-kpi-k">正答率</div>
                <div class="mpl-kpi-v">${acc}%</div>
              </div>
              <div class="mpl-kpi-box">
                <div class="mpl-kpi-k">正解数</div>
                <div class="mpl-kpi-v">${correctCount} / ${totalSolved}</div>
              </div>
              <div class="mpl-kpi-box">
                <div class="mpl-kpi-k">今月ベスト</div>
                <div class="mpl-kpi-v">${Math.max(best, score).toLocaleString()}</div>
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
              <button type="button" class="mpl-btn-primary" data-action="retry">🔄 もう1セット練習（新問題）</button>
              <button type="button" class="mpl-btn-secondary" data-action="courses">📚 コース・タイマー変更</button>
              <button type="button" class="mpl-btn-secondary" data-action="share">📋 結果をコピー</button>
            </div>
            <div data-el="toast" style="font-size:12px;font-weight:800;color:#059669;min-height:16px;"></div>

            ${wrongLog.length > 0 ? `
              <div style="width:100%;text-align:left;font-weight:900;font-size:13.5px;margin-top:4px;">
                📝 まちがえた問題の復習（${wrongLog.length}問）
              </div>
              <div class="mpl-review-list">
                ${wrongLog.map((w) => `
                  <div class="mpl-review-item">
                    <div style="font-weight:900;color:#be123c;">[${w.tag}] 正解：${w.correctLabel}</div>
                    <div style="color:#334155;margin-top:2px;">${w.prompt.replace(/\n/g, ' ')}</div>
                    <div style="color:#059669;font-weight:800;margin-top:3px;">💡 ${w.explain}</div>
                  </div>
                `).join('')}
              </div>
            ` : '<div style="font-weight:900;color:#059669;font-size:14px;">✨ 全問正解パーフェクト！これでメルカリでも損しない！</div>'}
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
          rank: rank.grade,
          extra: `${course.name} 正解 ${correctCount}/${totalSolved}問（正答率${acc}%）`,
        });
        const t = root.querySelector('[data-el="toast"]');
        if (t) t.textContent = ok ? '✅ 結果をコピーしました！' : '⚠️ コピーできませんでした';
      });
    }
  }

  function handleKeyDown(e) {
    if (destroyed || screen !== 'play' || isTimeUp) return;
    if (!answered && e.key >= '1' && e.key <= '4') {
      e.preventDefault();
      handleAnswer(Number(e.key) - 1);
    } else if (answered && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      nextQuestion(false);
    } else if (!answered && (e.key === 'h' || e.key === 'H')) {
      e.preventDefault();
      hintOpen = !hintOpen;
      sound.play('click');
      render();
    }
  }

  window.addEventListener('keydown', handleKeyDown);
  render();

  return {
    destroy() {
      destroyed = true;
      clearTimers();
      window.removeEventListener('keydown', handleKeyDown);
      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
      container.innerHTML = '';
    },
  };
}
