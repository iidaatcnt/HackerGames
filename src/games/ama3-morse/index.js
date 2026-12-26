/**
 * HackerGames 学習ドリル
 * 『3アマ合格！モールス＆略符号ドリル』
 *
 * 第三級アマチュア無線技士（3アマ）国家試験「法規」のモールス符号問題を完全攻略！
 * - 外部ライブラリ依存なし（Vanilla JS + Web Audio API 700Hz CW + Scoped CSS `a3m-`）
 * - 本試験そっくり4コース：
 *   1) 📻 文字列→符号（コールサイン・数字入り地名などを4択マークシートで変換！消去法のコツ解説つき）
 *   2) 📡 符号→文字列（並んだモールス符号を解読＋音声試聴つき）
 *   3) 📜 頻出略符号＆Q符号（CQ / DE / K / AR / VA / NIL / QTH / QSY / QRM / QSL など3アマ定番）
 *   4) 🏆 3アマ本番模擬テスト（10問ミックス・80%以上で合格判定・月間ハイスコア保存）
 * - 📖 要点チートシート（エリア番号0〜9一覧・頻出略符号・試験で使える消去法のコツ）
 * - PC（1〜4キー / Enter次へ / R音再生）＆ スマホ完全両対応
 */

export const meta = {
  id: 'ama3-morse',
  title: '3アマ合格！モールス＆略符号ドリル',
  subtitle: '第三級アマチュア無線技士（法規）の本番そっくり4択！コールサイン・数字・略符号＆Q符号を攻略',
  category: 'study',
  grade: ['all'],
  playTime: 'short',
  tags: ['アマチュア無線3級', 'モールス信号', '資格対策', 'クイズ'],
  controls: 'タップ / 1〜4キー・Enter次へ・R再生',
  accent: '#0f766e',
  emoji: '📻',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-ama3-morse-styles';
const STORAGE_KEY = 'hg_ama3_morse_v1';
const CW_FREQ = 700;
const CW_RAMP = 0.005;
const CW_GAIN = 0.22;

const MORSE = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.',
  G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..',
  M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.',
  S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
};

// 紛らわしい文字ペア（本試験そっくりのダミー選択肢生成用！）
const CONFUSABLES = {
  A: ['N', 'U', 'W'],
  B: ['D', 'V', '6'],
  C: ['K', 'Y', 'Q'],
  D: ['U', 'B', 'K'],
  E: ['I', 'T'],
  F: ['L', 'U', 'R'],
  G: ['W', 'M', 'Z'],
  H: ['S', '5', 'V'],
  I: ['S', 'E', 'A'],
  J: ['W', 'P', '1'],
  K: ['R', 'C', 'D'],
  L: ['F', 'R', 'P'],
  M: ['O', 'G', 'N'],
  N: ['A', 'D', 'M'],
  O: ['M', 'G', '0'],
  P: ['X', 'L', 'W'],
  Q: ['Y', 'G', 'Z'],
  R: ['K', 'L', 'F'],
  S: ['H', 'I', 'U'],
  T: ['M', 'E', 'N'],
  U: ['D', 'V', 'F'],
  V: ['H', 'U', '4'],
  W: ['G', 'J', 'A'],
  X: ['P', 'B', 'K'],
  Y: ['Q', 'C', 'K'],
  Z: ['G', 'Q', '7'],
  '0': ['9', '1', 'O'],
  '1': ['2', '9', 'J'],
  '2': ['3', '1', '8'],
  '3': ['2', '4', '7'],
  '4': ['3', '5', '6'],
  '5': ['4', '6', 'H'],
  '6': ['5', '7', 'B'],
  '7': ['8', '6', 'Z'],
  '8': ['7', '9', '2'],
  '9': ['8', '0', '1'],
};

