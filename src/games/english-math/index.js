/**
 * HackerGames 学習・リスニングゲーム
 * 『英語リスニング計算クイズ』
 *
 * 明るく爽やかなライト＆ポップデザインの日常英語リスニング計算バトル
 * - 外部ライブラリ依存なし（Vanilla JS + Scoped CSS）
 * - 5つの日常シーン（学校・クラス / 時給・アルバイト / 買い物＆おつり / 割り勘・シェア / 時間・勉強・運動）
 * - 毎回ランダム数字の自動問題ジェネレーター × 3段階の難易度（Lv.1 かんたん / Lv.2 ふつう / Lv.3 チャレンジ）
 * - Web Speech API（en-US）による自動読み上げ・再生速度3段階切替（0.8x / 1.0x / 1.15x）・Rキーリピート
 * - デフォルトは英文非表示のリスニング状態（👀 英文を見る / Hキーでいつでも開示、回答後は英文・和訳・計算式を全表示）
 * - スマホ（大型画面内テンキー）＆ PC（0-9・Backspace・Delete/C・Enter・R・H・Esc）完全両対応
 * - 10問終了後にランク判定・月間ハイスコア記録・Discord用結果コピー・間違えた問題の復習リストを表示
 */

export const meta = {
  id: 'english-math',
  title: '英語リスニング計算クイズ',
  subtitle: '英語で聴いて頭の中で計算！買い物・時給・クラス人数の日常クイズ',
  category: 'study',
  grade: ['all'],
  playTime: 'short',
  tags: ['英語', 'リスニング', '暗算', '日常'],
  controls: 'テンキータップ / 数字キー＋Enter・R再生',
  accent: '#0284c7',
  emoji: '🎧',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-english-math-styles';
const TOTAL_QUESTIONS = 10;
const MAX_ANSWER_LENGTH = 6;

const DIFFICULTIES = [
  {
    id: 'easy',
    level: 'Lv.1',
    name: 'かんたん',
    badge: '入門',
    desc: '小さめの数字・足し算＆引き算中心',
    basePts: 100,
    speedBonus: 60,
    color: '#10b981',
    bg: '#ecfdf5',
    border: '#6ee7b7',
  },
  {
    id: 'normal',
    level: 'Lv.2',
    name: 'ふつう',
    badge: '標準',
    desc: '買い物・時給・割り勘・おつりフルセット',
    basePts: 160,
    speedBonus: 100,
    color: '#0284c7',
    bg: '#f0f9ff',
    border: '#7dd3fc',
  },
  {
    id: 'hard',
    level: 'Lv.3',
    name: 'チャレンジ',
    badge: '上級',
    desc: '長めの英文×2ステップ！計算はシンプル',
    basePts: 240,
    speedBonus: 140,
    color: '#f59e0b',
    bg: '#fffbeb',
    border: '#fcd34d',
  },
];

const SPEEDS = [
  { id: 'slow',   label: '0.8x ゆっくり', shortLabel: '0.8x', rate: 0.80, icon: '🐢' },
  { id: 'normal', label: '1.0x ふつう',   shortLabel: '1.0x', rate: 0.98, icon: '🐇' },
  { id: 'fast',   label: '1.15x はやい',  shortLabel: '1.15x', rate: 1.15, icon: '🚀' },
];

const SCENES = {
  school:   { id: 'school',   icon: '🏫', label: '学校・クラス',     color: '#0284c7', bg: '#e0f2fe' },
  parttime: { id: 'parttime', icon: '💼', label: '時給・アルバイト', color: '#7c3aed', bg: '#ede9fe' },
  shopping: { id: 'shopping', icon: '🛍️', label: 'お買い物＆おつり', color: '#ea580c', bg: '#ffedd5' },
  share:    { id: 'share',    icon: '🍕', label: '割り勘・シェア',   color: '#db2777', bg: '#fce7f3' },
  time:     { id: 'time',     icon: '⏰', label: '時間・勉強・運動', color: '#059669', bg: '#d1fae5' },
};

const SCENE_KEYS = ['school', 'parttime', 'shopping', 'share', 'time'];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 5つの日常シーン × 3難易度 問題テンプレート
 * すべて整数1つで答えられる問題を生成する
 */
const TEMPLATES = {
  school: {
    easy: [
      () => {
        const a = randInt(11, 22);
        const b = randInt(11, 22);
        const ans = a + b;
        return {
          en: `There are ${a} boys and ${b} girls in the class. How many students are there in total?`,
          ja: `クラスに男子が${a}人、女子が${b}人います。生徒は全部で何人ですか？`,
          formula: `${a} + ${b} = ${ans}`,
          answer: ans,
          unit: '人',
        };
      },
      () => {
        const a = randInt(28, 39);
        const b = randInt(2, 8);
        const ans = a - b;
        return {
          en: `There are ${a} students in our class. Today ${b} students are absent. How many students are in class today?`,
          ja: `クラスには${a}人の生徒がいます。今日は${b}人が欠席です。今日クラスにいるのは何人ですか？`,
          formula: `${a} - ${b} = ${ans}`,
          answer: ans,
          unit: '人',
        };
      },
      () => {
        const a = randInt(4, 14);
        const b = randInt(3, 9);
        const ans = a + b;
        return {
          en: `Ken has ${a} notebooks and buys ${b} more notebooks. How many notebooks does he have now?`,
          ja: `ケンはノートを${a}冊持っていて、さらに${b}冊買いました。今ノートは全部で何冊ですか？`,
          formula: `${a} + ${b} = ${ans}`,
          answer: ans,
          unit: '冊',
        };
      },
    ],
    normal: [
      () => {
        const rows = randInt(5, 8);
        const cols = randInt(5, 8);
        const ans = rows * cols;
        return {
          en: `A classroom has ${rows} rows with ${cols} desks in each row. How many desks are in the classroom?`,
          ja: `教室に机が${rows}列あり、1列に${cols}個ずつ並んでいます。机は全部で何個ありますか？`,
          formula: `${rows} × ${cols} = ${ans}`,
          answer: ans,
          unit: '個',
        };
      },
      () => {
        const groups = randInt(4, 8);
        const per = randInt(5, 9);
        const total = groups * per;
        return {
          en: `There are ${total} students in the gym. They make ${groups} equal teams. How many students are on each team?`,
          ja: `体育館に${total}人の生徒がいます。同じ人数で${groups}つのチームに分かれると、1チームは何人ですか？`,
          formula: `${total} ÷ ${groups} = ${per}`,
          answer: per,
          unit: '人',
        };
      },
      () => {
        const a = randInt(26, 38);
        const b = randInt(26, 38);
        const ans = a + b;
        return {
          en: `Class A has ${a} students and Class B has ${b} students. How many students are there in both classes?`,
          ja: `A組には${a}人、B組には${b}人の生徒がいます。2つのクラス合わせて何人ですか？`,
          formula: `${a} + ${b} = ${ans}`,
          answer: ans,
          unit: '人',
        };
      },
    ],
    hard: [
      () => {
        const a = pick([10, 15, 20, 25, 30]);
        const b = pick([10, 15, 20, 25, 30]);
        const c = pick([2, 3, 4, 5]);
        const ans = a + b - c;
        return {
          en: `Class A has ${a} students and Class B has ${b} students. If ${c} students are absent today, how many students are present?`,
          ja: `A組に${a}人、B組に${b}人の生徒がいます。今日${c}人が休んでいると、出席しているのは合計何人ですか？`,
          formula: `${a} + ${b} - ${c} = ${ans}`,
          answer: ans,
          unit: '人',
        };
      },
      () => {
        const boxes = randInt(2, 5);
        const perBox = pick([5, 10]);
        const extra = pick([2, 3, 4, 5]);
        const ans = boxes * perBox + extra;
        return {
          en: `A teacher buys ${boxes} boxes of ${perBox} pens each and already has ${extra} pens. How many pens does the teacher have in total?`,
          ja: `先生は${perBox}本入りのペンを${boxes}箱買い、もともと${extra}本持っています。ペンは全部で何本ですか？`,
          formula: `${boxes} × ${perBox} + ${extra} = ${ans}`,
          answer: ans,
          unit: '本',
        };
      },
      () => {
        const days = randInt(2, 5);
        const perDay = pick([10, 20]);
        const left = pick([10, 20, 30, 40, 50]);
        const total = days * perDay + left;
        return {
          en: `A book has ${total} pages. Miki reads ${perDay} pages a day for ${days} days. How many pages are left?`,
          ja: `${total}ページの本を、ミキは1日${perDay}ページずつ${days}日間読みました。残りは何ページですか？`,
          formula: `${total} - ${perDay} × ${days} = ${left}`,
          answer: left,
          unit: 'ページ',
        };
      },
    ],
  },

  parttime: {
    easy: [
      () => {
        const m = pick([800, 1000, 1200, 1500, 1800, 2000]);
        const a = pick([800, 1000, 1200, 1500, 2000]);
        const ans = m + a;
        return {
          en: `You earn ${m} yen in the morning and ${a} yen in the afternoon at your job. How much do you earn in total?`,
          ja: `アルバイトで午前に${m}円、午後に${a}円稼ぎました。合計いくら稼ぎましたか？`,
          formula: `${m} + ${a} = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
      () => {
        const wage = pick([800, 900, 1000, 1100, 1200]);
        const hours = randInt(2, 5);
        const ans = wage * hours;
        return {
          en: `You earn ${wage} yen per hour and work for ${hours} hours. How much do you earn?`,
          ja: `時給${wage}円で${hours}時間働きました。給料はいくらですか？`,
          formula: `${wage} × ${hours} = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
    ],
    normal: [
      () => {
        const wage = pick([1000, 1050, 1100, 1150, 1200, 1250, 1300, 1400, 1500]);
        const hours = randInt(4, 8);
        const ans = wage * hours;
        return {
          en: `You earn ${wage} yen per hour and work for ${hours} hours. How much do you earn in a day?`,
          ja: `時給${wage}円で${hours}時間アルバイトをしました。1日の給料はいくらですか？`,
          formula: `${wage} × ${hours} = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
      () => {
        const daily = pick([3000, 3500, 4000, 4500, 5000, 6000]);
        const days = randInt(2, 5);
        const ans = daily * days;
        return {
          en: `You earn ${daily} yen a day and work ${days} days this week. How much do you earn this week?`,
          ja: `1日${daily}円稼ぐ仕事を今週${days}日間しました。今週の合計はいくらですか？`,
          formula: `${daily} × ${days} = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
      () => {
        const earn = pick([4500, 5000, 5500, 6000, 6500, 7000]);
        const lunch = pick([650, 750, 800, 850, 950, 1200]);
        const ans = earn - lunch;
        return {
          en: `You earn ${earn} yen today and spend ${lunch} yen on lunch. How much money do you have left?`,
          ja: `今日${earn}円稼ぎ、昼ごはんに${lunch}円使いました。手元にいくら残りますか？`,
          formula: `${earn} - ${lunch} = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
    ],
    hard: [
      () => {
        const wage = pick([1000, 1100, 1200]);
        const hours = randInt(2, 5);
        const train = pick([200, 300, 400, 500]);
        const ans = wage * hours + train;
        return {
          en: `You earn ${wage} yen per hour and work for ${hours} hours. You also get ${train} yen for the train. How much do you get in total?`,
          ja: `時給${wage}円で${hours}時間働き、さらに交通費として${train}円もらいました。合計いくらになりますか？`,
          formula: `${wage} × ${hours} + ${train} = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
      () => {
        const wage = pick([1000, 1100, 1200]);
        const h1 = randInt(2, 3);
        const h2 = randInt(2, 3);
        const ans = wage * (h1 + h2);
        return {
          en: `You earn ${wage} yen per hour. You work ${h1} hours on Saturday and ${h2} hours on Sunday. How much do you earn on the weekend?`,
          ja: `時給${wage}円のアルバイトで、土曜日に${h1}時間、日曜日に${h2}時間働きました。週末の合計給料はいくらですか？`,
          formula: `${wage} × (${h1} + ${h2}) = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
      () => {
        const wage = pick([1000, 1200]);
        const hours = randInt(3, 5);
        const shirt = pick([1000, 1500, 2000]);
        const ans = wage * hours - shirt;
        return {
          en: `You earn ${wage} yen per hour for ${hours} hours, then buy a ${shirt} yen shirt. How much money is left?`,
          ja: `時給${wage}円で${hours}時間働いたあと、${shirt}円のシャツを買いました。残りはいくらですか？`,
          formula: `${wage} × ${hours} - ${shirt} = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
    ],
  },

  shopping: {
    easy: [
      () => {
        const p1 = randInt(12, 25) * 10;
        const p2 = randInt(22, 48) * 10;
        const ans = p1 + p2;
        return {
          en: `You buy a ${p1} yen drink and a ${p2} yen sandwich. How much is the total?`,
          ja: `${p1}円の飲み物と${p2}円のサンドイッチを買いました。合計はいくらですか？`,
          formula: `${p1} + ${p2} = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
      () => {
        const pay = pick([500, 1000]);
        const price = pay === 500 ? randInt(15, 42) * 10 : randInt(35, 88) * 10;
        const ans = pay - price;
        return {
          en: `You pay ${pay} yen for a ${price} yen snack. How much is your change?`,
          ja: `${price}円のお菓子を買って${pay}円払いました。おつりはいくらですか？`,
          formula: `${pay} - ${price} = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
    ],
    normal: [
      () => {
        const count = randInt(2, 5);
        const price = pick([180, 220, 250, 280, 320, 350, 380, 420]);
        const ans = count * price;
        return {
          en: `You buy ${count} sandwiches for ${price} yen each. How much is the total?`,
          ja: `1個${price}円のサンドイッチを${count}個買いました。合計はいくらですか？`,
          formula: `${price} × ${count} = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
      () => {
        const pay = pick([1000, 2000]);
        const price = pay === 1000 ? randInt(42, 89) * 10 : randInt(115, 178) * 10;
        const ans = pay - price;
        return {
          en: `You pay ${pay} yen for a ${price} yen lunch. How much is your change?`,
          ja: `${price}円のランチを食べて${pay}円払いました。おつりはいくらですか？`,
          formula: `${pay} - ${price} = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
      () => {
        const price = pick([2500, 3200, 3800, 4500, 5000]);
        const disc = pick([300, 500, 800, 1000]);
        const ans = price - disc;
        return {
          en: `A jacket costs ${price} yen, and you have a ${disc} yen discount coupon. How much do you pay?`,
          ja: `${price}円のジャケットに${disc}円引きのクーポンを使いました。支払いはいくらですか？`,
          formula: `${price} - ${disc} = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
    ],
    hard: [
      () => {
        const count = randInt(2, 4);
        const p1 = pick([100, 150, 200, 300]);
        const p2 = pick([100, 150, 200]);
        const ans = count * p1 + p2;
        return {
          en: `You buy ${count} buns for ${p1} yen each and a ${p2} yen bottle of juice. How much is the total?`,
          ja: `${p1}円のパンを${count}個と、${p2}円のジュースを1本買いました。合計はいくらですか？`,
          formula: `${p1} × ${count} + ${p2} = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
      () => {
        const p1 = pick([400, 450, 500, 550, 600]);
        const p2 = pick([100, 150, 200]);
        const pay = 1000;
        const ans = pay - (p1 + p2);
        return {
          en: `You buy a ${p1} yen bento and a ${p2} yen tea. If you pay ${pay} yen, how much is your change?`,
          ja: `${p1}円のお弁当と${p2}円のお茶を買って${pay}円出しました。おつりはいくらですか？`,
          formula: `${pay} - (${p1} + ${p2}) = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
      () => {
        const count = randInt(2, 4);
        const price = pick([100, 150, 200]);
        const subtotal = count * price;
        const pay = 1000;
        const ans = pay - subtotal;
        return {
          en: `You buy ${count} notebooks for ${price} yen each and pay ${pay} yen. How much is your change?`,
          ja: `1冊${price}円のノートを${count}冊買って、${pay}円払いました。おつりはいくらですか？`,
          formula: `${pay} - ${price} × ${count} = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
    ],
  },

  share: {
    easy: [
      () => {
        const friends = randInt(2, 5);
        const each = randInt(3, 8);
        const total = friends * each;
        return {
          en: `There are ${total} cookies. ${friends} friends share them equally. How many cookies does each person get?`,
          ja: `クッキーが${total}個あります。${friends}人で同じ数ずつ分けると、1人何個もらえますか？`,
          formula: `${total} ÷ ${friends} = ${each}`,
          answer: each,
          unit: '個',
        };
      },
      () => {
        const total = pick([200, 300, 400, 500, 600, 800, 1000]);
        const ans = total / 2;
        return {
          en: `You and your friend share a ${total} yen snack equally. How much does each person pay?`,
          ja: `${total}円のお菓子を友だちと2人で割り勘しました。1人いくら払いますか？`,
          formula: `${total} ÷ 2 = ${ans}`,
          answer: ans,
          unit: '円',
        };
      },
    ],
    normal: [
      () => {
        const friends = randInt(3, 6);
        const each = pick([400, 450, 500, 550, 600, 650, 700, 800]);
        const total = friends * each;
        return {
          en: `A ${total} yen pizza is shared equally by ${friends} friends. How much does each person pay?`,
          ja: `${total}円のピザを${friends}人で均等に割り勘しました。1人いくら払いますか？`,
          formula: `${total} ÷ ${friends} = ${each}`,
          answer: each,
          unit: '円',
        };
      },
      () => {
        const friends = randInt(3, 5);
        const each = pick([350, 420, 450, 500, 550, 600, 750]);
        const total = friends * each;
        return {
          en: `The taxi fare is ${total} yen. ${friends} people share it equally. How much does each person pay?`,
          ja: `タクシー代が${total}円かかりました。${friends}人で割り勘すると1人いくらですか？`,
          formula: `${total} ÷ ${friends} = ${each}`,
          answer: each,
          unit: '円',
        };
      },
      () => {
        const friends = randInt(4, 8);
        const each = randInt(3, 9);
        const total = friends * each;
        return {
          en: `A box has ${total} chocolates. ${friends} students share them equally. How many chocolates does each student get?`,
          ja: `箱にチョコレートが${total}個入っています。${friends}人の生徒で同じ数ずつ分けると1人何個ですか？`,
          formula: `${total} ÷ ${friends} = ${each}`,
          answer: each,
          unit: '個',
        };
      },
    ],
    hard: [
      () => {
        const friends = pick([2, 3, 4, 5]);
        const each = friends === 2 ? pick([300, 400, 500, 600]) : pick([200, 300, 400, 500]);
        const total = friends * each;
        const p2Candidates = [200, 300, 400, 500].filter((v) => v <= total - 400);
        const p2 = pick(p2Candidates.length ? p2Candidates : [200]);
        const p1 = total - p2;
        return {
          en: `${friends} friends buy a ${p1} yen pizza and a ${p2} yen drink set together. How much does each person pay?`,
          ja: `${friends}人で${p1}円のピザと${p2}円のドリンクセットを一緒に買って割り勘しました。1人いくらですか？`,
          formula: `(${p1} + ${p2}) ÷ ${friends} = ${each}`,
          answer: each,
          unit: '円',
        };
      },
      () => {
        const friends = pick([2, 3, 4, 5]);
        const each = pick([200, 300, 400, 500]);
        const net = friends * each;
        const disc = pick([200, 300, 500]);
        const orig = net + disc;
        return {
          en: `A ${orig} yen dinner gets a ${disc} yen discount, and ${friends} friends share the rest equally. How much does each person pay?`,
          ja: `${orig}円の夕食が${disc}円引きになり、残りを${friends}人で均等に割り勘しました。1人いくら払いますか？`,
          formula: `(${orig} - ${disc}) ÷ ${friends} = ${each}`,
          answer: each,
          unit: '円',
        };
      },
      () => {
        const combos = [
          { b: 2, c: 10, f: 4, each: 5 },
          { b: 2, c: 10, f: 5, each: 4 },
          { b: 3, c: 10, f: 5, each: 6 },
          { b: 4, c: 10, f: 5, each: 8 },
          { b: 2, c: 6, f: 3, each: 4 },
          { b: 2, c: 8, f: 4, each: 4 },
          { b: 3, c: 8, f: 4, each: 6 },
          { b: 4, c: 5, f: 2, each: 10 },
        ];
        const { b, c, f, each } = pick(combos);
        return {
          en: `You buy ${b} packs of ${c} cookies each and share all of them equally among ${f} friends. How many cookies does each friend get?`,
          ja: `${c}個入りのクッキーを${b}袋買って、${f}人の友だちで同じ数ずつ分けました。1人何個ですか？`,
          formula: `${b} × ${c} ÷ ${f} = ${each}`,
          answer: each,
          unit: '個',
        };
      },
    ],
  },

  time: {
    easy: [
      () => {
        const m1 = pick([15, 20, 25, 30, 35, 40]);
        const m2 = pick([15, 20, 25, 30, 35, 40, 45]);
        const ans = m1 + m2;
        return {
          en: `You study ${m1} minutes in the morning and ${m2} minutes at night. How many minutes do you study in total?`,
          ja: `朝に${m1}分、夜に${m2}分勉強しました。合計何分勉強しましたか？`,
          formula: `${m1} + ${m2} = ${ans}`,
          answer: ans,
          unit: '分',
        };
      },
      () => {
        const m1 = pick([15, 20, 25, 30]);
        const m2 = pick([10, 15, 20, 25]);
        const ans = m1 + m2;
        return {
          en: `Ken walks for ${m1} minutes and runs for ${m2} minutes. How many minutes does he exercise in total?`,
          ja: `ケンは${m1}分歩いて、${m2}分走りました。合計何分運動しましたか？`,
          formula: `${m1} + ${m2} = ${ans}`,
          answer: ans,
          unit: '分',
        };
      },
    ],
    normal: [
      () => {
        const min = pick([15, 20, 25, 30, 35, 40, 45]);
        const days = randInt(3, 7);
        const ans = min * days;
        return {
          en: `You practice English for ${min} minutes every day for ${days} days. How many minutes do you practice in total?`,
          ja: `毎日${min}分ずつ${days}日間英語を練習しました。合計何分練習しましたか？`,
          formula: `${min} × ${days} = ${ans}`,
          answer: ans,
          unit: '分',
        };
      },
      () => {
        const total = pick([90, 95, 100, 110, 120]);
        const watched = pick([25, 30, 35, 40, 45, 50, 55, 65]);
        const ans = total - watched;
        return {
          en: `A movie is ${total} minutes long, and you have already watched ${watched} minutes. How many minutes are left?`,
          ja: `${total}分の映画のうち、すでに${watched}分見ました。残りはあと何分ですか？`,
          formula: `${total} - ${watched} = ${ans}`,
          answer: ans,
          unit: '分',
        };
      },
      () => {
        const hours = pick([1, 2]);
        const mins = pick([10, 15, 20, 25, 30, 35, 40, 45, 50]);
        const ans = hours * 60 + mins;
        const hWord = hours === 1 ? '1 hour' : `${hours} hours`;
        return {
          en: `You study for ${hWord} and ${mins} minutes. How many minutes is that in total?`,
          ja: `${hours}時間${mins}分勉強しました。全部で何分になりますか？`,
          formula: `${hours} × 60 + ${mins} = ${ans}`,
          answer: ans,
          unit: '分',
        };
      },
    ],
    hard: [
      () => {
        const hours = pick([1, 2]);
        const brk = pick([10, 15, 20, 30]);
        const ans = hours * 60 - brk;
        const hWord = hours === 1 ? '1 hour' : `${hours} hours`;
        return {
          en: `You study for ${hWord}, including a ${brk} minute break. How many minutes do you actually study?`,
          ja: `${hours}時間の勉強時間の中に${brk}分の休憩が含まれています。実際に勉強したのは何分ですか？`,
          formula: `${hours} × 60 - ${brk} = ${ans}`,
          answer: ans,
          unit: '分',
        };
      },
      () => {
        const days = randInt(2, 4);
        const [run, stretch] = pick([
          [10, 10],
          [15, 5],
          [20, 10],
          [15, 15],
        ]);
        const ans = days * (run + stretch);
        return {
          en: `Every day for ${days} days, you run ${run} minutes and stretch for ${stretch} minutes. How many minutes do you exercise in ${days} days?`,
          ja: `${days}日間、毎日${run}分走って${stretch}分ストレッチしました。${days}日間で合計何分運動しましたか？`,
          formula: `(${run} + ${stretch}) × ${days} = ${ans}`,
          answer: ans,
          unit: '分',
        };
      },
      () => {
        const a = pick([10, 15, 20]);
        const b = pick([10, 20, 30]);
        const c = pick([5, 10]);
        const ans = a + b + c;
        return {
          en: `Your trip takes ${a} minutes by bus, ${b} minutes by train, and a ${c} minute walk. How many minutes is the whole trip?`,
          ja: `移動にバスで${a}分、電車で${b}分、歩きで${c}分かかります。全部で何分かかりますか？`,
          formula: `${a} + ${b} + ${c} = ${ans}`,
          answer: ans,
          unit: '分',
        };
      },
    ],
  },
};

function generateQuestionSet(diffId) {
  const sceneOrder = shuffle([...SCENE_KEYS, ...SCENE_KEYS]);
  const usedEn = new Set();
  const questions = [];

  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    const sceneKey = sceneOrder[i];
    const pool = TEMPLATES[sceneKey][diffId] || TEMPLATES[sceneKey].normal;
    let item = null;
    for (let attempt = 0; attempt < 15; attempt++) {
      const candidate = pick(pool)();
      if (!usedEn.has(candidate.en)) {
        item = candidate;
        break;
      }
      item = candidate;
    }
    usedEn.add(item.en);
    questions.push({
      index: i,
      scene: sceneKey,
      ...item,
    });
  }
  return questions;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function injectStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
}

const CSS = `
.emath-root {
  position: relative;
  width: 100%;
  min-height: 100%;
  background: linear-gradient(155deg, #f8fafc 0%, #e0f2fe 52%, #fefce8 100%);
  color: #0f172a;
  font-family: 'Inter', 'Hiragino Kaku Gothic ProN', 'Yu Gothic UI', system-ui, -apple-system, sans-serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow-x: hidden;
  overflow-y: auto;
  user-select: none;
  -webkit-user-select: none;
  box-sizing: border-box;
}
.emath-root *, .emath-root *::before, .emath-root *::after {
  box-sizing: border-box;
}
.emath-bg-deco {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    radial-gradient(circle at 12% 14%, rgba(2, 132, 199, 0.12) 0%, transparent 36%),
    radial-gradient(circle at 88% 18%, rgba(245, 158, 11, 0.12) 0%, transparent 38%),
    radial-gradient(circle at 50% 90%, rgba(16, 185, 129, 0.08) 0%, transparent 40%);
}
.emath-root.emath-flash-ok::before {
  content: '';
  position: fixed;
  inset: 0;
  background: radial-gradient(circle at center, rgba(16, 185, 129, 0.22), transparent 70%);
  pointer-events: none;
  z-index: 40;
  animation: emath-fade-out 0.42s ease-out forwards;
}
.emath-root.emath-flash-ng::before {
  content: '';
  position: fixed;
  inset: 0;
  background: radial-gradient(circle at center, rgba(239, 68, 68, 0.22), transparent 70%);
  pointer-events: none;
  z-index: 40;
  animation: emath-fade-out 0.45s ease-out forwards;
}
@keyframes emath-fade-out {
  from { opacity: 1; }
  to { opacity: 0; }
}

.emath-wrap {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 740px;
  padding: 12px 14px 24px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

/* Topbar */
.emath-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.emath-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 900;
  font-size: 0.96rem;
  color: #0369a1;
  letter-spacing: 0.01em;
}
.emath-brand-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 10px;
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  color: #ffffff;
  font-size: 1rem;
  box-shadow: 0 3px 10px rgba(2, 132, 199, 0.28);
}
.emath-top-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.emath-pill-btn {
  appearance: none;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 0.78rem;
  font-weight: 800;
  padding: 6px 12px;
  border-radius: 999px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
  touch-action: manipulation;
  transition: transform 0.1s, border-color 0.15s, color 0.15s, background 0.15s;
}
.emath-pill-btn:hover {
  border-color: #0284c7;
  color: #0284c7;
}
.emath-pill-btn:active {
  transform: scale(0.96);
}
.emath-pill-btn.active {
  border-color: #0284c7;
  background: #e0f2fe;
  color: #0369a1;
}
.emath-pill-btn.warn {
  border-color: #fcd34d;
  background: #fef3c7;
  color: #b45309;
}

/* Cards */
.emath-card {
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 22px;
  padding: 20px 18px;
  box-shadow: 0 10px 28px rgba(2, 132, 199, 0.08);
}
.emath-hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  background: linear-gradient(135deg, #e0f2fe, #fef3c7);
  color: #0369a1;
  font-size: 0.76rem;
  font-weight: 900;
  margin-bottom: 10px;
}
.emath-title {
  margin: 0 0 6px;
  font-size: clamp(1.45rem, 4vw, 1.9rem);
  font-weight: 900;
  color: #0f172a;
  line-height: 1.25;
}
.emath-subtitle {
  margin: 0 0 14px;
  font-size: 0.9rem;
  color: #475569;
  line-height: 1.55;
}
.emath-best-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 10px 14px;
  border-radius: 14px;
  background: #f0f9ff;
  border: 1.5px solid #bae6fd;
  margin-bottom: 16px;
}
.emath-best-label {
  font-size: 0.82rem;
  font-weight: 800;
  color: #0369a1;
}
.emath-best-val {
  font-size: 1.05rem;
  font-weight: 900;
  color: #0284c7;
  font-variant-numeric: tabular-nums;
}

/* Speed selector */
.emath-section-label {
  font-size: 0.8rem;
  font-weight: 900;
  color: #475569;
  margin: 0 0 8px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.emath-speed-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 18px;
}
.emath-speed-btn {
  appearance: none;
  border: 2px solid #e2e8f0;
  background: #f8fafc;
  color: #334155;
  border-radius: 14px;
  padding: 9px 6px;
  font-size: 0.82rem;
  font-weight: 800;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  touch-action: manipulation;
  transition: transform 0.1s, border-color 0.15s, background 0.15s;
}
.emath-speed-btn:hover {
  border-color: #38bdf8;
}
.emath-speed-btn.selected {
  border-color: #0284c7;
  background: #e0f2fe;
  color: #0369a1;
  box-shadow: 0 3px 10px rgba(2, 132, 199, 0.14);
}
.emath-speed-btn:active {
  transform: scale(0.97);
}

/* Difficulty cards */
.emath-diff-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
  margin-bottom: 16px;
}
@media (min-width: 600px) {
  .emath-diff-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
.emath-diff-card {
  appearance: none;
  text-align: left;
  border: 2px solid #e2e8f0;
  background: #ffffff;
  border-radius: 18px;
  padding: 14px 14px 15px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  touch-action: manipulation;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05);
  transition: transform 0.12s, box-shadow 0.15s, border-color 0.15s;
}
.emath-diff-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 22px rgba(2, 132, 199, 0.14);
}
.emath-diff-card:active {
  transform: scale(0.98);
}
.emath-diff-card.easy:hover { border-color: #10b981; background: #f0fdf4; }
.emath-diff-card.normal:hover { border-color: #0284c7; background: #f0f9ff; }
.emath-diff-card.hard:hover { border-color: #f59e0b; background: #fffbeb; }

.emath-diff-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.emath-diff-lv {
  font-size: 0.78rem;
  font-weight: 900;
  padding: 3px 9px;
  border-radius: 999px;
}
.emath-diff-card.easy .emath-diff-lv { background: #d1fae5; color: #047857; }
.emath-diff-card.normal .emath-diff-lv { background: #e0f2fe; color: #0369a1; }
.emath-diff-card.hard .emath-diff-lv { background: #fef3c7; color: #b45309; }

.emath-diff-name {
  font-size: 1.12rem;
  font-weight: 900;
  color: #0f172a;
}
.emath-diff-desc {
  font-size: 0.78rem;
  color: #475569;
  line-height: 1.45;
  flex: 1;
}
.emath-diff-go {
  margin-top: 4px;
  font-size: 0.82rem;
  font-weight: 900;
  color: #0284c7;
}
.emath-diff-card.easy .emath-diff-go { color: #059669; }
.emath-diff-card.hard .emath-diff-go { color: #d97706; }

.emath-scene-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}
.emath-scene-chip {
  font-size: 0.74rem;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #334155;
}
.emath-key-tip {
  font-size: 0.75rem;
  color: #64748b;
  text-align: center;
  font-weight: 700;
}

/* HUD */
.emath-hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 16px;
  padding: 9px 14px;
  margin-bottom: 10px;
  box-shadow: 0 4px 12px rgba(2, 132, 199, 0.06);
  flex-wrap: wrap;
}
.emath-hud-left {
  display: flex;
  align-items: center;
  gap: 8px;
}
.emath-qnum {
  font-size: 0.92rem;
  font-weight: 900;
  color: #0284c7;
  font-variant-numeric: tabular-nums;
}
.emath-dots {
  display: flex;
  align-items: center;
  gap: 4px;
}
.emath-dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  background: #cbd5e1;
  transition: transform 0.2s, background 0.2s;
}
.emath-dot.current {
  background: #0284c7;
  transform: scale(1.25);
  box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.2);
}
.emath-dot.ok { background: #10b981; }
.emath-dot.ng { background: #ef4444; }

.emath-hud-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.emath-combo-pill {
  font-size: 0.78rem;
  font-weight: 900;
  padding: 3px 9px;
  border-radius: 999px;
  background: #fef3c7;
  color: #d97706;
  border: 1px solid #fcd34d;
  animation: emath-pop 0.28s ease-out;
}
@keyframes emath-pop {
  0% { transform: scale(0.75); }
  65% { transform: scale(1.12); }
  100% { transform: scale(1); }
}
.emath-score-pill {
  font-size: 0.92rem;
  font-weight: 900;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}

/* Question Stage */
.emath-stage {
  background: #ffffff;
  border: 2px solid #bae6fd;
  border-radius: 22px;
  padding: 14px 16px;
  margin-bottom: 10px;
  box-shadow: 0 8px 24px rgba(2, 132, 199, 0.09);
}
.emath-stage-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.emath-scene-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 900;
}
.emath-lv-tag {
  font-size: 0.74rem;
  font-weight: 900;
  padding: 3px 9px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #475569;
}

.emath-audio-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.emath-listen-btn {
  flex: 1;
  min-width: 190px;
  appearance: none;
  border: none;
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  color: #ffffff;
  border-radius: 16px;
  padding: 13px 16px;
  font-size: 0.96rem;
  font-weight: 900;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  box-shadow: 0 6px 16px rgba(2, 132, 199, 0.28);
  touch-action: manipulation;
  transition: transform 0.1s, filter 0.15s;
}
.emath-listen-btn:hover {
  filter: brightness(1.05);
}
.emath-listen-btn:active {
  transform: scale(0.97);
}
.emath-listen-btn.speaking {
  background: linear-gradient(135deg, #f59e0b, #ea580c);
  box-shadow: 0 6px 16px rgba(245, 158, 11, 0.32);
}

.emath-wave {
  display: inline-flex;
  align-items: flex-end;
  gap: 3px;
  height: 16px;
}
.emath-wave span {
  display: block;
  width: 3px;
  height: 5px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.9);
}
.emath-listen-btn.speaking .emath-wave span {
  animation: emath-wave-bar 0.6s ease-in-out infinite;
}
.emath-listen-btn.speaking .emath-wave span:nth-child(2) { animation-delay: 0.15s; }
.emath-listen-btn.speaking .emath-wave span:nth-child(3) { animation-delay: 0.30s; }
.emath-listen-btn.speaking .emath-wave span:nth-child(4) { animation-delay: 0.10s; }
@keyframes emath-wave-bar {
  0%, 100% { height: 5px; }
  50% { height: 16px; }
}

.emath-hint-toggle {
  appearance: none;
  border: 2px solid #fcd34d;
  background: #fffbeb;
  color: #b45309;
  border-radius: 16px;
  padding: 12px 14px;
  font-size: 0.84rem;
  font-weight: 900;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  touch-action: manipulation;
  transition: transform 0.1s, background 0.15s;
}
.emath-hint-toggle:hover {
  background: #fef3c7;
}
.emath-hint-toggle:active {
  transform: scale(0.97);
}
.emath-hint-toggle.opened {
  border-color: #cbd5e1;
  background: #f1f5f9;
  color: #475569;
}

.emath-mute-notice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 12px;
  background: #fef3c7;
  border: 1px solid #fcd34d;
  color: #92400e;
  font-size: 0.78rem;
  font-weight: 800;
  margin-bottom: 10px;
}
.emath-mute-fix {
  appearance: none;
  border: none;
  background: #f59e0b;
  color: #ffffff;
  font-size: 0.74rem;
  font-weight: 900;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
}

.emath-text-box {
  border-radius: 14px;
  padding: 12px 14px;
  background: #f8fafc;
  border: 1.5px dashed #cbd5e1;
  min-height: 62px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.emath-text-box.revealed {
  border-style: solid;
  border-color: #bae6fd;
  background: #f0f9ff;
}
.emath-listening-mask {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #64748b;
  font-size: 0.85rem;
  font-weight: 800;
  text-align: center;
}
.emath-en-text {
  font-size: 1.02rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.5;
}

/* Answer Box */
.emath-answer-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: #ffffff;
  border: 2.5px solid #38bdf8;
  border-radius: 18px;
  padding: 10px 16px;
  margin-bottom: 10px;
  box-shadow: 0 4px 14px rgba(2, 132, 199, 0.10);
}
.emath-answer-label {
  font-size: 0.84rem;
  font-weight: 900;
  color: #0369a1;
  flex-shrink: 0;
}
.emath-answer-right {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-left: auto;
}
.emath-answer-val {
  font-size: 1.85rem;
  font-weight: 900;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.03em;
  min-height: 2.2rem;
  line-height: 1.2;
}
.emath-answer-placeholder {
  color: #94a3b8;
  font-size: 1.1rem;
  font-weight: 800;
}
.emath-unit-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 11px;
  border-radius: 10px;
  background: #e0f2fe;
  color: #0369a1;
  font-size: 0.96rem;
  font-weight: 900;
  flex-shrink: 0;
}

/* Keypad */
.emath-keypad-wrap {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.emath-keypad-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.emath-key {
  appearance: none;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #0f172a;
  border-radius: 15px;
  height: 52px;
  font-size: 1.35rem;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 3px 0 #cbd5e1;
  touch-action: manipulation;
  transition: transform 0.08s, box-shadow 0.08s, background 0.12s;
}
.emath-key:hover {
  background: #f0f9ff;
  border-color: #38bdf8;
}
.emath-key:active {
  transform: translateY(2px);
  box-shadow: 0 1px 0 #cbd5e1;
}
.emath-key.fn-clear {
  background: #fff7ed;
  border-color: #fdba74;
  color: #c2410c;
  box-shadow: 0 3px 0 #fdba74;
  font-size: 1.05rem;
}
.emath-key.fn-back {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #334155;
  box-shadow: 0 3px 0 #cbd5e1;
  font-size: 1.15rem;
}
.emath-key-submit {
  appearance: none;
  border: none;
  background: linear-gradient(135deg, #f59e0b, #ea580c);
  color: #ffffff;
  border-radius: 16px;
  height: 54px;
  font-size: 1.08rem;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 5px 14px rgba(234, 88, 12, 0.28);
  touch-action: manipulation;
  transition: transform 0.1s, opacity 0.15s;
}
.emath-key-submit:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  box-shadow: none;
}
.emath-key-submit:not(:disabled):active {
  transform: scale(0.98);
}

/* Feedback Card */
.emath-feedback-card {
  background: #ffffff;
  border-radius: 20px;
  padding: 16px;
  border: 2px solid #e2e8f0;
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.08);
  animation: emath-pop 0.24s ease-out;
}
.emath-feedback-card.ok {
  border-color: #6ee7b7;
  background: linear-gradient(180deg, #ecfdf5 0%, #ffffff 42%);
}
.emath-feedback-card.ng {
  border-color: #fca5a5;
  background: linear-gradient(180deg, #fef2f2 0%, #ffffff 42%);
}
.emath-fb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}
.emath-fb-title {
  font-size: 1.2rem;
  font-weight: 900;
}
.emath-fb-title.ok { color: #059669; }
.emath-fb-title.ng { color: #dc2626; }
.emath-fb-pts {
  font-size: 0.85rem;
  font-weight: 900;
  padding: 4px 10px;
  border-radius: 999px;
  background: #d1fae5;
  color: #047857;
}
.emath-fb-ans-row {
  font-size: 0.92rem;
  color: #334155;
  margin-bottom: 10px;
  font-weight: 700;
}
.emath-fb-box {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  padding: 11px 13px;
  margin-bottom: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.emath-fb-ja {
  font-size: 0.88rem;
  color: #334155;
  font-weight: 700;
  line-height: 1.5;
}
.emath-fb-formula {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: 8px;
  background: #e0f2fe;
  color: #0369a1;
  font-size: 0.9rem;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
}
.emath-btn-main {
  width: 100%;
  appearance: none;
  border: none;
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  color: #ffffff;
  border-radius: 15px;
  padding: 13px 16px;
  font-size: 1rem;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 5px 15px rgba(2, 132, 199, 0.25);
  touch-action: manipulation;
}
.emath-btn-main:active { transform: scale(0.98); }

/* Result */
.emath-result-card {
  text-align: center;
  margin-bottom: 14px;
}
.emath-rank-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 74px;
  height: 74px;
  border-radius: 22px;
  font-size: 2.3rem;
  font-weight: 900;
  color: #ffffff;
  margin: 0 auto 10px;
  box-shadow: 0 8px 20px rgba(2, 132, 199, 0.22);
}
.emath-rank-S { background: linear-gradient(135deg, #f59e0b, #ea580c); }
.emath-rank-A { background: linear-gradient(135deg, #0ea5e9, #0284c7); }
.emath-rank-B { background: linear-gradient(135deg, #10b981, #059669); }
.emath-rank-C { background: linear-gradient(135deg, #64748b, #475569); }

.emath-new-record {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 999px;
  background: #fef3c7;
  color: #b45309;
  font-size: 0.8rem;
  font-weight: 900;
  margin-bottom: 8px;
}
.emath-result-score {
  font-size: 2.1rem;
  font-weight: 900;
  color: #0284c7;
  font-variant-numeric: tabular-nums;
  margin: 4px 0 12px;
}
.emath-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 16px;
}
.emath-metric {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  padding: 10px 6px;
}
.emath-metric-k {
  font-size: 0.72rem;
  font-weight: 800;
  color: #64748b;
  margin-bottom: 3px;
}
.emath-metric-v {
  font-size: 1rem;
  font-weight: 900;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}
.emath-action-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
@media (min-width: 560px) {
  .emath-action-row {
    flex-direction: row;
  }
}
.emath-btn-discord {
  width: 100%;
  appearance: none;
  border: none;
  background: #5865f2;
  color: #ffffff;
  border-radius: 15px;
  padding: 13px 14px;
  font-size: 0.94rem;
  font-weight: 900;
  cursor: pointer;
  touch-action: manipulation;
}
.emath-btn-sub {
  width: 100%;
  appearance: none;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  border-radius: 15px;
  padding: 12px 14px;
  font-size: 0.92rem;
  font-weight: 800;
  cursor: pointer;
  touch-action: manipulation;
}

/* Review List */
.emath-review-card {
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 22px;
  padding: 16px;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.05);
}
.emath-review-title {
  margin: 0 0 10px;
  font-size: 1rem;
  font-weight: 900;
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.emath-review-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.emath-review-item {
  border: 1.5px solid #fecaca;
  background: #fffafa;
  border-radius: 16px;
  padding: 12px 14px;
}
.emath-review-item.correct-item {
  border-color: #a7f3d0;
  background: #f0fdf4;
}
.emath-review-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
  flex-wrap: wrap;
}
.emath-review-speak {
  appearance: none;
  border: 1.5px solid #7dd3fc;
  background: #e0f2fe;
  color: #0369a1;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 0.76rem;
  font-weight: 900;
  cursor: pointer;
  touch-action: manipulation;
}
.emath-review-speak:active { transform: scale(0.95); }
.emath-review-en {
  font-size: 0.92rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.45;
  margin-bottom: 4px;
}
.emath-review-ja {
  font-size: 0.82rem;
  color: #475569;
  line-height: 1.45;
  margin-bottom: 6px;
}
.emath-review-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 0.82rem;
  font-weight: 800;
}
.emath-perfect-banner {
  padding: 14px;
  border-radius: 16px;
  background: linear-gradient(135deg, #ecfdf5, #e0f2fe);
  border: 1.5px solid #6ee7b7;
  color: #047857;
  font-weight: 900;
  text-align: center;
  font-size: 0.94rem;
}
`;

/**
 * ゲームをコンテナDOM内にマウントして起動する
 * @param {HTMLElement} container
 * @param {object} ctx
 * @returns {{ destroy: () => void }}
 */
export function mount(container, ctx = {}) {
  injectStyles();

  let destroyed = false;
  const timers = new Set();
  let activeUtterance = null;

  const state = {
    screen: 'title', // 'title' | 'playing' | 'result'
    diffId: 'normal',
    speedId: 'normal',
    questions: [],
    currentIndex: 0,
    phase: 'input', // 'input' | 'feedback'
    answerStr: '',
    hintShown: false,
    replayCount: 0,
    isSpeaking: false,
    speechSupported: typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined',
    score: 0,
    combo: 0,
    maxCombo: 0,
    noHintCorrect: 0,
    history: [], // { question, userVal, ok, pts, formula, usedHint }
    readyAtMs: 0,
    lastFeedback: null,
    scoreRecord: null,
    showAllReview: false,
  };

  const root = document.createElement('div');
  root.className = 'emath-root';

  const bgDeco = document.createElement('div');
  bgDeco.className = 'emath-bg-deco';

  const wrap = document.createElement('div');
  wrap.className = 'emath-wrap';

  root.appendChild(bgDeco);
  root.appendChild(wrap);
  container.innerHTML = '';
  container.appendChild(root);

  function addTimer(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (!destroyed) fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function clearAllTimers() {
    for (const id of timers) {
      clearTimeout(id);
    }
    timers.clear();
  }

  function playSfx(name) {
    try {
      ctx.sound?.play?.(name);
    } catch (_) {
      // ignore sound errors
    }
  }

  function getSpeedSpec() {
    return SPEEDS.find((s) => s.id === state.speedId) || SPEEDS[1];
  }

  function getDiffSpec() {
    return DIFFICULTIES.find((d) => d.id === state.diffId) || DIFFICULTIES[1];
  }

  function cancelSpeech() {
    activeUtterance = null;
    state.isSpeaking = false;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {
        // ignore
      }
    }
  }

  function pickEnglishVoice() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return null;
    try {
      const voices = window.speechSynthesis.getVoices?.() || [];
      return (
        voices.find((v) => v.lang === 'en-US' && /samantha|alex|google us|natural|aria|jenny/i.test(v.name)) ||
        voices.find((v) => v.lang === 'en-US') ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en')) ||
        null
      );
    } catch (_) {
      return null;
    }
  }

  function updateSpeakingUi(speaking) {
    state.isSpeaking = speaking;
    const btn = wrap.querySelector('[data-action="replay-audio"]');
    if (btn) {
      btn.classList.toggle('speaking', speaking);
      const txt = btn.querySelector('[data-role="listen-label"]');
      if (txt) {
        txt.textContent = speaking ? '読み上げ中... (Rで再生)' : '🔊 もう一度聴く (R)';
      }
    }
  }

  function speakEnglish(text, { markReadyOnEnd = false } = {}) {
    if (destroyed || !text) return;
    if (ctx.sound?.isMuted?.()) {
      state.isSpeaking = false;
      if (markReadyOnEnd && state.readyAtMs === 0) {
        state.readyAtMs = Date.now();
      }
      return;
    }
    if (!state.speechSupported) {
      if (markReadyOnEnd && state.readyAtMs === 0) {
        state.readyAtMs = Date.now();
      }
      return;
    }

    cancelSpeech();
    const speed = getSpeedSpec();

    addTimer(() => {
      if (destroyed) return;
      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = speed.rate;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        const voice = pickEnglishVoice();
        if (voice) utterance.voice = voice;

        activeUtterance = utterance;
        updateSpeakingUi(true);

        const finishUtterance = () => {
          if (activeUtterance === utterance) {
            activeUtterance = null;
            updateSpeakingUi(false);
          }
          if (markReadyOnEnd && state.readyAtMs === 0) {
            state.readyAtMs = Date.now();
          }
        };

        utterance.onend = finishUtterance;
        utterance.onerror = finishUtterance;

        window.speechSynthesis.speak(utterance);

        // 安全タイムアウト（一部ブラウザでonendが発火しない場合の保険）
        addTimer(() => {
          if (activeUtterance === utterance) {
            finishUtterance();
          }
        }, 12000);
      } catch (_) {
        updateSpeakingUi(false);
        if (markReadyOnEnd && state.readyAtMs === 0) {
          state.readyAtMs = Date.now();
        }
      }
    }, 45);
  }

  function triggerFlash(ok) {
    root.classList.remove('emath-flash-ok', 'emath-flash-ng');
    void root.offsetWidth;
    root.classList.add(ok ? 'emath-flash-ok' : 'emath-flash-ng');
    addTimer(() => {
      root.classList.remove('emath-flash-ok', 'emath-flash-ng');
    }, 460);
  }

  function startGame(diffId) {
    playSfx('click');
    cancelSpeech();
    state.diffId = diffId;
    state.screen = 'playing';
    state.questions = generateQuestionSet(diffId);
    state.currentIndex = 0;
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.noHintCorrect = 0;
    state.history = [];
    state.lastFeedback = null;
    state.scoreRecord = null;
    state.showAllReview = false;
    beginQuestion();
  }

  function beginQuestion() {
    const q = state.questions[state.currentIndex];
    state.phase = 'input';
    state.answerStr = '';
    state.hintShown = false;
    state.replayCount = 1;
    state.readyAtMs = 0;
    state.lastFeedback = null;
    renderPlaying();
    addTimer(() => {
      if (state.screen === 'playing' && state.phase === 'input') {
        speakEnglish(q.en, { markReadyOnEnd: true });
      }
    }, 110);
  }

  function replayCurrent() {
    if (state.screen !== 'playing') return;
    const q = state.questions[state.currentIndex];
    if (!q) return;
    if (ctx.sound?.isMuted?.()) {
      playSfx('click');
      return;
    }
    state.replayCount += 1;
    renderPlaying();
    speakEnglish(q.en);
  }

  function toggleHint() {
    if (state.screen !== 'playing' || state.phase !== 'input') return;
    playSfx('click');
    state.hintShown = !state.hintShown;
    renderPlaying();
  }

  function cycleSpeed() {
    playSfx('click');
    const idx = SPEEDS.findIndex((s) => s.id === state.speedId);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    state.speedId = next.id;
    if (state.screen === 'title') {
      renderTitle();
    } else if (state.screen === 'playing') {
      renderPlaying();
      if (state.phase === 'input' && !ctx.sound?.isMuted?.()) {
        const q = state.questions[state.currentIndex];
        if (q) speakEnglish(q.en);
      }
    }
  }

  function appendDigit(d) {
    if (state.screen !== 'playing' || state.phase !== 'input') return;
    if (state.answerStr.length >= MAX_ANSWER_LENGTH) return;
    playSfx('click');
    if (state.answerStr === '0') {
      state.answerStr = d;
    } else {
      state.answerStr += d;
    }
    updateAnswerDisplay();
  }

  function clearAnswer() {
    if (state.screen !== 'playing' || state.phase !== 'input') return;
    if (state.answerStr.length === 0) return;
    playSfx('click');
    state.answerStr = '';
    updateAnswerDisplay();
  }

  function backspaceAnswer() {
    if (state.screen !== 'playing' || state.phase !== 'input') return;
    if (state.answerStr.length === 0) return;
    playSfx('click');
    state.answerStr = state.answerStr.slice(0, -1);
    updateAnswerDisplay();
  }

  function updateAnswerDisplay() {
    const valEl = wrap.querySelector('[data-role="answer-val"]');
    if (valEl) {
      valEl.innerHTML = state.answerStr
        ? escapeHtml(state.answerStr)
        : '<span class="emath-answer-placeholder">数字を入力</span>';
    }
    const submitBtn = wrap.querySelector('[data-action="submit"]');
    if (submitBtn) {
      submitBtn.disabled = state.answerStr.length === 0;
    }
  }

  function submitAnswer() {
    if (state.screen !== 'playing' || state.phase !== 'input') return;
    if (state.answerStr.length === 0) return;

    cancelSpeech();

    const q = state.questions[state.currentIndex];
    const diff = getDiffSpec();
    const userVal = Number(state.answerStr);
    const ok = userVal === q.answer;

    const now = Date.now();
    const responseSec = state.readyAtMs > 0 ? Math.max(0, (now - state.readyAtMs) / 1000) : 0;

    let earned = 0;
    let speedBonus = 0;
    let comboBonus = 0;
    let pureListeningBonus = 0;

    if (ok) {
      state.combo += 1;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;
      speedBonus = Math.max(0, Math.round(diff.speedBonus * (1 - responseSec / 18)));
      comboBonus = Math.min(state.combo - 1, 8) * 25;
      if (!state.hintShown) {
        pureListeningBonus = 40;
        state.noHintCorrect += 1;
      }
      earned = diff.basePts + speedBonus + comboBonus + pureListeningBonus;
      state.score += earned;
      playSfx(state.combo >= 3 ? 'powerup' : 'correct');
      triggerFlash(true);
    } else {
      state.combo = 0;
      playSfx('wrong');
      triggerFlash(false);
    }

    const record = {
      question: q,
      userVal,
      ok,
      earned,
      speedBonus,
      comboBonus,
      pureListeningBonus,
      usedHint: state.hintShown,
    };

    state.history.push(record);
    state.lastFeedback = record;
    state.phase = 'feedback';
    renderPlaying();
  }

  function nextQuestion() {
    if (state.screen !== 'playing' || state.phase !== 'feedback') return;
    playSfx('click');
    cancelSpeech();

    if (state.currentIndex + 1 >= state.questions.length) {
      finishGame();
    } else {
      state.currentIndex += 1;
      beginQuestion();
    }
  }

  function computeRank(correctCount) {
    const ratio = correctCount / TOTAL_QUESTIONS;
    if (ratio >= 0.9) return 'S';
    if (ratio >= 0.7) return 'A';
    if (ratio >= 0.5) return 'B';
    return 'C';
  }

  function finishGame() {
    cancelSpeech();
    state.screen = 'result';
    const correctCount = state.history.filter((h) => h.ok).length;
    const rank = computeRank(correctCount);

    let scoreRecord = { isNewRecord: false, best: state.score };
    try {
      if (ctx.score?.submit) {
        scoreRecord = ctx.score.submit(meta.id, state.score);
      }
    } catch (_) {
      // ignore storage errors
    }
    state.scoreRecord = scoreRecord;

    if (rank === 'S' || rank === 'A' || scoreRecord.isNewRecord) {
      playSfx('fanfare');
    } else {
      playSfx('win');
    }
    renderResult();
  }

  function renderTopBar() {
    const muted = Boolean(ctx.sound?.isMuted?.());
    const speed = getSpeedSpec();
    const speedBtn = state.screen === 'playing'
      ? `<button type="button" class="emath-pill-btn active" data-action="cycle-speed" title="再生スピード切替">${speed.icon} ${speed.shortLabel}</button>`
      : '';
    const quitBtn = state.screen === 'playing'
      ? `<button type="button" class="emath-pill-btn" data-action="to-title">✕ やめる</button>`
      : `<button type="button" class="emath-pill-btn" data-action="exit">← もどる</button>`;

    return `
      <header class="emath-topbar">
        <div class="emath-brand">
          <span class="emath-brand-icon">${meta.emoji}</span>
          <span>${meta.title}</span>
        </div>
        <div class="emath-top-actions">
          ${speedBtn}
          <button type="button" class="emath-pill-btn ${muted ? 'warn' : ''}" data-action="toggle-mute">
            ${muted ? '🔇 ミュート' : '🔊 音声ON'}
          </button>
          ${quitBtn}
        </div>
      </header>
    `;
  }

  function renderTitle() {
    cancelSpeech();
    state.screen = 'title';

    const best = Number(ctx.score?.getBest?.(meta.id) ?? 0);
    const seasonInfo = ctx.score?.getSeasonInfo?.() || { label: 'MONTHLY SEASON' };

    const speedBtns = SPEEDS.map((s) => `
      <button type="button" class="emath-speed-btn ${state.speedId === s.id ? 'selected' : ''}" data-speed="${s.id}">
        <span>${s.icon}</span>
        <span>${s.label}</span>
      </button>
    `).join('');

    const diffCards = DIFFICULTIES.map((d) => `
      <button type="button" class="emath-diff-card ${d.id}" data-start-diff="${d.id}">
        <div class="emath-diff-top">
          <span class="emath-diff-lv">${d.level}</span>
          <span style="font-size:0.74rem;font-weight:800;color:#64748b">${d.badge}</span>
        </div>
        <div class="emath-diff-name">${d.name}</div>
        <div class="emath-diff-desc">${d.desc}</div>
        <div class="emath-diff-go">10問スタート →</div>
      </button>
    `).join('');

    const sceneChips = SCENE_KEYS.map((k) => {
      const s = SCENES[k];
      return `<span class="emath-scene-chip">${s.icon} ${s.label}</span>`;
    }).join('');

    wrap.innerHTML = `
      ${renderTopBar()}
      <div class="emath-card">
        <div class="emath-hero-badge">🎧 5つの日常シーン × 英語リスニング暗算</div>
        <h1 class="emath-title">${meta.title}</h1>
        <p class="emath-subtitle">
          英語で聞こえてくる日常のシチュエーションを聴き取って、頭の中でサクッと計算しよう！
          迷ったら「👀 英文を見る」もいつでも使えるよ。
        </p>

        <div class="emath-best-row">
          <span class="emath-best-label">🏆 ${escapeHtml(seasonInfo.label)} ベスト</span>
          <span class="emath-best-val">${best.toLocaleString()} pts</span>
        </div>

        <div class="emath-section-label">🎙️ 英語の読み上げスピード</div>
        <div class="emath-speed-row">${speedBtns}</div>

        <div class="emath-section-label">🎯 難易度を選んでスタート（全10問）</div>
        <div class="emath-diff-grid">${diffCards}</div>

        <div class="emath-scene-chips">${sceneChips}</div>
        <div class="emath-key-tip">PCショートカット: 1〜3で開始 / 0〜9＋Enterで回答 / Rで再生 / Hで英文</div>
      </div>
    `;
  }

  function renderHud() {
    const dots = state.questions.map((_, idx) => {
      let cls = 'emath-dot';
      if (idx < state.history.length) {
        cls += state.history[idx].ok ? ' ok' : ' ng';
      } else if (idx === state.currentIndex) {
        cls += ' current';
      }
      return `<span class="${cls}"></span>`;
    }).join('');

    const comboHtml = state.combo >= 2
      ? `<span class="emath-combo-pill">🔥 ${state.combo}連続!</span>`
      : '';

    return `
      <div class="emath-hud">
        <div class="emath-hud-left">
          <span class="emath-qnum">Q ${state.currentIndex + 1} / ${TOTAL_QUESTIONS}</span>
          <div class="emath-dots">${dots}</div>
        </div>
        <div class="emath-hud-right">
          ${comboHtml}
          <span class="emath-score-pill">${state.score.toLocaleString()} pts</span>
        </div>
      </div>
    `;
  }

  function renderStage() {
    const q = state.questions[state.currentIndex];
    const scene = SCENES[q.scene];
    const diff = getDiffSpec();
    const muted = Boolean(ctx.sound?.isMuted?.());
    const showText = state.hintShown || state.phase === 'feedback';

    const muteNotice = muted
      ? `
        <div class="emath-mute-notice">
          <span>🔇 ミュート中のため音声が再生されません</span>
          <button type="button" class="emath-mute-fix" data-action="unmute-and-speak">🔊 音声ONで聴く</button>
        </div>
      `
      : (!state.speechSupported
        ? `<div class="emath-mute-notice"><span>⚠️ このブラウザは音声読み上げ非対応のため「👀 英文を見る」で挑戦してね</span></div>`
        : '');

    const textBody = showText
      ? `<div class="emath-en-text">${escapeHtml(q.en)}</div>`
      : `<div class="emath-listening-mask">🎧 リスニング中… 耳をすませて数字と計算を聴き取ろう！</div>`;

    const hintBtn = state.phase === 'input'
      ? `
        <button type="button" class="emath-hint-toggle ${state.hintShown ? 'opened' : ''}" data-action="toggle-hint">
          ${state.hintShown ? '🙈 英文を隠す (H)' : '👀 英文を見る (H)'}
        </button>
      `
      : '';

    return `
      <div class="emath-stage">
        <div class="emath-stage-head">
          <span class="emath-scene-tag" style="background:${scene.bg};color:${scene.color}">
            ${scene.icon} ${scene.label}
          </span>
          <span class="emath-lv-tag">${diff.level} ${diff.name} / 再生 ${state.replayCount}回</span>
        </div>

        ${muteNotice}

        <div class="emath-audio-bar">
          <button type="button" class="emath-listen-btn ${state.isSpeaking ? 'speaking' : ''}" data-action="replay-audio">
            <span class="emath-wave" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
            <span data-role="listen-label">${state.isSpeaking ? '読み上げ中... (Rで再生)' : '🔊 もう一度聴く (R)'}</span>
          </button>
          ${hintBtn}
        </div>

        <div class="emath-text-box ${showText ? 'revealed' : ''}">
          ${textBody}
        </div>
      </div>
    `;
  }

  function renderInputOrFeedback() {
    const q = state.questions[state.currentIndex];

    if (state.phase === 'feedback' && state.lastFeedback) {
      const fb = state.lastFeedback;
      const isLast = state.currentIndex + 1 >= TOTAL_QUESTIONS;
      const bonusParts = [];
      if (fb.ok) {
        if (fb.pureListeningBonus > 0) bonusParts.push(`👂 聴き取り +${fb.pureListeningBonus}`);
        if (fb.speedBonus > 0) bonusParts.push(`⚡ スピード +${fb.speedBonus}`);
        if (fb.comboBonus > 0) bonusParts.push(`🔥 コンボ +${fb.comboBonus}`);
      }

      const ansLine = fb.ok
        ? `正解！ <strong>${q.answer}${escapeHtml(q.unit)}</strong>`
        : `あなたの回答: <strong>${fb.userVal}${escapeHtml(q.unit)}</strong> ／ 正解: <strong style="color:#dc2626">${q.answer}${escapeHtml(q.unit)}</strong>`;

      return `
        <div class="emath-feedback-card ${fb.ok ? 'ok' : 'ng'}">
          <div class="emath-fb-head">
            <div class="emath-fb-title ${fb.ok ? 'ok' : 'ng'}">${fb.ok ? '⭕ ナイスリスニング！' : '❌ おしい！'}</div>
            ${fb.ok ? `<div class="emath-fb-pts">+${fb.earned} pts</div>` : ''}
          </div>
          <div class="emath-fb-ans-row">
            ${ansLine}
            ${bonusParts.length > 0 ? `<div style="font-size:0.78rem;color:#059669;margin-top:3px">${bonusParts.join(' ・ ')}</div>` : ''}
          </div>
          <div class="emath-fb-box">
            <div class="emath-fb-ja">🇯🇵 ${escapeHtml(q.ja)}</div>
            <div class="emath-fb-formula">🧮 ${escapeHtml(q.formula)} （答え: ${q.answer}${escapeHtml(q.unit)}）</div>
          </div>
          <button type="button" class="emath-btn-main" data-action="next-question">
            ${isLast ? '🏆 結果を見る (Enter)' : '➡️ 次の問題へ (Enter)'}
          </button>
        </div>
      `;
    }

    const answerHtml = state.answerStr
      ? escapeHtml(state.answerStr)
      : '<span class="emath-answer-placeholder">数字を入力</span>';

    return `
      <div class="emath-answer-box">
        <span class="emath-answer-label">こたえ</span>
        <div class="emath-answer-right">
          <div class="emath-answer-val" data-role="answer-val">${answerHtml}</div>
          <span class="emath-unit-badge">${escapeHtml(q.unit)}</span>
        </div>
      </div>

      <div class="emath-keypad-wrap">
        <div class="emath-keypad-grid">
          <button type="button" class="emath-key" data-digit="7">7</button>
          <button type="button" class="emath-key" data-digit="8">8</button>
          <button type="button" class="emath-key" data-digit="9">9</button>
          <button type="button" class="emath-key" data-digit="4">4</button>
          <button type="button" class="emath-key" data-digit="5">5</button>
          <button type="button" class="emath-key" data-digit="6">6</button>
          <button type="button" class="emath-key" data-digit="1">1</button>
          <button type="button" class="emath-key" data-digit="2">2</button>
          <button type="button" class="emath-key" data-digit="3">3</button>
          <button type="button" class="emath-key fn-clear" data-action="clear">C</button>
          <button type="button" class="emath-key" data-digit="0">0</button>
          <button type="button" class="emath-key fn-back" data-action="backspace" aria-label="1文字消す">⌫</button>
        </div>
        <button type="button" class="emath-key-submit" data-action="submit" ${state.answerStr.length === 0 ? 'disabled' : ''}>
          ✅ 決定 (Enter)
        </button>
      </div>
    `;
  }

  function renderPlaying() {
    wrap.innerHTML = `
      ${renderTopBar()}
      ${renderHud()}
      ${renderStage()}
      ${renderInputOrFeedback()}
    `;
  }

  function renderReviewSection(wrongItems) {
    const itemsToShow = state.showAllReview ? state.history : wrongItems;

    if (wrongItems.length === 0 && !state.showAllReview) {
      return `
        <div class="emath-review-card">
          <div class="emath-review-title">
            <span>📝 復習リスト</span>
            <button type="button" class="emath-pill-btn" data-action="toggle-all-review">全10問を振り返る</button>
          </div>
          <div class="emath-perfect-banner">
            🎉 全問パーフェクト！間違えた問題はありません！
          </div>
        </div>
      `;
    }

    const listHtml = itemsToShow.map((item) => {
      const q = item.question;
      const scene = SCENES[q.scene];
      const statusHtml = item.ok
        ? `<span style="color:#059669">⭕ 正解: ${q.answer}${escapeHtml(q.unit)}</span>`
        : `<span style="color:#dc2626">❌ あなたの答え: ${item.userVal}${escapeHtml(q.unit)} → 正解: ${q.answer}${escapeHtml(q.unit)}</span>`;

      return `
        <div class="emath-review-item ${item.ok ? 'correct-item' : ''}">
          <div class="emath-review-head">
            <span class="emath-scene-tag" style="background:${scene.bg};color:${scene.color}">
              Q${q.index + 1} ${scene.icon} ${scene.label}
            </span>
            <button type="button" class="emath-review-speak" data-review-idx="${q.index}">🔊 英語を聴く</button>
          </div>
          <div class="emath-review-en">${escapeHtml(q.en)}</div>
          <div class="emath-review-ja">🇯🇵 ${escapeHtml(q.ja)}</div>
          <div class="emath-review-foot">
            <span style="color:#0369a1">🧮 ${escapeHtml(q.formula)}</span>
            ${statusHtml}
          </div>
        </div>
      `;
    }).join('');

    const titleText = state.showAllReview
      ? `📝 全10問の振り返り`
      : `📝 間違えた問題の復習（${wrongItems.length}問）`;

    const toggleLabel = state.showAllReview ? '間違えた問題だけ見る' : '全10問を見る';

    return `
      <div class="emath-review-card">
        <div class="emath-review-title">
          <span>${titleText}</span>
          ${wrongItems.length > 0 ? `<button type="button" class="emath-pill-btn" data-action="toggle-all-review">${toggleLabel}</button>` : ''}
        </div>
        <div class="emath-review-list">${listHtml}</div>
      </div>
    `;
  }

  function renderResult() {
    const correctCount = state.history.filter((h) => h.ok).length;
    const accuracy = Math.round((correctCount / TOTAL_QUESTIONS) * 100);
    const rank = computeRank(correctCount);
    const diff = getDiffSpec();
    const isNewRecord = Boolean(state.scoreRecord?.isNewRecord);
    const bestScore = Number(state.scoreRecord?.best ?? ctx.score?.getBest?.(meta.id) ?? state.score);
    const wrongItems = state.history.filter((h) => !h.ok);

    wrap.innerHTML = `
      ${renderTopBar()}
      <div class="emath-card emath-result-card">
        <div class="emath-rank-badge emath-rank-${rank}">${rank}</div>
        ${isNewRecord ? '<div><span class="emath-new-record">🎉 今月のハイスコア更新！</span></div>' : ''}
        <h2 class="emath-title" style="font-size:1.35rem;margin-bottom:4px">${diff.level} ${diff.name} クリア！</h2>
        <div style="font-size:0.84rem;color:#64748b;font-weight:700">月間ベスト: ${bestScore.toLocaleString()} pts</div>
        <div class="emath-result-score">${state.score.toLocaleString()} pts</div>

        <div class="emath-metrics">
          <div class="emath-metric">
            <div class="emath-metric-k">正答数</div>
            <div class="emath-metric-v">${correctCount}/${TOTAL_QUESTIONS} <span style="font-size:0.75rem;color:#64748b">(${accuracy}%)</span></div>
          </div>
          <div class="emath-metric">
            <div class="emath-metric-k">最大コンボ</div>
            <div class="emath-metric-v">${state.maxCombo} 連続</div>
          </div>
          <div class="emath-metric">
            <div class="emath-metric-k">👂 ノーヒント</div>
            <div class="emath-metric-v">${state.noHintCorrect} 問</div>
          </div>
        </div>

        <div class="emath-action-row">
          <button type="button" class="emath-btn-main" data-action="retry">🎧 もう1回挑戦</button>
          <button type="button" class="emath-btn-discord" data-action="copy-discord">📋 Discord用結果コピー</button>
          <button type="button" class="emath-btn-sub" data-action="to-title">🏠 難易度選択</button>
        </div>
      </div>

      ${renderReviewSection(wrongItems)}
    `;
  }

  async function handleCopyDiscord(btn) {
    playSfx('click');
    const correctCount = state.history.filter((h) => h.ok).length;
    const accuracy = Math.round((correctCount / TOTAL_QUESTIONS) * 100);
    const rank = computeRank(correctCount);
    const diff = getDiffSpec();

    const ok = await ctx.share?.copyResult?.({
      gameTitle: meta.title,
      scoreText: `${state.score.toLocaleString()} pts`,
      rank: `Rank ${rank}（${diff.level} ${diff.name}）`,
      extra: `正答 ${correctCount}/${TOTAL_QUESTIONS}問 (${accuracy}%) / ノーヒント聴き取り ${state.noHintCorrect}問 / 最大コンボ ${state.maxCombo}`,
    });

    const orig = '📋 Discord用結果コピー';
    btn.textContent = ok !== false ? '✅ コピー完了！' : '⚠️ コピー失敗';
    addTimer(() => {
      if (btn.isConnected) btn.textContent = orig;
    }, 2000);
  }

  function onRootClick(e) {
    const btn = e.target.closest('button');
    if (!btn || !root.contains(btn)) return;

    const digit = btn.getAttribute('data-digit');
    if (digit !== null) {
      appendDigit(digit);
      return;
    }

    const speedId = btn.getAttribute('data-speed');
    if (speedId) {
      playSfx('click');
      state.speedId = speedId;
      renderTitle();
      return;
    }

    const diffId = btn.getAttribute('data-start-diff');
    if (diffId) {
      startGame(diffId);
      return;
    }

    const reviewIdx = btn.getAttribute('data-review-idx');
    if (reviewIdx !== null) {
      const q = state.questions[Number(reviewIdx)];
      if (q) {
        if (ctx.sound?.isMuted?.()) {
          ctx.sound.toggleMute();
          renderResult();
        }
        speakEnglish(q.en);
      }
      return;
    }

    const action = btn.getAttribute('data-action');
    switch (action) {
      case 'toggle-mute': {
        const nowMuted = ctx.sound?.toggleMute?.();
        if (nowMuted) cancelSpeech();
        playSfx('click');
        if (state.screen === 'title') renderTitle();
        else if (state.screen === 'playing') renderPlaying();
        else if (state.screen === 'result') renderResult();
        break;
      }
      case 'unmute-and-speak': {
        if (ctx.sound?.isMuted?.()) {
          ctx.sound.toggleMute();
        }
        renderPlaying();
        const q = state.questions[state.currentIndex];
        if (q) speakEnglish(q.en);
        break;
      }
      case 'cycle-speed':
        cycleSpeed();
        break;
      case 'replay-audio':
        replayCurrent();
        break;
      case 'toggle-hint':
        toggleHint();
        break;
      case 'clear':
        clearAnswer();
        break;
      case 'backspace':
        backspaceAnswer();
        break;
      case 'submit':
        submitAnswer();
        break;
      case 'next-question':
        nextQuestion();
        break;
      case 'retry':
        startGame(state.diffId);
        break;
      case 'to-title':
        playSfx('click');
        renderTitle();
        break;
      case 'exit':
        playSfx('click');
        cancelSpeech();
        ctx.onExit?.();
        break;
      case 'copy-discord':
        handleCopyDiscord(btn);
        break;
      case 'toggle-all-review':
        playSfx('click');
        state.showAllReview = !state.showAllReview;
        renderResult();
        break;
      default:
        break;
    }
  }

  function onKeyDown(e) {
    if (destroyed) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const key = e.key;

    if (state.screen === 'title') {
      if (key === '1') { e.preventDefault(); startGame('easy'); }
      else if (key === '2') { e.preventDefault(); startGame('normal'); }
      else if (key === '3') { e.preventDefault(); startGame('hard'); }
      else if (key === 'Enter' || key === ' ') { e.preventDefault(); startGame(state.diffId); }
      return;
    }

    if (state.screen === 'playing') {
      if (key === 'r' || key === 'R') {
        e.preventDefault();
        replayCurrent();
        return;
      }
      if (key === 'Escape') {
        e.preventDefault();
        playSfx('click');
        renderTitle();
        return;
      }

      if (state.phase === 'input') {
        if (key >= '0' && key <= '9') {
          e.preventDefault();
          appendDigit(key);
        } else if (key === 'Backspace') {
          e.preventDefault();
          backspaceAnswer();
        } else if (key === 'Delete' || key === 'c' || key === 'C') {
          e.preventDefault();
          clearAnswer();
        } else if (key === 'Enter') {
          e.preventDefault();
          submitAnswer();
        } else if (key === 'h' || key === 'H') {
          e.preventDefault();
          toggleHint();
        }
      } else if (state.phase === 'feedback') {
        if (key === 'Enter' || key === ' ') {
          e.preventDefault();
          nextQuestion();
        }
      }
      return;
    }

    if (state.screen === 'result') {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        startGame(state.diffId);
      } else if (key === 'Escape') {
        e.preventDefault();
        playSfx('click');
        renderTitle();
      }
    }
  }

  root.addEventListener('click', onRootClick);
  window.addEventListener('keydown', onKeyDown);

  renderTitle();

  return {
    destroy() {
      destroyed = true;
      cancelSpeech();
      clearAllTimers();
      root.removeEventListener('click', onRootClick);
      window.removeEventListener('keydown', onKeyDown);
      if (typeof document !== 'undefined') {
        const styleEl = document.getElementById(STYLE_ID);
        if (styleEl && styleEl.parentNode) {
          styleEl.parentNode.removeChild(styleEl);
        }
      }
      container.innerHTML = '';
    },
  };
}
