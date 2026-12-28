/**
 * モールス2分間タイムアタック（無線通信士トレーニング版） - 純粋ロジック＆データ
 *
 * UI/Audio から分離されたテスト可能なドメインロジック:
 * - 国際モールス符号辞書（A〜Z, 0〜9）
 * - WPM 速度倍率（5 / 10 / 15 / 20 WPM、デフォルト 15 WPM）
 * - 初級 / 中級（類似4択） / 上級（実戦ワード＆数字入り）出題生成
 * - 入力正規化（全角英数字・全角？・小文字対応）
 * - 上級「?」混ぜ部分受信判定（MA?IO は部分点、MX?IO は誤答）
 * - 無線試験ベースの3段階採点＆終了時通信品質評価（ノーミス 1.25x / 95% 1.1x / 80% 精度ゲート）
 */

export const GAME_DURATION_SEC = 120;
export const DEFAULT_WPM = 15;

export const WPM_OPTIONS = [
  { wpm: 5, label: '5 WPM', multiplier: 0.8, desc: '基礎確認 (×0.8)' },
  { wpm: 10, label: '10 WPM', multiplier: 1.0, desc: '標準入門 (×1.0)' },
  { wpm: 15, label: '15 WPM', multiplier: 1.3, desc: '実戦標準 (×1.3)' },
  { wpm: 20, label: '20 WPM', multiplier: 1.6, desc: '高速通信 (×1.6)' },
];

export const WPM_MULTIPLIERS = Object.freeze({
  5: 0.8,
  10: 1.0,
  15: 1.3,
  20: 1.6,
});

export const SCORE_RULES = Object.freeze({
  correctBase: 100,
  comboStep: 15,
  comboCap: 150,
  passPenalty: -20,
  wrongPenalty: -150,
  partialMin: 40,
  partialMax: 70,
  noMissMultiplier: 1.25,
  highAccuracyMultiplier: 1.1,
  highAccuracyThreshold: 95,
  passAccuracyThreshold: 80,
});

export const COURSES = [
  {
    id: 'beginner',
    badge: '初級',
    title: '1文字・4択スピード受信',
    shortTitle: '初級（1文字・4択）',
    desc: 'A〜Z 全26文字（オプションで 0〜9 追加可）からランダム出題。反射的に符号を取る基礎力勝負！',
    inputType: 'choice',
    color: '#10b981',
  },
  {
    id: 'intermediate',
    badge: '中級',
    title: '3文字単語＆数字まじり・類似4択',
    shortTitle: '中級（3文字＆数字・類似4択）',
    desc: '同じ頭文字・1文字違い・同単語別数字の紛らわしい4択！最後まで聴き切る実戦スピード勝負。',
    inputType: 'choice',
    color: '#0ea5e9',
  },
  {
    id: 'advanced',
    badge: '上級',
    title: '実戦ワード＆数字入り・綴り入力',
    shortTitle: '上級（実戦ワード・綴り入力）',
    desc: 'HTML5・EVA01・R2D2・CQ73・MARIO 等を直接タイプ！聴き逃し文字は「?」で安全申告可能。',
    inputType: 'text',
    color: '#8b5cf6',
  },
];

export const MORSE_DICT = Object.freeze({
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  '0': '-----',
  '1': '.----',
  '2': '..---',
  '3': '...--',
  '4': '....-',
  '5': '.....',
  '6': '-....',
  '7': '--...',
  '8': '---..',
  '9': '----.',
});

export const ALPHA_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const DIGIT_CHARS = '0123456789'.split('');

