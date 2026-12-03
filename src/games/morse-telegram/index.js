/**
 * HackerGames 学習ゲーム
 * 『CW電文チャレンジ（HR HR）』
 *
 * モールス習得 Step 4：本物の無線電文フォーマット（HR HR → 本文 → AR）を受信・解読する本格CWトレーニング
 * - 外部ライブラリ依存なし（Vanilla JS + Scoped CSS）
 * - Web Audio API 700Hz 純サイン波 + 5msアタック/リリース（クリックノイズ完全防止）
 * - ファーンズワース法（符号の速さ 12/16/20 WPM × 文字の間隔 ゆったり/ふつう/実戦 を独立調整）
 * - 2つの電文モード（英単語フレーズ電文 / 5文字ランダム暗語）＋ 数字を含める ON/OFF トグル
 * - リアルタイム送信フェーズ表示（HR HR → 本文 → AR）＋ LED光信号シンクロ
 * - PCキーボード＆スマホ画面内キーボード両対応の受信メモ入力
 * - DPアライメントによる1文字ごとの精密正誤ハイライト＋符号一覧復習＋個別＆全体再再生
 * - 月間ハイスコア保存 & Discord結果コピー
 */

export const meta = {
  id: 'morse-telegram',
  title: 'CW電文チャレンジ（HR HR）',
  subtitle: 'Step 4：HR HRから始まる本格モールス電文を受信・解読しよう！',
  category: 'study',
  grade: ['all'],
  playTime: 'medium',
  tags: ['モールス信号', 'CW電文', 'HR HR', 'Step4'],
  controls: 'キーボード / 画面キーボード',
  accent: '#0f766e',
  emoji: '📻',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: false,
  },
};

const STYLE_ID = 'hg-morse-telegram-styles';
const CW_FREQ = 700;
const CW_RAMP_SEC = 0.005;
const CW_GAIN = 0.24;

const MORSE_MAP = {
  A: { code: '.-', kana: 'トツー', sub: 'Alfa' },
  B: { code: '-...', kana: 'ツートトト', sub: 'Bravo' },
  C: { code: '-.-.', kana: 'ツートツート', sub: 'Charlie' },
  D: { code: '-..', kana: 'ツートト', sub: 'Delta' },
  E: { code: '.', kana: 'ト', sub: 'Echo' },
  F: { code: '..-.', kana: 'トトツート', sub: 'Foxtrot' },
  G: { code: '--.', kana: 'ツーツート', sub: 'Golf' },
  H: { code: '....', kana: 'トトトト', sub: 'Hotel' },
  I: { code: '..', kana: 'トト', sub: 'India' },
  J: { code: '.---', kana: 'トツーツーツー', sub: 'Juliett' },
  K: { code: '-.-', kana: 'ツートツー', sub: 'Kilo' },
  L: { code: '.-..', kana: 'トツートト', sub: 'Lima' },
  M: { code: '--', kana: 'ツーツー', sub: 'Mike' },
  N: { code: '-.', kana: 'ツート', sub: 'November' },
  O: { code: '---', kana: 'ツーツーツー', sub: 'Oscar' },
  P: { code: '.--.', kana: 'トツーツート', sub: 'Papa' },
  Q: { code: '--.-', kana: 'ツーツートツー', sub: 'Quebec' },
  R: { code: '.-.', kana: 'トツート', sub: 'Romeo' },
  S: { code: '...', kana: 'トトト', sub: 'Sierra' },
  T: { code: '-', kana: 'ツー', sub: 'Tango' },
  U: { code: '..-', kana: 'トトツー', sub: 'Uniform' },
  V: { code: '...-', kana: 'トトトツー', sub: 'Victor' },
  W: { code: '.--', kana: 'トツーツー', sub: 'Whiskey' },
  X: { code: '-..-', kana: 'ツートトツー', sub: 'X-ray' },
  Y: { code: '-.--', kana: 'ツートツーツー', sub: 'Yankee' },
  Z: { code: '--..', kana: 'ツーツートト', sub: 'Zulu' },
  '0': { code: '-----', kana: 'ツーツーツーツーツー', sub: '数字ゼロ' },
  '1': { code: '.----', kana: 'トツーツーツーツー', sub: '数字イチ' },
  '2': { code: '..---', kana: 'トトツーツーツー', sub: '数字ニ' },
  '3': { code: '...--', kana: 'トトトツーツー', sub: '数字サン' },
  '4': { code: '....-', kana: 'トトトトツー', sub: '数字ヨン' },
  '5': { code: '.....', kana: 'トトトトト', sub: '数字ゴ' },
  '6': { code: '-....', kana: 'ツートトトト', sub: '数字ロク' },
  '7': { code: '--...', kana: 'ツーツートトト', sub: '数字ナナ' },
  '8': { code: '---..', kana: 'ツーツーツートト', sub: '数字ハチ' },
  '9': { code: '----.', kana: 'ツーツーツーツート', sub: '数字キュウ' },
};

const PROSIGN_AR = { label: 'AR', code: '.-.-.', kana: 'トツートツート（連結）', sub: '送信終了の合図' };

const ALPHA_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGIT_CHARS = '0123456789';

const PHRASE_PRESETS = [
  'HELLO WORLD',
  'GOOD LUCK',
  'SEE YOU',
  'NICE GAME',
  'CALL ME',
  'STAR LIGHT',
  'HAPPY DAY',
  'OPEN DOOR',
  'BLUE SKY',
  'CLEAR WAVE',
  'RADIO CLUB',
  'FAST WIND',
  'BEST TIME',
  'NEXT STEP',
  'THANK YOU',
  'FINE DAY',
  'GOOD JOB',
  'NEW WAVE',
  'SUNNY DAY',
  'SAFE TRIP',
  'BRIGHT STAR',
  'COOL BREEZE',
  'SEE YOU SOON',
  'HAVE A NICE DAY',
  'ALL CLEAR NOW',
  'READY TO GO',
  'KEEP IT UP',
  'SEND A SIGNAL',
];

const PHRASE_WORD_HEADS = [
  'GOOD', 'NICE', 'HAPPY', 'BLUE', 'STAR', 'OPEN', 'FAST', 'CLEAR', 'NEW', 'FINE', 'BRIGHT', 'SAFE', 'COOL', 'BEST',
];
const PHRASE_WORD_TAILS = [
  'WORLD', 'LUCK', 'GAME', 'DAY', 'SKY', 'WAVE', 'DOOR', 'WIND', 'TIME', 'STEP', 'STAR', 'CLUB', 'ROAD', 'CODE',
];
const PHRASE_NUMBER_TAGS = [
  'CH', 'NO', 'RST', 'ROOM', 'GATE', 'TEST', 'UNIT', 'LINE', 'BAND', 'CODE',
];

const MODE_OPTIONS = [
  {
    id: 'phrase',
    name: '英単語フレーズ電文',
    short: '英単語フレーズ',
    icon: '💬',
    desc: 'HELLO WORLD や GOOD LUCK など2〜3語の英語電文を受信！',
    mult: 1.0,
  },
  {
    id: 'cipher',
    name: '5文字ランダム暗語',
    short: '5文字暗語',
    icon: '🔐',
    desc: 'KMQTA BRXPL のような本格無線スタイルの5文字×2〜3グループ！',
    mult: 1.25,
  },
];

const WPM_OPTIONS = [
  { wpm: 12, label: '12 WPM', desc: '基礎', mult: 1.0 },
  { wpm: 16, label: '16 WPM', desc: '標準', mult: 1.25 },
  { wpm: 20, label: '20 WPM', desc: '高速', mult: 1.5 },
];

const SPACING_OPTIONS = [
  { id: 'relaxed', label: 'ゆったり', desc: 'メモ余裕あり', charUnits: 8.5, wordUnits: 16.0, mult: 1.0 },
  { id: 'normal', label: 'ふつう', desc: '練習バランス', charUnits: 5.0, wordUnits: 10.5, mult: 1.2 },
  { id: 'real', label: '実戦', desc: 'ITU標準間隔', charUnits: 3.0, wordUnits: 7.0, mult: 1.45 },
];

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];
const DIGIT_ROW = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatMorseDots(code) {
  return code.replace(/\./g, '・').replace(/-/g, '－').replace(/ /g, '　');
}

function renderMorseBarsHtml(code) {
  const groups = code.trim().split(/\s+/);
  return groups
    .map((grp) => {
      const syms = grp
        .split('')
        .map((ch) =>
          ch === '-'
            ? '<span class="mtg-dah" aria-hidden="true"></span>'
            : '<span class="mtg-dit" aria-hidden="true"></span>'
        )
        .join('');
      return `<span class="mtg-morse-group">${syms}</span>`;
    })
    .join('<span class="mtg-morse-gap" aria-hidden="true"></span>');
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDigitString(len) {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += DIGIT_CHARS[Math.floor(Math.random() * DIGIT_CHARS.length)];
  }
  return out;
}

/**
 * 電文本文の生成
 */