const CALLSIGN_WORDS = [
  { text: '7SENDAI', hint: '東北エリア「7」（－－・・・）＋ SENDAI。先頭の7だけで2択に絞れる！' },
  { text: 'JA1ABC', hint: '関東エリア「1」（・－－－－）が入った定番コールサイン。J（・－－－）も特徴的！' },
  { text: 'JH3OSK', hint: '関西エリア「3」（・・・－－）。H（・・・・）と3の短点の数を数えよう。' },
  { text: 'JR6NH', hint: '九州・沖縄エリア「6」（－・・・・）。6は長点1＋短点4！' },
  { text: '8SAPPORO', hint: '北海道エリア「8」（－－－・・）。O（－－－）が2回出てくるのも手がかり！' },
  { text: 'JF2NAG', hint: '東海エリア「2」（・・－－－）。F（・・－・）は「フルドーグ」。' },
  { text: 'JA0NGN', hint: '信越エリア「0」（－－－－－）。0は長点が5つ全部並ぶ超目印！' },
  { text: 'JI4HRS', hint: '中国エリア「4」（・・・・－）。4は短点4＋長点1。' },
  { text: 'JJ5KGW', hint: '四国エリア「5」（・・・・・）。5は短点5連打、W（・－－）は「ワヨーフー」。' },
  { text: 'JA9KZN', hint: '北陸エリア「9」（－－－－・）。9は長点4＋短点1。' },
  { text: '7K1XYZ', hint: '関東の7K1プリフィックス！X（－・・－）とY（－・－－）の区別に注目。' },
  { text: 'CQ73', hint: '呼び出し「CQ」＋さようなら「73」。Q（－－・－）と7（－－・・・）が見分けポイント！' },
  { text: 'TOKYO1', hint: 'K（－・－）とY（－・－－）と1（・－－－－）の組み合わせ。' },
  { text: 'RADIO3', hint: 'R（・－・）とD（－・・）と3（・・・－－）の組み合わせ。' },
  { text: '599BK', hint: 'CWの最高シグナルレポート「599」＋ブレーク「BK」。5と9の対比がカギ！' },
];

const ABBREV_ITEMS = [
  { code: 'CQ', meaning: '各局呼び出し（誰でも応答してください）', tip: 'C（－・－・）＋Q（－－・－）。3アマ最頻出！' },
  { code: 'DE', meaning: 'こちらは〜（自局の呼出符号の前につける）', tip: 'D（－・・）＋E（・）。フランス語の「〜から」が由来。' },
  { code: 'K', meaning: 'どうぞ（送信をどうぞ・応答を求める）', tip: 'K（－・－）1文字だけ！交信の最後に必ず打つ。' },
  { code: 'AR', meaning: '送信終了（メッセージの終わり）', tip: 'A（・－）＋R（・－・）を続けて打つ符号。' },
  { code: 'VA', meaning: '通信終了（交信の完全終了・SKとも表記）', tip: 'V（・・・－）＋A（・－）。3アマ法規の定番！' },
  { code: 'BK', meaning: 'ブレーク（相手の送信を途中で区切って応答する）', tip: 'B（－・・・）＋K（－・－）。' },
  { code: 'NIL', meaning: 'あなたに送るものはありません', tip: 'N（－・）＋I（・・）＋L（・－・・）。過去問の常連！' },
  { code: 'PSE', meaning: 'どうぞよろしく（Please の略）', tip: 'P（・－－・）＋S（・・・）＋E（・）。' },
  { code: 'AS', meaning: 'しばらく待ってください', tip: 'A（・－）＋S（・・・）を続けて打つ符号。' },
  { code: 'R', meaning: '了解（完全に受信しました）', tip: 'R（・－・）。Roger（了解）の頭文字。' },
  { code: 'QTH', meaning: '運用場所（あなたの位置はどこですか／私の位置は〜）', tip: 'Q符号の超基本！TとHはシンプル。' },
  { code: 'QSY', meaning: '周波数を変更する（〜kHzへ移ってください）', tip: 'S（・・・）＋Y（－・－－）。混信を避けるときに使う！' },
  { code: 'QRM', meaning: '他局からの混信を受けている', tip: 'M＝Man-made（人工的な混信）と覚える！' },
  { code: 'QRN', meaning: '空電（雷など自然の雑音）に妨害されている', tip: 'N＝Nature（自然のノイズ）と覚える！QRMとセットで出題。' },
  { code: 'QSL', meaning: '受信証（交信を確認しました）', tip: '受信確認カード「QSLカード」の由来！' },
  { code: 'QRZ', meaning: '誰が私を呼んでいますか', tip: 'Z（－－・・）。呼びかけが聞き取れなかったときに使う。' },
  { code: 'QRT', meaning: '送信を中止する（運用を終える）', tip: 'T＝Terminate（終了）と覚えると忘れない！' },
  { code: 'QSO', meaning: '〜と直接交信できる（交信そのもの）', tip: 'アマチュア無線で「交信する」ことをQSOと言う。' },
];

