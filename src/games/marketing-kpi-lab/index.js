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
const QUESTIONS_PER_RUN = 8;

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
  return `${Math.round(n).toLocaleString()}円`;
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
      const cpa = pick([2000, 3000, 4000, 5000, 8000, 10000, 15000]);
      const cv = pick([5, 10, 20, 25, 40, 50]);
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
        choices: buildNumericChoices(cpa, [cpa * 2, cpa * 0.5, cpa * 10, cpa / 10], fmtYen),
      };
    },
    // 2. CPC = 広告費 ÷ クリック数
    () => {
      const cpc = pick([40, 50, 80, 100, 120, 150, 200, 250]);
      const clicks = pick([200, 400, 500, 1000, 2000]);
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
        choices: buildNumericChoices(cpc, [cpc * 2, cpc * 0.5, cpc * 10, cpc / 10], fmtYen),
      };
    },
    // 3. CTR = クリック数 ÷ 表示回数 × 100
    () => {
      const ctr = pick([0.5, 1, 2, 2.5, 4, 5]);
      const imp = pick([10000, 20000, 40000, 50000, 100000]);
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
        choices: buildNumericChoices(ctr, [ctr * 2, ctr * 0.5, ctr * 10, ctr / 10], fmtPct),
      };
    },
    // 4. CVR = 獲得件数 ÷ クリック数 × 100
    () => {
      const cvr = pick([0.5, 1, 2, 2.5, 4, 5, 10]);
      const clicks = pick([200, 400, 500, 1000, 2000]);
      const cv = Math.round((clicks * cvr) / 100);
      return {
        tag: 'CVR（成約率）',
        prompt: `LPに ${clicks.toLocaleString()}人 が訪れ、${cv}件 の申し込みがありました。\nCVR（成約率）は何%？`,
        kpiRow: [
          { k: 'クリック数', v: `${clicks.toLocaleString()}人` },
          { k: '獲得件数 (CV)', v: `${cv}件` },
          { k: 'CVR', v: '？' },
        ],
        hint: '公式：CVR(%) ＝ 獲得件数 ÷ クリック数 × 100',
        explain: `CVR ＝ ${cv} ÷ ${clicks.toLocaleString()} × 100 ＝ ${fmtPct(cvr)}`,
        choices: buildNumericChoices(cvr, [cvr * 2, cvr * 0.5, cvr * 10, cvr / 10], fmtPct),
      };
    },
    // 5. ROAS = 売上 ÷ 広告費 × 100
    () => {
      const roas = pick([150, 200, 250, 300, 400, 500, 800]);
      const cost = pick([50000, 100000, 200000, 500000]);
      const sales = Math.round((cost * roas) / 100);
      return {
        tag: 'ROAS（広告費用対効果）',
        prompt: `広告費 ${fmtYen(cost)} をかけて、売上が ${fmtYen(sales)} でした。\nROAS（広告費に対する売上割合）は何%？`,
        kpiRow: [
          { k: '広告費', v: fmtYen(cost) },
          { k: '売上', v: fmtYen(sales) },
          { k: 'ROAS', v: '？' },
        ],
        hint: '公式：ROAS(%) ＝ 売上 ÷ 広告費 × 100（100%でトントン）',
        explain: `ROAS ＝ ${fmtYen(sales)} ÷ ${fmtYen(cost)} × 100 ＝ ${fmtPct(roas)}`,
        choices: buildNumericChoices(roas, [roas * 2, roas * 0.5, roas / 10, roas + 100], fmtPct),
      };
    },
    // 6. CPC と CVR から CPA を計算（CPA = CPC ÷ CVR）
    () => {
      const cpc = pick([50, 80, 100, 150, 200, 300]);
      const cvr = pick([1, 2, 2.5, 4, 5]);
      const cpa = Math.round(cpc / (cvr / 100));
      return {
        tag: '超重要公式：CPA = CPC ÷ CVR',
        prompt: `CPC（1クリック単価）が ${fmtYen(cpc)}、CVR（成約率）が ${fmtPct(cvr)} のとき、\nCPA はいくらになる？`,
        kpiRow: [
          { k: 'CPC', v: fmtYen(cpc) },
          { k: 'CVR', v: fmtPct(cvr) },
          { k: 'CPA', v: '？' },
        ],
        hint: '公式：CPA ＝ CPC ÷ CVR（例：CVR 2% なら 0.02 で割る ＝ 50倍！）',
        explain: `CPA ＝ ${fmtYen(cpc)} ÷ ${cvr / 100} ＝ ${fmtYen(cpa)}`,
        choices: buildNumericChoices(cpa, [cpa * 2, cpa * 0.5, cpc * cvr, cpa / 10], fmtYen),
      };
    },
  ];
  return pick(generators)();
}