function generateTelegramBody(mode, includeDigits) {
  if (mode === 'phrase') {
    let basePhrase = '';
    if (Math.random() < 0.72) {
      basePhrase = pickRandom(PHRASE_PRESETS);
    } else {
      const w1 = pickRandom(PHRASE_WORD_HEADS);
      const w2 = pickRandom(PHRASE_WORD_TAILS);
      basePhrase = w1 === w2 ? 'GOOD LUCK' : `${w1} ${w2}`;
    }

    if (includeDigits) {
      const words = basePhrase.split(' ');
      const trimmed = words.slice(0, 2).join(' ');
      const tag = pickRandom(PHRASE_NUMBER_TAGS);
      const num = tag === 'RST' ? pickRandom(['599', '579', '559', '589']) : randomDigitString(Math.random() < 0.5 ? 2 : 3);
      return `${trimmed} ${tag} ${num}`;
    }
    return basePhrase;
  }

  // 5文字ランダム暗語（2〜3グループ）
  const groupCount = Math.random() < 0.6 ? 2 : 3;
  const groups = [];
  for (let g = 0; g < groupCount; g++) {
    let grp = '';
    for (let i = 0; i < 5; i++) {
      const useDigit = includeDigits && Math.random() < 0.3;
      const pool = useDigit ? DIGIT_CHARS : ALPHA_CHARS;
      grp += pool[Math.floor(Math.random() * pool.length)];
    }
    // 数字ON時は最低1文字は数字が混ざるように保証
    if (includeDigits && !/[0-9]/.test(grp)) {
      const pos = Math.floor(Math.random() * 5);
      const d = DIGIT_CHARS[Math.floor(Math.random() * DIGIT_CHARS.length)];
      grp = grp.slice(0, pos) + d + grp.slice(pos + 1);
    }
    groups.push(grp);
  }
  return groups.join(' ');
}

/**
 * ファーンズワース法対応のCWタイムライン構築
 * @param {string} bodyText 本文（例: "HELLO WORLD"）
 * @param {number} wpm 符号の速さ (12 / 16 / 20)
 * @param {object} spacingOpt SPACING_OPTIONS の要素
 * @param {boolean} bodyOnly 本文のみ再生するか
 */
function buildTelegramTimeline(bodyText, wpm, spacingOpt, bodyOnly = false) {
  const unitSec = 1.2 / wpm;
  const charGapSec = unitSec * spacingOpt.charUnits;
  const wordGapSec = unitSec * spacingOpt.wordUnits;
  const sectionGapSec = Math.max(wordGapSec * 1.25, 0.85);
  const endGapSec = Math.max(wordGapSec * 1.1, 0.72);

  const segments = [];
  const phases = [];
  let cursor = 0;

  function appendCode(code, metaInfo) {
    const segStart = cursor;
    for (let i = 0; i < code.length; i++) {
      const ch = code[i];
      if (ch !== '.' && ch !== '-') continue;
      const isDash = ch === '-';
      const durSec = isDash ? unitSec * 3 : unitSec * 1;
      segments.push({
        startSec: cursor,
        endSec: cursor + durSec,
        durSec,
        isDash,
        ...metaInfo,
      });
      cursor += durSec;
      if (i < code.length - 1) {
        cursor += unitSec * 1; // 符号内間隔 = 1
      }
    }
    return { startSec: segStart, endSec: cursor };
  }

  // 1. 開始合図: HR HR
  if (!bodyOnly) {
    const hrStart = cursor;
    const hrWords = ['HR', 'HR'];
    hrWords.forEach((word, wIdx) => {
      for (let i = 0; i < word.length; i++) {
        const ch = word[i];
        const info = MORSE_MAP[ch];
        if (!info) continue;
        appendCode(info.code, { phase: 'hr', char: ch, bodyIndex: -1, groupIndex: -1 });
        if (i < word.length - 1) cursor += charGapSec;
      }
      if (wIdx < hrWords.length - 1) cursor += wordGapSec;
    });
    phases.push({ id: 'hr', startSec: hrStart, endSec: cursor + sectionGapSec });
    cursor += sectionGapSec;
  }

  // 2. 本文
  const bodyStart = cursor;
  const groups = bodyText.trim().split(/\s+/).filter(Boolean);
  let bodyCharIdx = 0;

  groups.forEach((word, gIdx) => {
    for (let i = 0; i < word.length; i++) {
      const ch = word[i].toUpperCase();
      const info = MORSE_MAP[ch];
      if (!info) continue;
      appendCode(info.code, {
        phase: 'body',
        char: ch,
        bodyIndex: bodyCharIdx,
        groupIndex: gIdx,
        totalGroups: groups.length,
      });
      bodyCharIdx++;
      if (i < word.length - 1) cursor += charGapSec;
    }
    if (gIdx < groups.length - 1) cursor += wordGapSec;
  });

  if (!bodyOnly) {
    phases.push({ id: 'body', startSec: bodyStart, endSec: cursor + endGapSec });
    cursor += endGapSec;

    // 3. 終了合図: AR（連結符号 .-.-.）
    const arStart = cursor;
    appendCode(PROSIGN_AR.code, { phase: 'ar', char: 'AR', bodyIndex: -1, groupIndex: -1 });
    phases.push({ id: 'ar', startSec: arStart, endSec: cursor + 0.15 });
  } else {
    phases.push({ id: 'body', startSec: bodyStart, endSec: cursor + 0.15 });
  }

  return {
    segments,
    phases,
    totalSec: cursor + 0.15,
    totalGroups: groups.length,
    totalBodyChars: bodyCharIdx,
  };
}

/**
 * 単一符号（復習用）のタイムライン
 */
function buildSingleMorseTimeline(code, wpm) {
  const unitSec = 1.2 / wpm;
  const segments = [];
  let cursor = 0;
  const parts = code.trim().split(/\s+/);
  parts.forEach((part, pIdx) => {
    for (let i = 0; i < part.length; i++) {
      const ch = part[i];
      if (ch !== '.' && ch !== '-') continue;
      const isDash = ch === '-';
      const durSec = isDash ? unitSec * 3 : unitSec * 1;
      segments.push({ startSec: cursor, endSec: cursor + durSec, durSec, isDash, phase: 'review', bodyIndex: -1 });
      cursor += durSec;
      if (i < part.length - 1) cursor += unitSec;
    }
    if (pIdx < parts.length - 1) cursor += unitSec * 3;
  });
  return { segments, phases: [], totalSec: cursor + 0.08 };
}

/**
 * DPアライメントによる1文字ごとの精密採点
 * スペースの有無で以降の文字が全ズレしないよう、英数字列で最適整列し、
 * 原文のグループ区切りを保持して返す。
 */
function gradeTelegram(targetBody, rawInput) {
  const groups = targetBody.trim().split(/\s+/).filter(Boolean);
  const targetChars = [];
  groups.forEach((grp, gIdx) => {
    for (let i = 0; i < grp.length; i++) {
      targetChars.push({ char: grp[i].toUpperCase(), groupIndex: gIdx, bodyIndex: targetChars.length });
    }
  });

  const cleanInput = String(rawInput || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const userChars = cleanInput.split('');

  const n = targetChars.length;
  const m = userChars.length;

  // Needleman-Wunsch DP
  const dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  const bt = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1)); // 1=diag, 2=up(target miss), 3=left(extra user)

  for (let i = 1; i <= n; i++) {
    dp[i][0] = -i;
    bt[i][0] = 2;
  }
  for (let j = 1; j <= m; j++) {
    dp[0][j] = -j;
    bt[0][j] = 3;
  }

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const match = targetChars[i - 1].char === userChars[j - 1] ? 2 : -1;
      const diag = dp[i - 1][j - 1] + match;
      const up = dp[i - 1][j] - 1;
      const left = dp[i][j - 1] - 1;

      if (diag >= up && diag >= left) {
        dp[i][j] = diag;
        bt[i][j] = 1;
      } else if (up >= left) {
        dp[i][j] = up;
        bt[i][j] = 2;
      } else {
        dp[i][j] = left;
        bt[i][j] = 3;
      }
    }
  }

  // バックトラック
  const alignedTarget = new Array(n);
  const extraChars = [];
  let i = n;
  let j = m;

  while (i > 0 || j > 0) {
    const dir = bt[i][j];
    if (i > 0 && j > 0 && dir === 1) {
      const exp = targetChars[i - 1];
      const got = userChars[j - 1];
      alignedTarget[i - 1] = {
        expected: exp.char,
        typed: got,
        status: exp.char === got ? 'correct' : 'wrong',
        groupIndex: exp.groupIndex,
        bodyIndex: exp.bodyIndex,
      };
      i--;
      j--;
    } else if (i > 0 && (j === 0 || dir === 2)) {
      const exp = targetChars[i - 1];
      alignedTarget[i - 1] = {
        expected: exp.char,
        typed: '',
        status: 'missing',
        groupIndex: exp.groupIndex,
        bodyIndex: exp.bodyIndex,
      };
      i--;
    } else {
      extraChars.unshift(userChars[j - 1]);
      j--;
    }
  }

  const correctCount = alignedTarget.filter((x) => x.status === 'correct').length;
  const wrongCount = alignedTarget.filter((x) => x.status === 'wrong').length;
  const missingCount = alignedTarget.filter((x) => x.status === 'missing').length;
  const extraCount = extraChars.length;
  const denom = Math.max(1, n + extraCount);
  const accuracy = Math.round((correctCount / denom) * 100);
  const isPerfect = correctCount === n && extraCount === 0 && n > 0;

  return {
    items: alignedTarget,
    groupsCount: groups.length,
    totalChars: n,
    correctCount,
    wrongCount,
    missingCount,
    extraCount,
    extraChars,
    accuracy,
    isPerfect,
  };
}