const AREA_NUMBERS = [
  ['1', '関東（東京・神奈川・千葉・埼玉など）'],
  ['2', '東海（愛知・静岡・岐阜・三重）'],
  ['3', '関西（大阪・京都・兵庫・奈良など）'],
  ['4', '中国（広島・岡山・山口など）'],
  ['5', '四国（香川・愛媛・高知・徳島）'],
  ['6', '九州・沖縄（福岡・熊本・沖縄など）'],
  ['7', '東北（宮城・福島・青森など）'],
  ['8', '北海道'],
  ['9', '北陸（石川・富山・福井）'],
  ['0', '信越（新潟・長野）'],
];

const COURSES = [
  { id: 'encode', emoji: '📻', name: '① 文字列→符号', desc: 'コールサイン・数字入り文字列をモールス符号に変換（3アマ最頻出！）', count: 8 },
  { id: 'decode', emoji: '📡', name: '② 符号→文字列', desc: 'モールス符号の並びから正しい文字列を読み解く', count: 8 },
  { id: 'abbrev', emoji: '📜', name: '③ 略符号＆Q符号', desc: 'CQ / DE / K / VA / NIL / QTH / QSY / QRM などの意味と符号', count: 8 },
  { id: 'mock', emoji: '🏆', name: '④ 3アマ模擬テスト', desc: '上記すべてをミックスした10問！80%以上で合格レベル判定', count: 10 },
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function toPrettyMorse(str) {
  return String(str)
    .toUpperCase()
    .split('')
    .map((ch) => (ch === ' ' ? '  /  ' : (MORSE[ch] || '').replace(/\./g, '・').replace(/-/g, '－')))
    .join('　');
}

function mutateWord(word, usedSet) {
  const chars = word.split('');
  for (let tries = 0; tries < 30; tries++) {
    const copy = chars.slice();
    // 1〜2文字を紛らわしい文字に差し替えて本試験そっくりのダミーを作る
    const flips = tries < 15 ? 1 : 2;
    for (let f = 0; f < flips; f++) {
      const idx = Math.floor(Math.random() * copy.length);
      const ch = copy[idx];
      const pool = CONFUSABLES[ch];
      if (pool && pool.length) {
        copy[idx] = pool[Math.floor(Math.random() * pool.length)];
      }
    }
    const cand = copy.join('');
    if (cand !== word && !usedSet.has(cand)) {
      usedSet.add(cand);
      return cand;
    }
  }
  return word;
}

function buildQuestion(type, item) {
  if (type === 'encode') {
    const used = new Set([item.text]);
    const dummies = [mutateWord(item.text, used), mutateWord(item.text, used), mutateWord(item.text, used)];
    const correctMorse = toPrettyMorse(item.text);
    const choices = shuffle([
      { label: correctMorse, isCorrect: true, raw: item.text },
      ...dummies.map((d) => ({ label: toPrettyMorse(d), isCorrect: false, raw: d })),
    ]);
    return {
      kind: 'encode',
      badge: '文字列 → 符号（3アマ定番）',
      prompt: `次の文字列を表す正しいモールス符号はどれ？`,
      display: item.text,
      audioText: item.text,
      choices,
      explain: `${item.text} ＝ ${correctMorse}。${item.hint}`,
    };
  }

  if (type === 'decode') {
    const used = new Set([item.text]);
    const dummies = [mutateWord(item.text, used), mutateWord(item.text, used), mutateWord(item.text, used)];
    const morseStr = toPrettyMorse(item.text);
    const choices = shuffle([
      { label: item.text, isCorrect: true, raw: item.text },
      ...dummies.map((d) => ({ label: d, isCorrect: false, raw: d })),
    ]);
    return {
      kind: 'decode',
      badge: '符号 → 文字列（解読）',
      prompt: '次のモールス符号が表す文字列はどれ？',
      display: morseStr,
      isMorseDisplay: true,
      audioText: item.text,
      choices,
      explain: `正解は「${item.text}」！${item.hint}`,
    };
  }

  // abbrev: alternate between "meaning -> code" and "code -> meaning"
  const askMeaning = Math.random() < 0.55;
  const others = shuffle(ABBREV_ITEMS.filter((x) => x.code !== item.code)).slice(0, 3);
  if (askMeaning) {
    const choices = shuffle([
      { label: item.meaning, isCorrect: true, raw: item.code },
      ...others.map((o) => ({ label: o.meaning, isCorrect: false, raw: o.code })),
    ]);
    return {
      kind: 'abbrev',
      badge: '3アマ頻出・略符号＆Q符号',
      prompt: '次の略符号・Q符号の意味として正しいものはどれ？',
      display: `${item.code}　（${toPrettyMorse(item.code)}）`,
      audioText: item.code,
      choices,
      explain: `「${item.code}」＝ ${item.meaning}。${item.tip}`,
    };
  }
  const choices = shuffle([
    { label: `${item.code}（${toPrettyMorse(item.code)}）`, isCorrect: true, raw: item.code },
    ...others.map((o) => ({ label: `${o.code}（${toPrettyMorse(o.code)}）`, isCorrect: false, raw: o.code })),
  ]);
  return {
    kind: 'abbrev',
    badge: '3アマ頻出・略符号＆Q符号',
    prompt: '次の意味を表す略符号・Q符号はどれ？',
    display: item.meaning,
    isTextDisplay: true,
    audioText: item.code,
    choices,
    explain: `正解は「${item.code}」（${toPrettyMorse(item.code)}）。${item.tip}`,
  };
}

function buildCourseQuestions(courseId) {
  const course = COURSES.find((c) => c.id === courseId) || COURSES[0];
  const qs = [];
  if (courseId === 'encode' || courseId === 'decode') {
    const picked = shuffle(CALLSIGN_WORDS).slice(0, course.count);
    picked.forEach((it) => qs.push(buildQuestion(courseId, it)));
  } else if (courseId === 'abbrev') {
    const picked = shuffle(ABBREV_ITEMS).slice(0, course.count);
    picked.forEach((it) => qs.push(buildQuestion('abbrev', it)));
  } else {
    // mock: 4 encode + 2 decode + 4 abbrev = 10 questions
    const words = shuffle(CALLSIGN_WORDS);
    const abbrs = shuffle(ABBREV_ITEMS);
    for (let i = 0; i < 4; i++) qs.push(buildQuestion('encode', words[i]));
    for (let i = 4; i < 6; i++) qs.push(buildQuestion('decode', words[i]));
    for (let i = 0; i < 4; i++) qs.push(buildQuestion('abbrev', abbrs[i]));
    return shuffle(qs);
  }
  return qs;
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { cleared: {}, best: {} };
    const p = JSON.parse(raw);
    return {
      cleared: p && typeof p.cleared === 'object' ? p.cleared : {},
      best: p && typeof p.best === 'object' ? p.best : {},
    };
  } catch (_) {
    return { cleared: {}, best: {} };
  }
}