// 同じ頭文字・1文字違いが豊富に揃う3文字実戦ワード辞書（中級用）
export const INTERMEDIATE_WORDS_3 = [
  // C
  'CAT', 'CAR', 'CAP', 'CAN', 'CUP', 'CUT', 'COW', 'CPU', 'CSS',
  // B
  'BAT', 'BAG', 'BAD', 'BED', 'BEE', 'BIG', 'BIT', 'BIN', 'BOX', 'BOY', 'BOT', 'BUG', 'BUS', 'BUY',
  // S
  'SAT', 'SAD', 'SAY', 'SEA', 'SEE', 'SET', 'SIM', 'SIT', 'SIX', 'SKY', 'SON', 'SOS', 'SOY', 'SQL', 'SUN',
  // P
  'PAN', 'PAT', 'PEN', 'PET', 'PIE', 'PIG', 'PIN', 'PNG', 'PRO', 'PDF',
  // R
  'RAM', 'RAN', 'RAT', 'RED', 'REI', 'REM', 'RIN', 'RUN', 'RYO',
  // T
  'TAB', 'TAG', 'TAP', 'TEA', 'TEN', 'TOP', 'TOY', 'TRY', 'TWO',
  // H
  'HAM', 'HAT', 'HEN', 'HIT', 'HOT', 'HUB',
  // D
  'DAD', 'DAY', 'DEV', 'DOG', 'DRY', 'DVD',
  // F
  'FAN', 'FAT', 'FLY', 'FOG', 'FOX', 'FUN',
  // M
  'MAC', 'MAN', 'MAP', 'MAT', 'MEW', 'MOM', 'MUG',
  // N
  'NAP', 'NET', 'NEW', 'NHK', 'NOD', 'NOW',
  // L
  'LAB', 'LAW', 'LED', 'LEG', 'LET', 'LOG', 'LOW',
  // A
  'ACE', 'ANT', 'API', 'APP', 'ARM', 'ART', 'ASH', 'ATM', 'ANA',
  // W
  'WAR', 'WAY', 'WEB', 'WET', 'WIN', 'WOW',
  // E
  'EAR', 'EAT', 'EGG', 'EVA', 'EYE',
  // G
  'GAS', 'GET', 'GIT', 'GOH', 'GPS', 'GUM', 'GUN',
  // U
  'UFO', 'URL', 'USB', 'USE',
  // K
  'KAI', 'KEN', 'KEY', 'KID', 'KIT',
];

// 上級：数字入り実戦ワード（IT・無線・メカ・コード）
export const ADVANCED_ALNUM_WORDS = [
  'HTML5', 'EVA01', 'R2D2', 'CQ73', 'HTTP2', 'WIFI6', 'USB30', 'C3PO',
  'RX78', 'QSL73', '599TU', 'UTF8', 'CSS3', 'B747', 'A380', 'N700',
  'ZAKU2', 'EVA02', 'F15J', 'MP3', 'PS5', 'ES6', 'IP64', '404NF',
  '73TU', 'SOS99', 'QRZ59', 'UNIT1', 'K900', 'M16A', 'S400', '2026',
  'G502', 'RTX40', 'V200', 'T800',
];

// 上級：英単語・無線フォネティック・IT・身近なワード
export const ADVANCED_ALPHA_WORDS = [
  'MARIO', 'RADIO', 'MORSE', 'TOKYO', 'PYTHON', 'GITHUB', 'SIGNAL', 'ROBOT',
  'SONIC', 'ZELDA', 'KIRBY', 'ALPHA', 'BRAVO', 'DELTA', 'OSCAR', 'TANGO',
  'ROMEO', 'CLOUD', 'LASER', 'CYBER', 'PIXEL', 'AUDIO', 'VIDEO', 'RAMEN',
  'APPLE', 'MUSIC', 'EARTH', 'LIGHT', 'WORLD', 'WATER', 'TIMER', 'POWER',
  'SERVER', 'ROUTER', 'CLIENT', 'SCRIPT', 'DEBUG', 'DRONE', 'LINUX', 'GUNDAM',
  'LUFFY', 'CONAN', 'TOTORO', 'NINJA', 'SUSHI', 'PIZZA', 'TIGER', 'SMILE',
  'HELLO', 'CQDX',
];

export function shuffle(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function getWpmMultiplier(wpm) {
  const num = Number(wpm);
  return WPM_MULTIPLIERS[num] ?? 1.0;
}

export function textToMorseCode(text) {
  return String(text || '')
    .toUpperCase()
    .split('')
    .map((ch) => MORSE_DICT[ch] || '')
    .filter(Boolean)
    .join(' ');
}

export function formatMorseDots(code) {
  return String(code || '')
    .replace(/\./g, '・')
    .replace(/-/g, '－');
}

export function formatMorseBreakdown(text) {
  return String(text || '')
    .toUpperCase()
    .split('')
    .map((ch) => (MORSE_DICT[ch] ? `${ch}(${formatMorseDots(MORSE_DICT[ch])})` : ch))
    .join(' ');
}

export function buildTimeline(code, wpm) {
  const safeWpm = Number(wpm) > 0 ? Number(wpm) : DEFAULT_WPM;
  const unitSec = 1.2 / safeWpm;
  const segments = [];
  let cursor = 0;
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (ch === ' ') {
      // 国際モールス標準の3ユニット文字間（実戦トレーニング向け、聞き取りやすい3.2ユニット）
      cursor += unitSec * 3.2;
      continue;
    }
    if (ch !== '.' && ch !== '-') continue;
    const isDash = ch === '-';
    const durSec = isDash ? unitSec * 3 : unitSec * 1;
    segments.push({ index: i, startSec: cursor, durSec, isDash });
    cursor += durSec;
    if (i < code.length - 1 && code[i + 1] !== ' ') {
      cursor += unitSec * 1;
    }
  }
  return { segments, totalSec: cursor, unitSec };
}