function calculateScore(grade, settings, replayCount) {
  if (grade.correctCount === 0) return 0;

  const modeOpt = MODE_OPTIONS.find((m) => m.id === settings.mode) || MODE_OPTIONS[0];
  const wpmOpt = WPM_OPTIONS.find((w) => w.wpm === settings.wpm) || WPM_OPTIONS[0];
  const spacingOpt = SPACING_OPTIONS.find((s) => s.id === settings.spacing) || SPACING_OPTIONS[0];

  const baseFromAccuracy = grade.accuracy * 8.5;
  const baseFromChars = grade.correctCount * 30;
  const extraPenalty = grade.extraCount * 20;
  const rawBase = Math.max(0, baseFromAccuracy + baseFromChars - extraPenalty);

  const digitMult = settings.includeDigits ? 1.15 : 1.0;
  const totalMult = modeOpt.mult * wpmOpt.mult * spacingOpt.mult * digitMult;

  let score = Math.round(rawBase * totalMult);

  if (grade.isPerfect) score += 300;
  if (replayCount === 0 && grade.accuracy >= 80) score += 150;

  return Math.max(0, score);
}

function calcRank(accuracy, score, isPerfect) {
  if (isPerfect && score >= 2200) return 'S+';
  if (accuracy >= 95 || score >= 1800) return 'S';
  if (accuracy >= 82) return 'A';
  if (accuracy >= 60) return 'B';
  return 'C';
}