function genReverseQuestion() {
  const generators = [
    // 1. 目標CPA & CPC固定 → 必要なCVRは？
    () => {
      const targetCvr = pick([1, 2, 2.5, 4, 5, 10]);
      const cpc = pick([50, 100, 150, 200]);
      const targetCpa = Math.round(cpc / (targetCvr / 100));
      return {
        tag: '逆算：必要な CVR',
        prompt: `CPC が ${fmtYen(cpc)} の広告で、CPA を ${fmtYen(targetCpa)} 以下にしたい。\n必要な CVR（成約率）は何%以上？`,
        kpiRow: [
          { k: 'CPC', v: fmtYen(cpc) },
          { k: '目標 CPA', v: fmtYen(targetCpa) },
          { k: '必要 CVR', v: '？' },
        ],
        hint: '公式：必要CVR(%) ＝ CPC ÷ 目標CPA × 100',
        explain: `必要CVR ＝ ${fmtYen(cpc)} ÷ ${fmtYen(targetCpa)} × 100 ＝ ${fmtPct(targetCvr)}`,
        choices: buildNumericChoices(targetCvr, [targetCvr * 2, targetCvr * 0.5, targetCvr * 4, targetCvr / 10], fmtPct),
      };
    },
    // 2. 目標CPA & CVR固定 → 許容できる上限CPCは？
    () => {
      const cvr = pick([1, 2, 2.5, 4, 5]);
      const maxCpc = pick([40, 50, 80, 100, 120, 150, 200]);
      const targetCpa = Math.round(maxCpc / (cvr / 100));
      return {
        tag: '逆算：許容できる CPC',
        prompt: `LPの CVR が ${fmtPct(cvr)} のとき、CPA を ${fmtYen(targetCpa)} 以内におさめたい。\n1クリックあたり（CPC）いくらまで出してOK？`,
        kpiRow: [
          { k: '目標 CPA', v: fmtYen(targetCpa) },
          { k: 'CVR', v: fmtPct(cvr) },
          { k: '上限 CPC', v: '？' },
        ],
        hint: '公式：上限CPC ＝ 目標CPA × CVR',
        explain: `上限CPC ＝ ${fmtYen(targetCpa)} × ${cvr / 100} ＝ ${fmtYen(maxCpc)}`,
        choices: buildNumericChoices(maxCpc, [maxCpc * 2, maxCpc * 0.5, maxCpc * 10, maxCpc / 2 + 25], fmtYen),
      };
    },
    // 3. 目標獲得件数 & 目標CPA → 必要広告予算は？
    () => {
      const targetCpa = pick([3000, 4000, 5000, 8000, 10000]);
      const targetCv = pick([10, 20, 30, 50, 100]);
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
        choices: buildNumericChoices(budget, [budget * 2, budget * 0.5, budget / 10, budget * 10], fmtYen),
      };
    },
    // 4. 限界CPA（赤字にならない上限CPA）= 客単価 × 粗利率
    () => {
      const price = pick([6000, 8000, 10000, 12000, 20000, 30000]);
      const marginPct = pick([30, 40, 50, 60, 70, 80]);
      const limitCpa = Math.round((price * marginPct) / 100);
      return {
        tag: '逆算：限界CPA（損益分岐点）',
        prompt: `商品価格 ${fmtYen(price)}、粗利率 ${marginPct}% の商品があります。\n1回の購入で赤字にしない「限界CPA」はいくら？`,
        kpiRow: [
          { k: '商品価格', v: fmtYen(price) },
          { k: '粗利率', v: `${marginPct}%` },
          { k: '限界 CPA', v: '？' },
        ],
        hint: '公式：限界CPA ＝ 商品価格 × 粗利率（＝1個売れたときの粗利額）',
        explain: `1個売れると粗利は ${fmtYen(price)} × ${marginPct}% ＝ ${fmtYen(limitCpa)}。広告費がこれを超えると赤字！`,
        choices: buildNumericChoices(limitCpa, [price, price - limitCpa, limitCpa * 0.5, limitCpa * 2], fmtYen),
      };
    },
    // 5. 目標獲得件数 & CVR → 必要なクリック数は？
    () => {
      const cv = pick([10, 20, 30, 40, 50]);
      const cvr = pick([1, 2, 2.5, 4, 5]);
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
          [clicks * 2, clicks * 0.5, clicks / 10, clicks * 10],
          (n) => `${Math.round(n).toLocaleString()}回`
        ),
      };
    },
  ];
  return pick(generators)();
}