/**
 * 全角英数字・全角？・小文字・前後空白を半角大文字へ正規化する
 */
export function normalizeMorseInput(raw) {
  const halfWidth = String(raw ?? '').replace(/[\uFF01-\uFF5E]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0xfee0)
  );
  return halfWidth
    .replace(/[\s\u3000]+/g, '')
    .toUpperCase();
}

/**
 * 2文字列間のハミング距離（長さが同じ場合）
 */
export function hammingDistance(a, b) {
  if (a.length !== b.length) return Infinity;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) diff += 1;
  }
  return diff;
}

/**
 * 初級（1文字・4択）問題生成
 */
export function generateBeginnerQuestion({ includeDigits = false, prevTarget = null, rng = Math.random } = {}) {
  const pool = includeDigits ? [...ALPHA_CHARS, ...DIGIT_CHARS] : ALPHA_CHARS;
  const candidates = prevTarget ? pool.filter((c) => c !== prevTarget) : pool;
  const target = candidates[Math.floor(rng() * candidates.length)];

  // 符号長が近い紛らわしい文字を少し混ぜて練習効果を高める
  const targetLen = (MORSE_DICT[target] || '').length;
  const sameLen = shuffle(
    pool.filter((c) => c !== target && (MORSE_DICT[c] || '').length === targetLen),
    rng
  );
  const others = shuffle(
    pool.filter((c) => c !== target && (MORSE_DICT[c] || '').length !== targetLen),
    rng
  );

  const distractors = [];
  for (const ch of [...sameLen.slice(0, 2), ...others, ...sameLen.slice(2)]) {
    if (distractors.length >= 3) break;
    if (!distractors.includes(ch)) distractors.push(ch);
  }

  return {
    courseId: 'beginner',
    target,
    code: textToMorseCode(target),
    choices: shuffle([target, ...distractors], rng),
    inputType: 'choice',
  };
}

/**
 * 中級（3文字単語＆数字まじり・類似4択）の紛らわしい4択を生成する
 * - 3文字＋数字（例: EVA1）の場合: 同単語別数字を最低2つ含め、同頭文字別単語＋同数字も混ぜる
 * - 3文字単語（例: CAT）の場合: 同頭文字・1文字違いを優先的に含め、1文字当てを防ぐ
 */