const STYLES = `
.mtg-root {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 560px;
  background: radial-gradient(circle at 12% 10%, rgba(20, 184, 166, 0.16), transparent 45%),
              radial-gradient(circle at 88% 88%, rgba(14, 165, 233, 0.16), transparent 46%),
              linear-gradient(155deg, #f0fdfa 0%, #ffffff 52%, #eff6ff 100%);
  color: #0f172a;
  font-family: 'Segoe UI', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', system-ui, -apple-system, sans-serif;
  overflow-x: hidden;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
}
.mtg-root *, .mtg-root *::before, .mtg-root *::after {
  box-sizing: border-box;
}
.mtg-grid-bg {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(15, 118, 110, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(15, 118, 110, 0.06) 1px, transparent 1px);
  background-size: 32px 32px;
  pointer-events: none;
  z-index: 0;
}

.mtg-header {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.9);
  border-bottom: 2px solid #ccfbf1;
  backdrop-filter: blur(8px);
  flex-wrap: wrap;
}
.mtg-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.mtg-btn-exit {
  appearance: none;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-weight: 800;
  font-size: 0.85rem;
  padding: 7px 13px;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.12s ease, border-color 0.15s ease, background 0.15s ease;
}
.mtg-btn-exit:hover {
  border-color: #0f766e;
  background: #f0fdfa;
  color: #0f766e;
}
.mtg-btn-exit:active { transform: scale(0.96); }

.mtg-title-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 900;
  font-size: 1rem;
  color: #0f766e;
  white-space: nowrap;
}
.mtg-step-pill {
  background: linear-gradient(135deg, #0f766e, #0d9488);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 900;
  padding: 3px 9px;
  border-radius: 999px;
  letter-spacing: 0.04em;
}
.mtg-header-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.mtg-best-pill {
  background: #fef3c7;
  border: 1.5px solid #fcd34d;
  color: #92400e;
  font-weight: 800;
  font-size: 0.8rem;
  padding: 5px 11px;
  border-radius: 999px;
}
.mtg-mute-btn {
  appearance: none;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-weight: 800;
  font-size: 0.82rem;
  padding: 6px 11px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.15s ease;
}
.mtg-mute-btn:hover { border-color: #0d9488; color: #0f766e; }

.mtg-main {
  position: relative;
  z-index: 1;
  flex: 1;
  width: 100%;
  max-width: 880px;
  margin: 0 auto;
  padding: 16px 16px 28px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* カード共通 */
.mtg-card {
  background: rgba(255, 255, 255, 0.96);
  border: 2px solid #d1fae5;
  border-radius: 20px;
  padding: 18px;
  box-shadow: 0 10px 28px rgba(15, 118, 110, 0.08);
}

/* タイトル・設定画面 */
.mtg-hero {
  text-align: center;
  padding: 20px 18px 16px;
  background: linear-gradient(135deg, #ecfdf5 0%, #ffffff 55%, #e0f2fe 100%);
  border: 2px solid #99f6e4;
  border-radius: 22px;
  box-shadow: 0 12px 30px rgba(15, 118, 110, 0.09);
}
.mtg-hero-emoji {
  font-size: 2.8rem;
  line-height: 1.1;
  margin-bottom: 6px;
}
.mtg-hero-title {
  margin: 0;
  font-size: 1.65rem;
  font-weight: 900;
  color: #0f172a;
  letter-spacing: -0.01em;
}
.mtg-hero-sub {
  margin: 6px auto 12px;
  max-width: 560px;
  font-size: 0.92rem;
  color: #475569;
  font-weight: 600;
  line-height: 1.5;
}
.mtg-format-banner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px;
  background: #ffffff;
  border: 2px solid #99f6e4;
  border-radius: 14px;
  padding: 8px 14px;
  font-size: 0.84rem;
  font-weight: 800;
  color: #0f766e;
}
.mtg-format-chip {
  background: #ccfbf1;
  color: #115e59;
  padding: 3px 9px;
  border-radius: 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-weight: 900;
}
.mtg-format-chip.is-body {
  background: #e0f2fe;
  color: #0369a1;
}
.mtg-format-chip.is-ar {
  background: #fef3c7;
  color: #92400e;
}

.mtg-section-label {
  font-size: 0.85rem;
  font-weight: 900;
  color: #0f766e;
  margin: 0 0 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.mtg-mode-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.mtg-mode-btn {
  appearance: none;
  text-align: left;
  border: 2.5px solid #e2e8f0;
  background: #f8fafc;
  border-radius: 16px;
  padding: 14px;
  cursor: pointer;
  transition: all 0.16s ease;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.mtg-mode-btn:hover {
  border-color: #5eead4;
  background: #f0fdfa;
  transform: translateY(-1px);
}
.mtg-mode-btn.is-active {
  border-color: #0f766e;
  background: linear-gradient(135deg, #f0fdfa, #ecfeff);
  box-shadow: 0 6px 18px rgba(15, 118, 110, 0.16);
}
.mtg-mode-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.mtg-mode-name {
  font-size: 1rem;
  font-weight: 900;
  color: #0f172a;
}
.mtg-mode-mult {
  font-size: 0.72rem;
  font-weight: 900;
  background: #ccfbf1;
  color: #0f766e;
  padding: 2px 8px;
  border-radius: 999px;
}
.mtg-mode-desc {
  font-size: 0.8rem;
  color: #475569;
  font-weight: 600;
  line-height: 1.45;
}

.mtg-settings-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.mtg-setting-box {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  padding: 12px;
}
.mtg-seg-group {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.mtg-seg-btn {
  appearance: none;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  border-radius: 11px;
  padding: 8px 4px;
  cursor: pointer;
  text-align: center;
  transition: all 0.14s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.mtg-seg-btn:hover { border-color: #14b8a6; background: #f0fdfa; }
.mtg-seg-btn.is-active {
  border-color: #0f766e;
  background: #0f766e;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(15, 118, 110, 0.25);
}
.mtg-seg-main {
  font-size: 0.86rem;
  font-weight: 900;
}
.mtg-seg-sub {
  font-size: 0.68rem;
  font-weight: 700;
  opacity: 0.85;
}

.mtg-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  padding: 12px 14px;
  margin-top: 12px;
}
.mtg-toggle-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.mtg-toggle-title {
  font-size: 0.92rem;
  font-weight: 900;
  color: #0f172a;
}
.mtg-toggle-sub {
  font-size: 0.78rem;
  color: #64748b;
  font-weight: 600;
}
.mtg-switch {
  appearance: none;
  border: 2px solid #cbd5e1;
  background: #e2e8f0;
  color: #475569;
  font-weight: 900;
  font-size: 0.82rem;
  padding: 8px 16px;
  border-radius: 999px;
  cursor: pointer;
  min-width: 96px;
  transition: all 0.16s ease;
}
.mtg-switch.is-on {
  border-color: #0f766e;
  background: #0f766e;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(15, 118, 110, 0.26);
}

.mtg-start-btn {
  appearance: none;
  width: 100%;
  border: none;
  background: linear-gradient(135deg, #0f766e 0%, #0d9488 55%, #0284c7 100%);
  color: #ffffff;
  font-size: 1.15rem;
  font-weight: 900;
  padding: 16px 20px;
  border-radius: 16px;
  cursor: pointer;
  box-shadow: 0 10px 24px rgba(15, 118, 110, 0.28);
  transition: transform 0.14s ease, box-shadow 0.14s ease;
  margin-top: 14px;
}
.mtg-start-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 28px rgba(15, 118, 110, 0.34);
}
.mtg-start-btn:active { transform: scale(0.98); }

/* 無線受信パネル（プレイ画面） */
.mtg-radio-panel {
  background: linear-gradient(160deg, #ffffff 0%, #f0fdfa 100%);
  border: 2.5px solid #5eead4;
  border-radius: 20px;
  padding: 16px;
  box-shadow: 0 10px 26px rgba(15, 118, 110, 0.1);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.mtg-radio-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.mtg-radio-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.mtg-chip {
  font-size: 0.76rem;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 999px;
  background: #e0f2fe;
  color: #0369a1;
  border: 1px solid #bae6fd;
}
.mtg-chip.is-teal {
  background: #ccfbf1;
  color: #0f766e;
  border-color: #99f6e4;
}
.mtg-chip.is-amber {
  background: #fef3c7;
  color: #92400e;
  border-color: #fde68a;
}

/* フェーズステップ表示 */
.mtg-phase-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.mtg-phase-step {
  background: #f1f5f9;
  border: 2px solid #e2e8f0;
  border-radius: 13px;
  padding: 9px 8px;
  text-align: center;
  font-size: 0.8rem;
  font-weight: 800;
  color: #64748b;
  transition: all 0.18s ease;
}
.mtg-phase-step.is-active {
  background: #ccfbf1;
  border-color: #0f766e;
  color: #0f766e;
  box-shadow: 0 4px 14px rgba(15, 118, 110, 0.18);
  transform: translateY(-1px);
}
.mtg-phase-step.is-done {
  background: #ecfdf5;
  border-color: #6ee7b7;
  color: #047857;
}

/* LED & ライブステータス */
.mtg-led-stage {
  display: flex;
  align-items: center;
  gap: 14px;
  background: #ffffff;
  border: 2px solid #e2e8f0;
  border-radius: 16px;
  padding: 12px 16px;
}
.mtg-led-lamp {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  flex-shrink: 0;
  background: radial-gradient(circle at 35% 35%, #cbd5e1, #94a3b8);
  border: 3px solid #e2e8f0;
  box-shadow: inset 0 2px 5px rgba(15, 23, 42, 0.2);
  transition: transform 0.04s ease, background 0.04s ease, box-shadow 0.04s ease;
}
.mtg-led-lamp.is-on {
  background: radial-gradient(circle at 35% 35%, #a7f3d0, #10b981 55%, #059669);
  border-color: #6ee7b7;
  box-shadow: 0 0 0 5px rgba(16, 185, 129, 0.22), 0 0 18px rgba(16, 185, 129, 0.65);
  transform: scale(1.08);
}
.mtg-led-lamp.is-on.is-dah {
  background: radial-gradient(circle at 35% 35%, #fde68a, #f59e0b 55%, #d97706);
  border-color: #fcd34d;
  box-shadow: 0 0 0 6px rgba(245, 158, 11, 0.24), 0 0 20px rgba(245, 158, 11, 0.7);
}
.mtg-led-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mtg-live-text {
  font-size: 0.96rem;
  font-weight: 900;
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.mtg-progress-track {
  width: 100%;
  height: 9px;
  background: #e2e8f0;
  border-radius: 999px;
  overflow: hidden;
}
.mtg-progress-fill {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, #14b8a6, #0284c7);
  border-radius: 999px;
  transition: width 0.08s linear;
}

.mtg-radio-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.mtg-ctrl-btn {
  appearance: none;
  border: 2px solid #99f6e4;
  background: #ffffff;
  color: #0f766e;
  font-weight: 800;
  font-size: 0.84rem;
  padding: 8px 13px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.14s ease;
}
.mtg-ctrl-btn:hover {
  background: #f0fdfa;
  border-color: #0f766e;
}
.mtg-ctrl-btn:active { transform: scale(0.96); }
.mtg-ctrl-btn.is-stop {
  border-color: #fecaca;
  color: #b91c1c;
}
.mtg-ctrl-btn.is-stop:hover {
  background: #fef2f2;
  border-color: #ef4444;
}

/* 受信メモ入力エリア */
.mtg-memo-card {
  background: #ffffff;
  border: 2px solid #bae6fd;
  border-radius: 20px;
  padding: 16px;
  box-shadow: 0 8px 24px rgba(2, 132, 199, 0.08);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.mtg-memo-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mtg-memo-title {
  font-size: 0.92rem;
  font-weight: 900;
  color: #0369a1;
}
.mtg-memo-hint {
  font-size: 0.78rem;
  font-weight: 700;
  color: #64748b;
}
.mtg-textarea {
  width: 100%;
  min-height: 76px;
  border: 2.5px solid #cbd5e1;
  border-radius: 14px;
  padding: 12px 14px;
  font-size: 1.35rem;
  font-weight: 900;
  letter-spacing: 0.14em;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: #0f172a;
  background: #f8fafc;
  resize: none;
  outline: none;
  text-transform: uppercase;
  user-select: text;
  -webkit-user-select: text;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.mtg-textarea:focus {
  border-color: #0284c7;
  background: #ffffff;
  box-shadow: 0 0 0 4px rgba(2, 132, 199, 0.12);
}

.mtg-memo-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.mtg-submit-btn {
  appearance: none;
  flex: 1;
  min-width: 180px;
  border: none;
  background: linear-gradient(135deg, #059669, #0f766e);
  color: #ffffff;
  font-size: 1.05rem;
  font-weight: 900;
  padding: 13px 20px;
  border-radius: 14px;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(5, 150, 105, 0.25);
  transition: transform 0.13s ease, box-shadow 0.13s ease;
}
.mtg-submit-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(5, 150, 105, 0.32);
}
.mtg-submit-btn:active { transform: scale(0.98); }

.mtg-kb-toggle {
  appearance: none;
  border: 2px solid #cbd5e1;
  background: #f8fafc;
  color: #334155;
  font-size: 0.82rem;
  font-weight: 800;
  padding: 10px 13px;
  border-radius: 12px;
  cursor: pointer;
}
.mtg-kb-toggle:hover { border-color: #0284c7; color: #0369a1; }

/* 画面内キーボード */
.mtg-keyboard {
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: #f1f5f9;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  padding: 10px 8px;
}
.mtg-kb-row {
  display: flex;
  justify-content: center;
  gap: 5px;
}
.mtg-key {
  appearance: none;
  flex: 1;
  max-width: 48px;
  min-width: 26px;
  height: 42px;
  border: 1.5px solid #cbd5e1;
  border-bottom: 3px solid #94a3b8;
  border-radius: 9px;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.98rem;
  font-weight: 900;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.06s ease, background 0.08s ease;
}
.mtg-key:hover { background: #f0fdfa; border-color: #14b8a6; }
.mtg-key:active { transform: translateY(2px); border-bottom-width: 1.5px; background: #ccfbf1; }
.mtg-key.is-wide {
  max-width: 150px;
  flex: 2.2;
  font-size: 0.82rem;
  background: #e0f2fe;
  color: #0369a1;
  border-color: #7dd3fc;
  border-bottom-color: #38bdf8;
}
.mtg-key.is-del {
  max-width: 110px;
  flex: 1.5;
  font-size: 0.82rem;
  background: #fee2e2;
  color: #b91c1c;
  border-color: #fca5a5;
  border-bottom-color: #f87171;
}

/* 結果画面 */
.mtg-result-hero {
  background: linear-gradient(135deg, #ecfdf5 0%, #ffffff 55%, #e0f2fe 100%);
  border: 2.5px solid #5eead4;
  border-radius: 22px;
  padding: 18px;
  text-align: center;
  box-shadow: 0 10px 28px rgba(15, 118, 110, 0.1);
}
.mtg-rank-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 68px;
  height: 68px;
  border-radius: 20px;
  font-size: 2rem;
  font-weight: 900;
  color: #ffffff;
  background: linear-gradient(135deg, #0f766e, #0284c7);
  box-shadow: 0 8px 20px rgba(15, 118, 110, 0.28);
  margin-bottom: 8px;
}
.mtg-rank-badge.is-sp { background: linear-gradient(135deg, #f59e0b, #ea580c); }
.mtg-rank-badge.is-s { background: linear-gradient(135deg, #059669, #0d9488); }
.mtg-rank-badge.is-a { background: linear-gradient(135deg, #0284c7, #2563eb); }
.mtg-rank-badge.is-b { background: linear-gradient(135deg, #0d9488, #06b6d4); }
.mtg-rank-badge.is-c { background: linear-gradient(135deg, #64748b, #475569); }

.mtg-new-record {
  display: inline-block;
  margin-left: 8px;
  background: #fef3c7;
  color: #b45309;
  border: 1.5px solid #fbbf24;
  font-size: 0.8rem;
  font-weight: 900;
  padding: 4px 10px;
  border-radius: 999px;
  vertical-align: middle;
}
.mtg-stats-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-top: 12px;
}
.mtg-stat-box {
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  padding: 10px 8px;
}
.mtg-stat-label {
  font-size: 0.74rem;
  font-weight: 800;
  color: #64748b;
}
.mtg-stat-val {
  font-size: 1.35rem;
  font-weight: 900;
  color: #0f172a;
  margin-top: 2px;
}
.mtg-stat-val.is-good { color: #059669; }
.mtg-stat-val.is-score { color: #0f766e; }

/* 1文字ごとの正誤ハイライト */
.mtg-diff-wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 16px;
}
.mtg-diff-prosign {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.82rem;
  font-weight: 900;
  padding: 6px 10px;
  border-radius: 10px;
  background: #ccfbf1;
  color: #115e59;
  border: 1.5px solid #99f6e4;
}
.mtg-diff-prosign.is-ar {
  background: #fef3c7;
  color: #92400e;
  border-color: #fde68a;
}
.mtg-diff-group {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 5px;
  padding: 4px 6px;
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
}
.mtg-char-tile {
  min-width: 38px;
  padding: 6px 6px 5px;
  border-radius: 10px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  border: 2px solid transparent;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.mtg-char-tile.is-correct {
  background: #dcfce7;
  border-color: #4ade80;
  color: #14532d;
}
.mtg-char-tile.is-wrong {
  background: #fee2e2;
  border-color: #f87171;
  color: #7f1d1d;
}
.mtg-char-tile.is-missing {
  background: #fef2f2;
  border: 2px dashed #f87171;
  color: #991b1b;
}
.mtg-char-tile.is-playing {
  transform: scale(1.12);
  box-shadow: 0 0 0 4px rgba(14, 165, 233, 0.35);
  z-index: 2;
}
.mtg-char-exp {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 1.2rem;
  font-weight: 900;
  line-height: 1.1;
}
.mtg-char-sub {
  font-size: 0.65rem;
  font-weight: 800;
  line-height: 1.1;
}

.mtg-extra-note {
  margin-top: 8px;
  font-size: 0.8rem;
  font-weight: 800;
  color: #b91c1c;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 10px;
  padding: 7px 11px;
}

/* 復習用 符号一覧 */
.mtg-review-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 8px;
  margin-top: 10px;
}
.mtg-review-item {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 13px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mtg-review-item.is-miss {
  background: #fff1f2;
  border-color: #fda4af;
}
.mtg-review-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.mtg-review-ch {
  font-size: 1.15rem;
  font-weight: 900;
  color: #0f172a;
}
.mtg-review-play {
  appearance: none;
  border: 1.5px solid #99f6e4;
  background: #ffffff;
  color: #0f766e;
  font-size: 0.74rem;
  font-weight: 800;
  padding: 4px 8px;
  border-radius: 8px;
  cursor: pointer;
}
.mtg-review-play:hover { background: #ccfbf1; }
.mtg-review-bars {
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 12px;
}
.mtg-morse-group {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
.mtg-morse-gap {
  display: inline-block;
  width: 8px;
}
.mtg-dit {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #0f766e;
}
.mtg-dah {
  display: inline-block;
  width: 22px;
  height: 8px;
  border-radius: 999px;
  background: #0284c7;
}
.mtg-review-kana {
  font-size: 0.72rem;
  font-weight: 700;
  color: #475569;
}

.mtg-result-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 14px;
}
.mtg-action-primary {
  appearance: none;
  flex: 1.4;
  min-width: 180px;
  border: none;
  background: linear-gradient(135deg, #0f766e, #0284c7);
  color: #ffffff;
  font-size: 1rem;
  font-weight: 900;
  padding: 13px 16px;
  border-radius: 14px;
  cursor: pointer;
  box-shadow: 0 8px 18px rgba(15, 118, 110, 0.25);
}
.mtg-action-secondary {
  appearance: none;
  flex: 1;
  min-width: 140px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 0.9rem;
  font-weight: 800;
  padding: 12px 14px;
  border-radius: 14px;
  cursor: pointer;
}
.mtg-action-secondary:hover { border-color: #0f766e; color: #0f766e; background: #f0fdfa; }

.mtg-toast {
  position: fixed;
  left: 50%;
  bottom: 22px;
  transform: translateX(-50%) translateY(16px);
  background: #0f172a;
  color: #ffffff;
  font-size: 0.86rem;
  font-weight: 800;
  padding: 10px 18px;
  border-radius: 999px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.28);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease, transform 0.2s ease;
  z-index: 999;
}
.mtg-toast.is-show {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

@media (max-width: 640px) {
  .mtg-mode-grid, .mtg-settings-grid {
    grid-template-columns: 1fr;
  }
  .mtg-hero-title { font-size: 1.38rem; }
  .mtg-phase-step { font-size: 0.72rem; padding: 8px 4px; }
  .mtg-textarea { font-size: 1.15rem; }
  .mtg-key { height: 38px; font-size: 0.88rem; }
  .mtg-stats-row { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .mtg-stat-val { font-size: 1.12rem; }
}
`;

