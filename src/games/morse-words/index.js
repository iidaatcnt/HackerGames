/**
 * HackerGames 学習ゲーム Step 3
 * 『モールス英単語デコーダー』
 *
 * モールス音を聴いて短い英単語の秘密暗号を解読するライト＆ポップ暗号探偵ゲーム
 * - 外部ライブラリ依存なし（Vanilla JS + Scoped CSS）
 * - Web Audio API 700Hz 純サイン波 + 5msアタック/リリース（クリックノイズ完全防止）
 * - 文字間を少し長めに空ける初心者フレンドリー再生 ＋ スロー再生 ＋ LED光信号シンクロ
 * - 初級（3文字英単語24語）/ 中級（4〜5文字英単語24語）＋ 数字まじり暗号 ON/OFF トグル
 * - タイプ解読モード（画面内コンパクトキーボード & PCキーボード両対応）⇄ 4択モード ワンタップ切替
 * - おまけタブ「🕵️ 秘密の暗号メーカー」（リアルタイム符号変換・個別再生・暗号コピー）
 * - 8問チャレンジ終了後にランク(S/A/B/C)・スコア・復習リスト・月間ハイスコア・Discord結果コピー
 */

export const meta = {
  id: 'morse-words',
  title: 'モールス英単語デコーダー',
  subtitle: 'Step 3：モールス音を聴いて短い英単語の秘密暗号を解読しよう！',
  category: 'study',
  grade: ['all'],
  playTime: 'short',
  tags: ['モールス信号', '英単語', '暗号解読', 'Step3'],
  controls: 'タップ / キーボード入力・R再生',
  accent: '#8b5cf6',
  emoji: '🔐',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-morse-words-styles';
const TOTAL_QUESTIONS = 8;
const CW_FREQ = 700;
const CW_RAMP_SEC = 0.005;
const CW_GAIN = 0.24;
const FRIENDLY_CHAR_GAP_UNITS = 5.0; // 文字間を標準(3)より長めにして初心者でも聴き分けやすく
const SLOW_CHAR_GAP_UNITS = 7.0;
const WORD_GAP_UNITS = 9.0;

const WPM_OPTIONS = [
  { wpm: 12, label: '12 WPM', desc: 'じっくり' },
  { wpm: 15, label: '15 WPM', desc: '標準' },
  { wpm: 18, label: '18 WPM', desc: 'テキパキ' },
];

/**
 * 国際モールス符号マップ（欧文A〜Z + 数字0〜9）
 */
const MORSE_MAP = {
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
};

const KANA_MAP = {
  A: 'トツー',
  B: 'ツートトト',
  C: 'ツートツート',
  D: 'ツートト',
  E: 'ト',
  F: 'トトツート',
  G: 'ツーツート',
  H: 'トトトト',
  I: 'トト',
  J: 'トツーツーツー',
  K: 'ツートツー',
  L: 'トツートト',
  M: 'ツーツー',
  N: 'ツート',
  O: 'ツーツーツー',
  P: 'トツーツート',
  Q: 'ツーツートツー',
  R: 'トツート',
  S: 'トトト',
  T: 'ツー',
  U: 'トトツー',
  V: 'トトトツー',
  W: 'トツーツー',
  X: 'ツートトツー',
  Y: 'ツートツーツー',
  Z: 'ツーツートト',
  '0': 'ツーツーツーツーツー',
  '1': 'トツーツーツーツー',
  '2': 'トトツーツーツー',
  '3': 'トトトツーツー',
  '4': 'トトトトツー',
  '5': 'トトトトト',
  '6': 'ツートトトト',
  '7': 'ツーツートトト',
  '8': 'ツーツーツートト',
  '9': 'ツーツーツーツート',
};

/**
 * 初級ワード（3文字英単語・アルファベットのみ：24語）
 */
const BEGINNER_WORDS = [
  { word: 'CAT', meaning: 'ネコ', hint: 'C(ツートツート) ＋ A(トツー) ＋ T(ツー)' },
  { word: 'DOG', meaning: 'イヌ', hint: 'D(ツートト) ＋ O(ツーツーツー) ＋ G(ツーツート)' },
  { word: 'SUN', meaning: '太陽', hint: 'S(トトト) ＋ U(トトツー) ＋ N(ツート)' },
  { word: 'SOS', meaning: '国際救難信号', hint: 'トトト・ツーツーツー・トトトの超有名サイン！' },
  { word: 'RUN', meaning: '走る', hint: 'R(トツート) ＋ U(トトツー) ＋ N(ツート)' },
  { word: 'BOX', meaning: '箱', hint: 'B(ツートトト) ＋ O(ツーツーツー) ＋ X(ツートトツー)' },
  { word: 'CUP', meaning: 'カップ', hint: 'C(ツートツート) ＋ U(トトツー) ＋ P(トツーツート)' },
  { word: 'RED', meaning: '赤', hint: 'R(トツート) ＋ E(ト) ＋ D(ツートト)。真ん中が最短のE！' },
  { word: 'SKY', meaning: '空', hint: 'S(トトト) ＋ K(ツートツー) ＋ Y(ツートツーツー)' },
  { word: 'FOX', meaning: 'キツネ', hint: 'F(トトツート) ＋ O(ツーツーツー) ＋ X(ツートトツー)' },
  { word: 'MAP', meaning: '地図', hint: 'M(ツーツー) ＋ A(トツー) ＋ P(トツーツート)' },
  { word: 'KEY', meaning: 'カギ', hint: 'K(ツートツー) ＋ E(ト) ＋ Y(ツートツーツー)' },
  { word: 'WIN', meaning: '勝つ', hint: 'W(トツーツー) ＋ I(トト) ＋ N(ツート)' },
  { word: 'FUN', meaning: '楽しみ', hint: 'F(トトツート) ＋ U(トトツー) ＋ N(ツート)' },
  { word: 'HAT', meaning: 'ぼうし', hint: 'H(トトトト) ＋ A(トツー) ＋ T(ツー)' },
  { word: 'PEN', meaning: 'ペン', hint: 'P(トツーツート) ＋ E(ト) ＋ N(ツート)' },
  { word: 'ICE', meaning: '氷', hint: 'I(トト) ＋ C(ツートツート) ＋ E(ト)' },
  { word: 'BIG', meaning: '大きい', hint: 'B(ツートトト) ＋ I(トト) ＋ G(ツーツート)' },
  { word: 'TOP', meaning: '頂上・トップ', hint: 'T(ツー) ＋ O(ツーツーツー) ＋ P(トツーツート)' },
  { word: 'DAY', meaning: '日・昼', hint: 'D(ツートト) ＋ A(トツー) ＋ Y(ツートツーツー)' },
  { word: 'FLY', meaning: '飛ぶ', hint: 'F(トトツート) ＋ L(トツートト) ＋ Y(ツートツーツー)' },
  { word: 'JAM', meaning: 'ジャム', hint: 'J(トツーツーツー) ＋ A(トツー) ＋ M(ツーツー)' },
  { word: 'OWL', meaning: 'フクロウ', hint: 'O(ツーツーツー) ＋ W(トツーツー) ＋ L(トツートト)' },
  { word: 'CAR', meaning: '車', hint: 'C(ツートツート) ＋ A(トツー) ＋ R(トツート)' },
];

/**
 * 中級ワード（4〜5文字英単語・アルファベットのみ：24語）
 */
const INTERMEDIATE_WORDS = [
  { word: 'GAME', meaning: 'ゲーム', hint: 'G(ツーツート) ＋ A(トツー) ＋ M(ツーツー) ＋ E(ト)' },
  { word: 'STAR', meaning: '星・スター', hint: 'S(トトト) ＋ T(ツー) ＋ A(トツー) ＋ R(トツート)' },
  { word: 'CODE', meaning: '暗号・コード', hint: 'C(ツートツート) ＋ O(ツーツーツー) ＋ D(ツートト) ＋ E(ト)' },
  { word: 'HERO', meaning: 'ヒーロー', hint: 'H(トトトト) ＋ E(ト) ＋ R(トツート) ＋ O(ツーツーツー)' },
  { word: 'FIRE', meaning: '炎・火', hint: 'F(トトツート) ＋ I(トト) ＋ R(トツート) ＋ E(ト)' },
  { word: 'TIME', meaning: '時間', hint: 'T(ツー) ＋ I(トト) ＋ M(ツーツー) ＋ E(ト)' },
  { word: 'MOON', meaning: '月', hint: 'M(ツーツー) ＋ O(ツーツーツー) ＋ O ＋ N(ツート)。Oが2回続く！' },
  { word: 'LION', meaning: 'ライオン', hint: 'L(トツートト) ＋ I(トト) ＋ O(ツーツーツー) ＋ N(ツート)' },
  { word: 'GOLD', meaning: '金・ゴールド', hint: 'G(ツーツート) ＋ O(ツーツーツー) ＋ L(トツートト) ＋ D(ツートト)' },
  { word: 'WIND', meaning: '風', hint: 'W(トツーツー) ＋ I(トト) ＋ N(ツート) ＋ D(ツートト)' },
  { word: 'SHIP', meaning: '船', hint: 'S(トトト) ＋ H(トトトト) ＋ I(トト) ＋ P(トツーツート)。短点多め！' },
  { word: 'BIRD', meaning: '鳥', hint: 'B(ツートトト) ＋ I(トト) ＋ R(トツート) ＋ D(ツートト)' },
  { word: 'BOOK', meaning: '本', hint: 'B(ツートトト) ＋ O(ツーツーツー) ＋ O ＋ K(ツートツー)' },
  { word: 'JUMP', meaning: 'ジャンプ', hint: 'J(トツーツーツー) ＋ U(トトツー) ＋ M(ツーツー) ＋ P(トツーツート)' },
  { word: 'PLAY', meaning: '遊ぶ・演奏する', hint: 'P(トツーツート) ＋ L(トツートト) ＋ A(トツー) ＋ Y(ツートツーツー)' },
  { word: 'MUSIC', meaning: '音楽', hint: 'M(ツーツー) ＋ U(トトツー) ＋ S(トトト) ＋ I(トト) ＋ C(ツートツート)' },
  { word: 'LIGHT', meaning: '光・ライト', hint: 'L(トツートト) ＋ I(トト) ＋ G(ツーツート) ＋ H(トトトト) ＋ T(ツー)' },
  { word: 'WORLD', meaning: '世界', hint: 'W(トツーツー) ＋ O(ツーツーツー) ＋ R(トツート) ＋ L(トツートト) ＋ D(ツートト)' },
  { word: 'MAGIC', meaning: '魔法', hint: 'M(ツーツー) ＋ A(トツー) ＋ G(ツーツート) ＋ I(トト) ＋ C(ツートツート)' },
  { word: 'ROBOT', meaning: 'ロボット', hint: 'R(トツート) ＋ O(ツーツーツー) ＋ B(ツートトト) ＋ O ＋ T(ツー)' },
  { word: 'SPACE', meaning: '宇宙・スペース', hint: 'S(トトト) ＋ P(トツーツート) ＋ A(トツー) ＋ C(ツートツート) ＋ E(ト)' },
  { word: 'QUEST', meaning: '冒険・クエスト', hint: 'Q(ツーツートツー) ＋ U(トトツー) ＋ E(ト) ＋ S(トトト) ＋ T(ツー)' },
  { word: 'SOUND', meaning: '音・サウンド', hint: 'S(トトト) ＋ O(ツーツーツー) ＋ U(トトツー) ＋ N(ツート) ＋ D(ツートト)' },
  { word: 'BRAVE', meaning: '勇敢な', hint: 'B(ツートトト) ＋ R(トツート) ＋ A(トツー) ＋ V(トトトツー) ＋ E(ト)' },
];

/**
 * 数字まじりスパイ暗号（トグルON時に出題プールにミックス）
 */
const SPY_DIGIT_CODES = [
  { word: 'R2D2', meaning: '名作ドロイド暗号', hint: 'R・2(トトツーツーツー)・D・2。数字は5符号！', isSpy: true },
  { word: 'CODE7', meaning: '指令コード7', hint: 'CODEの後ろに7(ツーツートトト)がつく！', isSpy: true },
  { word: 'C4', meaning: '特殊アイテムC4', hint: 'C(ツートツート) ＋ 4(トトトトツー)。', isSpy: true },
  { word: 'LAB9', meaning: '第9研究所', hint: 'LABのあとに9(ツーツーツーツート)。', isSpy: true },
  { word: 'NO1', meaning: 'ナンバーワン', hint: 'N(ツート) ＋ O(ツーツーツー) ＋ 1(トツーツーツーツー)。', isSpy: true },
  { word: '2026', meaning: '暗号西暦2026', hint: 'すべて5符号の数字！2・0・2・6の順番。', isSpy: true },
  { word: 'B52', meaning: 'コードネームB52', hint: 'B ＋ 5(トトトトト) ＋ 2(トトツーツーツー)。', isSpy: true },
  { word: 'X99', meaning: '機密ファイルX99', hint: 'X(ツートトツー)のあとに9(ツーツーツーツート)が2回！', isSpy: true },
  { word: 'UNIT3', meaning: '第3部隊', hint: 'UNIT ＋ 3(トトトツーツー)。', isSpy: true },
  { word: 'KEY42', meaning: '秘密のカギ42', hint: 'KEY ＋ 4(トトトトツー) ＋ 2(トトツーツーツー)。', isSpy: true },
  { word: 'AREA51', meaning: '秘密基地エリア51', hint: 'AREA ＋ 5(トトトトト) ＋ 1(トツーツーツーツー)。', isSpy: true },
  { word: 'AGENT7', meaning: 'エージェント7', hint: 'AGENT ＋ 7(ツーツートトト)。', isSpy: true },
];

const ALL_WORD_BANK = [...BEGINNER_WORDS, ...INTERMEDIATE_WORDS, ...SPY_DIGIT_CODES];

const PRESET_CIPHERS = ['SOS', 'HELLO', 'HERO', 'CODE7', '2026', 'MAGIC'];

const KEYBOARD_DIGIT_ROW = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const KEYBOARD_ALPHA_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function sanitizeCipherInput(raw) {
  return String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trimStart();
}

function encodeWordToMorse(word) {
  const cleaned = String(word || '').toUpperCase().trim();
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .filter(Boolean)
    .map((token) =>
      token
        .split('')
        .map((ch) => MORSE_MAP[ch] || '')
        .filter(Boolean)
        .join(' ')
    )
    .join(' / ');
}

function formatMorseDots(code) {
  return String(code || '')
    .replace(/\./g, '・')
    .replace(/-/g, '－')
    .replace(/ \/ /g, ' ／ ')
    .replace(/ /g, '　');
}

function renderMorseBarsHtml(code) {
  const tokens = String(code || '').trim().split(/\s+/);
  return tokens
    .map((tok) => {
      if (tok === '/') {
        return '<span class="mwd-word-sep" aria-hidden="true">/</span>';
      }
      const syms = tok
        .split('')
        .map((ch) => {
          if (ch === '-') return '<span class="mwd-dah" aria-hidden="true"></span>';
          if (ch === '.') return '<span class="mwd-dit" aria-hidden="true"></span>';
          return '';
        })
        .join('');
      return `<span class="mwd-morse-grp">${syms}</span>`;
    })
    .join('<span class="mwd-char-gap" aria-hidden="true"></span>');
}

/**
 * 文字ごとのタイムライン＆セグメント生成（初心者向けに文字間を長めに設定）
 * @param {string} text - 英数字（スペース可）
 * @param {number} wpm
 * @param {boolean} isSlow
 */
function buildWordTimeline(text, wpm, isSlow = false) {
  const effectiveWpm = isSlow ? Math.max(8, wpm - 4) : wpm;
  const charGapUnits = isSlow ? SLOW_CHAR_GAP_UNITS : FRIENDLY_CHAR_GAP_UNITS;
  const unitSec = 1.2 / effectiveWpm;

  const words = String(text || '').toUpperCase().trim().split(/\s+/).filter(Boolean);
  const segments = [];
  const letterRanges = [];
  let cursor = 0;
  let letterCounter = 0;

  words.forEach((word, wIdx) => {
    const chars = word.split('').filter((ch) => Boolean(MORSE_MAP[ch]));
    chars.forEach((ch, cIdx) => {
      const code = MORSE_MAP[ch];
      const letterStart = cursor;
      for (let i = 0; i < code.length; i++) {
        const sym = code[i];
        const isDash = sym === '-';
        const durSec = isDash ? unitSec * 3 : unitSec * 1;
        segments.push({
          startSec: cursor,
          durSec,
          isDash,
          letterIdx: letterCounter,
        });
        cursor += durSec;
        if (i < code.length - 1) {
          cursor += unitSec * 1;
        }
      }
      letterRanges.push({
        letterIdx: letterCounter,
        ch,
        startSec: letterStart,
        endSec: cursor,
      });
      letterCounter += 1;

      if (cIdx < chars.length - 1) {
        cursor += unitSec * charGapUnits;
      }
    });

    if (wIdx < words.length - 1) {
      cursor += unitSec * WORD_GAP_UNITS;
    }
  });

  return { segments, letterRanges, totalSec: cursor, letterCount: letterCounter };
}

function getComboMultiplier(combo) {
  if (combo >= 7) return 1.75;
  if (combo >= 5) return 1.5;
  if (combo >= 3) return 1.25;
  return 1.0;
}

function calcRank(score, correctCount) {
  if (correctCount >= 7 && score >= 1850) return 'S';
  if (correctCount === TOTAL_QUESTIONS && score >= 1450) return 'S';
  if (correctCount >= 6 || score >= 1300) return 'A';
  if (correctCount >= 4 || score >= 750) return 'B';
  return 'C';
}

const RANK_DESCRIPTIONS = {
  S: '伝説の名探偵！モールスの暗号を自在に聴き分ける耳の持ち主！',
  A: '凄腕デコーダー！単語のまとまりがしっかり聴き取れています！',
  B: 'ナイス調査！あと少しでベテラン暗号探偵の仲間入り！',
  C: '暗号探偵見習い！スロー再生やチラ見ヒントで耳を慣らそう！',
};

const STYLES = `
.mwd-root {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 540px;
  background:
    radial-gradient(circle at 12% 10%, rgba(139, 92, 246, 0.16), transparent 44%),
    radial-gradient(circle at 88% 86%, rgba(14, 165, 233, 0.15), transparent 46%),
    linear-gradient(155deg, #f5f3ff 0%, #ffffff 52%, #f0f9ff 100%);
  color: #1e1b4b;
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
.mwd-root *, .mwd-root *::before, .mwd-root *::after {
  box-sizing: border-box;
}
.mwd-bg-pattern {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(139, 92, 246, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(14, 165, 233, 0.06) 1px, transparent 1px);
  background-size: 28px 28px;
  pointer-events: none;
  z-index: 0;
}
.mwd-root.is-hot {
  background:
    radial-gradient(circle at 14% 10%, rgba(139, 92, 246, 0.22), transparent 45%),
    radial-gradient(circle at 86% 85%, rgba(245, 158, 11, 0.18), transparent 46%),
    linear-gradient(155deg, #ede9fe 0%, #ffffff 54%, #fef3c7 100%);
}
.mwd-wrap {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  padding: 12px 14px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

/* Top Bar */
.mwd-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mwd-topbar-left, .mwd-topbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.mwd-btn-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 7px 12px;
  border-radius: 999px;
  border: 2px solid #e2e8f0;
  background: #ffffff;
  color: #334155;
  font-size: 0.84rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
  transition: transform 0.12s ease, border-color 0.15s ease, background 0.15s ease;
}
.mwd-btn-pill:hover {
  border-color: #8b5cf6;
  background: #f5f3ff;
}
.mwd-btn-pill:active {
  transform: translateY(1px) scale(0.98);
}
.mwd-badge-season {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: #ede9fe;
  border: 1.5px solid #c4b5fd;
  color: #5b21b6;
  font-size: 0.8rem;
  font-weight: 800;
}
.mwd-badge-best {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border-radius: 999px;
  background: #fef3c7;
  border: 1.5px solid #fcd34d;
  color: #92400e;
  font-size: 0.8rem;
  font-weight: 800;
}

/* Main Tabs (Challenge vs Cipher Maker) */
.mwd-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 5px;
  border-radius: 16px;
  background: #ede9fe;
  border: 1.5px solid #ddd6fe;
}
.mwd-tab-btn {
  padding: 10px 12px;
  border-radius: 12px;
  border: none;
  background: transparent;
  color: #5b21b6;
  font-size: 0.92rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.16s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.mwd-tab-btn.is-active {
  background: #ffffff;
  color: #4c1d95;
  box-shadow: 0 3px 10px rgba(91, 33, 182, 0.14);
}

/* Title Card */
.mwd-card {
  background: #ffffff;
  border: 2px solid #e2e8f0;
  border-radius: 22px;
  padding: 16px;
  box-shadow: 0 8px 24px rgba(30, 27, 75, 0.06);
}
.mwd-hero {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 18px;
  background: linear-gradient(135deg, #f5f3ff 0%, #e0f2fe 100%);
  border: 2px solid #ddd6fe;
}
.mwd-hero-icon {
  width: 58px;
  height: 58px;
  border-radius: 16px;
  background: linear-gradient(135deg, #8b5cf6, #6366f1);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  flex-shrink: 0;
  box-shadow: 0 6px 14px rgba(139, 92, 246, 0.28);
}
.mwd-hero-title {
  margin: 0;
  font-size: 1.32rem;
  font-weight: 900;
  color: #1e1b4b;
  letter-spacing: 0.01em;
}
.mwd-hero-sub {
  margin: 4px 0 0;
  font-size: 0.86rem;
  font-weight: 700;
  color: #475569;
  line-height: 1.4;
}

/* Settings Grid */
.mwd-section-label {
  font-size: 0.78rem;
  font-weight: 900;
  color: #64748b;
  letter-spacing: 0.04em;
  margin: 12px 0 6px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.mwd-diff-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.mwd-diff-card {
  position: relative;
  text-align: left;
  padding: 12px 14px;
  border-radius: 16px;
  border: 2px solid #e2e8f0;
  background: #f8fafc;
  cursor: pointer;
  transition: all 0.15s ease;
}
.mwd-diff-card:hover {
  border-color: #a78bfa;
  background: #f5f3ff;
}
.mwd-diff-card.is-selected {
  border-color: #8b5cf6;
  background: linear-gradient(145deg, #f5f3ff, #ffffff);
  box-shadow: 0 4px 14px rgba(139, 92, 246, 0.16);
}
.mwd-diff-title {
  font-size: 1rem;
  font-weight: 900;
  color: #1e1b4b;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.mwd-diff-badge {
  font-size: 0.72rem;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 999px;
  background: #ede9fe;
  color: #6d28d9;
}
.mwd-diff-desc {
  margin-top: 4px;
  font-size: 0.78rem;
  font-weight: 700;
  color: #475569;
  line-height: 1.35;
}

/* Toggle & Segmented Controls */
.mwd-options-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 10px;
}
.mwd-toggle-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 14px;
  border: 2px solid #e2e8f0;
  background: #f8fafc;
  color: #334155;
  font-size: 0.84rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.15s ease;
}
.mwd-toggle-btn.is-on {
  border-color: #0ea5e9;
  background: #e0f2fe;
  color: #0369a1;
}
.mwd-switch-pill {
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 900;
  background: #cbd5e1;
  color: #334155;
}
.mwd-toggle-btn.is-on .mwd-switch-pill {
  background: #0284c7;
  color: #ffffff;
}

.mwd-seg-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 4px;
  border-radius: 14px;
  background: #f1f5f9;
  border: 1.5px solid #e2e8f0;
}
.mwd-seg-btn {
  padding: 8px 10px;
  border-radius: 10px;
  border: none;
  background: transparent;
  color: #475569;
  font-size: 0.82rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.14s ease;
}
.mwd-seg-btn.is-active {
  background: #ffffff;
  color: #5b21b6;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
}

.mwd-wpm-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.mwd-wpm-btn {
  padding: 8px 6px;
  border-radius: 12px;
  border: 2px solid #e2e8f0;
  background: #f8fafc;
  color: #334155;
  font-size: 0.82rem;
  font-weight: 800;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  transition: all 0.14s ease;
}
.mwd-wpm-btn span.sub {
  font-size: 0.7rem;
  font-weight: 700;
  color: #64748b;
}
.mwd-wpm-btn.is-active {
  border-color: #8b5cf6;
  background: #f5f3ff;
  color: #5b21b6;
}
.mwd-wpm-btn.is-active span.sub {
  color: #7c3aed;
}

.mwd-start-btn {
  margin-top: 14px;
  width: 100%;
  padding: 14px 18px;
  border-radius: 16px;
  border: none;
  background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
  color: #ffffff;
  font-size: 1.08rem;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 8px 18px rgba(99, 102, 241, 0.3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: transform 0.12s ease, box-shadow 0.15s ease;
}
.mwd-start-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 22px rgba(99, 102, 241, 0.38);
}
.mwd-start-btn:active {
  transform: translateY(1px);
}

/* Playing HUD */
.mwd-hud {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}
.mwd-hud-box {
  background: #ffffff;
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  padding: 7px 10px;
  text-align: center;
}
.mwd-hud-label {
  font-size: 0.68rem;
  font-weight: 800;
  color: #64748b;
}
.mwd-hud-val {
  font-size: 1.05rem;
  font-weight: 900;
  color: #1e1b4b;
  margin-top: 1px;
}
.mwd-hud-val.is-combo {
  color: #d97706;
}
.mwd-hud-val.is-score {
  color: #6d28d9;
}

/* Decoder Console */
.mwd-console {
  background: #ffffff;
  border: 2px solid #ddd6fe;
  border-radius: 20px;
  padding: 14px;
  box-shadow: 0 8px 22px rgba(139, 92, 246, 0.09);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.mwd-console.flash-ok {
  border-color: #10b981;
  background: #ecfdf5;
}
.mwd-console.flash-ng {
  border-color: #f43f5e;
  background: #fff1f2;
}
.mwd-console-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mwd-q-tags {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.mwd-tag {
  font-size: 0.74rem;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #334155;
}
.mwd-tag.is-spy {
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fcd34d;
}
.mwd-tag.is-mode {
  background: #ede9fe;
  color: #5b21b6;
}

/* LED & CW Panel */
.mwd-signal-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 16px;
  background: linear-gradient(135deg, #f8fafc 0%, #f5f3ff 100%);
  border: 2px solid #e2e8f0;
  transition: border-color 0.12s ease, background 0.12s ease;
}
.mwd-signal-panel.is-tx {
  border-color: #8b5cf6;
  background: linear-gradient(135deg, #ede9fe 0%, #e0f2fe 100%);
}
.mwd-led-station {
  display: flex;
  align-items: center;
  gap: 10px;
}
.mwd-led-lamp {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #cbd5e1;
  border: 3px solid #94a3b8;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.15);
  transition: all 0.06s ease;
  flex-shrink: 0;
}
.mwd-led-lamp.is-on {
  background: #facc15;
  border-color: #eab308;
  box-shadow: 0 0 0 5px rgba(250, 204, 21, 0.3), inset 0 1px 2px #ffffff;
}
.mwd-led-lamp.is-on.is-dash {
  background: #38bdf8;
  border-color: #0284c7;
  box-shadow: 0 0 0 6px rgba(56, 189, 248, 0.3), inset 0 1px 2px #ffffff;
}
.mwd-led-status {
  display: flex;
  flex-direction: column;
}
.mwd-led-title {
  font-size: 0.86rem;
  font-weight: 900;
  color: #1e1b4b;
}
.mwd-led-sub {
  font-size: 0.74rem;
  font-weight: 700;
  color: #64748b;
}
.mwd-play-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.mwd-cw-btn {
  padding: 8px 12px;
  border-radius: 12px;
  border: 2px solid #c4b5fd;
  background: #ffffff;
  color: #5b21b6;
  font-size: 0.82rem;
  font-weight: 900;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: all 0.12s ease;
}
.mwd-cw-btn:hover {
  background: #ede9fe;
  border-color: #8b5cf6;
}
.mwd-cw-btn.is-primary {
  background: #8b5cf6;
  border-color: #7c3aed;
  color: #ffffff;
}
.mwd-cw-btn.is-primary:hover {
  background: #7c3aed;
}
.mwd-cw-btn.is-slow {
  border-color: #7dd3fc;
  color: #0369a1;
}
.mwd-cw-btn.is-slow:hover {
  background: #e0f2fe;
}

/* Word Slots */
.mwd-slots-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 4px 0;
}
.mwd-slot {
  width: 48px;
  height: 54px;
  border-radius: 14px;
  border: 2.5px solid #cbd5e1;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: all 0.12s ease;
}
.mwd-slot.is-filled {
  border-color: #8b5cf6;
  background: #f5f3ff;
  color: #4c1d95;
}
.mwd-slot.is-cursor {
  border-color: #0ea5e9;
  background: #f0f9ff;
  box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.18);
}
.mwd-slot.is-tx-letter {
  border-color: #f59e0b;
  background: #fef3c7;
  transform: translateY(-2px);
}
.mwd-slot-char {
  font-size: 1.45rem;
  font-weight: 900;
  line-height: 1;
}
.mwd-slot-num {
  font-size: 0.62rem;
  font-weight: 800;
  color: #94a3b8;
  margin-top: 2px;
}

/* Hint Box */
.mwd-hint-box {
  padding: 10px 12px;
  border-radius: 14px;
  background: #fffbeb;
  border: 2px dashed #fbbf24;
  text-align: center;
}
.mwd-hint-dots {
  font-size: 1.02rem;
  font-weight: 900;
  color: #92400e;
  letter-spacing: 0.04em;
  word-break: break-word;
}
.mwd-hint-bars {
  margin-top: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}
.mwd-morse-grp {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 3px 6px;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid #fde68a;
}
.mwd-dit {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #d97706;
  display: inline-block;
}
.mwd-dah {
  width: 22px;
  height: 8px;
  border-radius: 4px;
  background: #0284c7;
  display: inline-block;
}
.mwd-char-gap {
  width: 4px;
  display: inline-block;
}
.mwd-word-sep {
  font-weight: 900;
  color: #94a3b8;
  padding: 0 4px;
}

/* Feedback Banner */
.mwd-feedback {
  padding: 9px 12px;
  border-radius: 12px;
  font-size: 0.88rem;
  font-weight: 800;
  text-align: center;
}
.mwd-feedback.ok {
  background: #dcfce7;
  color: #166534;
  border: 1.5px solid #86efac;
}
.mwd-feedback.ng {
  background: #fee2e2;
  color: #991b1b;
  border: 1.5px solid #fca5a5;
}
.mwd-feedback.info {
  background: #e0f2fe;
  color: #075985;
  border: 1.5px solid #7dd3fc;
}

/* Compact Keyboard */
.mwd-kb {
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  border-radius: 18px;
  padding: 10px;
}
.mwd-kb-row {
  display: grid;
  gap: 5px;
}
.mwd-kb-row.cols-10 {
  grid-template-columns: repeat(10, minmax(0, 1fr));
}
.mwd-kb-row.cols-9 {
  grid-template-columns: repeat(9, minmax(0, 1fr));
  padding: 0 4%;
}
.mwd-kb-row.cols-8 {
  grid-template-columns: repeat(7, minmax(0, 1fr)) 1.4fr;
  padding: 0 2%;
}
.mwd-key {
  height: 42px;
  border-radius: 10px;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #1e293b;
  font-size: 0.96rem;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 2px 0 #cbd5e1;
  transition: transform 0.08s ease, background 0.1s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
.mwd-key:hover {
  background: #f5f3ff;
  border-color: #8b5cf6;
}
.mwd-key:active {
  transform: translateY(2px);
  box-shadow: none;
}
.mwd-key.is-digit {
  background: #f0f9ff;
  border-color: #bae6fd;
  color: #0369a1;
}
.mwd-key.is-back {
  background: #fef2f2;
  border-color: #fecaca;
  color: #b91c1c;
  font-size: 0.88rem;
}
.mwd-kb-actions {
  display: grid;
  grid-template-columns: 0.85fr 1.1fr 1.4fr;
  gap: 8px;
  margin-top: 2px;
}
.mwd-act-btn {
  height: 44px;
  border-radius: 12px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 0.86rem;
  font-weight: 900;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  transition: all 0.12s ease;
}
.mwd-act-btn:hover {
  border-color: #94a3b8;
  background: #f1f5f9;
}
.mwd-act-btn.is-hint {
  border-color: #fcd34d;
  background: #fffbeb;
  color: #92400e;
}
.mwd-act-btn.is-hint:hover {
  background: #fef3c7;
}
.mwd-act-btn.is-submit {
  border: none;
  background: linear-gradient(135deg, #10b981, #059669);
  color: #ffffff;
  font-size: 0.96rem;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.28);
}
.mwd-act-btn.is-submit:disabled {
  background: #cbd5e1;
  box-shadow: none;
  cursor: not-allowed;
}

/* 4-Choice Mode */
.mwd-choice-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.mwd-choice-btn {
  padding: 16px 12px;
  border-radius: 16px;
  border: 2px solid #ddd6fe;
  background: #ffffff;
  color: #1e1b4b;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  box-shadow: 0 4px 10px rgba(30, 27, 75, 0.05);
  transition: all 0.12s ease;
  position: relative;
}
.mwd-choice-btn:hover:not(:disabled) {
  border-color: #8b5cf6;
  background: #f5f3ff;
  transform: translateY(-1px);
}
.mwd-choice-btn.is-correct {
  border-color: #10b981;
  background: #dcfce7;
  color: #14532d;
}
.mwd-choice-btn.is-wrong {
  border-color: #f43f5e;
  background: #fee2e2;
  color: #881337;
}
.mwd-choice-num {
  position: absolute;
  top: 8px;
  left: 10px;
  font-size: 0.72rem;
  font-weight: 900;
  color: #7c3aed;
  background: #ede9fe;
  padding: 2px 7px;
  border-radius: 999px;
}
.mwd-choice-word {
  font-size: 1.4rem;
  font-weight: 900;
  letter-spacing: 0.06em;
}
.mwd-choice-sub {
  font-size: 0.76rem;
  font-weight: 700;
  color: #64748b;
}

/* Cipher Maker */
.mwd-maker-input-row {
  display: flex;
  gap: 8px;
  align-items: center;
}
.mwd-maker-input {
  flex: 1;
  height: 46px;
  padding: 0 14px;
  border-radius: 14px;
  border: 2px solid #c4b5fd;
  background: #ffffff;
  color: #1e1b4b;
  font-size: 1.15rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  outline: none;
}
.mwd-maker-input:focus {
  border-color: #8b5cf6;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.18);
}
.mwd-preset-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 8px;
}
.mwd-preset-chip {
  padding: 5px 10px;
  border-radius: 999px;
  border: 1.5px solid #ddd6fe;
  background: #f5f3ff;
  color: #5b21b6;
  font-size: 0.78rem;
  font-weight: 800;
  cursor: pointer;
}
.mwd-preset-chip:hover {
  background: #ede9fe;
}
.mwd-maker-preview {
  margin-top: 10px;
  padding: 12px;
  border-radius: 16px;
  background: #f8fafc;
  border: 2px solid #e2e8f0;
}
.mwd-maker-dots {
  font-size: 1.12rem;
  font-weight: 900;
  color: #4c1d95;
  word-break: break-word;
  line-height: 1.6;
}
.mwd-maker-cards {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}
.mwd-char-card {
  padding: 6px 9px;
  border-radius: 10px;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 50px;
  transition: all 0.12s ease;
}
.mwd-char-card:hover {
  border-color: #8b5cf6;
  background: #f5f3ff;
}
.mwd-char-card .ch {
  font-size: 1rem;
  font-weight: 900;
  color: #1e1b4b;
}
.mwd-char-card .cd {
  font-size: 0.76rem;
  font-weight: 800;
  color: #6d28d9;
}
.mwd-char-card .kn {
  font-size: 0.64rem;
  font-weight: 700;
  color: #64748b;
}

/* Result & Review */
.mwd-result-hero {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-radius: 18px;
  background: linear-gradient(135deg, #f5f3ff 0%, #e0f2fe 100%);
  border: 2px solid #c4b5fd;
}
.mwd-rank-badge {
  width: 72px;
  height: 72px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.4rem;
  font-weight: 900;
  color: #ffffff;
  flex-shrink: 0;
  box-shadow: 0 8px 18px rgba(99, 102, 241, 0.28);
}
.mwd-rank-S { background: linear-gradient(135deg, #f59e0b, #ea580c); }
.mwd-rank-A { background: linear-gradient(135deg, #8b5cf6, #6366f1); }
.mwd-rank-B { background: linear-gradient(135deg, #0ea5e9, #0284c7); }
.mwd-rank-C { background: linear-gradient(135deg, #64748b, #475569); }

.mwd-stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
}
.mwd-review-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
}
.mwd-review-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1.5px solid #e2e8f0;
  background: #f8fafc;
}
.mwd-review-item.is-ok {
  border-color: #bbf7d0;
  background: #f0fdf4;
}
.mwd-review-item.is-ng {
  border-color: #fecdd3;
  background: #fff1f2;
}
.mwd-review-main {
  flex: 1;
  min-width: 0;
}
.mwd-review-word {
  font-size: 1rem;
  font-weight: 900;
  color: #1e1b4b;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.mwd-review-code {
  font-size: 0.82rem;
  font-weight: 800;
  color: #6d28d9;
  margin-top: 2px;
}
.mwd-review-hint {
  font-size: 0.74rem;
  font-weight: 700;
  color: #475569;
  margin-top: 2px;
}
.mwd-result-actions {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 14px;
}

@media (max-width: 560px) {
  .mwd-wrap { padding: 10px 10px 16px; }
  .mwd-diff-grid, .mwd-options-row, .mwd-result-actions {
    grid-template-columns: 1fr;
  }
  .mwd-hud, .mwd-stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .mwd-key { height: 38px; font-size: 0.86rem; }
  .mwd-slot { width: 40px; height: 48px; }
  .mwd-slot-char { font-size: 1.25rem; }
  .mwd-kb-actions {
    grid-template-columns: 1fr 1fr;
  }
  .mwd-act-btn.is-submit {
    grid-column: 1 / -1;
  }
}
`;

export function mount(container, ctx = {}) {
  let destroyed = false;
  let audioCtx = null;
  let activeNodes = [];
  let cwTimers = [];
  let playToken = 0;
  let nextQuestionTimerId = null;
  let flashTimerId = null;
  let copyTimerId = null;

  const state = {
    tab: 'challenge',        // 'challenge' | 'maker'
    screen: 'title',         // 'title' | 'playing' | 'result'
    difficulty: 'beginner',  // 'beginner' | 'intermediate'
    includeDigits: false,    // 数字まじり暗号 ON/OFF（デフォルトOFF）
    answerStyle: 'type',     // 'type' | 'choice'（デフォルトはタイプ解読）
    wpm: 15,                 // 12 | 15 | 18
    inputMode: ctx.input?.getMode?.() || 'keyboard',

    // Game session state
    deck: [],
    qIndex: 0,
    currentItem: null,
    typed: '',
    attemptsOnCurrent: 0,
    hintUsed: false,
    showHint: false,
    choices: [],
    correctChoiceIdx: 0,
    locked: false,
    feedback: null, // { type: 'ok' | 'ng' | 'info', text: string }
    questionStartedAt: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    history: [], // { item, isCorrect, attempts, hintUsed, userAnswer }
    lastSubmit: null,

    // Cipher Maker state
    makerText: 'SOS',
    makerPlaySlow: false,
  };

  const playSfx = (name) => {
    try { ctx.sound?.play?.(name); } catch (_) {}
  };

  const isMuted = () => {
    try { return Boolean(ctx.sound?.isMuted?.()); } catch (_) { return false; }
  };

  function getAudioContext() {
    if (destroyed) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') {
      try { audioCtx.resume(); } catch (_) {}
    }
    return audioCtx;
  }

  function updateTxVisuals(isOn, isDash, activeLetterIdx) {
    if (destroyed) return;
    const panel = wrap.querySelector('.mwd-signal-panel');
    const lamp = wrap.querySelector('.mwd-led-lamp');
    const ledTitle = wrap.querySelector('.mwd-led-title');
    if (panel) panel.classList.toggle('is-tx', isOn);
    if (lamp) {
      lamp.classList.toggle('is-on', isOn);
      lamp.classList.toggle('is-dash', isOn && isDash);
    }
    if (ledTitle) {
      if (isOn) {
        const prefix = activeLetterIdx >= 0 ? `${activeLetterIdx + 1}文字目 ` : '';
        ledTitle.textContent = `${prefix}${isDash ? 'ツー（長点）' : 'ト（短点）'}`;
      } else {
        ledTitle.textContent = '700Hz CW 受信待機中';
      }
    }

    const slots = wrap.querySelectorAll('.mwd-slot');
    slots.forEach((slot, idx) => {
      slot.classList.toggle('is-tx-letter', isOn && idx === activeLetterIdx);
    });
  }

  function stopCw() {
    playToken += 1;
    for (const tid of cwTimers) {
      clearTimeout(tid);
    }
    cwTimers = [];

    const now = audioCtx ? audioCtx.currentTime : 0;
    for (const node of activeNodes) {
      try {
        node.gain.gain.cancelScheduledValues(now);
        node.gain.gain.setValueAtTime(node.gain.gain.value, now);
        node.gain.gain.linearRampToValueAtTime(0.0001, now + 0.004);
        node.osc.stop(now + 0.008);
      } catch (_) {}
      try {
        node.osc.disconnect();
        node.gain.disconnect();
      } catch (_) {}
    }
    activeNodes = [];
    updateTxVisuals(false, false, -1);
  }

  function playCwText(text, isSlow = false) {
    if (destroyed || !text) return;
    stopCw();
    const myToken = playToken;
    const { segments, totalSec } = buildWordTimeline(text, state.wpm, isSlow);
    if (segments.length === 0) return;

    const leadSec = 0.03;

    if (!isMuted()) {
      const ac = getAudioContext();
      if (ac) {
        const baseTime = ac.currentTime + leadSec;
        for (const seg of segments) {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(CW_FREQ, baseTime + seg.startSec);

          const t0 = baseTime + seg.startSec;
          const t1 = t0 + seg.durSec;
          const ramp = Math.min(CW_RAMP_SEC, seg.durSec * 0.35);

          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(CW_GAIN, t0 + ramp);
          gain.gain.setValueAtTime(CW_GAIN, Math.max(t0 + ramp, t1 - ramp));
          gain.gain.linearRampToValueAtTime(0.0001, t1);

          osc.connect(gain);
          gain.connect(ac.destination);
          osc.start(t0);
          osc.stop(t1 + 0.012);

          const entry = { osc, gain };
          activeNodes.push(entry);
          osc.onended = () => {
            try {
              osc.disconnect();
              gain.disconnect();
            } catch (_) {}
            const idx = activeNodes.indexOf(entry);
            if (idx !== -1) activeNodes.splice(idx, 1);
          };
        }
      }
    }

    for (const seg of segments) {
      const onMs = Math.max(0, Math.round((leadSec + seg.startSec) * 1000));
      const offMs = Math.max(onMs + 12, Math.round((leadSec + seg.startSec + seg.durSec) * 1000));
      cwTimers.push(setTimeout(() => {
        if (!destroyed && playToken === myToken) {
          updateTxVisuals(true, seg.isDash, seg.letterIdx);
        }
      }, onMs));
      cwTimers.push(setTimeout(() => {
        if (!destroyed && playToken === myToken) {
          updateTxVisuals(false, false, -1);
        }
      }, offMs));
    }

    const endMs = Math.round((leadSec + totalSec) * 1000) + 60;
    cwTimers.push(setTimeout(() => {
      if (!destroyed && playToken === myToken) {
        updateTxVisuals(false, false, -1);
      }
    }, endMs));
  }

  function clearTimers() {
    if (nextQuestionTimerId !== null) {
      clearTimeout(nextQuestionTimerId);
      nextQuestionTimerId = null;
    }
    if (flashTimerId !== null) {
      clearTimeout(flashTimerId);
      flashTimerId = null;
    }
    if (copyTimerId !== null) {
      clearTimeout(copyTimerId);
      copyTimerId = null;
    }
  }

  function triggerConsoleFlash(kind) {
    const consoleEl = wrap.querySelector('.mwd-console');
    if (!consoleEl) return;
    consoleEl.classList.remove('flash-ok', 'flash-ng');
    void consoleEl.offsetWidth;
    consoleEl.classList.add(kind === 'ok' ? 'flash-ok' : 'flash-ng');
    if (flashTimerId !== null) clearTimeout(flashTimerId);
    flashTimerId = setTimeout(() => {
      if (!destroyed && consoleEl.isConnected) {
        consoleEl.classList.remove('flash-ok', 'flash-ng');
      }
    }, 500);
  }

  function buildDeck() {
    const basePool = state.difficulty === 'beginner' ? BEGINNER_WORDS : INTERMEDIATE_WORDS;
    if (!state.includeDigits) {
      return shuffle(basePool).slice(0, TOTAL_QUESTIONS);
    }
    // 数字まじりON時はスパイ暗号を3問＋通常単語5問をバランスよくシャッフル
    const spyPicks = shuffle(SPY_DIGIT_CODES).slice(0, 3);
    const wordPicks = shuffle(basePool).slice(0, TOTAL_QUESTIONS - spyPicks.length);
    return shuffle([...spyPicks, ...wordPicks]);
  }

  function buildChoicesForItem(item) {
    const pool = item.isSpy
      ? SPY_DIGIT_CODES
      : state.difficulty === 'beginner'
        ? BEGINNER_WORDS
        : INTERMEDIATE_WORDS;
    const distractors = shuffle(pool.filter((x) => x.word !== item.word)).slice(0, 3);
    const combined = shuffle([item, ...distractors]);
    return {
      choices: combined,
      correctIdx: combined.findIndex((x) => x.word === item.word),
    };
  }

  function loadQuestion(index) {
    if (destroyed) return;
    state.qIndex = index;
    state.currentItem = state.deck[index];
    state.typed = '';
    state.attemptsOnCurrent = 0;
    state.hintUsed = false;
    state.showHint = false;
    state.locked = false;
    state.feedback = null;
    state.questionStartedAt = Date.now();

    const { choices, correctIdx } = buildChoicesForItem(state.currentItem);
    state.choices = choices;
    state.correctChoiceIdx = correctIdx;

    render();
    playCwText(state.currentItem.word, false);
  }

  function startChallenge() {
    clearTimers();
    stopCw();
    playSfx('click');

    state.tab = 'challenge';
    state.screen = 'playing';
    state.deck = buildDeck();
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.correctCount = 0;
    state.history = [];
    state.lastSubmit = null;

    root.classList.remove('is-hot');
    loadQuestion(0);
  }

  function awardCorrect(item, usedAnswer) {
    const elapsedSec = Math.max(0, (Date.now() - state.questionStartedAt) / 1000);
    const isFirstTry = state.attemptsOnCurrent === 0;

    let basePts = state.difficulty === 'beginner' ? 180 : 260;
    if (state.answerStyle === 'choice') basePts = Math.round(basePts * 0.72);
    if (item.isSpy) basePts += 60;
    if (!isFirstTry) basePts = Math.round(basePts * 0.55);

    const speedBonus = isFirstTry ? Math.max(0, Math.round(110 - elapsedSec * 6)) : 0;
    const noHintBonus = !state.hintUsed ? 50 : 0;

    if (isFirstTry) {
      state.combo += 1;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
    } else {
      state.combo = 0;
    }

    const mult = getComboMultiplier(state.combo);
    const gained = Math.round((basePts + speedBonus + noHintBonus) * mult);
    state.score += gained;
    state.correctCount += 1;
    state.locked = true;

    root.classList.toggle('is-hot', state.combo >= 3);

    state.history.push({
      item,
      isCorrect: true,
      attempts: state.attemptsOnCurrent + 1,
      hintUsed: state.hintUsed,
      userAnswer: usedAnswer,
    });

    state.feedback = {
      type: 'ok',
      text: `🔓 解読成功！ ${item.word}（${item.meaning}） +${gained}点${state.combo >= 2 ? ` 🔥${state.combo}連続` : ''}`,
    };

    playSfx('correct');
    render();
    triggerConsoleFlash('ok');

    if (!isMuted() && !item.isSpy) {
      try { ctx.sound?.speak?.(item.word, 'en-US'); } catch (_) {}
    }

    nextQuestionTimerId = setTimeout(() => {
      if (destroyed) return;
      if (state.qIndex + 1 < TOTAL_QUESTIONS) {
        loadQuestion(state.qIndex + 1);
      } else {
        finishChallenge();
      }
    }, 1250);
  }

  function recordMissAndAdvance(item, usedAnswer) {
    state.combo = 0;
    state.locked = true;
    root.classList.remove('is-hot');

    state.history.push({
      item,
      isCorrect: false,
      attempts: state.attemptsOnCurrent,
      hintUsed: state.hintUsed,
      userAnswer: usedAnswer,
    });

    state.feedback = {
      type: 'ng',
      text: `❌ 残念！正解は「${item.word}」（${item.meaning}）でした`,
    };

    playSfx('wrong');
    render();
    triggerConsoleFlash('ng');

    nextQuestionTimerId = setTimeout(() => {
      if (destroyed) return;
      if (state.qIndex + 1 < TOTAL_QUESTIONS) {
        loadQuestion(state.qIndex + 1);
      } else {
        finishChallenge();
      }
    }, 1500);
  }

  function submitTypedAnswer() {
    if (destroyed || state.screen !== 'playing' || state.locked || !state.currentItem) return;
    const item = state.currentItem;
    const guess = state.typed.trim().toUpperCase();
    if (!guess) return;

    if (guess === item.word) {
      awardCorrect(item, guess);
      return;
    }

    state.attemptsOnCurrent += 1;
    state.combo = 0;
    root.classList.remove('is-hot');
    playSfx('wrong');

    if (state.attemptsOnCurrent >= 2) {
      // 2回不正解で正解を見せて次へ（テンポ重視）
      recordMissAndAdvance(item, guess);
    } else {
      state.hintUsed = true;
      state.showHint = true;
      state.typed = '';
      state.feedback = {
        type: 'ng',
        text: `「${guess}」はちがうみたい！符号ヒントを開いたよ。もう1回挑戦！`,
      };
      render();
      triggerConsoleFlash('ng');
    }
  }

  function handleChoiceAnswer(idx) {
    if (destroyed || state.screen !== 'playing' || state.locked || !state.currentItem) return;
    const chosen = state.choices[idx];
    if (!chosen) return;

    if (idx === state.correctChoiceIdx) {
      awardCorrect(state.currentItem, chosen.word);
    } else {
      state.attemptsOnCurrent = 1;
      recordMissAndAdvance(state.currentItem, chosen.word);
    }
  }

  function finishChallenge() {
    if (destroyed) return;
    clearTimers();
    stopCw();
    state.screen = 'result';
    root.classList.remove('is-hot');

    try {
      state.lastSubmit = ctx.score?.submit?.(meta.id, state.score) || null;
    } catch (_) {
      state.lastSubmit = null;
    }

    const rank = calcRank(state.score, state.correctCount);
    playSfx(rank === 'S' || rank === 'A' ? 'fanfare' : 'win');
    render();
  }

  function appendCharToTyped(ch) {
    if (destroyed || state.screen !== 'playing' || state.locked || !state.currentItem) return;
    const maxLen = state.currentItem.word.length;
    if (state.typed.length >= maxLen) return;
    playSfx('click');
    state.typed += ch;
    state.feedback = null;
    render();
  }

  function backspaceTyped() {
    if (destroyed || state.screen !== 'playing' || state.locked) return;
    if (!state.typed) return;
    playSfx('click');
    state.typed = state.typed.slice(0, -1);
    render();
  }

  // DOM setup
  container.innerHTML = '';
  const styleEl = document.createElement('style');
  styleEl.id = STYLE_ID;
  styleEl.textContent = STYLES;
  container.appendChild(styleEl);

  const root = document.createElement('div');
  root.className = `mwd-root input-${state.inputMode}`;
  root.innerHTML = `<div class="mwd-bg-pattern"></div><div class="mwd-wrap"></div>`;
  container.appendChild(root);

  const wrap = root.querySelector('.mwd-wrap');

  const unsubInput = ctx.input?.onModeChange?.((mode) => {
    state.inputMode = mode;
    root.classList.toggle('input-touch', mode === 'touch');
    root.classList.toggle('input-keyboard', mode === 'keyboard');
  });

  function renderTopBar() {
    const seasonInfo = ctx.score?.getSeasonInfo?.() || { label: '今月シーズン', daysLeft: 0 };
    const best = ctx.score?.getBest?.(meta.id) || 0;
    const muteIcon = isMuted() ? '🔇' : '🔊';

    return `
      <div class="mwd-topbar">
        <div class="mwd-topbar-left">
          ${state.screen === 'playing'
            ? `<button class="mwd-btn-pill" data-action="abort-to-title" type="button">⬅️ タイトルへ</button>`
            : `<button class="mwd-btn-pill" data-action="exit-portal" type="button">🏠 もどる</button>`
          }
          <span class="mwd-badge-season">🗓️ ${escapeHtml(seasonInfo.label)}</span>
          <span class="mwd-badge-best">🏆 BEST ${best.toLocaleString()}</span>
        </div>
        <div class="mwd-topbar-right">
          ${state.screen === 'playing' ? `
            <button class="mwd-btn-pill" data-action="toggle-style" type="button">
              ${state.answerStyle === 'type' ? '⌨️ タイプ解読中' : '🃏 4択モード中'}
            </button>
          ` : ''}
          <button class="mwd-btn-pill" data-action="toggle-mute" type="button">${muteIcon} 音</button>
        </div>
      </div>
    `;
  }

  function renderTabs() {
    if (state.screen === 'playing') return '';
    return `
      <div class="mwd-tabs" role="tablist">
        <button class="mwd-tab-btn ${state.tab === 'challenge' ? 'is-active' : ''}" data-action="tab-challenge" type="button">
          🔍 暗号解読チャレンジ
        </button>
        <button class="mwd-tab-btn ${state.tab === 'maker' ? 'is-active' : ''}" data-action="tab-maker" type="button">
          🕵️ 秘密の暗号メーカー
        </button>
      </div>
    `;
  }

  function renderTitleScreen() {
    return `
      <div class="mwd-card">
        <div class="mwd-hero">
          <div class="mwd-hero-icon" aria-hidden="true">🔐</div>
          <div>
            <h1 class="mwd-hero-title">モールス英単語デコーダー</h1>
            <p class="mwd-hero-sub">700Hzの「ト・ツー」を聴いて短い英単語の秘密暗号を解読しよう！（全${TOTAL_QUESTIONS}問）</p>
          </div>
        </div>

        <div class="mwd-section-label">📚 難易度えらび</div>
        <div class="mwd-diff-grid">
          <button class="mwd-diff-card ${state.difficulty === 'beginner' ? 'is-selected' : ''}" data-action="set-diff" data-diff="beginner" type="button">
            <div class="mwd-diff-title">
              <span>🌱 初級（3文字英単語）</span>
              <span class="mwd-diff-badge">24語</span>
            </div>
            <div class="mwd-diff-desc">CAT, DOG, SUN, SOS, KEY など身近な3文字英単語！</div>
          </button>
          <button class="mwd-diff-card ${state.difficulty === 'intermediate' ? 'is-selected' : ''}" data-action="set-diff" data-diff="intermediate" type="button">
            <div class="mwd-diff-title">
              <span>🚀 中級（4〜5文字英単語）</span>
              <span class="mwd-diff-badge">24語</span>
            </div>
            <div class="mwd-diff-desc">GAME, HERO, CODE, MUSIC, ROBOT など手ごたえ抜群！</div>
          </button>
        </div>

        <div class="mwd-options-row">
          <div>
            <div class="mwd-section-label">🕵️ オプション暗号</div>
            <button class="mwd-toggle-btn ${state.includeDigits ? 'is-on' : ''}" data-action="toggle-digits" type="button" style="width:100%;">
              <span>🔢 数字まじり暗号</span>
              <span class="mwd-switch-pill">${state.includeDigits ? 'ON' : 'OFF'}</span>
            </button>
          </div>
          <div>
            <div class="mwd-section-label">🎮 回答スタイル</div>
            <div class="mwd-seg-group">
              <button class="mwd-seg-btn ${state.answerStyle === 'type' ? 'is-active' : ''}" data-action="set-style" data-style="type" type="button">⌨️ タイプ解読</button>
              <button class="mwd-seg-btn ${state.answerStyle === 'choice' ? 'is-active' : ''}" data-action="set-style" data-style="choice" type="button">🃏 4択モード</button>
            </div>
          </div>
        </div>

        <div class="mwd-section-label">📡 CW送信スピード（文字間は初心者向けにゆったり長め）</div>
        <div class="mwd-wpm-row">
          ${WPM_OPTIONS.map((opt) => `
            <button class="mwd-wpm-btn ${state.wpm === opt.wpm ? 'is-active' : ''}" data-action="set-wpm" data-wpm="${opt.wpm}" type="button">
              <span>${opt.label}</span>
              <span class="sub">${opt.desc}</span>
            </button>
          `).join('')}
        </div>

        <button class="mwd-start-btn" data-action="start-challenge" type="button">
          🔓 ${TOTAL_QUESTIONS}問 解読ミッション開始！
        </button>
      </div>
    `;
  }

  function renderCompactKeyboard(includeDigits, forMaker = false) {
    const actionPrefix = forMaker ? 'maker-key' : 'type-key';
    const backAction = forMaker ? 'maker-back' : 'type-back';
    return `
      <div class="mwd-kb">
        ${includeDigits ? `
          <div class="mwd-kb-row cols-10">
            ${KEYBOARD_DIGIT_ROW.map((d) => `
              <button class="mwd-key is-digit" data-action="${actionPrefix}" data-key="${d}" type="button">${d}</button>
            `).join('')}
          </div>
        ` : ''}
        <div class="mwd-kb-row cols-10">
          ${KEYBOARD_ALPHA_ROWS[0].map((k) => `
            <button class="mwd-key" data-action="${actionPrefix}" data-key="${k}" type="button">${k}</button>
          `).join('')}
        </div>
        <div class="mwd-kb-row cols-9">
          ${KEYBOARD_ALPHA_ROWS[1].map((k) => `
            <button class="mwd-key" data-action="${actionPrefix}" data-key="${k}" type="button">${k}</button>
          `).join('')}
        </div>
        <div class="mwd-kb-row cols-8">
          ${KEYBOARD_ALPHA_ROWS[2].map((k) =>
            k === 'BACK'
              ? `<button class="mwd-key is-back" data-action="${backAction}" type="button" aria-label="1文字消す">⌫</button>`
              : `<button class="mwd-key" data-action="${actionPrefix}" data-key="${k}" type="button">${k}</button>`
          ).join('')}
        </div>
        ${!forMaker ? `
          <div class="mwd-kb-actions">
            <button class="mwd-act-btn" data-action="type-clear" type="button">🧹 クリア</button>
            <button class="mwd-act-btn is-hint" data-action="toggle-hint" type="button">
              👀 ${state.showHint ? 'ヒント隠す' : '符号チラ見'}
            </button>
            <button class="mwd-act-btn is-submit" data-action="type-submit" type="button" ${state.typed.length === 0 || state.locked ? 'disabled' : ''}>
              🔓 解読する！
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderPlayingScreen() {
    const item = state.currentItem;
    const wordLen = item.word.length;
    const morseCode = encodeWordToMorse(item.word);

    const slotsHtml = item.word
      .split('')
      .map((_, idx) => {
        const ch = state.typed[idx] || '';
        const isCursor = !state.locked && idx === state.typed.length;
        return `
          <div class="mwd-slot ${ch ? 'is-filled' : ''} ${isCursor ? 'is-cursor' : ''}">
            <span class="mwd-slot-char">${ch ? escapeHtml(ch) : (state.answerStyle === 'choice' ? '？' : '')}</span>
            <span class="mwd-slot-num">${idx + 1}文字目</span>
          </div>
        `;
      })
      .join('');

    return `
      <div class="mwd-hud">
        <div class="mwd-hud-box">
          <div class="mwd-hud-label">ミッション</div>
          <div class="mwd-hud-val">${state.qIndex + 1} / ${TOTAL_QUESTIONS}</div>
        </div>
        <div class="mwd-hud-box">
          <div class="mwd-hud-label">スコア</div>
          <div class="mwd-hud-val is-score">${state.score.toLocaleString()}</div>
        </div>
        <div class="mwd-hud-box">
          <div class="mwd-hud-label">連続コンボ</div>
          <div class="mwd-hud-val is-combo">${state.combo > 0 ? `🔥 ${state.combo}` : '0'}</div>
        </div>
        <div class="mwd-hud-box">
          <div class="mwd-hud-label">速度</div>
          <div class="mwd-hud-val">${state.wpm} WPM</div>
        </div>
      </div>

      <div class="mwd-console">
        <div class="mwd-console-top">
          <div class="mwd-q-tags">
            <span class="mwd-tag is-mode">${state.difficulty === 'beginner' ? '🌱 初級' : '🚀 中級'}・${wordLen}文字</span>
            ${item.isSpy ? `<span class="mwd-tag is-spy">🕵️ 数字まじり暗号</span>` : ''}
          </div>
          <div class="mwd-play-actions">
            ${WPM_OPTIONS.map((opt) => `
              <button class="mwd-btn-pill" data-action="set-wpm-live" data-wpm="${opt.wpm}" type="button"
                style="${state.wpm === opt.wpm ? 'border-color:#8b5cf6;background:#f5f3ff;color:#5b21b6;' : ''}">
                ${opt.wpm}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="mwd-signal-panel">
          <div class="mwd-led-station">
            <div class="mwd-led-lamp" aria-hidden="true"></div>
            <div class="mwd-led-status">
              <div class="mwd-led-title">700Hz CW 受信待機中</div>
              <div class="mwd-led-sub">LEDの光と音に合わせて ${wordLen}文字 を聴き取ろう！</div>
            </div>
          </div>
          <div class="mwd-play-actions">
            <button class="mwd-cw-btn is-primary" data-action="replay-cw" type="button">🔊 再生</button>
            <button class="mwd-cw-btn is-slow" data-action="replay-slow" type="button">🐢 スロー</button>
          </div>
        </div>

        <div class="mwd-slots-wrap" aria-label="${wordLen}文字の暗号スロット">
          ${slotsHtml}
        </div>

        ${state.showHint ? `
          <div class="mwd-hint-box">
            <div class="mwd-hint-dots">${escapeHtml(formatMorseDots(morseCode))}</div>
            <div class="mwd-hint-bars">${renderMorseBarsHtml(morseCode)}</div>
          </div>
        ` : ''}

        ${state.feedback ? `
          <div class="mwd-feedback ${state.feedback.type}">${escapeHtml(state.feedback.text)}</div>
        ` : ''}

        ${state.answerStyle === 'type'
          ? renderCompactKeyboard(state.includeDigits, false)
          : `
            <div class="mwd-choice-grid">
              ${state.choices.map((c, idx) => {
                let cls = '';
                if (state.locked) {
                  if (idx === state.correctChoiceIdx) cls = 'is-correct';
                  else if (state.feedback?.type === 'ng' && state.history[state.history.length - 1]?.userAnswer === c.word) cls = 'is-wrong';
                }
                return `
                  <button class="mwd-choice-btn ${cls}" data-action="pick-choice" data-idx="${idx}" type="button" ${state.locked ? 'disabled' : ''}>
                    <span class="mwd-choice-num">${idx + 1}</span>
                    <span class="mwd-choice-word">${escapeHtml(c.word)}</span>
                    <span class="mwd-choice-sub">${escapeHtml(c.meaning)}</span>
                  </button>
                `;
              }).join('')}
            </div>
            <div style="display:flex;justify-content:center;margin-top:4px;">
              <button class="mwd-act-btn is-hint" style="padding:0 16px;" data-action="toggle-hint" type="button">
                👀 ${state.showHint ? '符号ヒントを隠す' : '符号チラ見ヒント'}
              </button>
            </div>
          `
        }
      </div>
    `;
  }

  function renderMakerScreen() {
    const cleaned = sanitizeCipherInput(state.makerText);
    const morse = encodeWordToMorse(cleaned);
    const dotsText = formatMorseDots(morse);
    const chars = cleaned.split('').filter((ch) => ch === ' ' || MORSE_MAP[ch]);

    return `
      <div class="mwd-card">
        <div class="mwd-hero" style="margin-bottom:12px;">
          <div class="mwd-hero-icon" aria-hidden="true">🕵️</div>
          <div>
            <h2 class="mwd-hero-title">秘密の暗号メーカー</h2>
            <p class="mwd-hero-sub">好きな英単語や数字を入れると、すぐにモールス符号＆700Hz音に変換！友だちに暗号を送ろう</p>
          </div>
        </div>

        <div class="mwd-maker-input-row">
          <input class="mwd-maker-input" type="text" maxlength="16" value="${escapeHtml(state.makerText)}"
            placeholder="A-Z・0-9（例: CODE7）" aria-label="暗号にする文字を入力" />
          <button class="mwd-btn-pill" data-action="maker-clear" type="button">🧹 クリア</button>
        </div>

        <div class="mwd-preset-row">
          <span style="font-size:0.76rem;font-weight:800;color:#64748b;">サンプル：</span>
          ${PRESET_CIPHERS.map((w) => `
            <button class="mwd-preset-chip" data-action="maker-preset" data-word="${w}" type="button">${w}</button>
          `).join('')}
        </div>

        <div class="mwd-signal-panel" style="margin-top:12px;">
          <div class="mwd-led-station">
            <div class="mwd-led-lamp" aria-hidden="true"></div>
            <div class="mwd-led-status">
              <div class="mwd-led-title">700Hz CW 受信待機中</div>
              <div class="mwd-led-sub">文字カードをタップすると1文字ずつ音が聴けるよ！</div>
            </div>
          </div>
          <div class="mwd-play-actions">
            <button class="mwd-cw-btn is-primary" data-action="maker-play" type="button">🔊 再生</button>
            <button class="mwd-cw-btn is-slow" data-action="maker-slow" type="button">🐢 スロー</button>
            <button class="mwd-cw-btn" data-action="maker-stop" type="button">⏹ 停止</button>
          </div>
        </div>

        <div class="mwd-maker-preview">
          ${morse ? `
            <div class="mwd-maker-dots">${escapeHtml(dotsText)}</div>
            <div class="mwd-hint-bars" style="justify-content:flex-start;">${renderMorseBarsHtml(morse)}</div>
            <div class="mwd-maker-cards">
              ${chars.map((ch) => {
                if (ch === ' ') {
                  return `<div style="display:flex;align-items:center;padding:0 6px;font-weight:900;color:#94a3b8;">／</div>`;
                }
                return `
                  <button class="mwd-char-card" data-action="play-single-char" data-ch="${ch}" type="button" title="${ch} の音を聴く">
                    <span class="ch">${ch}</span>
                    <span class="cd">${escapeHtml(formatMorseDots(MORSE_MAP[ch]))}</span>
                    <span class="kn">${escapeHtml(KANA_MAP[ch] || '')}</span>
                  </button>
                `;
              }).join('')}
            </div>
          ` : `<div style="color:#64748b;font-weight:700;font-size:0.88rem;">英字（A〜Z）または数字（0〜9）を入力してね！</div>`}
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
          <button class="mwd-act-btn" data-action="maker-copy-code" type="button" ${!morse ? 'disabled' : ''}>
            📋 符号だけコピー
          </button>
          <button class="mwd-act-btn is-hint" data-action="maker-copy-quiz" type="button" ${!morse ? 'disabled' : ''}>
            📤 暗号クイズとしてコピー
          </button>
        </div>

        <div style="margin-top:10px;">
          ${renderCompactKeyboard(true, true)}
        </div>
      </div>
    `;
  }

  function renderResultScreen() {
    const rank = calcRank(state.score, state.correctCount);
    const accuracy = Math.round((state.correctCount / TOTAL_QUESTIONS) * 100);
    const isNewRecord = Boolean(state.lastSubmit?.isNewRecord);

    return `
      <div class="mwd-card">
        <div class="mwd-result-hero">
          <div class="mwd-rank-badge mwd-rank-${rank}">${rank}</div>
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <h2 class="mwd-hero-title">解読ミッション完了！</h2>
              ${isNewRecord ? `<span class="mwd-badge-best">🎉 NEW RECORD!</span>` : ''}
            </div>
            <p class="mwd-hero-sub">${escapeHtml(RANK_DESCRIPTIONS[rank])}</p>
          </div>
        </div>

        <div class="mwd-stat-grid">
          <div class="mwd-hud-box">
            <div class="mwd-hud-label">最終スコア</div>
            <div class="mwd-hud-val is-score">${state.score.toLocaleString()}</div>
          </div>
          <div class="mwd-hud-box">
            <div class="mwd-hud-label">正答数</div>
            <div class="mwd-hud-val">${state.correctCount} / ${TOTAL_QUESTIONS}</div>
          </div>
          <div class="mwd-hud-box">
            <div class="mwd-hud-label">正答率</div>
            <div class="mwd-hud-val">${accuracy}%</div>
          </div>
          <div class="mwd-hud-box">
            <div class="mwd-hud-label">最大コンボ</div>
            <div class="mwd-hud-val is-combo">${state.maxCombo} 連続</div>
          </div>
        </div>

        <div class="mwd-result-actions">
          <button class="mwd-start-btn" style="margin-top:0;" data-action="retry-challenge" type="button">🔄 もう1回挑戦</button>
          <button class="mwd-act-btn is-hint" data-action="copy-result" type="button">📋 Discord結果コピー</button>
          <button class="mwd-act-btn" data-action="back-title" type="button">⚙️ 設定・暗号メーカーへ</button>
        </div>

        <div class="mwd-section-label" style="margin-top:16px;">📖 今回の暗号復習リスト（タップでCW音・英語発音）</div>
        <div class="mwd-review-list">
          ${state.history.map((h) => {
            const morse = encodeWordToMorse(h.item.word);
            return `
              <div class="mwd-review-item ${h.isCorrect ? 'is-ok' : 'is-ng'}">
                <div class="mwd-review-main">
                  <div class="mwd-review-word">
                    <span>${h.isCorrect ? '✅' : '❌'} ${escapeHtml(h.item.word)}</span>
                    <span style="font-size:0.84rem;color:#475569;">（${escapeHtml(h.item.meaning)}）</span>
                    ${h.item.isSpy ? `<span class="mwd-tag is-spy">スパイ暗号</span>` : ''}
                  </div>
                  <div class="mwd-review-code">${escapeHtml(formatMorseDots(morse))}</div>
                  <div class="mwd-review-hint">${escapeHtml(h.item.hint)}</div>
                </div>
                <div style="display:flex;gap:6px;flex-shrink:0;">
                  <button class="mwd-cw-btn" data-action="play-review-cw" data-word="${escapeHtml(h.item.word)}" type="button">📡 CW</button>
                  <button class="mwd-cw-btn is-slow" data-action="speak-word" data-word="${escapeHtml(h.item.word)}" type="button">🗣️ 発音</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function render() {
    if (destroyed) return;
    let bodyHtml = '';
    if (state.screen === 'playing') {
      bodyHtml = renderPlayingScreen();
    } else if (state.screen === 'result') {
      bodyHtml = renderResultScreen();
    } else if (state.tab === 'maker') {
      bodyHtml = renderMakerScreen();
    } else {
      bodyHtml = renderTitleScreen();
    }

    wrap.innerHTML = `
      ${renderTopBar()}
      ${renderTabs()}
      ${bodyHtml}
    `;
  }

  async function copyTextSafe(text, btn) {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch (_) {}
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (_) {}
    }
    if (btn && btn.isConnected) {
      const orig = btn.textContent;
      btn.textContent = ok ? '✅ コピー完了！' : '⚠️ コピー失敗';
      if (copyTimerId !== null) clearTimeout(copyTimerId);
      copyTimerId = setTimeout(() => {
        if (!destroyed && btn.isConnected) btn.textContent = orig;
      }, 1800);
    }
  }

  async function onRootClick(e) {
    if (destroyed) return;
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;

    switch (action) {
      case 'exit-portal':
        playSfx('click');
        stopCw();
        ctx.onExit?.();
        break;

      case 'abort-to-title':
      case 'back-title':
        clearTimers();
        stopCw();
        playSfx('click');
        state.screen = 'title';
        root.classList.remove('is-hot');
        render();
        break;

      case 'toggle-mute':
        ctx.sound?.toggleMute?.();
        if (isMuted()) stopCw();
        render();
        break;

      case 'tab-challenge':
        stopCw();
        playSfx('click');
        state.tab = 'challenge';
        render();
        break;

      case 'tab-maker':
        stopCw();
        playSfx('click');
        state.tab = 'maker';
        render();
        break;

      case 'set-diff':
        playSfx('click');
        state.difficulty = btn.dataset.diff === 'intermediate' ? 'intermediate' : 'beginner';
        render();
        break;

      case 'toggle-digits':
        playSfx('click');
        state.includeDigits = !state.includeDigits;
        render();
        break;

      case 'set-style':
        playSfx('click');
        state.answerStyle = btn.dataset.style === 'choice' ? 'choice' : 'type';
        render();
        break;

      case 'toggle-style':
        if (state.screen === 'playing' && !state.locked) {
          playSfx('click');
          state.answerStyle = state.answerStyle === 'type' ? 'choice' : 'type';
          state.feedback = null;
          render();
        }
        break;

      case 'set-wpm':
        playSfx('click');
        state.wpm = Number(btn.dataset.wpm) || 15;
        render();
        break;

      case 'set-wpm-live':
        playSfx('click');
        state.wpm = Number(btn.dataset.wpm) || 15;
        render();
        if (state.currentItem) playCwText(state.currentItem.word, false);
        break;

      case 'start-challenge':
      case 'retry-challenge':
        startChallenge();
        break;

      case 'replay-cw':
        if (state.currentItem) playCwText(state.currentItem.word, false);
        break;

      case 'replay-slow':
        if (state.currentItem) playCwText(state.currentItem.word, true);
        break;

      case 'toggle-hint':
        playSfx('click');
        state.showHint = !state.showHint;
        if (state.showHint) state.hintUsed = true;
        render();
        break;

      case 'type-key':
        appendCharToTyped(btn.dataset.key || '');
        break;

      case 'type-back':
        backspaceTyped();
        break;

      case 'type-clear':
        if (!state.locked) {
          playSfx('click');
          state.typed = '';
          render();
        }
        break;

      case 'type-submit':
        submitTypedAnswer();
        break;

      case 'pick-choice':
        handleChoiceAnswer(Number(btn.dataset.idx));
        break;

      case 'maker-preset':
        playSfx('click');
        state.makerText = btn.dataset.word || 'SOS';
        render();
        playCwText(sanitizeCipherInput(state.makerText), false);
        break;

      case 'maker-clear':
        playSfx('click');
        stopCw();
        state.makerText = '';
        render();
        break;

      case 'maker-key':
        if (state.makerText.length < 16) {
          playSfx('click');
          state.makerText = sanitizeCipherInput(state.makerText + (btn.dataset.key || ''));
          render();
        }
        break;

      case 'maker-back':
        if (state.makerText.length > 0) {
          playSfx('click');
          state.makerText = state.makerText.slice(0, -1);
          render();
        }
        break;

      case 'maker-play': {
        const cleaned = sanitizeCipherInput(state.makerText);
        if (cleaned) playCwText(cleaned, false);
        break;
      }

      case 'maker-slow': {
        const cleaned = sanitizeCipherInput(state.makerText);
        if (cleaned) playCwText(cleaned, true);
        break;
      }

      case 'maker-stop':
        playSfx('click');
        stopCw();
        break;

      case 'play-single-char': {
        const ch = btn.dataset.ch;
        if (ch) playCwText(ch, false);
        break;
      }

      case 'maker-copy-code': {
        const cleaned = sanitizeCipherInput(state.makerText);
        const dots = formatMorseDots(encodeWordToMorse(cleaned));
        if (dots) {
          playSfx('click');
          await copyTextSafe(dots, btn);
        }
        break;
      }

      case 'maker-copy-quiz': {
        const cleaned = sanitizeCipherInput(state.makerText);
        const dots = formatMorseDots(encodeWordToMorse(cleaned));
        if (dots) {
          playSfx('click');
          const msg = `🔐 秘密のモールス暗号が届いた！解読できるかな？\n【${cleaned.replace(/ /g, '').length}文字】\n${dots}`;
          await copyTextSafe(msg, btn);
        }
        break;
      }

      case 'play-review-cw':
        if (btn.dataset.word) playCwText(btn.dataset.word, false);
        break;

      case 'speak-word':
        if (btn.dataset.word) {
          try { ctx.sound?.speak?.(btn.dataset.word, 'en-US'); } catch (_) {}
        }
        break;

      case 'copy-result': {
        const rank = calcRank(state.score, state.correctCount);
        const diffLabel = state.difficulty === 'beginner' ? '初級3文字' : '中級4〜5文字';
        const styleLabel = state.answerStyle === 'type' ? 'タイプ解読' : '4択';
        const digitLabel = state.includeDigits ? '＋数字暗号' : '';
        const ok = await ctx.share?.copyResult?.({
          gameTitle: meta.title,
          scoreText: `${state.score.toLocaleString()} pts（${state.correctCount}/${TOTAL_QUESTIONS}問正解・最大${state.maxCombo}コンボ）`,
          rank,
          extra: `${diffLabel}${digitLabel}｜${styleLabel}｜${state.wpm}WPM`,
        });
        const orig = btn.textContent;
        btn.textContent = ok ? '✅ コピー完了！' : '⚠️ コピー失敗';
        if (copyTimerId !== null) clearTimeout(copyTimerId);
        copyTimerId = setTimeout(() => {
          if (!destroyed && btn.isConnected) btn.textContent = orig;
        }, 2000);
        break;
      }

      default:
        break;
    }
  }

  function onRootInput(e) {
    if (destroyed) return;
    if (e.target && e.target.classList.contains('mwd-maker-input')) {
      const sanitized = sanitizeCipherInput(e.target.value);
      state.makerText = sanitized;
      const pos = e.target.selectionStart;
      render();
      const nextInput = wrap.querySelector('.mwd-maker-input');
      if (nextInput) {
        nextInput.focus();
        const safePos = Math.min(sanitized.length, typeof pos === 'number' ? pos : sanitized.length);
        try { nextInput.setSelectionRange(safePos, safePos); } catch (_) {}
      }
    }
  }

  function onKeyDown(e) {
    if (destroyed) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') {
      if (e.key === 'Enter' && state.tab === 'maker') {
        e.preventDefault();
        const cleaned = sanitizeCipherInput(state.makerText);
        if (cleaned) playCwText(cleaned, false);
      }
      return;
    }

    const key = e.key;
    if (state.screen === 'playing') {
      if (key === ' ') {
        e.preventDefault();
        if (state.currentItem) playCwText(state.currentItem.word, e.shiftKey);
        return;
      }
      if (key === 'Tab') {
        e.preventDefault();
        playSfx('click');
        state.showHint = !state.showHint;
        if (state.showHint) state.hintUsed = true;
        render();
        return;
      }
      if (key === 'Escape') {
        e.preventDefault();
        clearTimers();
        stopCw();
        playSfx('click');
        state.screen = 'title';
        root.classList.remove('is-hot');
        render();
        return;
      }

      if (state.answerStyle === 'choice') {
        if (key >= '1' && key <= '4') {
          e.preventDefault();
          handleChoiceAnswer(Number(key) - 1);
        } else if (key === 'r' || key === 'R') {
          e.preventDefault();
          if (state.currentItem) playCwText(state.currentItem.word, false);
        }
      } else {
        if (key === 'Enter') {
          e.preventDefault();
          submitTypedAnswer();
        } else if (key === 'Backspace') {
          e.preventDefault();
          backspaceTyped();
        } else if (/^[a-zA-Z]$/.test(key)) {
          e.preventDefault();
          appendCharToTyped(key.toUpperCase());
        } else if (/^[0-9]$/.test(key) && state.includeDigits) {
          e.preventDefault();
          appendCharToTyped(key);
        }
      }
    } else if (state.screen === 'title' && state.tab === 'challenge') {
      if (key === 'Enter') {
        e.preventDefault();
        startChallenge();
      }
    } else if (state.screen === 'result') {
      if (key === 'Enter') {
        e.preventDefault();
        startChallenge();
      } else if (key === 'Escape') {
        e.preventDefault();
        playSfx('click');
        state.screen = 'title';
        render();
      }
    }
  }

  root.addEventListener('click', onRootClick);
  root.addEventListener('input', onRootInput);
  window.addEventListener('keydown', onKeyDown);

  render();

  return {
    destroy() {
      destroyed = true;
      clearTimers();
      stopCw();
      root.removeEventListener('click', onRootClick);
      root.removeEventListener('input', onRootInput);
      window.removeEventListener('keydown', onKeyDown);
      if (typeof unsubInput === 'function') {
        try { unsubInput(); } catch (_) {}
      }
      if (audioCtx) {
        try { audioCtx.close(); } catch (_) {}
        audioCtx = null;
      }
      container.innerHTML = '';
    },
  };
}