export function generateIntermediateChoices(target, rng = Math.random) {
  const normalized = String(target || '').toUpperCase();
  const alnumMatch = normalized.match(/^([A-Z]{3})(\d)$/);

  if (alnumMatch) {
    const baseWord = alnumMatch[1];
    const digit = alnumMatch[2];
    const otherDigits = shuffle(
      DIGIT_CHARS.filter((d) => d !== digit),
      rng
    );

    const distractors = [
      `${baseWord}${otherDigits[0]}`,
      `${baseWord}${otherDigits[1]}`,
    ];

    // 3つ目のダミーは「同じ頭文字の別単語＋同数字」または「同単語の別数字」
    const sameFirstWords = shuffle(
      INTERMEDIATE_WORDS_3.filter((w) => w !== baseWord && w[0] === baseWord[0]),
      rng
    );
    const closeSameFirst = sameFirstWords.filter((w) => hammingDistance(w, baseWord) === 1);
    const partnerWord = closeSameFirst[0] || sameFirstWords[0];

    if (partnerWord) {
      distractors.push(`${partnerWord}${digit}`);
    } else {
      distractors.push(`${baseWord}${otherDigits[2]}`);
    }

    return shuffle([normalized, ...distractors], rng);
  }

  // 純3文字単語：同頭文字＆1文字違いを最優先で選定
  const sameFirstAndOneDiff = shuffle(
    INTERMEDIATE_WORDS_3.filter(
      (w) => w !== normalized && w[0] === normalized[0] && hammingDistance(w, normalized) === 1
    ),
    rng
  );
  const sameFirstOthers = shuffle(
    INTERMEDIATE_WORDS_3.filter(
      (w) => w !== normalized && w[0] === normalized[0] && hammingDistance(w, normalized) > 1
    ),
    rng
  );
  const diffFirstOneDiff = shuffle(
    INTERMEDIATE_WORDS_3.filter(
      (w) => w !== normalized && w[0] !== normalized[0] && hammingDistance(w, normalized) === 1
    ),
    rng
  );
  const rest = shuffle(
    INTERMEDIATE_WORDS_3.filter((w) => w !== normalized),
    rng
  );

  const distractors = [];
  const pushUnique = (w) => {
    if (w && w !== normalized && !distractors.includes(w) && distractors.length < 3) {
      distractors.push(w);
    }
  };

  // 同頭文字を最低2つ確保（うち1文字違いを最優先）
  for (const w of sameFirstAndOneDiff) {
    if (distractors.length >= 2) break;
    pushUnique(w);
  }
  for (const w of sameFirstOthers) {
    if (distractors.length >= 2) break;
    pushUnique(w);
  }

  // 3つ目は1文字違い（同頭文字でも異頭文字でも紛らわしい語）を優先
  if (sameFirstAndOneDiff.length > distractors.length) {
    pushUnique(sameFirstAndOneDiff.find((w) => !distractors.includes(w)));
  }
  if (distractors.length < 3 && diffFirstOneDiff.length > 0) {
    pushUnique(diffFirstOneDiff[0]);
  }
  for (const w of [...sameFirstOthers, ...diffFirstOneDiff, ...rest]) {
    if (distractors.length >= 3) break;
    pushUnique(w);
  }

  return shuffle([normalized, ...distractors], rng);
}

/**
 * 中級（3文字単語＆数字まじり・類似4択）問題生成
 * @param {{ mode?: 'auto' | 'word' | 'alnum', prevTarget?: string | null, questionIndex?: number, rng?: () => number }} options
 */
export function generateIntermediateQuestion({
  mode = 'auto',
  prevTarget = null,
  questionIndex = 0,
  rng = Math.random,
} = {}) {
  const wantAlnum =
    mode === 'alnum' ? true : mode === 'word' ? false : questionIndex % 2 === 1;

  const baseCandidates = prevTarget
    ? INTERMEDIATE_WORDS_3.filter((w) => w !== prevTarget.slice(0, 3))
    : INTERMEDIATE_WORDS_3;
  const word = baseCandidates[Math.floor(rng() * baseCandidates.length)];

  const target = wantAlnum
    ? `${word}${DIGIT_CHARS[Math.floor(rng() * DIGIT_CHARS.length)]}`
    : word;

  const choices = generateIntermediateChoices(target, rng);

  return {
    courseId: 'intermediate',
    target,
    code: textToMorseCode(target),
    choices,
    isAlnum: wantAlnum,
    inputType: 'choice',
  };
}

/**
 * 上級用のバランス良い出題デッキを生成（数字入りワードと英単語を均等に交互混ぜ）
 */
export function createAdvancedDeck(rng = Math.random) {
  const alnums = shuffle(ADVANCED_ALNUM_WORDS, rng);
  const alphas = shuffle(ADVANCED_ALPHA_WORDS, rng);
  const deck = [];
  const maxLen = Math.max(alnums.length, alphas.length);
  const alnumFirst = rng() < 0.5;
  for (let i = 0; i < maxLen; i++) {
    const first = alnumFirst ? alnums[i] : alphas[i];
    const second = alnumFirst ? alphas[i] : alnums[i];
    if (first) deck.push(first);
    if (second) deck.push(second);
  }
  return deck;
}

export function generateAdvancedQuestion({ deck = [], prevTarget = null, rng = Math.random } = {}) {
  let workingDeck = Array.isArray(deck) && deck.length > 0 ? deck.slice() : createAdvancedDeck(rng);
  if (workingDeck.length > 1 && workingDeck[0] === prevTarget) {
    const swapIdx = 1 + Math.floor(rng() * (workingDeck.length - 1));
    [workingDeck[0], workingDeck[swapIdx]] = [workingDeck[swapIdx], workingDeck[0]];
  }
  const target = workingDeck.shift();
  return {
    question: {
      courseId: 'advanced',
      target,
      code: textToMorseCode(target),
      choices: [],
      isAlnum: /\d/.test(target),
      inputType: 'text',
    },
    nextDeck: workingDeck,
  };
}