function genImproveQuestion() {
  const staticScenarios = [
    {
      tag: 'ボトルネック診断',
      prompt: '広告のクリック率（CTR）は 4.5% と絶好調なのに、申し込み率（CVR）が 0.2% と極端に低い。\nまず最優先で見直すべきは？',
      kpiRow: [
        { k: 'CTR', v: '4.5%（高い）' },
        { k: 'CVR', v: '0.2%（低い）' },
        { k: '優先箇所', v: '？' },
      ],
      hint: '人はたくさん来ているのに、来た後に申し込んでいない状態だよ！',
      explain: 'クリックは十分なので広告よりも「遷移先のLP（内容・訴求のズレ）や申込フォーム」の改善が最優先！',
      choices: shuffle([
        { label: 'LP（紹介ページ）の内容や申込フォーム', isCorrect: true },
        { label: '広告予算を今の2倍に増やす', isCorrect: false },
        { label: '広告の配信時間を深夜だけにする', isCorrect: false },
        { label: 'クリック率をさらに上げるため派手な画像にする', isCorrect: false },
      ]),
    },
    {
      tag: 'ボトルネック診断',
      prompt: 'ページを見た人の成約率（CVR）は 5.0% と優秀なのに、そもそも広告が全然クリックされない（CTR 0.1%）。\nまず改善すべきは？',
      kpiRow: [
        { k: 'CTR', v: '0.1%（低い）' },
        { k: 'CVR', v: '5.0%（高い）' },
        { k: '優先箇所', v: '？' },
      ],
      hint: 'ページを見てもらえれば売れるのに、入り口（広告）でスルーされている状態！',
      explain: 'LPの力は十分！入り口の「広告クリエイティブ（画像・見出し）やターゲティング」を改善してクリックを増やそう。',
      choices: shuffle([
        { label: '広告の画像・見出しやターゲティング', isCorrect: true },
        { label: '申込フォームの入力項目を減らす', isCorrect: false },
        { label: '商品の値段を半額に値下げする', isCorrect: false },
        { label: 'ページ下部のよくある質問を書き直す', isCorrect: false },
      ]),
    },
    {
      tag: 'CPA改善のしくみ',
      prompt: 'CPA（顧客獲得単価）を今の「半分」にしたい！\n次のうち、CPAがちょうど半分になる変化はどれ？',
      kpiRow: [
        { k: '公式', v: 'CPA = CPC ÷ CVR' },
        { k: '目標', v: 'CPAを 1/2 に！' },
      ],
      hint: 'CPA ＝ CPC ÷ CVR。分子を半分にするか、分母を2倍にすると…？',
      explain: 'CPA ＝ CPC ÷ CVR なので、「CVRを2倍にする」か「CPCを半分にする」とCPAはちょうど半分になる！',
      choices: shuffle([
        { label: 'CPCそのまま、CVR（成約率）を 2倍 にする', isCorrect: true },
        { label: 'CPCそのまま、CVR（成約率）を 半分 にする', isCorrect: false },
        { label: 'CVRそのまま、広告費を 2倍 に増やす', isCorrect: false },
        { label: 'CVRそのまま、表示回数（IMP）を 2倍 にする', isCorrect: false },
      ]),
    },
    {
      tag: '利益とLTVの視点',
      prompt: '初回商品の価格は 3,000円（粗利 1,500円）なのに、CPA が 4,000円 かかっている。\nそれでも黒字にできている会社は何が高い？',
      kpiRow: [
        { k: '初回粗利', v: '1,500円' },
        { k: 'CPA', v: '4,000円' },
        { k: '黒字の秘密', v: '？' },
      ],
      hint: '1回目だけでは赤字でも、2回目・3回目と買い続けてもらえれば…？',
      explain: '1人のお客さんが生涯で生む利益＝LTV（リピート購入・継続契約）が高ければ、初回CPAが高くても回収できる！',
      choices: shuffle([
        { label: 'LTV（リピート率・継続利用による総売上）', isCorrect: true },
        { label: '広告のクリック単価（CPC）', isCorrect: false },
        { label: '広告の表示回数（インプレッション）', isCorrect: false },
        { label: 'サイトの直帰率（すぐ閉じる割合）', isCorrect: false },
      ]),
    },
  ];

  // 動的数値の改善シナリオも混ぜる
  const dynamicScenarios = [
    () => {
      const mult = pick([2, 3, 4]);
      const baseCvr = pick([0.5, 1, 1.5, 2]);
      const nextCvr = baseCvr * mult;
      const cpc = pick([100, 120, 150, 200]);
      const nowCpa = Math.round(cpc / (baseCvr / 100));
      const targetCpa = Math.round(nowCpa / mult);
      return {
        tag: '改善シミュレーション',
        prompt: `現在 CPC ${fmtYen(cpc)}・CVR ${fmtPct(baseCvr)}（CPA ${fmtYen(nowCpa)}）。\nCPCはそのままで CPA を ${fmtYen(targetCpa)} にするには、CVRを何%に上げる必要がある？`,
        kpiRow: [
          { k: '現在 CPA', v: fmtYen(nowCpa) },
          { k: '目標 CPA', v: `${fmtYen(targetCpa)}（1/${mult}）` },
          { k: '必要 CVR', v: '？' },
        ],
        hint: `CPAを 1/${mult} にするには、CVRを ${mult}倍 にすればOK！`,
        explain: `CPAを 1/${mult} にするには、CVRを ${mult}倍（${fmtPct(baseCvr)} × ${mult} ＝ ${fmtPct(nextCvr)}）に改善すれば達成！`,
        choices: buildNumericChoices(nextCvr, [nextCvr * 2, baseCvr, nextCvr + 1, baseCvr * (mult + 1)], fmtPct),
      };
    },
    () => {
      const cpcNow = pick([120, 160, 200, 240, 300]);
      const cpcNext = cpcNow / 2;
      const cvrNow = pick([1, 2]);
      const cvrNext = cvrNow * 2;
      const cpaNow = Math.round(cpcNow / (cvrNow / 100));
      const cpaNext = Math.round(cpcNext / (cvrNext / 100));
      return {
        tag: 'ダブル改善のインパクト',
        prompt: `現在 CPA は ${fmtYen(cpaNow)}（CPC ${fmtYen(cpcNow)}・CVR ${fmtPct(cvrNow)}）。\nCPCを半分（${fmtYen(cpcNext)}）にし、さらにCVRも2倍（${fmtPct(cvrNext)}）にしたら、新CPAはいくら？`,
        kpiRow: [
          { k: 'CPC', v: `${fmtYen(cpcNow)} → ${fmtYen(cpcNext)}` },
          { k: 'CVR', v: `${fmtPct(cvrNow)} → ${fmtPct(cvrNext)}` },
          { k: '新 CPA', v: '？' },
        ],
        hint: '分子が1/2、分母が2倍になると、全体は 1/4 になるよ！',
        explain: `新CPA ＝ ${fmtYen(cpcNext)} ÷ ${cvrNext / 100} ＝ ${fmtYen(cpaNext)}（元のちょうど 1/4！）`,
        choices: buildNumericChoices(cpaNext, [cpaNow / 2, cpaNow, cpaNext * 3, cpaNext / 2], fmtYen),
      };
    },
  ];

  if (Math.random() < 0.55) {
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

  let screen = 'title'; // 'title' | 'play' | 'result'
  let courseId = 'mix';
  let questions = [];
  let qIndex = 0;
  let score = 0;
  let combo = 0;
  let correctCount = 0;
  let answered = false;
  let selectedIdx = -1;
  let hintOpen = false;
  let hintUsedCount = 0;
  let wrongLog = [];
  let destroyed = false;

  const root = document.createElement('div');
  root.className = 'mkpi-root';
  container.innerHTML = '';
  container.appendChild(root);

  function startCourse(id) {
    courseId = id;
    questions = generateQuestionSet(id);
    qIndex = 0;
    score = 0;
    combo = 0;
    correctCount = 0;
    answered = false;
    selectedIdx = -1;
    hintOpen = false;
    hintUsedCount = 0;
    wrongLog = [];
    screen = 'play';
    sound.play('click');
    render();
  }

  function handleAnswer(idx) {
    if (screen !== 'play' || answered) return;
    const q = questions[qIndex];
    if (!q || !q.choices[idx]) return;

    answered = true;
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
  }

  function nextQuestion() {
    if (screen !== 'play') return;
    if (qIndex + 1 >= questions.length) {
      finishRun();
      return;
    }
    qIndex += 1;
    answered = false;
    selectedIdx = -1;
    hintOpen = false;
    sound.play('click');
    render();
  }

  function finishRun() {
    screen = 'result';
    const res = scoreApi.submit(meta.id, score);
    const rank = getRank(correctCount, questions.length, score);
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
            <span class="mkpi-badge">📊 実務マーケティング筋トレ ／ 全${QUESTIONS_PER_RUN}問ランダム生成</span>
            <h1 class="mkpi-title">Webマーケ数字トレーニング</h1>
            <p class="mkpi-sub">
              「広告費と獲得数からCPAは？」「目標CPAにするにはCVR何%？」「まずどこを改善する？」<br>
              基本だけど反復しないと身につかないWebマーケの計算＆判断を、何度でも練習しよう！
            </p>
            <div class="mkpi-formula-strip">
              <span class="mkpi-formula-chip">CPA = 広告費 ÷ CV</span>
              <span class="mkpi-formula-chip">CPA = CPC ÷ CVR</span>
              <span class="mkpi-formula-chip">CTR = クリック ÷ 表示</span>
              <span class="mkpi-formula-chip">ROAS = 売上 ÷ 広告費</span>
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

      root.querySelectorAll('[data-course]').forEach((btn) => {
        btn.addEventListener('click', () => startCourse(btn.dataset.course));
      });
      return;
    }

    if (screen === 'play') {
      const q = questions[qIndex];
      const course = COURSES.find((c) => c.id === courseId) || COURSES[3];
      const isOk = answered && selectedIdx >= 0 && q.choices[selectedIdx]?.isCorrect;

      root.innerHTML = `
        <div class="mkpi-shell">
          <div class="mkpi-topbar">
            <div class="mkpi-pills">
              <span class="mkpi-pill blue">${course.emoji} ${course.name}</span>
              <span class="mkpi-pill">Q.${qIndex + 1} / ${questions.length}</span>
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

          <section class="mkpi-card mkpi-q-card">
            <div class="mkpi-q-meta">
              <span class="mkpi-q-tag">${q.tag}</span>
              <span class="mkpi-q-num">正解数 ${correctCount} / ${qIndex + (answered ? 1 : 0)}</span>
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
                if (answered) {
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

            ${answered ? `
              <div class="mkpi-feedback ${isOk ? 'ok' : 'ng'}">
                <div>
                  <div>${isOk ? '⭕ 正解！' : '❌ ざんねん！'} ${q.explain}</div>
                </div>
                <button type="button" class="mkpi-btn-primary" data-action="next">
                  ${qIndex + 1 >= questions.length ? '🏆 結果を見る (Enter)' : '▶ 次の問題へ (Enter)'}
                </button>
              </div>
            ` : ''}
          </section>
        </div>
      `;

      root.querySelector('[data-action="hint"]').addEventListener('click', () => {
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
        screen = 'title';
        sound.play('click');
        render();
      });
      root.querySelectorAll('[data-idx]').forEach((btn) => {
        btn.addEventListener('click', () => handleAnswer(Number(btn.dataset.idx)));
      });
      const nextBtn = root.querySelector('[data-action="next"]');
      if (nextBtn) nextBtn.addEventListener('click', nextQuestion);
      return;
    }

    if (screen === 'result') {
      const rank = getRank(correctCount, questions.length, score);
      const acc = Math.round((correctCount / questions.length) * 100);
      const course = COURSES.find((c) => c.id === courseId) || COURSES[3];
      const isNew = Boolean(resultMeta && resultMeta.isNewRecord && score > 0);

      root.innerHTML = `
        <div class="mkpi-shell">
          <section class="mkpi-card mkpi-hero">
            <span class="mkpi-badge">${course.emoji} ${course.name} 完了！</span>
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
                <div class="mkpi-kpi-v">${correctCount} / ${questions.length}</div>
              </div>
              <div class="mkpi-kpi-box">
                <div class="mkpi-kpi-k">今月ベスト</div>
                <div class="mkpi-kpi-v">${Math.max(best, score).toLocaleString()}</div>
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
              <button type="button" class="mkpi-btn-primary" data-action="retry">🔄 もう1セット練習（新問題）</button>
              <button type="button" class="mkpi-btn-secondary" data-action="courses">📚 別のコースを選ぶ</button>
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
          extra: `${course.name} 正解 ${correctCount}/${questions.length}問（正答率${acc}%）`,
        });
        const t = root.querySelector('[data-el="toast"]');
        if (t) t.textContent = ok ? '✅ 結果をコピーしました！' : '⚠️ コピーできませんでした';
      });
    }
  }

  function handleKeyDown(e) {
    if (destroyed || screen !== 'play') return;
    if (!answered && e.key >= '1' && e.key <= '4') {
      e.preventDefault();
      handleAnswer(Number(e.key) - 1);
    } else if (answered && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      nextQuestion();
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
      window.removeEventListener('keydown', handleKeyDown);
      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
      container.innerHTML = '';
    },
  };
}
