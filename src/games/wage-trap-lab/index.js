/**
 * HackerGames 学習・実用トレーニング
 * 『バイト＆実質時給ラボ（時間単価の罠）』
 *
 * 「時給が高い＝稼げる」とは限らない！
 * 移動時間・準備時間・身だしなみ経費・月に働ける回数まで含めて考える
 * 「実質時給」と「月収のリアル」を、暗算クイズで体感マスターするお金の教育アプリ。
 * - 4コース構成（基本の月収計算 / 実質時給の罠 / AとBどっちが得？比較 / 総合ミックス）
 * - 60秒タイムアタック（デフォルトON）＋じっくり8問練習の切替対応
 * - 電卓不要のキリのいい暗算数値のみランダム生成・ひっかけなし
 */

export const meta = {
  id: 'wage-trap-lab',
  title: 'バイト＆実質時給ラボ',
  subtitle: '時給が高いのに稼げない!? 移動・準備・経費・回数から「時間単価の罠」を見抜く暗算トレーニング',
  category: 'study',
  grade: ['all'],
  playTime: 'short',
  tags: ['お金の勉強', '時給', '算数', 'ビジネス', '生活'],
  controls: 'タップ / 1〜4キー・Enter',
  accent: '#059669',
  emoji: '💼',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-wage-trap-lab-styles';
const QUESTIONS_PER_RUN = 8;
const DURATION_SEC = 60;

const COURSES = [
  {
    id: 'monthly',
    emoji: '💵',
    name: '基本の月収計算',
    desc: '時給 × 1日の時間 × 月の日数で、1ヶ月の給料をパッと暗算する基礎トレ',
    badge: '入門〜基礎',
  },
  {
    id: 'realwage',
    emoji: '⏱️',
    name: '実質時給の罠（移動・準備・経費）',
    desc: '往復の移動時間・授業の準備時間・洋服や交通費を引いた「本当の時給」を計算！',
    badge: 'ここが核心',
  },
  {
    id: 'compare',
    emoji: '⚖️',
    name: 'AとBどっちが得？（仕事比較）',
    desc: '高時給で回数が少ない仕事 vs 安定シフトの仕事。月収や実質時給でどっちが得？',
    badge: '実践判断',
  },
  {
    id: 'mix',
    emoji: '🏆',
    name: '総合ミックス（全範囲）',
    desc: '月収・実質時給・仕事比較をランダム出題！時間単価の罠を見抜く力を総合テスト',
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
    if (!Number.isFinite(w) || w <= 0) continue;
    const label = formatter(w);
    if (seen.has(label)) continue;
    seen.add(label);
    options.push({ label, isCorrect: false });
    if (options.length === 4) break;
  }
  const fallbacks = [correctVal + 200, correctVal + 500, Math.max(200, correctVal - 200), correctVal * 2];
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
// 問題ジェネレーター（すべて暗算でパッと解けるキリのいい数字）
// ============================================================

function genMonthlyQuestion() {
  const generators = [
    // 1. 居酒屋・カフェの月収
    () => {
      const job = pick(['居酒屋', 'カフェ', 'コンビニ', 'スーパー']);
      const wage = pick([1000, 1100, 1200, 1500]);
      const hours = pick([4, 5]);
      const days = pick([8, 10, 12, 15]);
      const monthly = wage * hours * days;
      return {
        tag: `基本の月収（${job}）`,
        prompt: `時給 ${fmtYen(wage)} の${job}バイト。\n1日 ${hours}時間 × 月 ${days}日 働くと、1ヶ月の給料はいくら？`,
        kpiRow: [
          { k: '時給', v: fmtYen(wage) },
          { k: '1日の時間', v: `${hours}時間` },
          { k: '月の日数', v: `${days}日` },
        ],
        hint: `まず1日分（${fmtYen(wage)} × ${hours}時間 ＝ ${fmtYen(wage * hours)}）を出して、${days}日を掛けよう！`,
        explain: `1日 ${fmtYen(wage * hours)} × ${days}日 ＝ 月収 ${fmtYen(monthly)}`,
        choices: buildNumericChoices(monthly, [monthly + 10000, Math.max(10000, monthly - 10000), wage * hours * (days + 2), monthly * 2]),
      };
    },
    // 2. 家庭教師・単発バイトの月収
    () => {
      const wage = pick([2000, 2500, 3000]);
      const hours = pick([1, 2]);
      const times = pick([4, 6, 8]);
      const monthly = wage * hours * times;
      return {
        tag: '高時給バイトの月収（家庭教師）',
        prompt: `時給 ${fmtYen(wage)} の家庭教師バイト。\n1回 ${hours}時間 × 月 ${times}回 しか入れないとき、1ヶ月の給料はいくら？`,
        kpiRow: [
          { k: '時給', v: fmtYen(wage) },
          { k: '1回の時間', v: `${hours}時間` },
          { k: '月の回数', v: `${times}回` },
        ],
        hint: `1回分（${fmtYen(wage * hours)}）× 月 ${times}回 で計算しよう！`,
        explain: `1回 ${fmtYen(wage * hours)} × ${times}回 ＝ 月収 ${fmtYen(monthly)}（時給は高くても回数が少ないと月収は控えめ！）`,
        choices: buildNumericChoices(monthly, [monthly + 10000, Math.max(5000, monthly - 5000), monthly * 2, wage * times * 3]),
      };
    },
  ];
  return pick(generators)();
}

function genRealWageQuestion() {
  const generators = [
    // 1. 往復の移動時間を含めた実質時給
    () => {
      const wage = pick([2000, 2400, 3000]);
      const workH = 1;
      const moveH = pick([1, 2]);
      const totalH = workH + moveH;
      const realWage = wage / totalH;
      return {
        tag: '実質時給の罠（移動時間）',
        prompt: `時給 ${fmtYen(wage)} で ${workH}時間 だけ働く家庭教師。\nでも往復の移動に ${moveH}時間 かかる（合計 ${totalH}時間拘束）！本当の実質時給はいくら？`,
        kpiRow: [
          { k: 'もらえる給料', v: fmtYen(wage) },
          { k: '働く時間', v: `${workH}時間` },
          { k: '往復の移動', v: `${moveH}時間` },
        ],
        hint: `公式：実質時給 ＝ もらえる給料 ÷（働く時間 ＋ 移動時間）`,
        explain: `${fmtYen(wage)} ÷ 合計 ${totalH}時間 ＝ 実質時給 ${fmtYen(realWage)}！（時給の見た目よりずっと低い！）`,
        choices: buildNumericChoices(realWage, [wage, realWage + 500, Math.max(500, realWage - 300), realWage * 2]),
      };
    },
    // 2. 準備時間＋移動時間を含めた実質時給
    () => {
      const pay = pick([3000, 4000, 6000]);
      const workH = 1;
      const prepMin = 30;
      const moveMin = 30;
      const totalH = 2; // 1h + 30m + 30m = 2h
      const realWage = pay / totalH;
      return {
        tag: '実質時給の罠（準備＋移動）',
        prompt: `1時間 ${fmtYen(pay)} の個別指導バイト。\n毎回、授業の準備に ${prepMin}分・往復の移動に ${moveMin}分 かかる（合計 ${totalH}時間）！実質時給はいくら？`,
        kpiRow: [
          { k: '1回の給料', v: fmtYen(pay) },
          { k: '授業時間', v: '1時間' },
          { k: '準備＋移動', v: '合計 1時間' },
        ],
        hint: '準備30分＋移動30分＝1時間！働く1時間と合わせて「合計2時間」で割ろう。',
        explain: `${fmtYen(pay)} ÷ 合計2時間 ＝ 実質時給 ${fmtYen(realWage)}！（準備や移動も自分の時間だよ）`,
        choices: buildNumericChoices(realWage, [pay, realWage + 500, Math.max(500, realWage - 500), pay / 3]),
      };
    },
    // 3. 身だしなみ・洋服・床屋・交通費などの自腹経費を引いた実質手取り
    () => {
      const gross = pick([50000, 60000, 80000]);
      const expense = pick([10000, 15000, 20000]);
      const net = gross - expense;
      return {
        tag: '実質手取りの罠（身だしなみ＆交通費）',
        prompt: `月収 ${fmtYen(gross)} のおしゃれな接客バイト。\nでも洋服代・美容院代・自腹の交通費で月に ${fmtYen(expense)} かかる！手元に残るお金はいくら？`,
        kpiRow: [
          { k: '月収（額面）', v: fmtYen(gross) },
          { k: '洋服・美容院・交通費', v: `−${fmtYen(expense)}` },
          { k: '実質の手残り', v: '？' },
        ],
        hint: '給料から、その仕事のためにかかる自腹の経費を引こう！',
        explain: `${fmtYen(gross)} − 経費 ${fmtYen(expense)} ＝ 実質の手残りは ${fmtYen(net)}！`,
        choices: buildNumericChoices(net, [gross, net + 5000, Math.max(10000, net - 5000), gross + expense]),
      };
    },
    // 4. 経費を引いた後の実質時給
    () => {
      const hours = pick([40, 50]);
      const realWage = pick([900, 1000, 1100]);
      const expense = 10000;
      const gross = realWage * hours + expense;
      return {
        tag: '経費こみの実質時給',
        prompt: `月に ${hours}時間 働いて給料は ${fmtYen(gross)}。\nでも交通費や身だしなみ経費が月 ${fmtYen(expense)} かかる！手取りベースの実質時給はいくら？`,
        kpiRow: [
          { k: '月の給料', v: fmtYen(gross) },
          { k: '月の経費', v: `−${fmtYen(expense)}` },
          { k: '月の労働時間', v: `${hours}時間` },
        ],
        hint: `まず手取り（${fmtYen(gross)} − ${fmtYen(expense)} ＝ ${fmtYen(gross - expense)}）を出して、${hours}時間で割ろう！`,
        explain: `手取り ${fmtYen(gross - expense)} ÷ ${hours}時間 ＝ 実質時給 ${fmtYen(realWage)}！`,
        choices: buildNumericChoices(realWage, [Math.round(gross / hours), realWage + 200, Math.max(500, realWage - 200), realWage + 500]),
      };
    },
  ];
  return pick(generators)();
}

function genCompareQuestion() {
  const generators = [
    // 1. 居酒屋（安定シフト） vs 家庭教師（高時給だけど回数少ない）の月収比較
    () => {
      const aWage = pick([1100, 1200]);
      const aHours = 5;
      const aDays = pick([10, 12]);
      const aTotal = aWage * aHours * aDays;

      const bWage = pick([2500, 3000]);
      const bHours = 2;
      const bDays = pick([4, 6]);
      const bTotal = bWage * bHours * bDays;

      const aWins = aTotal > bTotal;
      const diff = Math.abs(aTotal - bTotal);
      const winner = aWins ? '仕事A（居酒屋）' : '仕事B（家庭教師）';
      const loser = aWins ? '仕事B（家庭教師）' : '仕事A（居酒屋）';

      return {
        tag: '高単価の罠：月収が多いのはどっち？',
        prompt: `【仕事A：近所の居酒屋】時給 ${fmtYen(aWage)} × 5時間 × 月${aDays}日\n【仕事B：家庭教師】時給 ${fmtYen(bWage)} × 2時間 × 月${bDays}回\n1ヶ月の合計収入が多いのはどっち？`,
        kpiRow: [
          { k: '仕事A（居酒屋）', v: `${fmtYen(aWage)}×5h×${aDays}日` },
          { k: '仕事B（家庭教師）', v: `${fmtYen(bWage)}×2h×${bDays}回` },
        ],
        hint: '時給の数字にだまされず、AとBそれぞれの「月収合計」を計算して比べよう！',
        explain: `Aは ${fmtYen(aTotal)}、Bは ${fmtYen(bTotal)}。よって ${winner} の方が ${fmtYen(diff)} 多い！`,
        choices: shuffle([
          { label: `${winner} の方が ${fmtYen(diff)} 多い`, isCorrect: true },
          { label: `${loser} の方が ${fmtYen(diff)} 多い`, isCorrect: false },
          { label: `${winner} の方が ${fmtYen(diff + 10000)} 多い`, isCorrect: false },
          { label: 'どちらも同じ金額', isCorrect: false },
        ]),
      };
    },
    // 2. 近いカフェ vs 遠い高時給バイト（移動時間込みの実質時給比較）
    () => {
      const aWage = pick([1200, 1300]);
      const bWage = pick([2000, 2200]); // 1時間勤務 + 往復1時間移動 → 実質1000 or 1100
      const bReal = bWage / 2;
      const diff = aWage - bReal;
      return {
        tag: '移動時間の罠：実質時給が高いのは？',
        prompt: `【仕事A：徒歩すぐのカフェ】時給 ${fmtYen(aWage)}（移動ほぼ0分）\n【仕事B：遠い家庭教師】時給 ${fmtYen(bWage)} で1時間勤務（往復移動に1時間）\n拘束時間あたりの「実質時給」が高いのはどっち？`,
        kpiRow: [
          { k: '仕事A（カフェ）', v: `時給 ${fmtYen(aWage)} / 移動0` },
          { k: '仕事B（家庭教師）', v: `${fmtYen(bWage)} / 拘束2時間` },
        ],
        hint: '仕事Bは「働く1時間＋移動1時間＝合計2時間」拘束されるから、時給を2で割って比べよう！',
        explain: `Aは実質 ${fmtYen(aWage)}、Bは ${fmtYen(bWage)}÷2＝実質 ${fmtYen(bReal)}！仕事Aの方が ${fmtYen(diff)} 高い！`,
        choices: shuffle([
          { label: `仕事A（カフェ）の方が実質 ${fmtYen(diff)} 高い`, isCorrect: true },
          { label: `仕事B（家庭教師）の方が実質 ${fmtYen(bWage - aWage)} 高い`, isCorrect: false },
          { label: `仕事B（家庭教師）の方が実質 ${fmtYen(diff)} 高い`, isCorrect: false },
          { label: 'どちらも実質時給は同じ', isCorrect: false },
        ]),
      };
    },
    // 3. 私服OKの仕事 vs 身だしなみ経費がかかる高月収の仕事
    () => {
      const aPay = pick([50000, 60000]);
      const bPay = aPay + 10000;
      const bCost = pick([15000, 20000]);
      const bNet = bPay - bCost;
      const diff = aPay - bNet;
      return {
        tag: '経費の罠：手残りが多いのはどっち？',
        prompt: `【仕事A：制服あり・近所】月収 ${fmtYen(aPay)}（自腹経費 0円）\n【仕事B：服装指定あり】月収 ${fmtYen(bPay)}（洋服・美容院・交通費で月 ${fmtYen(bCost)}）\n手元に残るお金が多いのはどっち？`,
        kpiRow: [
          { k: '仕事Aの手残り', v: `${fmtYen(aPay)} − 0円` },
          { k: '仕事Bの手残り', v: `${fmtYen(bPay)} − ${fmtYen(bCost)}` },
        ],
        hint: '仕事Bは月収が高く見えても、毎月かかる洋服・美容院・交通費を引いて比べよう！',
        explain: `Aは ${fmtYen(aPay)}、Bは ${fmtYen(bPay)}−${fmtYen(bCost)}＝${fmtYen(bNet)}。仕事Aの方が ${fmtYen(diff)} 多く残る！`,
        choices: shuffle([
          { label: `仕事A の方が ${fmtYen(diff)} 多く残る`, isCorrect: true },
          { label: `仕事B の方が ${fmtYen(10000)} 多く残る`, isCorrect: false },
          { label: `仕事B の方が ${fmtYen(diff)} 多く残る`, isCorrect: false },
          { label: 'どちらも手残りは同じ', isCorrect: false },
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
    if (courseId === 'monthly') q = genMonthlyQuestion();
    else if (courseId === 'realwage') q = genRealWageQuestion();
    else if (courseId === 'compare') q = genCompareQuestion();
    else {
      const r = list.length % 3;
      q = r === 0 ? genMonthlyQuestion() : r === 1 ? genRealWageQuestion() : genCompareQuestion();
    }
    if (used.has(q.prompt)) continue;
    used.add(q.prompt);
    list.push(q);
  }
  return list;
}

function getRank(correct, total, score) {
  const acc = total > 0 ? correct / total : 0;
  if (acc === 1 && score >= 1100) return { grade: 'S', label: 'お金の目利きマスター！', color: '#d97706', bg: '#fef3c7' };
  if (acc >= 0.85) return { grade: 'A', label: '時間単価の罠を見抜いた！', color: '#059669', bg: '#d1fae5' };
  if (acc >= 0.6) return { grade: 'B', label: '基本はバッチリ！', color: '#0284c7', bg: '#e0f2fe' };
  return { grade: 'C', label: '反復練習で伸びる！', color: '#475569', bg: '#f1f5f9' };
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .wtl-root {
      width: 100%;
      min-height: 100%;
      box-sizing: border-box;
      padding: 10px 12px 18px;
      background: linear-gradient(155deg, #ecfdf5 0%, #ffffff 52%, #fffbeb 100%);
      color: #0f172a;
      font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Yu Gothic UI", "Segoe UI", sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      user-select: none;
      -webkit-user-select: none;
    }
    .wtl-root *, .wtl-root *::before, .wtl-root *::after {
      box-sizing: border-box;
    }
    .wtl-shell {
      width: 100%;
      max-width: 780px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .wtl-card {
      background: #ffffff;
      border: 2px solid #a7f3d0;
      border-radius: 18px;
      padding: 16px 18px;
      box-shadow: 0 8px 24px rgba(5, 150, 105, 0.08);
    }
    .wtl-hero {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    .wtl-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 12px;
      border-radius: 999px;
      background: #d1fae5;
      color: #047857;
      border: 1.5px solid #6ee7b7;
      font-size: 12px;
      font-weight: 800;
    }
    .wtl-title {
      margin: 0;
      font-size: clamp(20px, 4vw, 27px);
      font-weight: 900;
      color: #0f172a;
      line-height: 1.25;
    }
    .wtl-sub {
      margin: 0;
      font-size: 13px;
      font-weight: 600;
      color: #475569;
      line-height: 1.5;
    }
    .wtl-formula-strip {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 6px;
      margin-top: 2px;
    }
    .wtl-formula-chip {
      padding: 4px 10px;
      border-radius: 8px;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      font-size: 11.5px;
      font-weight: 800;
      color: #334155;
    }
    .wtl-mode-toggle {
      display: inline-flex;
      background: #f1f5f9;
      border: 1.5px solid #cbd5e1;
      border-radius: 12px;
      padding: 3px;
      gap: 4px;
    }
    .wtl-mode-opt {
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
    .wtl-mode-opt.active {
      background: #ffffff;
      color: #047857;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.10);
    }
    .wtl-course-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      width: 100%;
      margin-top: 6px;
    }
    .wtl-course-btn {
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
    .wtl-course-btn:hover {
      transform: translateY(-2px);
      border-color: #059669;
      background: #ecfdf5;
      box-shadow: 0 8px 18px rgba(5, 150, 105, 0.12);
    }
    .wtl-course-btn.is-mix {
      border-color: #34d399;
      background: linear-gradient(135deg, #ecfdf5 0%, #fffbeb 100%);
    }
    .wtl-course-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .wtl-course-name {
      font-size: 14.5px;
      font-weight: 900;
      color: #0f172a;
    }
    .wtl-course-tag {
      font-size: 10.5px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 999px;
      background: #d1fae5;
      color: #047857;
    }
    .wtl-course-desc {
      font-size: 11.5px;
      font-weight: 600;
      color: #475569;
      line-height: 1.4;
    }

    /* プレイ画面 */
    .wtl-topbar {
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
    .wtl-pills {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .wtl-pill {
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      background: #f1f5f9;
      color: #334155;
      border: 1.5px solid #e2e8f0;
    }
    .wtl-pill.green { background: #d1fae5; color: #047857; border-color: #6ee7b7; }
    .wtl-pill.blue { background: #e0f2fe; color: #0369a1; border-color: #7dd3fc; }
    .wtl-pill.amber { background: #fef3c7; color: #92400e; border-color: #fcd34d; }
    .wtl-pill.red { background: #fee2e2; color: #b91c1c; border-color: #fca5a5; }

    .wtl-timer-track {
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: #e2e8f0;
      overflow: hidden;
    }
    .wtl-timer-bar {
      height: 100%;
      background: linear-gradient(90deg, #059669, #10b981);
      transition: width 0.1s linear;
    }
    .wtl-timer-bar.low {
      background: linear-gradient(90deg, #dc2626, #ef4444);
    }

    .wtl-mini-btn {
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
    .wtl-mini-btn:hover { background: #f8fafc; border-color: #059669; }
    .wtl-mini-btn.active { background: #fef3c7; border-color: #f59e0b; color: #92400e; }

    .wtl-q-card {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .wtl-q-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .wtl-q-tag {
      padding: 3px 10px;
      border-radius: 999px;
      background: #d1fae5;
      color: #047857;
      font-size: 11.5px;
      font-weight: 900;
    }
    .wtl-q-num {
      font-size: 12px;
      font-weight: 800;
      color: #64748b;
    }
    .wtl-kpi-strip {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(125px, 1fr));
      gap: 8px;
    }
    .wtl-kpi-box {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 8px 10px;
      text-align: center;
    }
    .wtl-kpi-k {
      font-size: 11px;
      font-weight: 800;
      color: #64748b;
    }
    .wtl-kpi-v {
      font-size: 15px;
      font-weight: 900;
      color: #0f172a;
      margin-top: 2px;
      font-variant-numeric: tabular-nums;
    }
    .wtl-prompt {
      margin: 0;
      font-size: 15.5px;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.55;
      white-space: pre-line;
    }
    .wtl-hint-box {
      padding: 8px 12px;
      border-radius: 10px;
      background: #fffbeb;
      border: 1.5px solid #fcd34d;
      color: #92400e;
      font-size: 12.5px;
      font-weight: 800;
    }

    .wtl-choices {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .wtl-choice {
      appearance: none;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 13px 14px;
      border-radius: 14px;
      border: 2px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      font-size: 14px;
      font-weight: 800;
      text-align: left;
      cursor: pointer;
      font-family: inherit;
      box-shadow: 0 3px 0 #cbd5e1;
      transition: transform 0.08s, border-color 0.12s, background 0.12s;
    }
    .wtl-choice:hover:not(:disabled) {
      border-color: #059669;
      background: #ecfdf5;
    }
    .wtl-choice:active:not(:disabled) {
      transform: translateY(2px);
      box-shadow: 0 1px 0 #cbd5e1;
    }
    .wtl-choice.is-correct {
      background: #d1fae5;
      border-color: #10b981;
      color: #065f46;
      box-shadow: 0 3px 0 #10b981;
    }
    .wtl-choice.is-wrong {
      background: #fee2e2;
      border-color: #ef4444;
      color: #991b1b;
      box-shadow: 0 3px 0 #ef4444;
    }
    .wtl-choice-num {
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

    .wtl-feedback {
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
    .wtl-feedback.ok {
      background: #ecfdf5;
      border: 2px solid #6ee7b7;
      color: #065f46;
    }
    .wtl-feedback.ng {
      background: #fef2f2;
      border: 2px solid #fca5a5;
      color: #991b1b;
    }
    .wtl-btn-primary {
      appearance: none;
      border: none;
      background: linear-gradient(135deg, #059669 0%, #10b981 100%);
      color: #ffffff;
      border-radius: 12px;
      padding: 10px 18px;
      font-size: 14px;
      font-weight: 900;
      cursor: pointer;
      font-family: inherit;
      box-shadow: 0 4px 12px rgba(5, 150, 105, 0.28);
    }
    .wtl-btn-secondary {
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

    .wtl-rank-badge {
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
    .wtl-result-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
      width: 100%;
    }
    .wtl-review-list {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 8px;
      text-align: left;
      margin-top: 6px;
    }
    .wtl-review-item {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 12.5px;
      line-height: 1.5;
    }

    @media (max-width: 620px) {
      .wtl-course-grid,
      .wtl-choices {
        grid-template-columns: 1fr;
      }
      .wtl-prompt {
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
  root.className = 'wtl-root';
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
    if (courseId === 'monthly') return genMonthlyQuestion();
    if (courseId === 'realwage') return genRealWageQuestion();
    if (courseId === 'compare') return genCompareQuestion();
    const r = qIndex % 3;
    return r === 0 ? genMonthlyQuestion() : r === 1 ? genRealWageQuestion() : genCompareQuestion();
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
      }, isOk ? 750 : 1500);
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
        <div class="wtl-shell">
          <section class="wtl-card wtl-hero">
            <span class="wtl-badge">💼 将来役立つお金の算数 ／ 時間単価の罠を見抜こう</span>
            <h1 class="wtl-title">バイト＆実質時給ラボ</h1>
            <p class="wtl-sub">
              「時給が高い仕事＝いちばん稼げる」とは限らない！<br>
              移動時間・準備時間・洋服や交通費・月に働ける回数まで暗算して、本当に得する仕事を見抜こう。
            </p>
            <div class="wtl-formula-strip">
              <span class="wtl-formula-chip">月収 ＝ 時給 × 時間 × 日数</span>
              <span class="wtl-formula-chip">実質時給 ＝ 手取り ÷（労働＋移動＋準備）</span>
            </div>

            <div class="wtl-mode-toggle" role="group" aria-label="タイマー設定">
              <button type="button" class="wtl-mode-opt ${timedMode ? 'active' : ''}" data-timed="1">⏱️ 60秒タイムアタック</button>
              <button type="button" class="wtl-mode-opt ${!timedMode ? 'active' : ''}" data-timed="0">📖 じっくり8問（タイマーなし）</button>
            </div>

            <div class="wtl-course-grid">
              ${COURSES.map((c) => `
                <button type="button" class="wtl-course-btn ${c.id === 'mix' ? 'is-mix' : ''}" data-course="${c.id}">
                  <div class="wtl-course-top">
                    <span class="wtl-course-name">${c.emoji} ${c.name}</span>
                    <span class="wtl-course-tag">${c.badge}</span>
                  </div>
                  <div class="wtl-course-desc">${c.desc}</div>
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
        <div class="wtl-shell">
          <div class="wtl-topbar">
            <div class="wtl-pills">
              <span class="wtl-pill green">${course.emoji} ${course.name}</span>
              ${timedMode
                ? `<span class="wtl-pill ${timeLeft <= 10 ? 'red' : 'blue'}" data-el="time">⏱️ ${Math.ceil(timeLeft)}s</span>`
                : `<span class="wtl-pill">Q.${qIndex + 1} / ${questions.length}</span>`
              }
              <span class="wtl-pill amber">⚡ ${score.toLocaleString()} pts</span>
              ${combo >= 2 ? `<span class="wtl-pill green">🔥 ${combo}連続</span>` : ''}
            </div>
            <div class="wtl-pills">
              <button type="button" class="wtl-mini-btn ${hintOpen ? 'active' : ''}" data-action="hint">
                💡 計算ヒント (H)
              </button>
              <button type="button" class="wtl-mini-btn" data-action="quit">コース選択</button>
            </div>
          </div>

          ${timedMode ? `
            <div class="wtl-timer-track">
              <div class="wtl-timer-bar ${timeLeft <= 10 ? 'low' : ''}" data-el="tbar" style="width:${(timeLeft / DURATION_SEC) * 100}%"></div>
            </div>
          ` : ''}

          <section class="wtl-card wtl-q-card">
            <div class="wtl-q-meta">
              <span class="wtl-q-tag">${q.tag}</span>
              <span class="wtl-q-num">Q.${qIndex + 1}（正解 ${correctCount} / ${answeredCount}）</span>
            </div>

            <div class="wtl-kpi-strip">
              ${q.kpiRow.map((item) => `
                <div class="wtl-kpi-box">
                  <div class="wtl-kpi-k">${item.k}</div>
                  <div class="wtl-kpi-v">${item.v}</div>
                </div>
              `).join('')}
            </div>

            <p class="wtl-prompt">${q.prompt}</p>

            ${hintOpen ? `<div class="wtl-hint-box">💡 ${q.hint}</div>` : ''}

            <div class="wtl-choices">
              ${q.choices.map((c, idx) => {
                let cls = 'wtl-choice';
                if (answered && !isTimeUp) {
                  if (c.isCorrect) cls += ' is-correct';
                  else if (idx === selectedIdx) cls += ' is-wrong';
                }
                return `
                  <button type="button" class="${cls}" data-idx="${idx}" ${answered ? 'disabled' : ''}>
                    <span class="wtl-choice-num">${idx + 1}</span>
                    <span>${c.label}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${isTimeUp ? `
              <div class="wtl-feedback ng">
                <div>⏱️ TIME UP!（60秒終了・結果を集計中…）</div>
              </div>
            ` : answered ? `
              <div class="wtl-feedback ${isOk ? 'ok' : 'ng'}">
                <div>
                  <div>${isOk ? '⭕ 正解！' : '❌ ざんねん！'} ${q.explain}</div>
                </div>
                <button type="button" class="wtl-btn-primary" data-action="next">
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
        <div class="wtl-shell">
          <section class="wtl-card wtl-hero">
            <span class="wtl-badge">${course.emoji} ${course.name}（${timedMode ? '⏱️ 60秒アタック' : '📖 8問練習'}）完了！</span>
            ${isNew ? '<span class="wtl-pill amber">🎉 今月の NEW RECORD!</span>' : ''}
            <div class="wtl-rank-badge" style="color:${rank.color};background:${rank.bg};">${rank.grade}</div>
            <div style="font-size:14px;font-weight:900;color:${rank.color};">${rank.label}</div>
            <h2 class="wtl-title">${score.toLocaleString()} pts</h2>

            <div class="wtl-result-grid">
              <div class="wtl-kpi-box">
                <div class="wtl-kpi-k">正答率</div>
                <div class="wtl-kpi-v">${acc}%</div>
              </div>
              <div class="wtl-kpi-box">
                <div class="wtl-kpi-k">正解数</div>
                <div class="wtl-kpi-v">${correctCount} / ${totalSolved}</div>
              </div>
              <div class="wtl-kpi-box">
                <div class="wtl-kpi-k">今月ベスト</div>
                <div class="wtl-kpi-v">${Math.max(best, score).toLocaleString()}</div>
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
              <button type="button" class="wtl-btn-primary" data-action="retry">🔄 もう1セット練習（新問題）</button>
              <button type="button" class="wtl-btn-secondary" data-action="courses">📚 コース・タイマー変更</button>
              <button type="button" class="wtl-btn-secondary" data-action="share">📋 結果をコピー</button>
            </div>
            <div data-el="toast" style="font-size:12px;font-weight:800;color:#059669;min-height:16px;"></div>

            ${wrongLog.length > 0 ? `
              <div style="width:100%;text-align:left;font-weight:900;font-size:13.5px;margin-top:4px;">
                📝 まちがえた問題の復習（${wrongLog.length}問）
              </div>
              <div class="wtl-review-list">
                ${wrongLog.map((w) => `
                  <div class="wtl-review-item">
                    <div style="font-weight:900;color:#047857;">[${w.tag}] 正解：${w.correctLabel}</div>
                    <div style="color:#334155;margin-top:2px;">${w.prompt.replace(/\n/g, ' ')}</div>
                    <div style="color:#059669;font-weight:800;margin-top:3px;">💡 ${w.explain}</div>
                  </div>
                `).join('')}
              </div>
            ` : '<div style="font-weight:900;color:#059669;font-size:14px;">✨ 全問正解パーフェクト！もう時間単価の罠にだまされない！</div>'}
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