/**
 * 上級（綴り入力）の回答判定（リアル通信「?」混ぜ部分受信対応）
 * - 完全一致: status = 'correct'
 * - '?' のみ（一致文字0）: status = 'pass' (-20点)
 * - 同じ文字数で '?' を含み、'?' 以外の全文字が正解と一致 & 一致文字>=1: status = 'partial' (+40〜+70点)
 * - それ以外（文字数違い / '?' 以外の文字に誤り）: status = 'wrong' (-150点)
 */
export function evaluateAdvancedAnswer(rawInput, target) {
  const normalized = normalizeMorseInput(rawInput);
  const expected = normalizeMorseInput(target);

  if (!normalized) {
    return {
      status: 'empty',
      normalized,
      expected,
      matchedCount: 0,
      unknownCount: 0,
      matchRatio: 0,
      partialPoints: 0,
    };
  }

  if (normalized === expected && !normalized.includes('?')) {
    return {
      status: 'correct',
      normalized,
      expected,
      matchedCount: expected.length,
      unknownCount: 0,
      matchRatio: 1,
      partialPoints: 0,
    };
  }

  // '?' のみで構成された入力はパス扱い
  if (/^\?+$/.test(normalized)) {
    return {
      status: 'pass',
      normalized,
      expected,
      matchedCount: 0,
      unknownCount: normalized.length,
      matchRatio: 0,
      partialPoints: 0,
    };
  }

  // '?' 混ぜ部分受信チェック
  if (normalized.includes('?') && normalized.length === expected.length) {
    let matchedCount = 0;
    let unknownCount = 0;
    let hasMismatch = false;

    for (let i = 0; i < expected.length; i++) {
      if (normalized[i] === '?') {
        unknownCount += 1;
      } else if (normalized[i] === expected[i]) {
        matchedCount += 1;
      } else {
        hasMismatch = true;
        break;
      }
    }

    if (!hasMismatch && matchedCount >= 1 && unknownCount >= 1) {
      const matchRatio = matchedCount / expected.length;
      const rawPartial = Math.round(30 + matchRatio * 50);
      const partialPoints = Math.max(
        SCORE_RULES.partialMin,
        Math.min(SCORE_RULES.partialMax, rawPartial)
      );
      return {
        status: 'partial',
        normalized,
        expected,
        matchedCount,
        unknownCount,
        matchRatio,
        partialPoints,
      };
    }
  }

  return {
    status: 'wrong',
    normalized,
    expected,
    matchedCount: 0,
    unknownCount: 0,
    matchRatio: 0,
    partialPoints: 0,
  };
}

/**
 * 1問ごとの3段階（＋上級部分受信）スコア計算
 * @param {{ outcome: 'correct' | 'pass' | 'wrong' | 'partial', combo: number, wpm: number, partialPoints?: number }} params
 */
export function scoreAnswer({ outcome, combo = 0, wpm = DEFAULT_WPM, partialPoints = 0 }) {
  const multiplier = getWpmMultiplier(wpm);

  if (outcome === 'correct') {
    const nextCombo = combo + 1;
    const comboBonus = Math.min((nextCombo - 1) * SCORE_RULES.comboStep, SCORE_RULES.comboCap);
    const delta = Math.round((SCORE_RULES.correctBase + comboBonus) * multiplier);
    return {
      delta,
      nextCombo,
      comboBonus,
      wpmMultiplier: multiplier,
    };
  }

  if (outcome === 'pass') {
    return {
      delta: SCORE_RULES.passPenalty,
      nextCombo: 0,
      comboBonus: 0,
      wpmMultiplier: multiplier,
    };
  }

  if (outcome === 'partial') {
    const clampedPartial = Math.max(
      SCORE_RULES.partialMin,
      Math.min(SCORE_RULES.partialMax, Math.round(partialPoints || SCORE_RULES.partialMin))
    );
    return {
      delta: clampedPartial,
      nextCombo: 0,
      comboBonus: 0,
      wpmMultiplier: multiplier,
    };
  }

  // wrong
  return {
    delta: SCORE_RULES.wrongPenalty,
    nextCombo: 0,
    comboBonus: 0,
    wpmMultiplier: multiplier,
  };
}

