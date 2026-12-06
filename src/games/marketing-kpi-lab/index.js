/**
 * HackerGames 学習・実用トレーニング
 * 『Webマーケ数字トレーニング（CPA・CVR・ROAS道場）』
 *
 * Webマーケティングの基本指標（CPA / CPC / CTR / CVR / ROAS / 限界CPA）の
 * 「順算」「逆算」「改善判断」を反復トレーニングで体得する実践ラボ。
 * - 3コース構成（基礎計算 / 逆算・目標設定 / 改善アクション）＋総合テスト
 * - 毎回キリのいい実務数字をランダム生成するため、何度でも反復練習できる
 * - 解答後に必ず「公式＆計算ステップ」を表示して構造を定着
 * - スクロール不要の1画面完結UI・キーボード（1〜4 / Enter / H）対応
 */

export const meta = {
  id: 'marketing-kpi-lab',
  title: 'Webマーケ数字トレーニング',
  subtitle: 'CPA・CPC・CVR・ROASの計算と逆算、改善ポイントを反復練習でマスター！',
  category: 'study',
  grade: ['all'],
  playTime: 'short',
  tags: ['Webマーケ', 'CPA', 'CVR', '計算', 'ビジネス'],
  controls: 'タップ / 1〜4キー・Enter',
  accent: '#0284c7',
  emoji: '📊',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-marketing-kpi-lab-styles';
const QUESTIONS_PER_RUN = 10;

const COURSES = [
  {
    id: 'basic',
    emoji: '🧮',
    name: '基礎計算（順算）',
    desc: '広告費・クリック数・獲得数から CPA / CPC / CTR / CVR / ROAS を計算',
    badge: '入門〜基礎',
  },
  {
    id: 'reverse',
    emoji: '🔄',
    name: '逆算・目標設定',
    desc: '目標CPAから必要CVR・上限CPC・必要予算・限界CPAを逆算する実務筋トレ',
    badge: '実務必須',
  },
  {
    id: 'improve',
    emoji: '🎯',
    name: '改善判断（どこを上げる？）',
    desc: '「CPAを下げるにはどこを何倍にする？」「まず直すべき場所は？」を判断',
    badge: '実践応用',
  },
  {
    id: 'mix',
    emoji: '🏆',
    name: '総合ミックス（全範囲）',
    desc: '順算・逆算・改善判断をランダム出題！Webマーケ数字力を総合テスト',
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

function fmtPct(n) {
  const rounded = Math.round(n * 100) / 100;
  return `${rounded}%`;
}

function buildNumericChoices(correctVal, wrongVals, formatter) {
  const seen = new Set([formatter(correctVal)]);
  const options = [{ label: formatter(correctVal), isCorrect: true }];
  for (const w of wrongVals) {
    if (!Number.isFinite(w) || w <= 0) continue;
    const label = formatter(w);
    if (seen.has(label)) continue;
    seen.add(label);
    options.push({ label, isCorrect: false });
    if (options.length === 4) break;
  }
  // 万一4択に満たない場合のフォールバック
  const fallbacks = [correctVal * 2, correctVal * 0.5, correctVal * 4, correctVal * 0.25, correctVal + 10];
  for (const fb of fallbacks) {
    if (options.length === 4) break;
    if (fb <= 0) continue;
    const label = formatter(fb);
    if (!seen.has(label)) {
      seen.add(label);
      options.push({ label, isCorrect: false });
    }
  }
  return shuffle(options);
}

// ============================================================
// 問題ジェネレーター（毎回キリのいい実務数字を動的生成）
// ============================================================

function genBasicQuestion() {
  const generators = [
    // 1. CPA = 広告費 ÷ 獲得件数
    () => {
      const cpa = pick([1000, 2000, 3000, 5000, 10000]);
      const cv = pick([5, 10, 20, 50]);
      const cost = cpa * cv;
      return {
        tag: 'CPA（顧客獲得単価）',
        prompt: `広告費 ${fmtYen(cost)} で ${cv}件 の申し込みを獲得しました。\nCPA（1件あたりの獲得単価）はいくら？`,
        kpiRow: [
          { k: '広告費', v: fmtYen(cost) },
          { k: '獲得件数 (CV)', v: `${cv}件` },
          { k: 'CPA', v: '？' },
        ],
        hint: '公式：CPA ＝ 広告費 ÷ 獲得件数',
        explain: `CPA ＝ ${fmtYen(cost)} ÷ ${cv}件 ＝ ${fmtYen(cpa)}`,
        choices: buildNumericChoices(cpa, [cpa * 2, cpa * 0.5, cpa + 1000, cpa * 5], fmtYen),
      };
    },
    // 2. CPC = 広告費 ÷ クリック数
    () => {
      const cpc = pick([50, 100, 200]);
      const clicks = pick([100, 200, 500, 1000]);
      const cost = cpc * clicks;
      return {
        tag: 'CPC（クリック単価）',
        prompt: `広告費 ${fmtYen(cost)} で ${clicks.toLocaleString()}回 クリックされました。\nCPC（1クリック単価）はいくら？`,
        kpiRow: [
          { k: '広告費', v: fmtYen(cost) },
          { k: 'クリック数', v: `${clicks.toLocaleString()}回` },
          { k: 'CPC', v: '？' },
        ],
        hint: '公式：CPC ＝ 広告費 ÷ クリック数',
        explain: `CPC ＝ ${fmtYen(cost)} ÷ ${clicks.toLocaleString()}回 ＝ ${fmtYen(cpc)}`,
        choices: buildNumericChoices(cpc, [cpc * 2, cpc * 0.5, cpc + 50, cpc * 5], fmtYen),
      };
    },
    // 3. CTR = クリック数 ÷ 表示回数 × 100
    () => {
      const ctr = pick([1, 2, 5, 10]);
      const imp = pick([1000, 5000, 10000, 20000]);
      const clicks = Math.round((imp * ctr) / 100);
      return {
        tag: 'CTR（クリック率）',
        prompt: `広告が ${imp.toLocaleString()}回 表示され、${clicks.toLocaleString()}回 クリックされました。\nCTR（クリック率）は何%？`,
        kpiRow: [
          { k: '表示回数 (IMP)', v: `${imp.toLocaleString()}回` },
          { k: 'クリック数', v: `${clicks.toLocaleString()}回` },
          { k: 'CTR', v: '？' },
        ],
        hint: '公式：CTR(%) ＝ クリック数 ÷ 表示回数 × 100',
        explain: `CTR ＝ ${clicks.toLocaleString()} ÷ ${imp.toLocaleString()} × 100 ＝ ${fmtPct(ctr)}`,
        choices: buildNumericChoices(ctr, [ctr * 2, ctr + 3, ctr * 5, ctr === 1 ? 4 : 1], fmtPct),
      };
    },
    // 4. CVR = 獲得件数 ÷ クリック数 × 100
    () => {
      const cvr = pick([1, 2, 5, 10]);
      const clicks = pick([100, 200, 500, 1000]);
      const cv = Math.round((clicks * cvr) / 100);
      return {
        tag: 'CVR（成約率）',
        prompt: `ページに ${clicks.toLocaleString()}人 が訪れ、${cv}件 の申し込みがありました。\nCVR（成約率）は何%？`,
        kpiRow: [
          { k: 'クリック数', v: `${clicks.toLocaleString()}人` },
          { k: '獲得件数 (CV)', v: `${cv}件` },
          { k: 'CVR', v: '？' },
        ],
        hint: '公式：CVR(%) ＝ 獲得件数 ÷ クリック数 × 100',
        explain: `CVR ＝ ${cv} ÷ ${clicks.toLocaleString()} × 100 ＝ ${fmtPct(cvr)}`,
        choices: buildNumericChoices(cvr, [cvr * 2, cvr + 3, cvr * 5, cvr === 1 ? 4 : 1], fmtPct),
      };
    },
    // 5. ROAS = 売上 ÷ 広告費 × 100
    () => {
      const roas = pick([200, 300, 400, 500]);
      const cost = pick([50000, 100000, 200000]);
      const sales = Math.round((cost * roas) / 100);
      return {
        tag: 'ROAS（広告費用対効果）',
        prompt: `広告費 ${fmtYen(cost)} をかけて、売上が ${fmtYen(sales)} でした。\nROAS（広告費に対する売上割合）は何%？`,
        kpiRow: [
          { k: '広告費', v: fmtYen(cost) },
          { k: '売上', v: fmtYen(sales) },
          { k: 'ROAS', v: '？' },
        ],
        hint: '公式：ROAS(%) ＝ 売上 ÷ 広告費 × 100（売上が広告費の2倍なら200%）',
        explain: `ROAS ＝ ${fmtYen(sales)} ÷ ${fmtYen(cost)} × 100 ＝ ${fmtPct(roas)}`,
        choices: buildNumericChoices(roas, [roas + 100, roas - 100, roas * 2, 100], fmtPct),
      };
    },
    // 6. CPC と CVR から CPA を計算（CPA = CPC ÷ CVR）
    () => {
      const cpc = pick([50, 100, 200]);
      const cvr = pick([1, 2, 5, 10]);
      const cpa = Math.round(cpc / (cvr / 100));
      return {
        tag: '重要公式：CPA = CPC ÷ CVR',
        prompt: `CPC（1クリック単価）が ${fmtYen(cpc)}、CVR（成約率）が ${fmtPct(cvr)} のとき、\nCPA はいくらになる？`,
        kpiRow: [
          { k: 'CPC', v: fmtYen(cpc) },
          { k: 'CVR', v: fmtPct(cvr) },
          { k: 'CPA', v: '？' },
        ],
        hint: '公式：CPA ＝ CPC ÷ CVR（例：CVR 2% なら 100÷2＝50回クリックで1件獲得！）',
        explain: `CVR ${fmtPct(cvr)} は ${Math.round(100 / cvr)}クリックで1件獲得。${fmtYen(cpc)} × ${Math.round(100 / cvr)}回 ＝ ${fmtYen(cpa)}`,
        choices: buildNumericChoices(cpa, [cpa * 2, cpa * 0.5, cpa + 1000, cpa * 5], fmtYen),
      };
    },
    // 7. 広告費とCPC → クリック数
    () => {
      const cpc = pick([50, 100, 200]);
      const clicks = pick([100, 200, 500, 1000]);
      const cost = cpc * clicks;
      return {
        tag: '基本：クリック数の計算',
        prompt: `広告費 ${fmtYen(cost)} で、1クリック単価（CPC）が ${fmtYen(cpc)} のとき、\n何回クリックされる？`,
        kpiRow: [
          { k: '広告費', v: fmtYen(cost) },
          { k: 'CPC', v: fmtYen(cpc) },
          { k: 'クリック数', v: '？' },
        ],
        hint: '公式：クリック数 ＝ 広告費 ÷ CPC',
        explain: `クリック数 ＝ ${fmtYen(cost)} ÷ ${fmtYen(cpc)} ＝ ${clicks.toLocaleString()}回`,
        choices: buildNumericChoices(clicks, [clicks * 2, clicks * 0.5, clicks + 100, clicks * 5], (n) => `${Math.round(n).toLocaleString()}回`),
      };
    },
    // 8. クリック数とCVR → 獲得件数(CV)
    () => {
      const clicks = pick([100, 200, 500, 1000]);
      const cvr = pick([1, 2, 5, 10]);
      const cv = Math.round((clicks * cvr) / 100);
      return {
        tag: '基本：獲得件数 (CV) の計算',
        prompt: `ページに ${clicks.toLocaleString()}人 が訪れて、成約率（CVR）が ${fmtPct(cvr)} のとき、\n申し込み（CV）は何件になる？`,
        kpiRow: [
          { k: 'クリック数', v: `${clicks.toLocaleString()}人` },
          { k: 'CVR', v: fmtPct(cvr) },
          { k: '獲得件数 (CV)', v: '？' },
        ],
        hint: '公式：獲得件数 ＝ クリック数 × CVR',
        explain: `獲得件数 ＝ ${clicks.toLocaleString()}人 × ${fmtPct(cvr)} ＝ ${cv}件`,
        choices: buildNumericChoices(cv, [cv * 2, Math.max(1, cv / 2), cv + 5, cv * 5], (n) => `${Math.round(n).toLocaleString()}件`),
      };
    },
    // 9. 客単価 × 購入件数 → 売上
    () => {
      const price = pick([2000, 3000, 5000, 10000]);
      const cv = pick([5, 10, 20, 30]);
      const sales = price * cv;
      return {
        tag: '基本：売上の計算',
        prompt: `1件 ${fmtYen(price)} の商品が、広告から ${cv}件 売れました。\n売上合計はいくら？`,
        kpiRow: [
          { k: '商品単価', v: fmtYen(price) },
          { k: '販売件数', v: `${cv}件` },
          { k: '売上合計', v: '？' },
        ],
        hint: '公式：売上 ＝ 商品単価 × 販売件数',
        explain: `売上 ＝ ${fmtYen(price)} × ${cv}件 ＝ ${fmtYen(sales)}`,
        choices: buildNumericChoices(sales, [sales * 2, sales * 0.5, sales + 10000, sales + 20000], fmtYen),
      };
    },
    // 10. 売上 − 原価 − 広告費 → 残る利益
    () => {
      const sales = pick([100000, 200000, 300000]);
      const cogs = sales * 0.3;
      const ad = sales * pick([0.2, 0.3, 0.4]);
      const profit = sales - cogs - ad;
      return {
        tag: '基本：広告後の利益計算',
        prompt: `売上が ${fmtYen(sales)}、商品原価が ${fmtYen(cogs)}、広告費が ${fmtYen(ad)} でした。\n手元に残る利益はいくら？`,
        kpiRow: [
          { k: '売上', v: fmtYen(sales) },
          { k: '商品原価', v: `−${fmtYen(cogs)}` },
          { k: '広告費', v: `−${fmtYen(ad)}` },
        ],
        hint: '公式：利益 ＝ 売上 − 商品原価 − 広告費',
        explain: `利益 ＝ ${fmtYen(sales)} − ${fmtYen(cogs)} − ${fmtYen(ad)} ＝ ${fmtYen(profit)}`,
        choices: buildNumericChoices(profit, [sales - ad, profit + 20000, Math.max(10000, profit - 20000), sales - cogs], fmtYen),
      };
    },
    // 11. CPM（1,000回表示あたりの広告費）
    () => {
      const cpm = pick([500, 1000, 2000]);
      const kImp = pick([10, 20, 50]); // 千回単位
      const imp = kImp * 1000;
      const cost = cpm * kImp;
      return {
        tag: 'CPM（1,000回表示単価）',
        prompt: `広告費 ${fmtYen(cost)} で ${imp.toLocaleString()}回 表示されました。\n1,000回表示あたりの単価（CPM）はいくら？`,
        kpiRow: [
          { k: '広告費', v: fmtYen(cost) },
          { k: '表示回数', v: `${imp.toLocaleString()}回` },
          { k: 'CPM', v: '？' },
        ],
        hint: `表示回数は「1,000回の ${kImp}倍」！広告費を ${kImp} で割ろう。`,
        explain: `CPM ＝ ${fmtYen(cost)} ÷ ${kImp}（千回） ＝ ${fmtYen(cpm)}`,
        choices: buildNumericChoices(cpm, [cpm * 2, cpm * 0.5, cpm + 500, cpm * 5], fmtYen),
      };
    },
  ];
  return pick(generators)();
}

function genReverseQuestion() {
  const generators = [
    // 1. 目標CPA & CPC固定 → 必要なCVRは？
    () => {
      const targetCvr = pick([1, 2, 5, 10]);
      const cpc = pick([50, 100, 200]);
      const targetCpa = Math.round(cpc / (targetCvr / 100));
      return {
        tag: '逆算：必要な CVR',
        prompt: `CPC が ${fmtYen(cpc)} の広告で、CPA を ${fmtYen(targetCpa)} にしたい。\n必要な CVR（成約率）は何%？`,
        kpiRow: [
          { k: 'CPC', v: fmtYen(cpc) },
          { k: '目標 CPA', v: fmtYen(targetCpa) },
          { k: '必要 CVR', v: '？' },
        ],
        hint: '公式：必要CVR(%) ＝ CPC ÷ 目標CPA × 100',
        explain: `必要CVR ＝ ${fmtYen(cpc)} ÷ ${fmtYen(targetCpa)} × 100 ＝ ${fmtPct(targetCvr)}`,
        choices: buildNumericChoices(targetCvr, [targetCvr * 2, targetCvr + 3, targetCvr * 5, targetCvr === 1 ? 4 : 1], fmtPct),
      };
    },
    // 2. 目標CPA & CVR固定 → 許容できる上限CPCは？
    () => {
      const cvr = pick([1, 2, 5, 10]);
      const maxCpc = pick([50, 100, 200]);
      const targetCpa = Math.round(maxCpc / (cvr / 100));
      return {
        tag: '逆算：許容できる CPC',
        prompt: `LPの CVR が ${fmtPct(cvr)} のとき、CPA を ${fmtYen(targetCpa)} にしたい。\n1クリックあたり（CPC）はいくらまでOK？`,
        kpiRow: [
          { k: '目標 CPA', v: fmtYen(targetCpa) },
          { k: 'CVR', v: fmtPct(cvr) },
          { k: '上限 CPC', v: '？' },
        ],
        hint: '公式：上限CPC ＝ 目標CPA × CVR',
        explain: `上限CPC ＝ ${fmtYen(targetCpa)} × ${cvr / 100} ＝ ${fmtYen(maxCpc)}`,
        choices: buildNumericChoices(maxCpc, [maxCpc * 2, maxCpc * 0.5, maxCpc + 50, maxCpc * 5], fmtYen),
      };
    },
    // 3. 目標獲得件数 & 目標CPA → 必要広告予算は？
    () => {
      const targetCpa = pick([2000, 3000, 5000, 10000]);
      const targetCv = pick([10, 20, 50]);
      const budget = targetCpa * targetCv;
      return {
        tag: '逆算：必要な広告予算',
        prompt: `CPA ${fmtYen(targetCpa)} で、今月 ${targetCv}件 の獲得を目指します。\n必要な広告予算はいくら？`,
        kpiRow: [
          { k: '目標 CPA', v: fmtYen(targetCpa) },
          { k: '目標獲得数', v: `${targetCv}件` },
          { k: '必要予算', v: '？' },
        ],
        hint: '公式：必要予算 ＝ 目標CPA × 目標獲得件数',
        explain: `必要予算 ＝ ${fmtYen(targetCpa)} × ${targetCv}件 ＝ ${fmtYen(budget)}`,
        choices: buildNumericChoices(budget, [budget * 2, budget * 0.5, budget + 10000, budget * 5], fmtYen),
      };
    },
    // 4. 限界CPA（赤字にならない上限CPA）= 客単価 × 粗利率
    () => {
      const price = pick([5000, 10000, 20000]);
      const marginPct = pick([20, 30, 50]);
      const limitCpa = Math.round((price * marginPct) / 100);
      return {
        tag: '逆算：限界CPA（赤字にしない上限）',
        prompt: `商品価格 ${fmtYen(price)}、粗利率 ${marginPct}% の商品があります。\n1回の購入で赤字にしない上限の広告費（限界CPA）はいくら？`,
        kpiRow: [
          { k: '商品価格', v: fmtYen(price) },
          { k: '粗利率', v: `${marginPct}%` },
          { k: '限界 CPA', v: '？' },
        ],
        hint: '公式：限界CPA ＝ 商品価格 × 粗利率（＝1個売れたときの粗利額）',
        explain: `1個売れると粗利は ${fmtYen(price)} × ${marginPct}% ＝ ${fmtYen(limitCpa)}。広告費がこれ以内なら黒字！`,
        choices: buildNumericChoices(limitCpa, [price, limitCpa * 2, limitCpa * 0.5, limitCpa + 1000], fmtYen),
      };
    },
    // 5. 目標獲得件数 & CVR → 必要なクリック数は？
    () => {
      const cv = pick([5, 10, 20]);
      const cvr = pick([1, 2, 5, 10]);
      const clicks = Math.round(cv / (cvr / 100));
      return {
        tag: '逆算：必要なクリック数',
        prompt: `CVR（成約率）が ${fmtPct(cvr)} のページで、${cv}件 の申し込みを獲得したい。\n必要なクリック数（アクセス数）は？`,
        kpiRow: [
          { k: '目標獲得数', v: `${cv}件` },
          { k: 'CVR', v: fmtPct(cvr) },
          { k: '必要クリック数', v: '？' },
        ],
        hint: '公式：必要クリック数 ＝ 目標獲得数 ÷ CVR',
        explain: `必要クリック数 ＝ ${cv}件 ÷ ${cvr / 100} ＝ ${clicks.toLocaleString()}回`,
        choices: buildNumericChoices(
          clicks,
          [clicks * 2, clicks * 0.5, clicks + 100, clicks * 5],
          (n) => `${Math.round(n).toLocaleString()}回`
        ),
      };
    },
    // 6. 目標売上 & 客単価 → 必要な販売件数
    () => {
      const price = pick([2000, 5000, 10000]);
      const cv = pick([10, 20, 30, 50]);
      const targetSales = price * cv;
      return {
        tag: '逆算：必要な販売件数',
        prompt: `1件 ${fmtYen(price)} の商品で、今月の売上目標 ${fmtYen(targetSales)} を達成したい。\n何件売れば目標達成？`,
        kpiRow: [
          { k: '売上目標', v: fmtYen(targetSales) },
          { k: '商品単価', v: fmtYen(price) },
          { k: '必要件数', v: '？' },
        ],
        hint: '公式：必要件数 ＝ 売上目標 ÷ 商品単価',
        explain: `必要件数 ＝ ${fmtYen(targetSales)} ÷ ${fmtYen(price)} ＝ ${cv}件`,
        choices: buildNumericChoices(cv, [cv * 2, Math.max(2, cv / 2), cv + 10, cv + 20], (n) => `${Math.round(n).toLocaleString()}件`),
      };
    },
    // 7. 必要クリック数 & CTR → 必要な表示回数(IMP)
    () => {
      const clicks = pick([50, 100, 200]);
      const ctr = pick([1, 2, 5, 10]);
      const imp = Math.round(clicks / (ctr / 100));
      return {
        tag: '逆算：必要な表示回数 (IMP)',
        prompt: `CTR（クリック率）が ${fmtPct(ctr)} の広告で、${clicks}回 クリックを集めたい。\n広告を何回表示させればいい？`,
        kpiRow: [
          { k: '目標クリック', v: `${clicks}回` },
          { k: 'CTR', v: fmtPct(ctr) },
          { k: '必要表示回数', v: '？' },
        ],
        hint: '公式：必要表示回数 ＝ 目標クリック数 ÷ CTR',
        explain: `必要表示回数 ＝ ${clicks}回 ÷ ${ctr / 100} ＝ ${imp.toLocaleString()}回`,
        choices: buildNumericChoices(imp, [imp * 2, imp * 0.5, imp / 10, imp * 5], (n) => `${Math.round(n).toLocaleString()}回`),
      };
    },
    // 8. 広告費 & 目標ROAS → 必要な売上
    () => {
      const cost = pick([50000, 100000, 200000]);
      const roas = pick([200, 300, 400, 500]);
      const sales = Math.round((cost * roas) / 100);
      return {
        tag: '逆算：目標ROASに必要な売上',
        prompt: `広告費 ${fmtYen(cost)} を使って、ROAS ${roas}% を達成したい。\n売上はいくら必要？`,
        kpiRow: [
          { k: '広告費', v: fmtYen(cost) },
          { k: '目標 ROAS', v: `${roas}%` },
          { k: '必要売上', v: '？' },
        ],
        hint: `ROAS ${roas}% は「広告費の ${roas / 100}倍 の売上」という意味だよ！`,
        explain: `必要売上 ＝ ${fmtYen(cost)} × ${roas / 100}倍 ＝ ${fmtYen(sales)}`,
        choices: buildNumericChoices(sales, [sales + cost, Math.max(cost, sales - cost), sales * 2, cost], fmtYen),
      };
    },
    // 9. 粗利とほしい利益 → 許容できる目標CPA
    () => {
      const grossProfit = pick([4000, 5000, 8000, 10000]);
      const wantProfit = pick([1000, 2000, 3000]);
      const targetCpa = grossProfit - wantProfit;
      return {
        tag: '逆算：利益を残すための目標CPA',
        prompt: `1件売れると粗利が ${fmtYen(grossProfit)} 出る商品。\n1件あたり ${fmtYen(wantProfit)} の利益を残すには、広告費（CPA）はいくらまで？`,
        kpiRow: [
          { k: '1件の粗利', v: fmtYen(grossProfit) },
          { k: '残したい利益', v: fmtYen(wantProfit) },
          { k: '目標 CPA', v: '？' },
        ],
        hint: '公式：目標CPA ＝ 1件の粗利 − 残したい利益',
        explain: `目標CPA ＝ 粗利 ${fmtYen(grossProfit)} − 利益 ${fmtYen(wantProfit)} ＝ ${fmtYen(targetCpa)} まで！`,
        choices: buildNumericChoices(targetCpa, [grossProfit, targetCpa + 1000, Math.max(500, targetCpa - 1000), grossProfit + wantProfit], fmtYen),
      };
    },
    // 10. 月額 × 継続月数 → LTV（顧客生涯価値）の基礎
    () => {
      const monthly = pick([3000, 5000, 10000]);
      const months = pick([3, 6, 10, 12]);
      const ltv = monthly * months;
      return {
        tag: '基礎：LTV（継続売上）の計算',
        prompt: `月額 ${fmtYen(monthly)} のサービスで、お客さんは平均 ${months}ヶ月 続けてくれます。\n1人あたりの総売上（LTV）はいくら？`,
        kpiRow: [
          { k: '月額料金', v: fmtYen(monthly) },
          { k: '平均継続期間', v: `${months}ヶ月` },
          { k: 'LTV（総売上）', v: '？' },
        ],
        hint: '公式：LTV ＝ 月額料金 × 平均継続月数',
        explain: `LTV ＝ ${fmtYen(monthly)} × ${months}ヶ月 ＝ ${fmtYen(ltv)}（継続サービスはここでCPAを回収するよ！）`,
        choices: buildNumericChoices(ltv, [ltv + monthly * 2, Math.max(monthly, ltv - monthly * 2), ltv * 2, monthly], fmtYen),
      };
    },
  ];
  return pick(generators)();
}

function genImproveQuestion() {
  const staticScenarios = [
    {
      tag: 'ボトルネック診断',
      prompt: '広告のクリック率（CTR）は高いのに、申し込み率（CVR）が低い状態。\nまず優先して見直すべき場所はどこ？',
      kpiRow: [
        { k: 'CTR（クリック率）', v: '高い ◎' },
        { k: 'CVR（成約率）', v: '低い △' },
        { k: '優先して直す場所', v: '？' },
      ],
      hint: 'ページにはたくさん人が来ているのに、来た後に申し込んでいない状態だよ！',
      explain: 'クリックは十分なので、遷移先の「紹介ページ（LP）の内容や申込フォーム」の改善が最優先！',
      choices: shuffle([
        { label: '紹介ページ（LP）の内容や申込フォーム', isCorrect: true },
        { label: '広告予算を今の2倍に増やす', isCorrect: false },
        { label: '広告の配信時間を深夜だけにする', isCorrect: false },
        { label: 'クリック数をさらに増やすため画像を変える', isCorrect: false },
      ]),
    },
    {
      tag: 'ボトルネック診断',
      prompt: 'ページを見た人の成約率（CVR）は高いのに、そもそも広告が全然クリックされない（CTRが低い）。\nまず改善すべき場所はどこ？',
      kpiRow: [
        { k: 'CTR（クリック率）', v: '低い △' },
        { k: 'CVR（成約率）', v: '高い ◎' },
        { k: '優先して直す場所', v: '？' },
      ],
      hint: 'ページを見てもらえれば申し込まれるのに、入り口（広告）でスルーされている状態！',
      explain: 'LPの力は十分！入り口の「広告の画像・見出し・ターゲティング」を改善してクリックを増やそう。',
      choices: shuffle([
        { label: '広告の画像・見出しやターゲティング', isCorrect: true },
        { label: '申込フォームの入力項目を減らす', isCorrect: false },
        { label: '商品の値段を半額に値下げする', isCorrect: false },
        { label: 'ページ下部のよくある質問を書き直す', isCorrect: false },
      ]),
    },
    {
      tag: 'CPA改善の基本',
      prompt: 'CPA（顧客獲得単価）を今より「安く（低く）」したい！\n正しい方向性はどれ？',
      kpiRow: [
        { k: '公式', v: 'CPA = CPC ÷ CVR' },
        { k: '目標', v: 'CPAを下げる！' },
      ],
      hint: 'CPA ＝ CPC ÷ CVR。割られる数（CPC）を下げるか、割る数（CVR）を上げると…？',
      explain: 'CPCを下げる、またはCVR（成約率）を上げると、1件あたりの獲得単価（CPA）は下がる！',
      choices: shuffle([
        { label: 'CVR（成約率）を上げる、または CPC を下げる', isCorrect: true },
        { label: 'CVR（成約率）を下げる、または CPC を上げる', isCorrect: false },
        { label: '広告費だけを2倍に増やす', isCorrect: false },
        { label: '表示回数だけを減らす', isCorrect: false },
      ]),
    },
    {
      tag: 'CPA改善の基本',
      prompt: 'CPA（顧客獲得単価）を今の「半分」にしたい！\nCPC（クリック単価）がそのままなら、CVR（成約率）をどうすればいい？',
      kpiRow: [
        { k: 'CPC', v: 'そのまま' },
        { k: '目標', v: 'CPAを 半分（1/2）に！' },
      ],
      hint: 'CPA ＝ CPC ÷ CVR。結果（CPA）を半分にするには、分母のCVRを何倍にすればいい？',
      explain: 'CVR（成約率）が2倍になると、同じ広告費で2倍の件数が取れるのでCPAはちょうど半分になる！',
      choices: shuffle([
        { label: 'CVR（成約率）を 2倍 に上げる', isCorrect: true },
        { label: 'CVR（成約率）を 半分 に下げる', isCorrect: false },
        { label: 'CVR（成約率）はそのままで広告費を2倍にする', isCorrect: false },
        { label: 'CVR（成約率）を 4倍 に上げる', isCorrect: false },
      ]),
    },
    {
      tag: 'ROASの赤字チェック',
      prompt: '広告費 10万円 を使って、売上が 8万円（ROAS 80%）でした。\nこのまま同じ広告を出し続けるとどうなる？',
      kpiRow: [
        { k: '広告費', v: '10万円' },
        { k: '売上', v: '8万円' },
        { k: 'ROAS', v: '80%' },
      ],
      hint: 'ROAS 100% が売上と広告費トントン。100%未満ということは…？',
      explain: 'ROAS 100%未満は「使った広告費より売上が少ない赤字状態」！まず広告を止めるか見直す必要があるよ。',
      choices: shuffle([
        { label: '出すほど赤字が増えるので、広告を止めて見直す', isCorrect: true },
        { label: '売上が8万円あるので黒字！そのまま予算を増やす', isCorrect: false },
        { label: 'ROAS 80%は優秀な数字なので何もしなくていい', isCorrect: false },
        { label: '広告費を半分にすればROASは自動で200%になる', isCorrect: false },
      ]),
    },
    {
      tag: '指標の見分け方',
      prompt: '広告が 10万回 も表示されたのに、クリックが 100回 しかされなかった。\nこのとき、まず課題になっている指標はどれ？',
      kpiRow: [
        { k: '表示回数', v: '10万回' },
        { k: 'クリック数', v: '100回' },
        { k: '課題の指標', v: '？' },
      ],
      hint: '「表示回数」に対する「クリック数」の割合を表す3文字は？',
      explain: '表示回数に対してクリックが少ない＝「CTR（クリック率）」が低い状態（0.1%）！',
      choices: shuffle([
        { label: 'CTR（クリック率）が低い', isCorrect: true },
        { label: 'CVR（成約率）が低い', isCorrect: false },
        { label: 'LTV（継続売上）が低い', isCorrect: false },
        { label: '商品単価が低すぎる', isCorrect: false },
      ]),
    },
    {
      tag: '指標の見分け方',
      prompt: '紹介ページ（LP）に 1,000人 も訪れたのに、申し込みが 1件 しか来なかった。\nこのとき、まず課題になっている指標はどれ？',
      kpiRow: [
        { k: 'ページ訪問', v: '1,000人' },
        { k: '申し込み', v: '1件' },
        { k: '課題の指標', v: '？' },
      ],
      hint: '「訪れた人」に対する「申し込み数」の割合を表す3文字は？',
      explain: '訪れた人数に対して申し込みが少ない＝「CVR（成約率）」が低い状態（0.1%）！',
      choices: shuffle([
        { label: 'CVR（成約率）が低い', isCorrect: true },
        { label: 'CTR（クリック率）が低い', isCorrect: false },
        { label: 'CPM（表示単価）が高い', isCorrect: false },
        { label: '表示回数が少なすぎる', isCorrect: false },
      ]),
    },
    {
      tag: '予算配分の基本',
      prompt: '同じ商品の広告Aと広告Bを比較。広告Aは CPA 3,000円、広告Bは CPA 9,000円。\n限られた広告予算をどう使うのが基本？',
      kpiRow: [
        { k: '広告AのCPA', v: '3,000円' },
        { k: '広告BのCPA', v: '9,000円' },
      ],
      hint: 'CPAは「1件獲得するのにかかるコスト」だから、安い方がたくさん獲得できるよ！',
      explain: '同じ予算ならCPAが安い「広告A」の方が3倍多く獲得できる！成果の良い広告に予算を寄せるのが基本。',
      choices: shuffle([
        { label: 'CPAが安い「広告A」に予算を寄せる', isCorrect: true },
        { label: 'CPAが高い「広告B」に予算を寄せる', isCorrect: false },
        { label: 'AとBにずっと半分ずつ均等に使い続ける', isCorrect: false },
        { label: 'どちらも止めて別の商品を作る', isCorrect: false },
      ]),
    },
  ];

  // 素直な1ステップの数値改善問題
  const dynamicScenarios = [
    () => {
      const mult = pick([2, 3]);
      const baseCvr = pick([1, 2]);
      const nextCvr = baseCvr * mult;
      const cpc = pick([100, 200]);
      const nowCpa = Math.round(cpc / (baseCvr / 100));
      const targetCpa = Math.round(nowCpa / mult);
      return {
        tag: '目標CPAへの改善（CVR）',
        prompt: `現在 CPC ${fmtYen(cpc)}・CVR ${fmtPct(baseCvr)}（CPA ${fmtYen(nowCpa)}）。\nCPCはそのままで CPA を ${fmtYen(targetCpa)} にするには、CVRを何%に上げればいい？`,
        kpiRow: [
          { k: '現在 CPA', v: fmtYen(nowCpa) },
          { k: '目標 CPA', v: `${fmtYen(targetCpa)}（1/${mult}）` },
          { k: '必要 CVR', v: '？' },
        ],
        hint: `CPAを 1/${mult} にするには、CVRを ${mult}倍 にすればOK！`,
        explain: `CPAを 1/${mult} にするには、CVRを ${mult}倍（${fmtPct(baseCvr)} × ${mult} ＝ ${fmtPct(nextCvr)}）に上げれば達成！`,
        choices: buildNumericChoices(nextCvr, [nextCvr * 2, baseCvr, nextCvr + 2, 10], fmtPct),
      };
    },
    () => {
      const cpcNow = pick([100, 200, 300]);
      const cpcTarget = cpcNow / 2;
      const cvr = pick([1, 2, 5]);
      const nowCpa = Math.round(cpcNow / (cvr / 100));
      const targetCpa = Math.round(nowCpa / 2);
      return {
        tag: '目標CPAへの改善（CPC）',
        prompt: `現在 CPC ${fmtYen(cpcNow)}・CVR ${fmtPct(cvr)}（CPA ${fmtYen(nowCpa)}）。\nCVRはそのままで CPA を半分（${fmtYen(targetCpa)}）にするには、CPCをいくらに下げればいい？`,
        kpiRow: [
          { k: '現在 CPC', v: fmtYen(cpcNow) },
          { k: '目標 CPA', v: `${fmtYen(targetCpa)}（半分）` },
          { k: '目標 CPC', v: '？' },
        ],
        hint: 'CPAを半分にするには、CVRがそのままならCPCも半分にすればOK！',
        explain: `CPCを半分（${fmtYen(cpcNow)} ÷ 2 ＝ ${fmtYen(cpcTarget)}）に下げると、CPAも半分の ${fmtYen(targetCpa)} になる！`,
        choices: buildNumericChoices(cpcTarget, [cpcNow, cpcTarget + 50, cpcTarget * 3, Math.max(20, cpcTarget - 25)], fmtYen),
      };
    },
  ];

  if (Math.random() < 0.35) {
    return pick(dynamicScenarios)();
  }
  return pick(staticScenarios);
}

function generateQuestionSet(courseId) {
  const list = [];
  const usedPrompts = new Set();
  let guard = 0;
  while (list.length < QUESTIONS_PER_RUN && guard < 80) {
    guard++;
    let q;
    if (courseId === 'basic') q = genBasicQuestion();
    else if (courseId === 'reverse') q = genReverseQuestion();
    else if (courseId === 'improve') q = genImproveQuestion();
    else {
      const r = list.length % 3;
      q = r === 0 ? genBasicQuestion() : r === 1 ? genReverseQuestion() : genImproveQuestion();
    }
    if (usedPrompts.has(q.prompt)) continue;
    usedPrompts.add(q.prompt);
    list.push(q);
  }
  return list;
}

function getRank(correct, total, score) {
  const acc = total > 0 ? correct / total : 0;
  if (acc === 1 && score >= 1100) return { grade: 'S', label: 'CMOクラス！即戦力', color: '#d97706', bg: '#fef3c7' };
  if (acc >= 0.85) return { grade: 'A', label: '優秀なマーケター！', color: '#059669', bg: '#d1fae5' };
  if (acc >= 0.6) return { grade: 'B', label: '基礎はバッチリ！', color: '#0284c7', bg: '#e0f2fe' };
  return { grade: 'C', label: '反復練習で伸びる！', color: '#475569', bg: '#f1f5f9' };
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .mkpi-root {
      width: 100%;
      min-height: 100%;
      box-sizing: border-box;
      padding: 10px 12px 18px;
      background: linear-gradient(155deg, #f0f9ff 0%, #ffffff 50%, #ecfdf5 100%);
      color: #0f172a;
      font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Yu Gothic UI", "Segoe UI", sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      user-select: none;
      -webkit-user-select: none;
    }
    .mkpi-root *, .mkpi-root *::before, .mkpi-root *::after {
      box-sizing: border-box;
    }
    .mkpi-shell {
      width: 100%;
      max-width: 780px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .mkpi-card {
      background: #ffffff;
      border: 2px solid #bae6fd;
      border-radius: 18px;
      padding: 16px 18px;
      box-shadow: 0 8px 24px rgba(2, 132, 199, 0.08);
    }
    .mkpi-hero {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    .mkpi-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 12px;
      border-radius: 999px;
      background: #e0f2fe;
      color: #0369a1;
      border: 1.5px solid #7dd3fc;
      font-size: 12px;
      font-weight: 800;
    }
    .mkpi-title {
      margin: 0;
      font-size: clamp(20px, 4vw, 27px);
      font-weight: 900;
      color: #0f172a;
      line-height: 1.25;
    }
    .mkpi-sub {
      margin: 0;
      font-size: 13px;
      font-weight: 600;
      color: #475569;
      line-height: 1.5;
    }
    .mkpi-formula-strip {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 6px;
      margin-top: 2px;
    }
    .mkpi-formula-chip {
      padding: 4px 10px;
      border-radius: 8px;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      font-size: 11.5px;
      font-weight: 800;
      color: #334155;
    }
    .mkpi-course-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      width: 100%;
      margin-top: 6px;
    }
    .mkpi-course-btn {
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
    .mkpi-course-btn:hover {
      transform: translateY(-2px);
      border-color: #0284c7;
      background: #f0f9ff;
      box-shadow: 0 8px 18px rgba(2, 132, 199, 0.14);
    }
    .mkpi-course-btn.is-mix {
      border-color: #38bdf8;
      background: linear-gradient(135deg, #f0f9ff 0%, #ecfdf5 100%);
    }
    .mkpi-course-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .mkpi-course-name {
      font-size: 14.5px;
      font-weight: 900;
      color: #0f172a;
    }
    .mkpi-course-tag {
      font-size: 10.5px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
      background: #e0f2fe;
      color: #0369a1;
    }
    .mkpi-course-desc {
      font-size: 11.5px;
      font-weight: 600;
      color: #475569;
      line-height: 1.4;
    }

    /* プレイ画面 */
    .mkpi-topbar {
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
    .mkpi-pills {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .mkpi-pill {
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      background: #f1f5f9;
      color: #334155;
      border: 1.5px solid #e2e8f0;
    }
    .mkpi-pill.blue { background: #e0f2fe; color: #0369a1; border-color: #7dd3fc; }
    .mkpi-pill.green { background: #d1fae5; color: #047857; border-color: #6ee7b7; }
    .mkpi-pill.amber { background: #fef3c7; color: #92400e; border-color: #fcd34d; }
    .mkpi-pill.red { background: #fee2e2; color: #b91c1c; border-color: #fca5a5; }
    .mkpi-timer-track {
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: #e2e8f0;
      overflow: hidden;
    }
    .mkpi-timer-bar {
      height: 100%;
      background: linear-gradient(90deg, #0284c7, #10b981);
      transition: width 0.1s linear;
    }
    .mkpi-timer-bar.low {
      background: linear-gradient(90deg, #ef4444, #f97316);
    }
    .mkpi-mode-toggle {
      display: inline-flex;
      background: #f1f5f9;
      border: 1.5px solid #cbd5e1;
      border-radius: 12px;
      padding: 3px;
      gap: 4px;
    }
    .mkpi-mode-opt {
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
    .mkpi-mode-opt.active {
      background: #ffffff;
      color: #0369a1;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.10);
    }

    .mkpi-mini-btn {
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
    .mkpi-mini-btn:hover { background: #f8fafc; border-color: #0284c7; }
    .mkpi-mini-btn.active { background: #fef3c7; border-color: #f59e0b; color: #92400e; }

    .mkpi-q-card {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .mkpi-q-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .mkpi-q-tag {
      padding: 3px 10px;
      border-radius: 999px;
      background: #e0f2fe;
      color: #0369a1;
      font-size: 11.5px;
      font-weight: 900;
    }
    .mkpi-q-num {
      font-size: 12px;
      font-weight: 800;
      color: #64748b;
    }
    .mkpi-kpi-strip {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 8px;
    }
    .mkpi-kpi-box {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 8px 10px;
      text-align: center;
    }
    .mkpi-kpi-k {
      font-size: 11px;
      font-weight: 800;
      color: #64748b;
    }
    .mkpi-kpi-v {
      font-size: 16px;
      font-weight: 900;
      color: #0f172a;
      margin-top: 2px;
      font-variant-numeric: tabular-nums;
    }
    .mkpi-prompt {
      margin: 0;
      font-size: 16px;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.55;
      white-space: pre-line;
    }
    .mkpi-hint-box {
      padding: 8px 12px;
      border-radius: 10px;
      background: #fffbeb;
      border: 1.5px solid #fcd34d;
      color: #92400e;
      font-size: 12.5px;
      font-weight: 800;
    }

    .mkpi-choices {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .mkpi-choice {
      appearance: none;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 13px 14px;
      border-radius: 14px;
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      font-size: 15px;
      font-weight: 800;
      text-align: left;
      cursor: pointer;
      font-family: inherit;
      box-shadow: 0 3px 0 #cbd5e1;
      transition: transform 0.08s, border-color 0.12s, background 0.12s;
    }
    .mkpi-choice:hover:not(:disabled) {
      border-color: #0284c7;
      background: #f0f9ff;
    }
    .mkpi-choice:active:not(:disabled) {
      transform: translateY(2px);
      box-shadow: 0 1px 0 #cbd5e1;
    }
    .mkpi-choice.is-correct {
      background: #d1fae5;
      border-color: #10b981;
      color: #065f46;
      box-shadow: 0 3px 0 #10b981;
    }
    .mkpi-choice.is-wrong {
      background: #fee2e2;
      border-color: #ef4444;
      color: #991b1b;
      box-shadow: 0 3px 0 #ef4444;
    }
    .mkpi-choice-num {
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

    .mkpi-feedback {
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
    .mkpi-feedback.ok {
      background: #ecfdf5;
      border: 2px solid #6ee7b7;
      color: #065f46;
    }
    .mkpi-feedback.ng {
      background: #fef2f2;
      border: 2px solid #fca5a5;
      color: #991b1b;
    }
    .mkpi-btn-primary {
      appearance: none;
      border: none;
      background: linear-gradient(135deg, #0284c7 0%, #0ea5e9 100%);
      color: #ffffff;
      border-radius: 12px;
      padding: 10px 18px;
      font-size: 14px;
      font-weight: 900;
      cursor: pointer;
      font-family: inherit;
      box-shadow: 0 4px 12px rgba(2, 132, 199, 0.28);
    }
    .mkpi-btn-secondary {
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

    /* リザルト */
    .mkpi-rank-badge {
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
    .mkpi-result-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
      width: 100%;
    }
    .mkpi-review-list {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 8px;
      text-align: left;
      margin-top: 6px;
    }
    .mkpi-review-item {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 12.5px;
      line-height: 1.5;
    }

    @media (max-width: 620px) {
      .mkpi-course-grid,
      .mkpi-choices {
        grid-template-columns: 1fr;
      }
      .mkpi-prompt {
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

  const DURATION_SEC = 60;

  let screen = 'title'; // 'title' | 'play' | 'result'
  let courseId = 'mix';
  let timedMode = true; // true: 60秒タイムアタック / false: じっくり8問練習
  let questions = [];
  let qIndex = 0;
  let score = 0;
  let combo = 0;
  let correctCount = 0;
  let answeredCount = 0;
  let answered = false;
  let selectedIdx = -1;
  let hintOpen = false;
  let hintUsedCount = 0;
  let wrongLog = [];
  let timeLeft = DURATION_SEC;
  let isTimeUp = false;
  let timerId = null;
  let autoNextId = null;
  let destroyed = false;

  const root = document.createElement('div');
  root.className = 'mkpi-root';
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
    if (courseId === 'basic') return genBasicQuestion();
    if (courseId === 'reverse') return genReverseQuestion();
    if (courseId === 'improve') return genImproveQuestion();
    const r = qIndex % 3;
    return r === 0 ? genBasicQuestion() : r === 1 ? genReverseQuestion() : genImproveQuestion();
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
    hintUsedCount = 0;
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

    // 60秒タイマー時はテンポよく自動で次の問題へ（Enterやボタンで即送りもOK）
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
        <div class="mkpi-shell">
          <section class="mkpi-card mkpi-hero">
            <span class="mkpi-badge">📊 暗算でパッと答える Webマーケ基礎筋トレ</span>
            <h1 class="mkpi-title">Webマーケ数字トレーニング</h1>
            <p class="mkpi-sub">
              電卓なしで暗算できるキリのいい数字だけ！<br>
              CPA・CPC・CVR・ROASの感覚を、反復クイズでパッと身につけよう。
            </p>
            <div class="mkpi-formula-strip">
              <span class="mkpi-formula-chip">CPA = 広告費 ÷ CV</span>
              <span class="mkpi-formula-chip">CPA = CPC ÷ CVR</span>
              <span class="mkpi-formula-chip">CTR = クリック ÷ 表示</span>
              <span class="mkpi-formula-chip">ROAS = 売上 ÷ 広告費</span>
            </div>

            <div class="mkpi-mode-toggle" role="group" aria-label="タイマー設定">
              <button type="button" class="mkpi-mode-opt ${timedMode ? 'active' : ''}" data-timed="1">⏱️ 60秒タイムアタック</button>
              <button type="button" class="mkpi-mode-opt ${!timedMode ? 'active' : ''}" data-timed="0">📖 じっくり${QUESTIONS_PER_RUN}問（タイマーなし）</button>
            </div>

            <div class="mkpi-course-grid">
              ${COURSES.map((c) => `
                <button type="button" class="mkpi-course-btn ${c.id === 'mix' ? 'is-mix' : ''}" data-course="${c.id}">
                  <div class="mkpi-course-top">
                    <span class="mkpi-course-name">${c.emoji} ${c.name}</span>
                    <span class="mkpi-course-tag">${c.badge}</span>
                  </div>
                  <div class="mkpi-course-desc">${c.desc}</div>
                </button>
              `).join('')}
            </div>

            <div style="font-size:12px;font-weight:800;color:#64748b;margin-top:4px;">
              🏆 ${season}ベスト：${best.toLocaleString()} pts ／ キーボード 1〜4 で回答・H で公式ヒント・Enter で次へ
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
        <div class="mkpi-shell">
          <div class="mkpi-topbar">
            <div class="mkpi-pills">
              <span class="mkpi-pill blue">${course.emoji} ${course.name}</span>
              ${timedMode
                ? `<span class="mkpi-pill ${timeLeft <= 10 ? 'red' : 'blue'}" data-el="time">⏱️ ${Math.ceil(timeLeft)}s</span>`
                : `<span class="mkpi-pill">Q.${qIndex + 1} / ${questions.length}</span>`
              }
              <span class="mkpi-pill amber">⚡ ${score.toLocaleString()} pts</span>
              ${combo >= 2 ? `<span class="mkpi-pill green">🔥 ${combo}連続</span>` : ''}
            </div>
            <div class="mkpi-pills">
              <button type="button" class="mkpi-mini-btn ${hintOpen ? 'active' : ''}" data-action="hint">
                💡 公式ヒント (H)
              </button>
              <button type="button" class="mkpi-mini-btn" data-action="quit">コース選択</button>
            </div>
          </div>

          ${timedMode ? `
            <div class="mkpi-timer-track">
              <div class="mkpi-timer-bar ${timeLeft <= 10 ? 'low' : ''}" data-el="tbar" style="width:${(timeLeft / DURATION_SEC) * 100}%"></div>
            </div>
          ` : ''}

          <section class="mkpi-card mkpi-q-card">
            <div class="mkpi-q-meta">
              <span class="mkpi-q-tag">${q.tag}</span>
              <span class="mkpi-q-num">Q.${qIndex + 1}（正解 ${correctCount} / ${answeredCount}）</span>
            </div>

            <div class="mkpi-kpi-strip">
              ${q.kpiRow.map((item) => `
                <div class="mkpi-kpi-box">
                  <div class="mkpi-kpi-k">${item.k}</div>
                  <div class="mkpi-kpi-v">${item.v}</div>
                </div>
              `).join('')}
            </div>

            <p class="mkpi-prompt">${q.prompt}</p>

            ${hintOpen ? `<div class="mkpi-hint-box">💡 ${q.hint}</div>` : ''}

            <div class="mkpi-choices">
              ${q.choices.map((c, idx) => {
                let cls = 'mkpi-choice';
                if (answered && !isTimeUp) {
                  if (c.isCorrect) cls += ' is-correct';
                  else if (idx === selectedIdx) cls += ' is-wrong';
                }
                return `
                  <button type="button" class="${cls}" data-idx="${idx}" ${answered ? 'disabled' : ''}>
                    <span class="mkpi-choice-num">${idx + 1}</span>
                    <span>${c.label}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${isTimeUp ? `
              <div class="mkpi-feedback ng">
                <div>⏱️ TIME UP!（60秒終了・結果を集計中…）</div>
              </div>
            ` : answered ? `
              <div class="mkpi-feedback ${isOk ? 'ok' : 'ng'}">
                <div>
                  <div>${isOk ? '⭕ 正解！' : '❌ ざんねん！'} ${q.explain}</div>
                </div>
                <button type="button" class="mkpi-btn-primary" data-action="next">
                  ${!timedMode && qIndex + 1 >= questions.length ? '🏆 結果を見る (Enter)' : '▶ 次の問題へ (Enter)'}
                </button>
              </div>
            ` : ''}
          </section>
        </div>
      `;

      root.querySelector('[data-action="hint"]').addEventListener('click', () => {
        if (isTimeUp) return;
        if (!hintOpen) {
          hintOpen = true;
          hintUsedCount += 1;
        } else {
          hintOpen = false;
        }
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
        <div class="mkpi-shell">
          <section class="mkpi-card mkpi-hero">
            <span class="mkpi-badge">${course.emoji} ${course.name}（${timedMode ? '⏱️ 60秒アタック' : `📖 ${QUESTIONS_PER_RUN}問練習`}）完了！</span>
            ${isNew ? '<span class="mkpi-pill amber">🎉 今月の NEW RECORD!</span>' : ''}
            <div class="mkpi-rank-badge" style="color:${rank.color};background:${rank.bg};">${rank.grade}</div>
            <div style="font-size:14px;font-weight:900;color:${rank.color};">${rank.label}</div>
            <h2 class="mkpi-title">${score.toLocaleString()} pts</h2>

            <div class="mkpi-result-grid">
              <div class="mkpi-kpi-box">
                <div class="mkpi-kpi-k">正答率</div>
                <div class="mkpi-kpi-v">${acc}%</div>
              </div>
              <div class="mkpi-kpi-box">
                <div class="mkpi-kpi-k">正解数</div>
                <div class="mkpi-kpi-v">${correctCount} / ${totalSolved}</div>
              </div>
              <div class="mkpi-kpi-box">
                <div class="mkpi-kpi-k">今月ベスト</div>
                <div class="mkpi-kpi-v">${Math.max(best, score).toLocaleString()}</div>
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
              <button type="button" class="mkpi-btn-primary" data-action="retry">🔄 もう1セット練習（新問題）</button>
              <button type="button" class="mkpi-btn-secondary" data-action="courses">📚 コース・タイマー変更</button>
              <button type="button" class="mkpi-btn-secondary" data-action="share">📋 結果をコピー</button>
            </div>
            <div data-el="toast" style="font-size:12px;font-weight:800;color:#059669;min-height:16px;"></div>

            ${wrongLog.length > 0 ? `
              <div style="width:100%;text-align:left;font-weight:900;font-size:13.5px;margin-top:4px;">
                📝 まちがえた問題の復習（${wrongLog.length}問）
              </div>
              <div class="mkpi-review-list">
                ${wrongLog.map((w) => `
                  <div class="mkpi-review-item">
                    <div style="font-weight:900;color:#0369a1;">[${w.tag}] 正解：${w.correctLabel}</div>
                    <div style="color:#334155;margin-top:2px;">${w.prompt.replace(/\n/g, ' ')}</div>
                    <div style="color:#059669;font-weight:800;margin-top:3px;">💡 ${w.explain}</div>
                  </div>
                `).join('')}
              </div>
            ` : '<div style="font-weight:900;color:#059669;font-size:14px;">✨ 全問正解パーフェクト！数字感覚バッチリです！</div>'}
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
      if (!hintOpen) {
        hintOpen = true;
        hintUsedCount += 1;
      } else {
        hintOpen = false;
      }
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