function saveProgress(p) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch (_) {}
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const st = document.createElement('style');
  st.id = STYLE_ID;
  st.textContent = `
    .a3m-root {
      width: 100%;
      min-height: 100%;
      background: linear-gradient(155deg, #f0fdfa 0%, #f8fafc 55%, #eff6ff 100%);
      color: #0f172a;
      font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Noto Sans JP", sans-serif;
      padding: 10px 12px 16px;
      box-sizing: border-box;
      user-select: none;
      -webkit-user-select: none;
    }
    .a3m-wrap {
      max-width: 820px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .a3m-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      background: #ffffff;
      border: 2px solid #99f6e4;
      border-radius: 15px;
      padding: 8px 12px;
      box-shadow: 0 4px 12px rgba(15, 118, 110, 0.06);
    }
    .a3m-tabs {
      display: inline-flex;
      background: #f1f5f9;
      padding: 3px;
      border-radius: 10px;
      gap: 3px;
    }
    .a3m-tab {
      border: none;
      background: transparent;
      color: #475569;
      font-size: 12.5px;
      font-weight: 800;
      padding: 6px 12px;
      border-radius: 8px;
      cursor: pointer;
    }
    .a3m-tab.active {
      background: #0f766e;
      color: #ffffff;
    }
    .a3m-card {
      background: #ffffff;
      border: 2px solid #e2e8f0;
      border-radius: 18px;
      padding: 14px 16px;
      box-shadow: 0 8px 22px rgba(15, 23, 42, 0.05);
    }
    .a3m-course-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }
    .a3m-course-btn {
      text-align: left;
      background: #f8fafc;
      border: 2px solid #cbd5e1;
      border-radius: 14px;
      padding: 12px 14px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 4px;
      transition: all 0.14s ease;
    }
    .a3m-course-btn:hover {
      border-color: #0f766e;
      background: #f0fdfa;
      transform: translateY(-1px);
    }
    .a3m-course-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 14px;
      font-weight: 900;
      color: #0f172a;
    }
    .a3m-course-desc {
      font-size: 12px;
      color: #475569;
      line-height: 1.45;
    }
    .a3m-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 11.5px;
      font-weight: 800;
      padding: 2px 9px;
      border-radius: 999px;
      background: #ccfbf1;
      color: #0f766e;
    }
    .a3m-q-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 10px;
      font-size: 12.5px;
      font-weight: 800;
      color: #475569;
    }
    .a3m-q-box {
      background: linear-gradient(180deg, #f0fdfa 0%, #ffffff 100%);
      border: 2px solid #99f6e4;
      border-radius: 14px;
      padding: 12px 14px;
      text-align: center;
      margin-bottom: 10px;
    }
    .a3m-q-prompt {
      font-size: 13px;
      font-weight: 800;
      color: #0f766e;
      margin-bottom: 6px;
    }
    .a3m-q-display {
      font-size: 28px;
      font-weight: 900;
      color: #0f172a;
      letter-spacing: 0.08em;
      word-break: break-all;
      line-height: 1.35;
    }
    .a3m-q-display.is-morse {
      font-size: 17px;
      letter-spacing: 0.04em;
      color: #0369a1;
    }
    .a3m-q-display.is-text {
      font-size: 18px;
      letter-spacing: 0.02em;
    }
    .a3m-choices {
      display: grid;
      grid-template-columns: 1fr;
      gap: 7px;
    }
    .a3m-choice {
      display: flex;
      align-items: center;
      gap: 10px;
      text-align: left;
      background: #ffffff;
      border: 2px solid #cbd5e1;
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 14.5px;
      font-weight: 800;
      color: #0f172a;
      cursor: pointer;
      transition: all 0.12s ease;
      word-break: break-all;
    }
    .a3m-choice:hover:not(:disabled) {
      border-color: #0f766e;
      background: #f0fdfa;
    }
    .a3m-choice.is-ok {
      border-color: #10b981;
      background: #d1fae5;
      color: #065f46;
    }
    .a3m-choice.is-ng {
      border-color: #f43f5e;
      background: #ffe4e6;
      color: #9f1239;
    }
    .a3m-choice-num {
      width: 24px;
      height: 24px;
      border-radius: 7px;
      background: #e2e8f0;
      color: #334155;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 900;
      flex-shrink: 0;
    }
    .a3m-explain {
      margin-top: 10px;
      padding: 10px 12px;
      border-radius: 12px;
      background: #fefce8;
      border: 1.5px solid #fde047;
      font-size: 12.5px;
      font-weight: 700;
      color: #713f12;
      line-height: 1.5;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .a3m-btn {
      border: none;
      border-radius: 10px;
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
    }
    .a3m-btn-primary {
      background: #0f766e;
      color: #ffffff;
    }
    .a3m-btn-primary:hover { background: #115e59; }
    .a3m-btn-soft {
      background: #f1f5f9;
      color: #334155;
      border: 1.5px solid #cbd5e1;
    }
    .a3m-sheet-section {
      margin-bottom: 12px;
    }
    .a3m-sheet-title {
      font-size: 13px;
      font-weight: 900;
      color: #0f766e;
      margin-bottom: 6px;
    }
    .a3m-sheet-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
      gap: 6px;
    }
    .a3m-sheet-chip {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 9px;
      padding: 6px 8px;
      font-size: 11.5px;
      line-height: 1.35;
    }
    @media (max-width: 620px) {
      .a3m-course-grid { grid-template-columns: 1fr; }
      .a3m-q-display { font-size: 22px; }
    }
  `;
  document.head.appendChild(st);
}