/**
 * 2分間終了時の通信品質評価＆最終スコア算出
 * - 正答率 80% 未満（または回答0 / 正解0）: 合格ランク未達（精度見直し表示）、品質ボーナスなし
 * - ミス 0（正解1以上・正答率80%以上）: ノーミスボーナス 1.25x ＋「✨ ノーミス通信」バッジ
 * - 正答率 95% 以上（ミスあり）: 高精度ボーナス 1.1x ＋「🎯 高精度受信」バッジ
 */
export function evaluateSessionResult({
  rawScore = 0,
  correct = 0,
  partial = 0,
  partialCreditSum = 0,
  pass = 0,
  wrong = 0,
  maxCombo = 0,
  wpm = DEFAULT_WPM,
}) {
  const total = correct + partial + pass + wrong;
  const effectiveHits = correct + (partialCreditSum > 0 ? partialCreditSum : partial * 0.5);
  const accuracy = total > 0 ? Math.round((effectiveHits / total) * 100) : 0;
  const passedAccuracyGate = total > 0 && correct >= 1 && accuracy >= SCORE_RULES.passAccuracyThreshold;

  let qualityMultiplier = 1.0;
  let noMissBonus = false;
  let highAccuracyBonus = false;
  const badges = [];

  if (passedAccuracyGate) {
    if (wrong === 0 && correct >= 1) {
      noMissBonus = true;
      qualityMultiplier = SCORE_RULES.noMissMultiplier;
      badges.push({ id: 'no-miss', label: '✨ ノーミス通信 (×1.25)' });
    } else if (accuracy >= SCORE_RULES.highAccuracyThreshold) {
      highAccuracyBonus = true;
      qualityMultiplier = SCORE_RULES.highAccuracyMultiplier;
      badges.push({ id: 'high-acc', label: '🎯 高精度受信 (×1.1)' });
    }
  }

  const baseClamped = Math.max(0, Math.round(rawScore));
  const finalScore = Math.round(baseClamped * qualityMultiplier);

  let rank = '未達';
  let rankLabel = '精度見直し（合格ランク未達）';
  let rankTone = 'fail';

  if (passedAccuracyGate) {
    if (accuracy >= 95 && finalScore >= 2400) {
      rank = 'S';
      rankLabel = '特級プロ通信士';
      rankTone = 's';
    } else if (accuracy >= 90 && finalScore >= 1400) {
      rank = 'A';
      rankLabel = '1級アマチュア級';
      rankTone = 'a';
    } else if (accuracy >= 80 && finalScore >= 650) {
      rank = 'B';
      rankLabel = '実戦合格レベル';
      rankTone = 'b';
    } else {
      rank = 'C';
      rankLabel = '正確受信クリア';
      rankTone = 'c';
    }
  }

  return {
    total,
    correct,
    partial,
    pass,
    wrong,
    maxCombo,
    wpm,
    accuracy,
    rawScore: Math.round(rawScore),
    qualityMultiplier,
    noMissBonus,
    highAccuracyBonus,
    badges,
    passedAccuracyGate,
    finalScore,
    rank,
    rankLabel,
    rankTone,
  };
}

/**
 * Discord 共有用ペイロード構築
 */
export function buildSharePayload({ course, result, includeDigits = false }) {
  const courseName = course ? course.shortTitle : 'タイムアタック';
  const digitNote = course && course.id === 'beginner' && includeDigits ? '・数字入り' : '';
  const badgeText =
    result.badges && result.badges.length > 0
      ? ` ${result.badges.map((b) => b.label).join(' ')}`
      : '';
  const partialPart = result.partial > 0 ? ` / 部分${result.partial}` : '';
  const gateText = result.passedAccuracyGate ? result.rank : '未達(精度80%未満)';

  return {
    gameTitle: 'モールス2分間タイムアタック',
    scoreText: `${result.finalScore.toLocaleString()}点 (正解${result.correct}${partialPart} / パス${result.pass} / ミス${result.wrong} / 正答率${result.accuracy}%)`,
    rank: gateText,
    extra: `${courseName}${digitNote} / ${result.wpm} WPM${badgeText}`,
  };
}

/**
 * ショートカット暴発防止（Cmd/Ctrl/Alt や入力欄フォーカス時は無視）
 */
export function shouldIgnoreKeyEvent(e) {
  if (!e) return true;
  if (e.metaKey || e.ctrlKey || e.altKey) return true;
  const target = e.target;
  const tag = target && target.tagName;
  if (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    Boolean(target && target.isContentEditable)
  ) {
    return true;
  }
  return false;
}