export function mount(container, ctx) {
  // スタイル注入
  let styleEl = document.getElementById(STYLE_ID);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = STYLES;
    document.head.appendChild(styleEl);
  }

  // 状態管理
  const state = {
    screen: 'setup', // 'setup' | 'play' | 'result'
    settings: {
      mode: 'phrase',
      wpm: 16,
      spacing: 'relaxed',
      includeDigits: false,
    },
    showOnScreenKb: ctx?.input?.getMode?.() === 'touch',
    bodyText: '',
    userInput: '',
    replayCount: 0,
    sessionCleared: 0,
    isPlaying: false,
    currentPhase: 'idle', // 'idle' | 'hr' | 'body' | 'ar' | 'done'
    lastGrade: null,
    lastScore: 0,
    lastRank: 'C',
    lastIsNewRecord: false,
    bestScore: ctx?.score?.getBest ? ctx.score.getBest(meta.id) : 0,
  };

  // Web Audio & タイマー管理
  let audioCtx = null;
  let activeNodes = [];
  let rafId = null;
  let toastTimer = null;
  let destroyed = false;

  function getAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function stopPlayback() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    activeNodes.forEach((node) => {
      try {
        if (typeof node.stop === 'function') node.stop();
        if (typeof node.disconnect === 'function') node.disconnect();
      } catch (_) {}
    });
    activeNodes = [];
    state.isPlaying = false;
    updateLedAndPhaseUI(false, false, state.currentPhase === 'done' ? 'done' : 'idle', 0, -1, 0);
  }

  function playTimeline(timeline, opts = {}) {
    stopPlayback();
    if (destroyed) return;

    const ac = getAudioCtx();
    const isMuted = ctx?.sound?.isMuted ? ctx.sound.isMuted() : false;
    state.isPlaying = true;

    const startOffset = 0.08;
    const useAudioClock = Boolean(ac);
    const audioStartTime = useAudioClock ? ac.currentTime + startOffset : 0;
    const perfStartTime = performance.now() + startOffset * 1000;

    if (ac && !isMuted) {
      timeline.segments.forEach((seg) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(CW_FREQ, audioStartTime + seg.startSec);

        const t0 = audioStartTime + seg.startSec;
        const t1 = audioStartTime + seg.endSec;
        const ramp = Math.min(CW_RAMP_SEC, seg.durSec * 0.4);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(CW_GAIN, t0 + ramp);
        gain.gain.setValueAtTime(CW_GAIN, Math.max(t0 + ramp, t1 - ramp));
        gain.gain.linearRampToValueAtTime(0.0001, t1);

        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(t0);
        osc.stop(t1 + 0.015);

        activeNodes.push(osc, gain);
      });
    }

    function tick() {
      if (destroyed || !state.isPlaying) return;
      const elapsed = useAudioClock
        ? ac.currentTime - audioStartTime
        : (performance.now() - perfStartTime) / 1000;

      if (elapsed >= timeline.totalSec) {
        state.isPlaying = false;
        state.currentPhase = 'done';
        rafId = null;
        if (!opts.isSingle) {
          updateLedAndPhaseUI(false, false, 'done', 100, -1, timeline.totalGroups || 0);
        }
        if (typeof opts.onEnd === 'function') opts.onEnd();
        return;
      }

      if (elapsed >= 0) {
        // 現在のセグメント探索
        let activeSeg = null;
        for (let i = 0; i < timeline.segments.length; i++) {
          const s = timeline.segments[i];
          if (elapsed >= s.startSec && elapsed <= s.endSec) {
            activeSeg = s;
            break;
          }
          if (s.startSec > elapsed) break;
        }

        // 現在のフェーズ探索
        let phaseId = state.currentPhase;
        for (let i = 0; i < timeline.phases.length; i++) {
          const p = timeline.phases[i];
          if (elapsed >= p.startSec && elapsed <= p.endSec) {
            phaseId = p.id;
            break;
          }
        }

        const pct = Math.min(100, Math.max(0, (elapsed / Math.max(0.01, timeline.totalSec)) * 100));
        if (!opts.isSingle) {
          state.currentPhase = phaseId;
          updateLedAndPhaseUI(
            Boolean(activeSeg),
            Boolean(activeSeg && activeSeg.isDash),
            phaseId,
            pct,
            activeSeg ? activeSeg.bodyIndex : -1,
            activeSeg && activeSeg.groupIndex >= 0 ? activeSeg.groupIndex + 1 : 0,
            timeline.totalGroups || 0
          );
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  }

  function updateLedAndPhaseUI(isOn, isDah, phaseId, pct, activeBodyIndex, currentGroup, totalGroups) {
    const led = container.querySelector('#mtg-led');
    if (led) {
      led.classList.toggle('is-on', isOn);
      led.classList.toggle('is-dah', isOn && isDah);
    }

    const bar = container.querySelector('#mtg-progress');
    if (bar) {
      bar.style.width = `${pct.toFixed(1)}%`;
    }

    const liveLabel = container.querySelector('#mtg-live-label');
    if (liveLabel) {
      if (phaseId === 'hr') {
        liveLabel.textContent = '📡 開始合図: HR HR を送信中...';
      } else if (phaseId === 'body') {
        const grpNote = currentGroup > 0 && totalGroups > 0 ? `（グループ ${currentGroup}/${totalGroups}）` : '';
        liveLabel.textContent = `📝 本文送信中... ${grpNote}`;
      } else if (phaseId === 'ar') {
        liveLabel.textContent = '🏁 終了合図: AR（.-.-.）を送信中...';
      } else if (phaseId === 'done') {
        liveLabel.textContent = '✅ 受信完了！メモを確認して答え合わせしよう';
      } else {
        liveLabel.textContent = '📻 待機中（再送信ボタンでいつでも再生できます）';
      }
    }

    // フェーズ3ステップの表示切替
    const phaseOrder = { idle: 0, hr: 1, body: 2, ar: 3, done: 4 };
    const curRank = phaseOrder[phaseId] || 0;
    const stepMap = [
      { id: 'hr', rank: 1 },
      { id: 'body', rank: 2 },
      { id: 'ar', rank: 3 },
    ];
    stepMap.forEach(({ id, rank }) => {
      const el = container.querySelector(`[data-phase-step="${id}"]`);
      if (!el) return;
      el.classList.toggle('is-active', curRank === rank);
      el.classList.toggle('is-done', curRank > rank);
    });

    // 結果画面での再再生ハイライト
    if (state.screen === 'result') {
      const tiles = container.querySelectorAll('.mtg-char-tile');
      tiles.forEach((tile) => {
        const idx = Number(tile.getAttribute('data-body-idx'));
        tile.classList.toggle('is-playing', activeBodyIndex >= 0 && idx === activeBodyIndex);
      });
    }
  }

  function showToast(msg) {
    const el = container.querySelector('#mtg-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('is-show');
    }, 2200);
  }

  function startNewTelegram() {
    stopPlayback();
    state.bodyText = generateTelegramBody(state.settings.mode, state.settings.includeDigits);
    state.userInput = '';
    state.replayCount = 0;
    state.currentPhase = 'hr';
    state.lastGrade = null;
    state.screen = 'play';
    render();

    const spacingOpt = SPACING_OPTIONS.find((s) => s.id === state.settings.spacing) || SPACING_OPTIONS[0];
    const timeline = buildTelegramTimeline(state.bodyText, state.settings.wpm, spacingOpt, false);
    playTimeline(timeline);

    // PCキーボードモードなら入力欄にフォーカス
    if (!state.showOnScreenKb) {
      const ta = container.querySelector('#mtg-memo-input');
      if (ta) setTimeout(() => ta.focus(), 60);
    }
  }

  function replayCurrentTelegram(bodyOnly = false) {
    const spacingOpt = SPACING_OPTIONS.find((s) => s.id === state.settings.spacing) || SPACING_OPTIONS[0];
    if (state.screen === 'play') {
      state.replayCount++;
      const badge = container.querySelector('#mtg-replay-badge');
      if (badge) badge.textContent = `再再生: ${state.replayCount}回`;
    }
    const timeline = buildTelegramTimeline(state.bodyText, state.settings.wpm, spacingOpt, bodyOnly);
    playTimeline(timeline);
  }

  function submitAnswer() {
    stopPlayback();
    const grade = gradeTelegram(state.bodyText, state.userInput);
    const score = calculateScore(grade, state.settings, state.replayCount);
    const rank = calcRank(grade.accuracy, score, grade.isPerfect);

    state.lastGrade = grade;
    state.lastScore = score;
    state.lastRank = rank;
    if (grade.accuracy >= 80) state.sessionCleared++;

    let isNewRecord = false;
    if (ctx?.score?.submit && score > 0) {
      const res = ctx.score.submit(meta.id, score);
      if (res) {
        isNewRecord = Boolean(res.isNewRecord);
        state.bestScore = Math.max(state.bestScore, res.best || score);
      }
    }
    state.lastIsNewRecord = isNewRecord;

    if (ctx?.sound?.play) {
      if (grade.isPerfect) ctx.sound.play('fanfare');
      else if (grade.accuracy >= 80) ctx.sound.play('win');
      else if (grade.accuracy >= 50) ctx.sound.play('correct');
      else ctx.sound.play('wrong');
    }

    state.screen = 'result';
    render();
  }

  function appendMemoChar(ch) {
    if (state.screen !== 'play') return;
    if (ch === 'BACKSPACE') {
      state.userInput = state.userInput.slice(0, -1);
    } else if (ch === 'CLEAR') {
      state.userInput = '';
    } else if (ch === 'SPACE') {
      if (state.userInput.length > 0 && !state.userInput.endsWith(' ')) {
        state.userInput += ' ';
      }
    } else {
      state.userInput += ch;
    }
    const ta = container.querySelector('#mtg-memo-input');
    if (ta) {
      ta.value = state.userInput;
    }
    updateCharCounter();
    if (ctx?.sound?.play) ctx.sound.play('click');
  }

  function updateCharCounter() {
    const el = container.querySelector('#mtg-char-count');
    if (!el) return;
    const len = state.userInput.replace(/[^A-Z0-9]/gi, '').length;
    el.textContent = `入力中: ${len}文字`;
  }

  // HTMLレンダリング
  function renderHeader() {
    const seasonInfo = ctx?.score?.getSeasonInfo ? ctx.score.getSeasonInfo() : null;
    const muted = ctx?.sound?.isMuted ? ctx.sound.isMuted() : false;
    return `
      <header class="mtg-header">
        <div class="mtg-header-left">
          <button type="button" class="mtg-btn-exit" id="mtg-exit-btn">← もどる</button>
          <div class="mtg-title-badge">
            <span>📻 CW電文チャレンジ</span>
            <span class="mtg-step-pill">STEP 4</span>
          </div>
        </div>
        <div class="mtg-header-right">
          <div class="mtg-best-pill">🏆 ${seasonInfo ? escapeHtml(seasonInfo.label) : '今月'}ベスト: ${state.bestScore.toLocaleString()}</div>
          <button type="button" class="mtg-mute-btn" id="mtg-mute-btn">${muted ? '🔇 ミュート中' : '🔊 音あり'}</button>
        </div>
      </header>
    `;
  }

  function renderSetupScreen() {
    const { mode, wpm, spacing, includeDigits } = state.settings;
    return `
      <section class="mtg-hero">
        <div class="mtg-hero-emoji">📻</div>
        <h1 class="mtg-hero-title">CW電文チャレンジ（HR HR）</h1>
        <p class="mtg-hero-sub">
          本物の無線交信と同じ <strong>HR HR → 本文 → AR</strong> の流れで700Hzモールス電文を受信し、
          メモに書き取って1文字ずつ精密採点しよう！
        </p>
        <div class="mtg-format-banner">
          <span>送信フォーマット：</span>
          <span class="mtg-format-chip">HR HR (開始)</span>
          <span>▶</span>
          <span class="mtg-format-chip is-body">電文本文</span>
          <span>▶</span>
          <span class="mtg-format-chip is-ar">AR .-.-. (終了)</span>
        </div>
      </section>

      <section class="mtg-card">
        <h2 class="mtg-section-label">① 電文モードをえらぶ</h2>
        <div class="mtg-mode-grid">
          ${MODE_OPTIONS.map((m) => `
            <button type="button" class="mtg-mode-btn ${mode === m.id ? 'is-active' : ''}" data-set-mode="${m.id}">
              <div class="mtg-mode-head">
                <span class="mtg-mode-name">${m.icon} ${escapeHtml(m.name)}</span>
                <span class="mtg-mode-mult">スコア ×${m.mult}</span>
              </div>
              <div class="mtg-mode-desc">${escapeHtml(m.desc)}</div>
            </button>
          `).join('')}
        </div>

        <div class="mtg-toggle-row">
          <div class="mtg-toggle-info">
            <span class="mtg-toggle-title">🔢 数字（0〜9）を含める</span>
            <span class="mtg-toggle-sub">${includeDigits ? 'ON：アルファベット＋数字が混ざります（スコア ×1.15）' : 'OFF：アルファベット（A〜Z）のみ（おすすめ）'}</span>
          </div>
          <button type="button" class="mtg-switch ${includeDigits ? 'is-on' : ''}" id="mtg-digit-toggle">
            ${includeDigits ? 'ON ✓' : 'OFF'}
          </button>
        </div>
      </section>

      <section class="mtg-card">
        <h2 class="mtg-section-label">② ファーンズワース法スピード調整（速さと間隔を独立設定）</h2>
        <div class="mtg-settings-grid">
          <div class="mtg-setting-box">
            <div class="mtg-section-label" style="margin-bottom:8px;">⚡ 符号の速さ（WPM）</div>
            <div class="mtg-seg-group">
              ${WPM_OPTIONS.map((opt) => `
                <button type="button" class="mtg-seg-btn ${wpm === opt.wpm ? 'is-active' : ''}" data-set-wpm="${opt.wpm}">
                  <span class="mtg-seg-main">${opt.label}</span>
                  <span class="mtg-seg-sub">${opt.desc}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="mtg-setting-box">
            <div class="mtg-section-label" style="margin-bottom:8px;">⏱ 文字の間隔</div>
            <div class="mtg-seg-group">
              ${SPACING_OPTIONS.map((opt) => `
                <button type="button" class="mtg-seg-btn ${spacing === opt.id ? 'is-active' : ''}" data-set-spacing="${opt.id}">
                  <span class="mtg-seg-main">${opt.label}</span>
                  <span class="mtg-seg-sub">${opt.desc}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <button type="button" class="mtg-start-btn" id="mtg-start-btn">📡 電文を受信スタート！</button>
      </section>
    `;
  }

  function renderPlayScreen() {
    const modeOpt = MODE_OPTIONS.find((m) => m.id === state.settings.mode) || MODE_OPTIONS[0];
    const spacingOpt = SPACING_OPTIONS.find((s) => s.id === state.settings.spacing) || SPACING_OPTIONS[0];
    const groupCount = state.bodyText.trim().split(/\s+/).filter(Boolean).length;
    const hintText =
      state.settings.mode === 'cipher'
        ? `5文字暗語 × ${groupCount}グループ`
        : `英単語フレーズ（${groupCount}語）`;

    return `
      <section class="mtg-radio-panel">
        <div class="mtg-radio-top">
          <div class="mtg-radio-meta">
            <span class="mtg-chip is-teal">${modeOpt.icon} ${escapeHtml(modeOpt.short)}</span>
            <span class="mtg-chip">${state.settings.wpm} WPM / 間隔:${escapeHtml(spacingOpt.label)}</span>
            <span class="mtg-chip is-amber">${state.settings.includeDigits ? '🔢 数字ON' : '🔤 英字のみ'}</span>
            <span class="mtg-chip" id="mtg-replay-badge">再再生: ${state.replayCount}回</span>
          </div>
          <button type="button" class="mtg-ctrl-btn" id="mtg-back-setup">⚙ 設定変更</button>
        </div>

        <div class="mtg-phase-steps">
          <div class="mtg-phase-step" data-phase-step="hr">📡 開始合図: HR HR</div>
          <div class="mtg-phase-step" data-phase-step="body">📝 本文送信中...</div>
          <div class="mtg-phase-step" data-phase-step="ar">🏁 終了合図: AR</div>
        </div>

        <div class="mtg-led-stage">
          <div class="mtg-led-lamp" id="mtg-led" aria-label="CW光信号ランプ"></div>
          <div class="mtg-led-info">
            <div class="mtg-live-text">
              <span id="mtg-live-label">📡 開始合図: HR HR を送信中...</span>
            </div>
            <div class="mtg-progress-track">
              <div class="mtg-progress-fill" id="mtg-progress"></div>
            </div>
          </div>
        </div>

        <div class="mtg-radio-controls">
          <button type="button" class="mtg-ctrl-btn" id="mtg-replay-full">🔁 HR HRから再再生</button>
          <button type="button" class="mtg-ctrl-btn" id="mtg-replay-body">📝 本文だけ再再生</button>
          <button type="button" class="mtg-ctrl-btn is-stop" id="mtg-stop-btn">⏹ 停止</button>
        </div>
      </section>

      <section class="mtg-memo-card">
        <div class="mtg-memo-head">
          <div class="mtg-memo-title">📝 受信メモ用紙（${escapeHtml(hintText)}）</div>
          <div class="mtg-memo-hint" id="mtg-char-count">入力中: ${state.userInput.replace(/[^A-Z0-9]/gi, '').length}文字</div>
        </div>

        <textarea
          id="mtg-memo-input"
          class="mtg-textarea"
          rows="2"
          autocomplete="off"
          autocorrect="off"
          autocapitalize="characters"
          spellcheck="false"
          placeholder="聞き取った文字を入力（例: HELLO WORLD）"
        >${escapeHtml(state.userInput)}</textarea>

        <div class="mtg-memo-actions">
          <button type="button" class="mtg-kb-toggle" id="mtg-kb-toggle">
            ${state.showOnScreenKb ? '⌨ 画面キーボードを隠す' : '⌨ 画面キーボードを表示'}
          </button>
          <button type="button" class="mtg-submit-btn" id="mtg-submit-btn">📨 答え合わせ！</button>
        </div>

        ${state.showOnScreenKb ? renderOnScreenKeyboard() : ''}
      </section>
    `;
  }

  function renderOnScreenKeyboard() {
    return `
      <div class="mtg-keyboard" id="mtg-keyboard">
        ${state.settings.includeDigits ? `
          <div class="mtg-kb-row">
            ${DIGIT_ROW.map((k) => `<button type="button" class="mtg-key" data-key="${k}">${k}</button>`).join('')}
          </div>
        ` : ''}
        ${KEYBOARD_ROWS.map((row) => `
          <div class="mtg-kb-row">
            ${row.map((k) => `<button type="button" class="mtg-key" data-key="${k}">${k}</button>`).join('')}
          </div>
        `).join('')}
        <div class="mtg-kb-row">
          <button type="button" class="mtg-key is-del" data-key="CLEAR">🗑 全消去</button>
          <button type="button" class="mtg-key is-wide" data-key="SPACE">␣ スペース</button>
          <button type="button" class="mtg-key is-del" data-key="BACKSPACE">⌫ 1文字消す</button>
        </div>
      </div>
    `;
  }

  function renderResultScreen() {
    const g = state.lastGrade;
    if (!g) return '';

    const rankClass =
      state.lastRank === 'S+' ? 'is-sp' :
      state.lastRank === 'S' ? 'is-s' :
      state.lastRank === 'A' ? 'is-a' :
      state.lastRank === 'B' ? 'is-b' : 'is-c';

    // グループごとにタイルをまとめる
    const groupHtml = [];
    for (let gi = 0; gi < g.groupsCount; gi++) {
      const tiles = g.items
        .filter((it) => it.groupIndex === gi)
        .map((it) => {
          const cls = it.status === 'correct' ? 'is-correct' : it.status === 'wrong' ? 'is-wrong' : 'is-missing';
          const sub =
            it.status === 'correct' ? '✓' :
            it.status === 'wrong' ? `×${escapeHtml(it.typed)}` : '抜け';
          return `
            <div class="mtg-char-tile ${cls}" data-body-idx="${it.bodyIndex}">
              <span class="mtg-char-exp">${escapeHtml(it.expected)}</span>
              <span class="mtg-char-sub">${sub}</span>
            </div>
          `;
        })
        .join('');
      groupHtml.push(`<div class="mtg-diff-group">${tiles}</div>`);
    }

    // 復習用のユニーク文字リスト（ミスした文字を優先して上位表示）
    const uniqueMap = new Map();
    g.items.forEach((it) => {
      const prev = uniqueMap.get(it.expected);
      const missed = it.status !== 'correct';
      if (!prev) {
        uniqueMap.set(it.expected, { char: it.expected, missed });
      } else if (missed) {
        prev.missed = true;
      }
    });
    const reviewChars = Array.from(uniqueMap.values()).sort((a, b) => Number(b.missed) - Number(a.missed));

    return `
      <section class="mtg-result-hero">
        <div class="mtg-rank-badge ${rankClass}">${escapeHtml(state.lastRank)}</div>
        <h2 style="margin:0; font-size:1.3rem; font-weight:900; color:#0f172a;">
          ${g.isPerfect ? 'パーフェクト受信！完璧な電文解読！' : g.accuracy >= 80 ? 'ナイス受信！しっかり聴き取れた！' : '受信完了！間違えた符号を聴き直そう！'}
          ${state.lastIsNewRecord ? '<span class="mtg-new-record">🏆 今月ベスト更新！</span>' : ''}
        </h2>

        <div class="mtg-stats-row">
          <div class="mtg-stat-box">
            <div class="mtg-stat-label">正解文字数</div>
            <div class="mtg-stat-val is-good">${g.correctCount} / ${g.totalChars}</div>
          </div>
          <div class="mtg-stat-box">
            <div class="mtg-stat-label">正確率</div>
            <div class="mtg-stat-val">${g.accuracy}%</div>
          </div>
          <div class="mtg-stat-box">
            <div class="mtg-stat-label">獲得スコア</div>
            <div class="mtg-stat-val is-score">${state.lastScore.toLocaleString()}</div>
          </div>
        </div>
      </section>

      <section class="mtg-card">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
          <h3 class="mtg-section-label" style="margin:0;">🔍 1文字ごとの採点結果（緑＝正解 / 赤＝ミス・抜け）</h3>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="mtg-ctrl-btn" id="mtg-result-replay">📻 電文を再再生</button>
            <button type="button" class="mtg-ctrl-btn is-stop" id="mtg-result-stop">⏹ 停止</button>
          </div>
        </div>

        <div class="mtg-diff-wrap">
          <span class="mtg-diff-prosign">HR HR</span>
          ${groupHtml.join('')}
          <span class="mtg-diff-prosign is-ar">AR</span>
        </div>

        ${g.extraCount > 0 ? `
          <div class="mtg-extra-note">
            ※ 余分に入力された文字が ${g.extraCount}文字 ありました（${escapeHtml(g.extraChars.join(' '))}）
          </div>
        ` : ''}

        <div class="mtg-result-actions">
          <button type="button" class="mtg-action-primary" id="mtg-next-btn">📻 次の電文を受信！</button>
          <button type="button" class="mtg-action-secondary" id="mtg-copy-btn">📋 結果をコピー</button>
          <button type="button" class="mtg-action-secondary" id="mtg-to-setup-btn">⚙ 設定を変える</button>
        </div>
      </section>

      <section class="mtg-card">
        <h3 class="mtg-section-label">📚 今回の電文 符号一覧（タップで700Hz再生）</h3>
        <div class="mtg-review-grid">
          <div class="mtg-review-item">
            <div class="mtg-review-top">
              <span class="mtg-review-ch">HR HR</span>
              <button type="button" class="mtg-review-play" data-play-code=".... .-.">🔊 再生</button>
            </div>
            <div class="mtg-review-bars">${renderMorseBarsHtml('.... .-.')}</div>
            <div class="mtg-review-kana">開始合図（HRを2回送信）</div>
          </div>

          ${reviewChars.map(({ char, missed }) => {
            const info = MORSE_MAP[char];
            if (!info) return '';
            return `
              <div class="mtg-review-item ${missed ? 'is-miss' : ''}">
                <div class="mtg-review-top">
                  <span class="mtg-review-ch">${escapeHtml(char)} ${missed ? '<span style="font-size:0.7rem;color:#e11d48;">要復習</span>' : ''}</span>
                  <button type="button" class="mtg-review-play" data-play-code="${escapeHtml(info.code)}">🔊 再生</button>
                </div>
                <div class="mtg-review-bars">${renderMorseBarsHtml(info.code)}</div>
                <div class="mtg-review-kana">${escapeHtml(formatMorseDots(info.code))}（${escapeHtml(info.kana)}）</div>
              </div>
            `;
          }).join('')}

          <div class="mtg-review-item">
            <div class="mtg-review-top">
              <span class="mtg-review-ch">AR</span>
              <button type="button" class="mtg-review-play" data-play-code="${PROSIGN_AR.code}">🔊 再生</button>
            </div>
            <div class="mtg-review-bars">${renderMorseBarsHtml(PROSIGN_AR.code)}</div>
            <div class="mtg-review-kana">${escapeHtml(formatMorseDots(PROSIGN_AR.code))}（送信終了・連結）</div>
          </div>
        </div>
      </section>
    `;
  }

  function render() {
    if (destroyed) return;
    let bodyHtml = '';
    if (state.screen === 'setup') bodyHtml = renderSetupScreen();
    else if (state.screen === 'play') bodyHtml = renderPlayScreen();
    else bodyHtml = renderResultScreen();

    container.innerHTML = `
      <div class="mtg-root">
        <div class="mtg-grid-bg" aria-hidden="true"></div>
        ${renderHeader()}
        <main class="mtg-main">
          ${bodyHtml}
        </main>
        <div class="mtg-toast" id="mtg-toast" role="status" aria-live="polite"></div>
      </div>
    `;

    bindEvents();
  }

  function bindEvents() {
    const exitBtn = container.querySelector('#mtg-exit-btn');
    if (exitBtn) {
      exitBtn.addEventListener('click', () => {
        stopPlayback();
        if (ctx?.onExit) ctx.onExit();
      });
    }

    const muteBtn = container.querySelector('#mtg-mute-btn');
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        if (ctx?.sound?.toggleMute) ctx.sound.toggleMute();
        const muted = ctx?.sound?.isMuted ? ctx.sound.isMuted() : false;
        muteBtn.textContent = muted ? '🔇 ミュート中' : '🔊 音あり';
        if (muted) stopPlayback();
      });
    }

    if (state.screen === 'setup') {
      container.querySelectorAll('[data-set-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.settings.mode = btn.getAttribute('data-set-mode');
          if (ctx?.sound?.play) ctx.sound.play('click');
          render();
        });
      });

      container.querySelectorAll('[data-set-wpm]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.settings.wpm = Number(btn.getAttribute('data-set-wpm'));
          if (ctx?.sound?.play) ctx.sound.play('click');
          render();
        });
      });

      container.querySelectorAll('[data-set-spacing]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.settings.spacing = btn.getAttribute('data-set-spacing');
          if (ctx?.sound?.play) ctx.sound.play('click');
          render();
        });
      });

      const digitToggle = container.querySelector('#mtg-digit-toggle');
      if (digitToggle) {
        digitToggle.addEventListener('click', () => {
          state.settings.includeDigits = !state.settings.includeDigits;
          if (ctx?.sound?.play) ctx.sound.play('click');
          render();
        });
      }

      const startBtn = container.querySelector('#mtg-start-btn');
      if (startBtn) {
        startBtn.addEventListener('click', () => {
          if (ctx?.sound?.play) ctx.sound.play('click');
          startNewTelegram();
        });
      }
    }

    if (state.screen === 'play') {
      const backSetup = container.querySelector('#mtg-back-setup');
      if (backSetup) {
        backSetup.addEventListener('click', () => {
          stopPlayback();
          state.screen = 'setup';
          render();
        });
      }

      const replayFull = container.querySelector('#mtg-replay-full');
      if (replayFull) replayFull.addEventListener('click', () => replayCurrentTelegram(false));

      const replayBody = container.querySelector('#mtg-replay-body');
      if (replayBody) replayBody.addEventListener('click', () => replayCurrentTelegram(true));

      const stopBtn = container.querySelector('#mtg-stop-btn');
      if (stopBtn) stopBtn.addEventListener('click', () => stopPlayback());

      const ta = container.querySelector('#mtg-memo-input');
      if (ta) {
        ta.addEventListener('input', () => {
          const pos = ta.selectionStart;
          const upper = ta.value.toUpperCase().replace(/[^A-Z0-9 ]/g, '');
          if (ta.value !== upper) {
            ta.value = upper;
            try { ta.setSelectionRange(pos, pos); } catch (_) {}
          }
          state.userInput = upper;
          updateCharCounter();
        });

        ta.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submitAnswer();
          }
        });
      }

      const kbToggle = container.querySelector('#mtg-kb-toggle');
      if (kbToggle) {
        kbToggle.addEventListener('click', () => {
          state.showOnScreenKb = !state.showOnScreenKb;
          render();
        });
      }

      const submitBtn = container.querySelector('#mtg-submit-btn');
      if (submitBtn) {
        submitBtn.addEventListener('click', () => submitAnswer());
      }

      container.querySelectorAll('[data-key]').forEach((keyBtn) => {
        keyBtn.addEventListener('click', () => {
          appendMemoChar(keyBtn.getAttribute('data-key'));
        });
      });
    }

    if (state.screen === 'result') {
      const replayBtn = container.querySelector('#mtg-result-replay');
      if (replayBtn) {
        replayBtn.addEventListener('click', () => replayCurrentTelegram(false));
      }

      const stopBtn = container.querySelector('#mtg-result-stop');
      if (stopBtn) {
        stopBtn.addEventListener('click', () => stopPlayback());
      }

      const nextBtn = container.querySelector('#mtg-next-btn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (ctx?.sound?.play) ctx.sound.play('click');
          startNewTelegram();
        });
      }

      const toSetupBtn = container.querySelector('#mtg-to-setup-btn');
      if (toSetupBtn) {
        toSetupBtn.addEventListener('click', () => {
          stopPlayback();
          state.screen = 'setup';
          render();
        });
      }

      const copyBtn = container.querySelector('#mtg-copy-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          const g = state.lastGrade;
          if (!g || !ctx?.share?.copyResult) return;
          const modeOpt = MODE_OPTIONS.find((m) => m.id === state.settings.mode) || MODE_OPTIONS[0];
          const spacingOpt = SPACING_OPTIONS.find((s) => s.id === state.settings.spacing) || SPACING_OPTIONS[0];
          const ok = await ctx.share.copyResult({
            gameTitle: meta.title,
            scoreText: `${state.lastScore.toLocaleString()}点（正解 ${g.correctCount}/${g.totalChars}・${g.accuracy}%）`,
            rank: state.lastRank,
            extra: `${modeOpt.short} / ${state.settings.wpm}WPM・間隔:${spacingOpt.label}${state.settings.includeDigits ? '・数字ON' : ''}`,
          });
          showToast(ok ? '📋 Discord用に結果をコピーしました！' : 'コピーできませんでした');
        });
      }

      container.querySelectorAll('[data-play-code]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const code = btn.getAttribute('data-play-code');
          if (!code) return;
          const tl = buildSingleMorseTimeline(code, state.settings.wpm);
          playTimeline(tl, { isSingle: true });
        });
      });
    }
  }

  // グローバルキーボードショートカット（入力欄フォーカス外）
  function onKeyDown(e) {
    if (destroyed) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT') return;

    if (e.key === 'Escape') {
      stopPlayback();
    } else if (state.screen === 'setup' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      startNewTelegram();
    } else if (state.screen === 'result' && e.key === 'Enter') {
      e.preventDefault();
      startNewTelegram();
    } else if ((state.screen === 'play' || state.screen === 'result') && (e.key === 'r' || e.key === 'R')) {
      e.preventDefault();
      replayCurrentTelegram(false);
    }
  }
  window.addEventListener('keydown', onKeyDown);

  let unsubInputMode = null;
  if (ctx?.input?.onModeChange) {
    unsubInputMode = ctx.input.onModeChange((mode) => {
      if (destroyed) return;
      if (mode === 'touch' && !state.showOnScreenKb) {
        state.showOnScreenKb = true;
        if (state.screen === 'play') render();
      }
    });
  }

  render();

  return {
    destroy() {
      destroyed = true;
      stopPlayback();
      if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
      }
      window.removeEventListener('keydown', onKeyDown);
      if (typeof unsubInputMode === 'function') {
        unsubInputMode();
        unsubInputMode = null;
      }
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
      }
      const el = document.getElementById(STYLE_ID);
      if (el) el.remove();
      container.innerHTML = '';
    },
  };
}