export function mount(container, ctx = {}) {
  injectStyles();

  let destroyed = false;
  let audioCtx = null;
  let playNodes = [];

  const state = {
    view: 'menu', // 'menu' | 'quiz' | 'result' | 'sheet'
    courseId: 'encode',
    questions: [],
    idx: 0,
    correct: 0,
    combo: 0,
    maxCombo: 0,
    score: 0,
    answered: false,
    selectedIdx: -1,
    isNewRecord: false,
    progress: loadProgress(),
    toast: '',
  };

  function stopCw() {
    playNodes.forEach((n) => {
      try { n.stop(); } catch (_) {}
    });
    playNodes = [];
  }

  function playCw(text) {
    stopCw();
    try {
      if (ctx.sound?.isMuted && ctx.sound.isMuted()) return;
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});

      const unit = 1.2 / 15; // 15 WPM
      let t = audioCtx.currentTime + 0.04;
      const chars = String(text || '').toUpperCase().split('');
      for (const ch of chars) {
        const code = MORSE[ch];
        if (!code) { t += unit * 3; continue; }
        for (const sym of code) {
          const dur = sym === '-' ? unit * 3 : unit;
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(CW_FREQ, t);
          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.linearRampToValueAtTime(CW_GAIN, t + CW_RAMP);
          gain.gain.setValueAtTime(CW_GAIN, t + Math.max(CW_RAMP, dur - CW_RAMP));
          gain.gain.linearRampToValueAtTime(0.0001, t + dur);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(t);
          osc.stop(t + dur + 0.01);
          playNodes.push(osc);
          t += dur + unit;
        }
        t += unit * 2;
      }
    } catch (_) {}
  }

  function startCourse(courseId) {
    stopCw();
    state.courseId = courseId;
    state.questions = buildCourseQuestions(courseId);
    state.idx = 0;
    state.correct = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.score = 0;
    state.answered = false;
    state.selectedIdx = -1;
    state.isNewRecord = false;
    state.view = 'quiz';
    ctx.sound?.play?.('click');
    render();
  }

  function chooseAnswer(choiceIdx) {
    if (state.view !== 'quiz' || state.answered) return;
    const q = state.questions[state.idx];
    const ch = q.choices[choiceIdx];
    if (!ch) return;

    state.answered = true;
    state.selectedIdx = choiceIdx;
    if (ch.isCorrect) {
      state.correct += 1;
      state.combo += 1;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;
      state.score += 120 + state.combo * 25;
      ctx.sound?.play?.('correct');
    } else {
      state.combo = 0;
      ctx.sound?.play?.('wrong');
    }
    render();
  }

  function nextQuestion() {
    stopCw();
    if (state.idx + 1 < state.questions.length) {
      state.idx += 1;
      state.answered = false;
      state.selectedIdx = -1;
      render();
    } else {
      finishCourse();
    }
  }

  function finishCourse() {
    state.view = 'result';
    const acc = state.correct / Math.max(1, state.questions.length);
    const passed = acc >= 0.8;
    if (passed) {
      state.score += 300;
      state.progress.cleared[state.courseId] = true;
    }
    const prevBest = state.progress.best[state.courseId] || 0;
    if (state.correct > prevBest) state.progress.best[state.courseId] = state.correct;
    saveProgress(state.progress);

    try {
      const res = ctx.score?.submit?.(meta.id, state.score);
      state.isNewRecord = Boolean(res && res.isNewRecord && state.score > 0);
    } catch (_) {}

    ctx.sound?.play?.(passed ? 'fanfare' : 'click');
    render();
  }

  function renderBody() {
    if (state.view === 'sheet') {
      return `
        <div class="a3m-card">
          <div class="a3m-sheet-section">
            <div class="a3m-sheet-title">💡 3アマ法規（モールス問題）を秒殺する消去法3箇条</div>
            <div style="font-size:12.5px;color:#334155;line-height:1.6;">
              ① <b>数字（0〜9）は必ず5符号！</b> 1〜5は「・」が先頭、6〜0は「－」が先頭。コールサインの数字1文字だけで2〜3択消せる。<br>
              ② <b>全部訳さなくてOK！</b> 選択肢を見比べて「違う場所の1文字」だけ確認すればミスが減る。<br>
              ③ <b>略符号（CQ / DE / K / VA / NIL）＆ Q符号（QTH / QSY / QRM / QRN）</b>は意味ごと丸暗記で確実な得点源！
            </div>
          </div>

          <div class="a3m-sheet-section">
            <div class="a3m-sheet-title">🗺️ コールサインのエリア番号（0〜9）</div>
            <div class="a3m-sheet-grid">
              ${AREA_NUMBERS.map(([n, area]) => `
                <div class="a3m-sheet-chip">
                  <b>${n}</b>（<span style="color:#0369a1;font-weight:800;">${toPrettyMorse(n)}</span>）<br>${escapeHtml(area)}
                </div>
              `).join('')}
            </div>
          </div>

          <div class="a3m-sheet-section" style="margin-bottom:0;">
            <div class="a3m-sheet-title">📜 3アマ頻出 略符号＆Q符号（タップでCW試聴）</div>
            <div class="a3m-sheet-grid">
              ${ABBREV_ITEMS.map((it) => `
                <button type="button" class="a3m-sheet-chip" style="text-align:left;cursor:pointer;" data-hear="${escapeHtml(it.code)}">
                  <b>🔊 ${escapeHtml(it.code)}</b> <span style="color:#0369a1;font-weight:800;">${toPrettyMorse(it.code)}</span><br>
                  <span style="color:#475569;">${escapeHtml(it.meaning)}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    if (state.view === 'menu') {
      return `
        <div class="a3m-card">
          <div style="font-size:13px;font-weight:800;color:#475569;margin-bottom:10px;">
            🎯 現在の3アマ試験は筆記（4択）！コールサイン・数字・略符号を本番形式で練習しよう。
          </div>
          <div class="a3m-course-grid">
            ${COURSES.map((c) => {
              const cleared = Boolean(state.progress.cleared[c.id]);
              const best = state.progress.best[c.id] || 0;
              return `
                <button type="button" class="a3m-course-btn" data-course="${c.id}">
                  <div class="a3m-course-head">
                    <span>${c.emoji} ${escapeHtml(c.name)}</span>
                    <span class="a3m-badge">${cleared ? '✅ 合格' : `全${c.count}問`}</span>
                  </div>
                  <div class="a3m-course-desc">${escapeHtml(c.desc)}</div>
                  ${best > 0 ? `<div style="font-size:11px;font-weight:800;color:#0f766e;">🏆 最高記録：${best} / ${c.count} 問正解</div>` : ''}
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    if (state.view === 'result') {
      const course = COURSES.find((c) => c.id === state.courseId) || COURSES[0];
      const pct = Math.round((state.correct / Math.max(1, state.questions.length)) * 100);
      const passed = pct >= 80;
      return `
        <div class="a3m-card" style="text-align:center;">
          <div class="a3m-badge" style="margin-bottom:8px;${passed ? '' : 'background:#fee2e2;color:#b91c1c;'}">
            ${passed ? '🎓 3アマ合格レベル達成！（80%以上）' : '📝 あと少し！80%以上で合格レベル'}
          </div>
          <div style="font-size:28px;font-weight:900;color:#0f172a;margin-bottom:4px;">
            ${state.correct} / ${state.questions.length} 正解（${pct}%）
          </div>
          <div style="font-size:13.5px;font-weight:800;color:#475569;margin-bottom:14px;">
            🏆 スコア：${state.score.toLocaleString()}点　🔥 最大コンボ：${state.maxCombo}
            ${state.isNewRecord ? '　✨ NEW RECORD!' : ''}
          </div>
          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
            <button type="button" class="a3m-btn a3m-btn-primary" data-course="${course.id}">🔁 もう1回挑戦</button>
            <button type="button" class="a3m-btn a3m-btn-soft" data-action="menu">📋 コース選択へ</button>
            <button type="button" class="a3m-btn a3m-btn-soft" data-action="share">📋 結果をコピー</button>
          </div>
          ${state.toast ? `<div style="margin-top:8px;font-size:12px;font-weight:800;color:#0f766e;">${escapeHtml(state.toast)}</div>` : ''}
        </div>
      `;
    }

    // Quiz view
    const q = state.questions[state.idx];
    const dispCls = q.isMorseDisplay ? 'a3m-q-display is-morse' : q.isTextDisplay ? 'a3m-q-display is-text' : 'a3m-q-display';
    return `
      <div class="a3m-card">
        <div class="a3m-q-head">
          <span class="a3m-badge">${escapeHtml(q.badge)}</span>
          <span>第 ${state.idx + 1} / ${state.questions.length} 問　｜　正解 ${state.correct}　🔥 ${state.combo}</span>
          <button type="button" class="a3m-btn a3m-btn-soft" style="padding:4px 10px;font-size:11.5px;" data-action="hear-cur">🔊 音で聴く (R)</button>
        </div>

        <div class="a3m-q-box">
          <div class="a3m-q-prompt">${escapeHtml(q.prompt)}</div>
          <div class="${dispCls}">${escapeHtml(q.display)}</div>
        </div>

        <div class="a3m-choices">
          ${q.choices
            .map((c, i) => {
              let cls = 'a3m-choice';
              if (state.answered) {
                if (c.isCorrect) cls += ' is-ok';
                else if (i === state.selectedIdx) cls += ' is-ng';
              }
              return `
                <button type="button" class="${cls}" data-choice="${i}" ${state.answered ? 'disabled' : ''}>
                  <span class="a3m-choice-num">${i + 1}</span>
                  <span>${escapeHtml(c.label)}</span>
                </button>
              `;
            })
            .join('')}
        </div>

        ${
          state.answered
            ? `
          <div class="a3m-explain">
            <div>
              <b>${q.choices[state.selectedIdx]?.isCorrect ? '⭕ 正解！' : '❌ おしい！'}</b>
              ${escapeHtml(q.explain)}
            </div>
            <button type="button" class="a3m-btn a3m-btn-primary" data-action="next">
              ${state.idx + 1 < state.questions.length ? '次の問題へ (Enter) →' : '結果を見る (Enter) →'}
            </button>
          </div>
        `
            : ''
        }
      </div>
    `;
  }

  function render() {
    if (destroyed) return;
    const best = ctx.score?.getBest?.(meta.id) || 0;
    container.innerHTML = `
      <div class="a3m-root">
        <div class="a3m-wrap">
          <div class="a3m-topbar">
            <div class="a3m-tabs">
              <button type="button" class="a3m-tab ${state.view !== 'sheet' ? 'active' : ''}" data-action="menu">📝 試験ドリル</button>
              <button type="button" class="a3m-tab ${state.view === 'sheet' ? 'active' : ''}" data-action="sheet">📖 3アマ要点表</button>
            </div>
            <span class="a3m-badge">👑 今月ベスト ${best.toLocaleString()}点</span>
          </div>
          ${renderBody()}
        </div>
      </div>
    `;
  }

  function handleClick(e) {
    const btn = e.target.closest('button');
    if (!btn || !container.contains(btn)) return;
    if (btn.blur) btn.blur();

    if (btn.dataset.course) {
      startCourse(btn.dataset.course);
      return;
    }
    if (btn.dataset.choice !== undefined) {
      chooseAnswer(Number(btn.dataset.choice));
      return;
    }
    if (btn.dataset.hear) {
      playCw(btn.dataset.hear);
      return;
    }
    const act = btn.dataset.action;
    if (act === 'menu') {
      stopCw();
      state.view = 'menu';
      render();
    } else if (act === 'sheet') {
      stopCw();
      state.view = 'sheet';
      render();
    } else if (act === 'hear-cur') {
      const q = state.questions[state.idx];
      if (q) playCw(q.audioText);
    } else if (act === 'next') {
      nextQuestion();
    } else if (act === 'share') {
      const course = COURSES.find((c) => c.id === state.courseId) || COURSES[0];
      const pct = Math.round((state.correct / Math.max(1, state.questions.length)) * 100);
      ctx.share?.copyResult?.({
        gameTitle: meta.title,
        scoreText: `${state.correct}/${state.questions.length}問正解 (${pct}%)`,
        rank: pct >= 90 ? 'S' : pct >= 80 ? 'A' : pct >= 60 ? 'B' : 'C',
        extra: `${course.name} / ${state.score}点`,
      }).then((ok) => {
        state.toast = ok ? '✅ 結果をコピーしました！' : '⚠️ コピーできませんでした';
        render();
      });
    }
  }

  function handleKeyDown(e) {
    if (destroyed) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (state.view === 'quiz') {
      if (!state.answered) {
        const n = Number(e.key);
        if (n >= 1 && n <= 4) {
          e.preventDefault();
          chooseAnswer(n - 1);
          return;
        }
      } else if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        nextQuestion();
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        const q = state.questions[state.idx];
        if (q) playCw(q.audioText);
      }
    }
  }

  container.addEventListener('click', handleClick);
  window.addEventListener('keydown', handleKeyDown);
  render();

  return {
    destroy() {
      destroyed = true;
      stopCw();
      container.removeEventListener('click', handleClick);
      window.removeEventListener('keydown', handleKeyDown);
      if (audioCtx && audioCtx.state !== 'closed') {
        audioCtx.close().catch(() => {});
      }
      container.innerHTML = '';
    },
  };
}
