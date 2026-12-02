/**
 * HackerGames 学習ゲーム
 * 『モールス信号フラッシュバトル』
 *
 * アマチュア無線3級（CW）の受信練習にも使えて中学生もハマる60秒CWバトル
 * - 外部ライブラリ依存なし（Vanilla JS + Scoped CSS）
 * - Web Audio API 700Hz 純サイン波 + 5msアタック/リリース（クリックノイズ完全防止）
 * - 国際モールス符号の標準比率（短点1 : 長点3 : 符号内1 : 文字間3）
 * - WPM速度切替（10 / 15 / 20 WPM）＆ LED光信号シンクロ演出
 * - 3モード（欧文A〜Z / 数字＆アマ無線3級略語 / リスニングCW特訓）
 * - PC（1〜4キー・R再生・Space/Enter・Esc）＆ スマホ/タブレット完全両対応
 * - 間違えた符号の復習リスト（CW再生ボタン・覚え方・意味解説付き）
 * - 月間ハイスコア保存 & Discord結果コピー
 */

export const meta = {
  id: 'morse-battle',
  title: 'モールス信号フラッシュバトル',
  subtitle: 'ト・ツーを聴き分けろ！アマ無線3級対応の60秒CWバトル',
  category: 'study',
  grade: ['all'],
  playTime: 'short',
  tags: ['モールス信号', 'アマチュア無線', 'リスニング', 'クイズ'],
  controls: 'タップ / 1〜4キー・R再生',
  accent: '#f59e0b',
  emoji: '📡',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-morse-battle-styles';
const GAME_DURATION_MS = 60000; // 60秒
const CW_FREQ = 700;            // 700Hz サイン波
const CW_RAMP_SEC = 0.005;      // 5ms アタック・リリースでクリックノイズ防止
const CW_GAIN = 0.24;

const WPM_OPTIONS = [
  { wpm: 10, label: '10 WPM', desc: 'ゆっくり' },
  { wpm: 15, label: '15 WPM', desc: '標準' },
  { wpm: 20, label: '20 WPM', desc: '高速' },
];

/**
 * 欧文 A〜Z（全26文字・国際モールス符号）
 */
const ALPHA_ITEMS = [
  { id: 'A', label: 'A', sub: 'Alfa', code: '.-', kana: 'トツー', group: 'alpha', category: '欧文 A〜Z', tip: '「ア・レー」のリズム。短点1＋長点1の基本形！' },
  { id: 'B', label: 'B', sub: 'Bravo', code: '-...', kana: 'ツートトト', group: 'alpha', category: '欧文 A〜Z', tip: '「ビート・ト・ト」長点のあとに短点3つ。' },
  { id: 'C', label: 'C', sub: 'Charlie', code: '-.-.', kana: 'ツートツート', group: 'alpha', category: '欧文 A〜Z', tip: '「チャー・リ・チャー・リ」長短が交互に2回！' },
  { id: 'D', label: 'D', sub: 'Delta', code: '-..', kana: 'ツートト', group: 'alpha', category: '欧文 A〜Z', tip: '「ド・レ・ミ」の頭が長い感じ。長点1＋短点2。' },
  { id: 'E', label: 'E', sub: 'Echo', code: '.', kana: 'ト', group: 'alpha', category: '欧文 A〜Z', tip: '最短の短点1つだけ！英語で最もよく使う文字。' },
  { id: 'F', label: 'F', sub: 'Foxtrot', code: '..-.', kana: 'トトツート', group: 'alpha', category: '欧文 A〜Z', tip: '短点2のあとに長点、最後に短点1。L(.-..)の逆！' },
  { id: 'G', label: 'G', sub: 'Golf', code: '--.', kana: 'ツーツート', group: 'alpha', category: '欧文 A〜Z', tip: '長点2＋短点1。W(.--)の逆パターン。' },
  { id: 'H', label: 'H', sub: 'Hotel', code: '....', kana: 'トトトト', group: 'alpha', category: '欧文 A〜Z', tip: '短点4連打！S(...)より1つ多い。' },
  { id: 'I', label: 'I', sub: 'India', code: '..', kana: 'トト', group: 'alpha', category: '欧文 A〜Z', tip: '短点2つ。E(.)の2倍でテンポよく！' },
  { id: 'J', label: 'J', sub: 'Juliett', code: '.---', kana: 'トツーツーツー', group: 'alpha', category: '欧文 A〜Z', tip: '短点1のあとに長点3つ。数字1(.----)の1つ手前。' },
  { id: 'K', label: 'K', sub: 'Kilo', code: '-.-', kana: 'ツートツー', group: 'alpha', category: '欧文 A〜Z', tip: '長点・短点・長点のサンドイッチ。無線の「どうぞ」にも使う！' },
  { id: 'L', label: 'L', sub: 'Lima', code: '.-..', kana: 'トツートト', group: 'alpha', category: '欧文 A〜Z', tip: '短点1・長点1・短点2。「ラ・メン・ト・ト」の語呂。' },
  { id: 'M', label: 'M', sub: 'Mike', code: '--', kana: 'ツーツー', group: 'alpha', category: '欧文 A〜Z', tip: '長点2つだけ！どっしり2拍。' },
  { id: 'N', label: 'N', sub: 'November', code: '-.', kana: 'ツート', group: 'alpha', category: '欧文 A〜Z', tip: '長点1＋短点1。A(.-)のちょうど逆！' },
  { id: 'O', label: 'O', sub: 'Oscar', code: '---', kana: 'ツーツーツー', group: 'alpha', category: '欧文 A〜Z', tip: '長点3連打！SOSの真ん中の「O」でおなじみ。' },
  { id: 'P', label: 'P', sub: 'Papa', code: '.--.', kana: 'トツーツート', group: 'alpha', category: '欧文 A〜Z', tip: '短点で長点2つをサンドイッチ！X(-..-)の逆。' },
  { id: 'Q', label: 'Q', sub: 'Quebec', code: '--.-', kana: 'ツーツートツー', group: 'alpha', category: '欧文 A〜Z', tip: '長点2・短点1・長点1。CQ呼び出しの主役！' },
  { id: 'R', label: 'R', sub: 'Romeo', code: '.-.', kana: 'トツート', group: 'alpha', category: '欧文 A〜Z', tip: '短点で長点をはさむ左右対称。K(-.-)の逆！' },
  { id: 'S', label: 'S', sub: 'Sierra', code: '...', kana: 'トトト', group: 'alpha', category: '欧文 A〜Z', tip: '短点3連打！SOSの両端の「S」。' },
  { id: 'T', label: 'T', sub: 'Tango', code: '-', kana: 'ツー', group: 'alpha', category: '欧文 A〜Z', tip: '長点1つだけ！E(.)と対になる基本文字。' },
  { id: 'U', label: 'U', sub: 'Uniform', code: '..-', kana: 'トトツー', group: 'alpha', category: '欧文 A〜Z', tip: '短点2＋長点1。D(-..)の逆パターン。' },
  { id: 'V', label: 'V', sub: 'Victor', code: '...-', kana: 'トトトツー', group: 'alpha', category: '欧文 A〜Z', tip: 'ベートーヴェン「運命」のジャジャジャジャーン！' },
  { id: 'W', label: 'W', sub: 'Whiskey', code: '.--', kana: 'トツーツー', group: 'alpha', category: '欧文 A〜Z', tip: '短点1＋長点2。G(--.)の逆パターン。' },
  { id: 'X', label: 'X', sub: 'X-ray', code: '-..-', kana: 'ツートトツー', group: 'alpha', category: '欧文 A〜Z', tip: '長点で短点2つをはさむ左右対称。P(.--.)の逆！' },
  { id: 'Y', label: 'Y', sub: 'Yankee', code: '-.--', kana: 'ツートツーツー', group: 'alpha', category: '欧文 A〜Z', tip: '長・短・長・長。Q(--.-)の逆パターン！' },
  { id: 'Z', label: 'Z', sub: 'Zulu', code: '--..', kana: 'ツーツートト', group: 'alpha', category: '欧文 A〜Z', tip: '長点2＋短点2のきれいに対称なリズム。' },
];

/**
 * 数字 0〜9（全10数字・規則的な5符号構成）
 */
const DIGIT_ITEMS = [
  { id: '0', label: '0', sub: '数字ゼロ', code: '-----', kana: 'ツーツーツーツーツー', group: 'digit', category: '数字 0〜9', tip: '数字はすべて5符号！0は長点5つ。' },
  { id: '1', label: '1', sub: '数字イチ', code: '.----', kana: 'トツーツーツーツー', group: 'digit', category: '数字 0〜9', tip: '短点1つ＋残り長点4つ。1〜5は頭から短点が増える！' },
  { id: '2', label: '2', sub: '数字ニ', code: '..---', kana: 'トトツーツーツー', group: 'digit', category: '数字 0〜9', tip: '短点2つ＋長点3つ。' },
  { id: '3', label: '3', sub: '数字サン', code: '...--', kana: 'トトトツーツー', group: 'digit', category: '数字 0〜9', tip: '短点3つ＋長点2つ。73の「3」でよく聴く！' },
  { id: '4', label: '4', sub: '数字ヨン', code: '....-', kana: 'トトトトツー', group: 'digit', category: '数字 0〜9', tip: '短点4つ＋長点1つ。V(...-)より短点が1つ多い。' },
  { id: '5', label: '5', sub: '数字ゴ', code: '.....', kana: 'トトトトト', group: 'digit', category: '数字 0〜9', tip: '短点5連打！RST「599」の5で頻出。' },
  { id: '6', label: '6', sub: '数字ロク', code: '-....', kana: 'ツートトトト', group: 'digit', category: '数字 0〜9', tip: '長点1つ＋短点4つ。6〜0は頭から長点が増える！' },
  { id: '7', label: '7', sub: '数字ナナ', code: '--...', kana: 'ツーツートトト', group: 'digit', category: '数字 0〜9', tip: '長点2つ＋短点3つ。73（さようなら）の「7」！' },
  { id: '8', label: '8', sub: '数字ハチ', code: '---..', kana: 'ツーツーツートト', group: 'digit', category: '数字 0〜9', tip: '長点3つ＋短点2つ。88で2回連続！' },
  { id: '9', label: '9', sub: '数字キュウ', code: '----.', kana: 'ツーツーツーツート', group: 'digit', category: '数字 0〜9', tip: '長点4つ＋短点1つ。RST「599」の9で頻出！' },
];

/**
 * アマチュア無線3級 頻出略語・Q符号・結合符号（16語）
 */
const ABBR_ITEMS = [
  { id: 'CQ', label: 'CQ', sub: '各局呼び出し', code: '-.-. --.-', kana: 'ツートツート ／ ツーツートツー', group: 'abbr', category: '3級 頻出略語', tip: '「各局（どなたか応答してください）」交信を始める合図！' },
  { id: 'SOS', label: 'SOS', sub: '遭難信号（結合）', code: '...---...', kana: 'トトトツーツーツートトト', group: 'abbr', category: '3級 頻出略語', tip: '国際遭難信号。文字間を空けず1つの結合符号として打つ！' },
  { id: 'DE', label: 'DE', sub: 'こちらは〜', code: '-.. .', kana: 'ツートト ／ ト', group: 'abbr', category: '3級 頻出略語', tip: '「こちらは〜（from）」。コールサインの前に必ず入る！' },
  { id: 'K', label: 'K', sub: 'どうぞ（応答求む）', code: '-.-', kana: 'ツートツー', group: 'abbr', category: '3級 頻出略語', tip: '「送信終了・どうぞ」。相手に応答をうながす基本符号！' },
  { id: 'AR', label: 'AR', sub: '電文終了（結合）', code: '.-.-.', kana: 'トツートツート', group: 'abbr', category: '3級 頻出略語', tip: 'A+Rを続けて打つ結合符号。メッセージの終わりを示す！' },
  { id: 'TU', label: 'TU', sub: 'ありがとう', code: '- ..-', kana: 'ツー ／ トトツー', group: 'abbr', category: '3級 頻出略語', tip: 'Thank Youの略。コンテストや日常交信で超頻出！' },
  { id: '73', label: '73', sub: 'さようなら・敬具', code: '--... ...--', kana: 'ツーツートトト ／ トトトツーツー', group: 'abbr', category: '3級 頻出略語', tip: '「Best regards（さようなら）」交信の締めのあいさつ！' },
  { id: '88', label: '88', sub: '愛とキスを', code: '---.. ---..', kana: 'ツーツーツートト ×2', group: 'abbr', category: '3級 頻出略語', tip: '「Love and kisses」親しい相手やYL局へのあいさつ。' },
  { id: 'QTH', label: 'QTH', sub: '運用地・住所', code: '--.- - ....', kana: 'ツーツートツー ／ ツー ／ トトトト', group: 'abbr', category: '3級 頻出略語', tip: 'Q符号の定番。「あなたの位置（住所）は？」または「私の位置は〜」。' },
  { id: 'QSL', label: 'QSL', sub: '受信確認・交信証', code: '--.- ... .-..', kana: 'Q ／ S ／ L', group: 'abbr', category: '3級 頻出略語', tip: '「正しく受信しました」または交信記念のQSLカード！' },
  { id: 'RST', label: 'RST', sub: '信号レポート', code: '.-. ... -', kana: 'トツート ／ トトト ／ ツー', group: 'abbr', category: '3級 頻出略語', tip: 'Readability(了解度)・Strength(強度)・Tone(音調)。最高は599！' },
  { id: 'FB', label: 'FB', sub: 'すばらしい・良好', code: '..-. -...', kana: 'トトツート ／ ツートトト', group: 'abbr', category: '3級 頻出略語', tip: 'Fine Businessの略。「いいですね！素晴らしい！」のほめ言葉。' },
  { id: 'OM', label: 'OM', sub: '男性無線家', code: '--- --', kana: 'ツーツーツー ／ ツーツー', group: 'abbr', category: '3級 頻出略語', tip: 'Old Manの略。年齢に関係なく男性アマチュア無線家の敬称！' },
  { id: 'YL', label: 'YL', sub: '女性無線家', code: '-.-- .-..', kana: 'ツートツーツー ／ トツートト', group: 'abbr', category: '3級 頻出略語', tip: 'Young Ladyの略。女性アマチュア無線家の愛称！' },
  { id: 'QRM', label: 'QRM', sub: '混信があります', code: '--.- .-. --', kana: 'Q ／ R ／ M', group: 'abbr', category: '3級 頻出略語', tip: '他の電波による人工的な混信（Man-madeのMと覚えると楽！）。' },
  { id: 'QRT', label: 'QRT', sub: '送信を終了します', code: '--.- .-. -', kana: 'Q ／ R ／ T', group: 'abbr', category: '3級 頻出略語', tip: '「送信を中止・終了します」。無線機の電源を切るときのQ符号。' },
];

const HAM_ITEMS = [...DIGIT_ITEMS, ...ABBR_ITEMS];
const ALL_ITEMS = [...ALPHA_ITEMS, ...DIGIT_ITEMS, ...ABBR_ITEMS];

const MODE_INFO = {
  alpha: {
    name: '欧文 A〜Z バトル',
    short: '欧文 A〜Z',
    bonus: 0,
  },
  ham: {
    name: '数字＆3級略語バトル',
    short: '数字＆3級略語',
    bonus: 15,
  },
  listening: {
    name: 'リスニングCW特訓',
    short: 'リスニングCW',
    bonus: 45,
  },
};

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getComboMultiplier(combo) {
  if (combo >= 15) return 3.0;
  if (combo >= 10) return 2.5;
  if (combo >= 6) return 2.0;
  if (combo >= 3) return 1.5;
  return 1.0;
}

function calcRank(score, accuracy, totalAnswered) {
  if (score >= 2800 || (accuracy >= 92 && totalAnswered >= 15 && score >= 2200)) return 'S';
  if (score >= 1650) return 'A';
  if (score >= 850) return 'B';
  return 'C';
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatMorseText(code) {
  return code
    .replace(/\./g, '・')
    .replace(/-/g, '－')
    .replace(/ /g, '　');
}

function renderMorseBarsHtml(code) {
  const groups = code.split(' ');
  return groups
    .map((grp) => {
      const syms = grp
        .split('')
        .map((ch) =>
          ch === '-'
            ? '<span class="mfb-dah" aria-hidden="true"></span>'
            : '<span class="mfb-dit" aria-hidden="true"></span>'
        )
        .join('');
      return `<span class="mfb-morse-group">${syms}</span>`;
    })
    .join('<span class="mfb-morse-gap" aria-hidden="true"></span>');
}

/**
 * 国際モールス符号のタイムライン生成（短点1 : 長点3 : 符号内1 : 文字間3）
 */
function buildMorseTimeline(code, wpm) {
  const unitSec = 1.2 / wpm;
  const groups = code.trim().split(/\s+/);
  const segments = [];
  let cursor = 0;

  groups.forEach((grp, gIdx) => {
    for (let i = 0; i < grp.length; i++) {
      const ch = grp[i];
      if (ch !== '.' && ch !== '-') continue;
      const isDash = ch === '-';
      const durSec = isDash ? unitSec * 3 : unitSec * 1;
      segments.push({ startSec: cursor, durSec, isDash });
      cursor += durSec;
      if (i < grp.length - 1) {
        cursor += unitSec * 1; // 符号内間隔 = 1
      }
    }
    if (gIdx < groups.length - 1) {
      cursor += unitSec * 3; // 文字間隔 = 3
    }
  });

  return { segments, totalSec: cursor };
}

const STYLES = `
.mfb-root {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 540px;
  background: radial-gradient(circle at 14% 12%, rgba(245, 158, 11, 0.16), transparent 44%),
              radial-gradient(circle at 86% 88%, rgba(14, 165, 233, 0.16), transparent 46%),
              linear-gradient(155deg, #fffbeb 0%, #ffffff 52%, #f0f9ff 100%);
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
.mfb-root *, .mfb-root *::before, .mfb-root *::after {
  box-sizing: border-box;
}
.mfb-grid-bg {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(245, 158, 11, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(14, 165, 233, 0.07) 1px, transparent 1px);
  background-size: 32px 32px;
  pointer-events: none;
  z-index: 0;
}
.mfb-root.is-fever {
  background: radial-gradient(circle at 18% 12%, rgba(245, 158, 11, 0.25), transparent 46%),
              radial-gradient(circle at 84% 84%, rgba(14, 165, 233, 0.22), transparent 48%),
              linear-gradient(155deg, #fef3c7 0%, #ffffff 54%, #e0f2fe 100%);
}
.mfb-root.is-fever::after {
  content: '';
  position: absolute;
  inset: 0;
  border: 3px solid rgba(245, 158, 11, 0.65);
  box-shadow: inset 0 0 28px rgba(245, 158, 11, 0.22), inset 0 0 42px rgba(14, 165, 233, 0.14);
  pointer-events: none;
  animation: mfb-fever-pulse 0.75s ease-in-out infinite alternate;
  z-index: 1;
}
@keyframes mfb-fever-pulse {
  from { opacity: 0.55; }
  to { opacity: 1; }
}
.mfb-root.flash-correct::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(16, 185, 129, 0.24), transparent 70%);
  pointer-events: none;
  z-index: 30;
  animation: mfb-flash-fade 0.32s ease-out forwards;
}
.mfb-root.flash-wrong::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(239, 68, 68, 0.24), transparent 70%);
  pointer-events: none;
  z-index: 30;
  animation: mfb-flash-fade 0.38s ease-out forwards;
}
@keyframes mfb-flash-fade {
  from { opacity: 1; }
  to { opacity: 0; }
}

.mfb-wrap {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  padding: 14px 16px 24px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

/* Top bar */
.mfb-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.mfb-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 900;
  letter-spacing: 0.03em;
  font-size: 0.96rem;
  color: #b45309;
}
.mfb-top-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.mfb-wpm-group {
  display: inline-flex;
  align-items: center;
  background: #ffffff;
  border: 1.5px solid #fcd34d;
  border-radius: 999px;
  padding: 2px;
  gap: 2px;
  box-shadow: 0 2px 6px rgba(245, 158, 11, 0.12);
}
.mfb-wpm-btn {
  appearance: none;
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 0.74rem;
  font-weight: 800;
  padding: 5px 9px;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.14s, color 0.14s, transform 0.1s;
}
.mfb-wpm-btn:hover {
  color: #b45309;
}
.mfb-wpm-btn.active {
  background: linear-gradient(90deg, #f59e0b, #fbbf24);
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(245, 158, 11, 0.3);
}
.mfb-pill-btn {
  appearance: none;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 999px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
  transition: transform 0.12s, border-color 0.15s, background 0.15s;
}
.mfb-pill-btn:hover {
  border-color: #f59e0b;
  color: #b45309;
}
.mfb-pill-btn:active {
  transform: scale(0.95);
}
.mfb-pill-btn.danger {
  border-color: #fecaca;
  background: #fef2f2;
  color: #dc2626;
}

/* Title Screen */
.mfb-title-card {
  margin: auto 0;
  background: #ffffff;
  border: 2px solid #fde68a;
  border-radius: 24px;
  padding: 24px 20px;
  box-shadow: 0 14px 36px rgba(245, 158, 11, 0.13);
  text-align: center;
}
.mfb-badge-row {
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.mfb-badge {
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  padding: 4px 12px;
  border-radius: 999px;
  background: #fef3c7;
  border: 1px solid #fcd34d;
  color: #b45309;
}
.mfb-badge.sky {
  background: #e0f2fe;
  border-color: #7dd3fc;
  color: #0369a1;
}
.mfb-title {
  margin: 0 0 6px;
  font-size: clamp(1.5rem, 4.4vw, 2.2rem);
  font-weight: 900;
  letter-spacing: 0.02em;
  background: linear-gradient(90deg, #d97706, #f59e0b 50%, #0284c7);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.mfb-subtitle {
  margin: 0 0 14px;
  font-size: 0.92rem;
  font-weight: 600;
  color: #475569;
}
.mfb-best-banner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 16px;
  border-radius: 12px;
  background: #fef9c3;
  border: 1.5px solid #fde047;
  color: #a16207;
  font-size: 0.86rem;
  font-weight: 800;
  margin-bottom: 16px;
}

/* Title WPM selector */
.mfb-wpm-panel {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 16px;
  padding: 10px 14px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}
.mfb-wpm-panel-label {
  font-size: 0.82rem;
  font-weight: 800;
  color: #334155;
}
.mfb-wpm-cards {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}
.mfb-wpm-card {
  appearance: none;
  border: 1.5px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  border-radius: 12px;
  padding: 7px 13px;
  font-size: 0.8rem;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.12s, border-color 0.15s, background 0.15s, box-shadow 0.15s;
}
.mfb-wpm-card:hover {
  border-color: #f59e0b;
  color: #b45309;
}
.mfb-wpm-card.active {
  border-color: #f59e0b;
  background: #fef3c7;
  color: #92400e;
  box-shadow: 0 3px 10px rgba(245, 158, 11, 0.22);
}
.mfb-test-cw-btn {
  appearance: none;
  border: 1.5px solid #38bdf8;
  background: #e0f2fe;
  color: #0369a1;
  border-radius: 999px;
  padding: 6px 12px;
  font-size: 0.78rem;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.12s, background 0.14s;
}
.mfb-test-cw-btn:hover { background: #bae6fd; }
.mfb-test-cw-btn:active { transform: scale(0.95); }

/* 3 Mode Grid */
.mfb-mode-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 11px;
  margin-bottom: 16px;
}
@media (max-width: 640px) {
  .mfb-mode-grid {
    grid-template-columns: 1fr;
  }
}
.mfb-mode-btn {
  appearance: none;
  text-align: left;
  padding: 15px 14px;
  border-radius: 18px;
  border: 2px solid #fbbf24;
  background: linear-gradient(145deg, #fffbeb, #fef3c7);
  color: #0f172a;
  cursor: pointer;
  transition: transform 0.14s, box-shadow 0.16s, border-color 0.16s;
  display: flex;
  flex-direction: column;
  gap: 6px;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.12);
}
.mfb-mode-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 22px rgba(245, 158, 11, 0.24);
  border-color: #d97706;
}
.mfb-mode-btn:active {
  transform: scale(0.98);
}
.mfb-mode-btn.ham {
  border-color: #38bdf8;
  background: linear-gradient(145deg, #f0f9ff, #e0f2fe);
  box-shadow: 0 4px 12px rgba(14, 165, 233, 0.12);
}
.mfb-mode-btn.ham:hover {
  border-color: #0284c7;
  box-shadow: 0 10px 22px rgba(14, 165, 233, 0.24);
}
.mfb-mode-btn.listening {
  border-color: #34d399;
  background: linear-gradient(145deg, #ecfdf5, #d1fae5);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.12);
}
.mfb-mode-btn.listening:hover {
  border-color: #059669;
  box-shadow: 0 10px 22px rgba(16, 185, 129, 0.24);
}
.mfb-mode-title {
  font-size: 0.98rem;
  font-weight: 900;
  color: #b45309;
  display: flex;
  align-items: center;
  gap: 6px;
}
.mfb-mode-btn.ham .mfb-mode-title { color: #0369a1; }
.mfb-mode-btn.listening .mfb-mode-title { color: #047857; }
.mfb-mode-desc {
  font-size: 0.79rem;
  color: #334155;
  font-weight: 600;
  line-height: 1.45;
}
.mfb-mode-tag {
  align-self: flex-start;
  margin-top: auto;
  font-size: 0.7rem;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.8);
  color: #475569;
}

.mfb-controls-hint {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 0.78rem;
  font-weight: 600;
  color: #475569;
  margin-top: 4px;
}
.mfb-kbd {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 6px;
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  color: #0f172a;
  font-weight: 800;
  font-size: 0.74rem;
}

/* HUD during Play */
.mfb-hud {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.mfb-stat-box {
  background: #ffffff;
  border: 1.5px solid #fde68a;
  border-radius: 14px;
  padding: 8px 12px;
  box-shadow: 0 2px 8px rgba(245, 158, 11, 0.09);
}
.mfb-stat-label {
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  color: #64748b;
  font-weight: 800;
}
.mfb-stat-val {
  font-size: 1.28rem;
  font-weight: 900;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}
.mfb-stat-val.score {
  color: #d97706;
}
.mfb-timer-box {
  text-align: center;
  min-width: 96px;
  background: #ffffff;
  border: 2px solid #0ea5e9;
  border-radius: 16px;
  padding: 6px 14px;
  box-shadow: 0 3px 10px rgba(14, 165, 233, 0.15);
}
.mfb-timer-box.urgent {
  border-color: #ef4444;
  background: #fef2f2;
  box-shadow: 0 4px 14px rgba(239, 68, 68, 0.28);
  animation: mfb-urgent-pulse 0.5s ease-in-out infinite alternate;
}
@keyframes mfb-urgent-pulse {
  from { transform: scale(1); }
  to { transform: scale(1.05); }
}
.mfb-timer-num {
  font-size: 1.52rem;
  font-weight: 900;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}
.mfb-timer-box.urgent .mfb-timer-num {
  color: #dc2626;
}
.mfb-combo-box {
  text-align: right;
}
.mfb-combo-val {
  color: #0284c7;
}
.mfb-combo-val.fever {
  color: #d97706;
}

.mfb-timebar-wrap {
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
  margin-bottom: 12px;
}
.mfb-timebar-fill {
  height: 100%;
  width: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #f59e0b, #0ea5e9);
  transition: width 0.08s linear;
}
.mfb-timebar-fill.urgent {
  background: linear-gradient(90deg, #ef4444, #f97316);
}

/* Radio Transceiver Stage */
.mfb-stage {
  position: relative;
  background: #ffffff;
  border: 2px solid #fcd34d;
  border-radius: 22px;
  padding: 16px 18px 18px;
  text-align: center;
  margin-bottom: 14px;
  box-shadow: 0 10px 26px rgba(245, 158, 11, 0.12);
  overflow: hidden;
}
.mfb-stage.shake {
  animation: mfb-shake 0.36s cubic-bezier(.36,.07,.19,.97) both;
  border-color: #ef4444;
}
@keyframes mfb-shake {
  10%, 90% { transform: translateX(-4px); }
  20%, 80% { transform: translateX(6px); }
  30%, 50%, 70% { transform: translateX(-8px); }
  40%, 60% { transform: translateX(8px); }
}

.mfb-fever-tag {
  display: inline-block;
  padding: 3px 14px;
  border-radius: 999px;
  background: linear-gradient(90deg, #f59e0b, #0ea5e9);
  color: #ffffff;
  font-size: 0.74rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  margin-bottom: 8px;
  animation: mfb-pop 0.25s ease-out;
}
.mfb-q-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.mfb-q-left {
  display: flex;
  align-items: center;
  gap: 8px;
}
.mfb-cat-tag {
  font-size: 0.74rem;
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 999px;
  background: #e0f2fe;
  border: 1.5px solid #7dd3fc;
  color: #0369a1;
}
.mfb-cat-tag.amber {
  background: #fef3c7;
  border-color: #fcd34d;
  color: #b45309;
}
.mfb-q-num {
  font-size: 0.78rem;
  color: #64748b;
  font-weight: 800;
}

/* LED Lamp Indicator */
.mfb-led-wrap {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 11px;
  border-radius: 999px;
  background: #f8fafc;
  border: 1.5px solid #cbd5e1;
  font-size: 0.72rem;
  font-weight: 800;
  color: #475569;
  transition: border-color 0.06s, background 0.06s;
}
.mfb-led-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #cbd5e1;
  border: 2px solid #94a3b8;
  transition: background 0.04s, box-shadow 0.04s, transform 0.04s;
}
.mfb-led-wrap.is-on {
  border-color: #f59e0b;
  background: #fffbeb;
  color: #b45309;
}
.mfb-led-wrap.is-on .mfb-led-dot {
  background: #f59e0b;
  border-color: #fbbf24;
  box-shadow: 0 0 12px rgba(245, 158, 11, 0.9), 0 0 22px rgba(245, 158, 11, 0.5);
  transform: scale(1.16);
}
.mfb-led-wrap.is-on.is-dash {
  border-color: #0ea5e9;
  background: #f0f9ff;
  color: #0369a1;
}
.mfb-led-wrap.is-on.is-dash .mfb-led-dot {
  background: #0ea5e9;
  border-color: #38bdf8;
  box-shadow: 0 0 12px rgba(14, 165, 233, 0.95), 0 0 24px rgba(14, 165, 233, 0.55);
}

/* LCD Morse Display */
.mfb-lcd {
  background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
  border: 2px solid #cbd5e1;
  border-radius: 16px;
  padding: 16px 14px;
  margin-bottom: 12px;
  min-height: 92px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: border-color 0.08s, box-shadow 0.08s;
}
.mfb-lcd.is-tx {
  border-color: #f59e0b;
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.16);
}
.mfb-morse-bars {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
}
.mfb-morse-group {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 8px;
  border-radius: 10px;
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
}
.mfb-morse-gap {
  width: 8px;
  display: inline-block;
}
.mfb-dit {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f59e0b, #fbbf24);
  box-shadow: 0 2px 5px rgba(245, 158, 11, 0.35);
}
.mfb-dah {
  width: 44px;
  height: 16px;
  border-radius: 8px;
  background: linear-gradient(135deg, #0284c7, #38bdf8);
  box-shadow: 0 2px 5px rgba(14, 165, 233, 0.35);
}
.mfb-morse-text {
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: #475569;
}

/* Big LED Lamp for Listening Mode */
.mfb-listen-beacon {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
}
.mfb-big-led {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: #e2e8f0;
  border: 3px solid #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  transition: background 0.04s, box-shadow 0.04s, transform 0.04s, border-color 0.04s;
}
.mfb-big-led.is-on {
  background: #f59e0b;
  border-color: #fde68a;
  box-shadow: 0 0 20px rgba(245, 158, 11, 0.85), 0 0 36px rgba(245, 158, 11, 0.45);
  transform: scale(1.1);
}
.mfb-big-led.is-on.is-dash {
  background: #0ea5e9;
  border-color: #bae6fd;
  box-shadow: 0 0 20px rgba(14, 165, 233, 0.85), 0 0 36px rgba(14, 165, 233, 0.45);
}
.mfb-listen-msg {
  font-size: 0.92rem;
  font-weight: 800;
  color: #334155;
  text-align: left;
}
.mfb-listen-sub {
  font-size: 0.76rem;
  font-weight: 600;
  color: #64748b;
  margin-top: 2px;
}

.mfb-replay-btn {
  appearance: none;
  border: 1.5px solid #38bdf8;
  background: #e0f2fe;
  color: #0369a1;
  border-radius: 999px;
  padding: 9px 18px;
  font-size: 0.88rem;
  font-weight: 800;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition: transform 0.12s, background 0.15s, box-shadow 0.15s;
}
.mfb-replay-btn:hover {
  background: #bae6fd;
  box-shadow: 0 4px 12px rgba(14, 165, 233, 0.22);
}
.mfb-replay-btn:active {
  transform: scale(0.95);
}

/* Floating popup & particles */
.mfb-float-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 20;
}
.mfb-popup {
  position: absolute;
  left: 50%;
  top: 44%;
  transform: translate(-50%, -50%);
  font-weight: 900;
  font-size: 1.32rem;
  white-space: nowrap;
  text-shadow: 0 2px 6px rgba(255, 255, 255, 0.95), 0 1px 2px rgba(15, 23, 42, 0.2);
  animation: mfb-float-up 0.75s ease-out forwards;
}
.mfb-popup.good { color: #059669; }
.mfb-popup.fever { color: #d97706; font-size: 1.52rem; }
.mfb-popup.bad { color: #dc2626; }
@keyframes mfb-float-up {
  0% { opacity: 0; transform: translate(-50%, -20%) scale(0.75); }
  20% { opacity: 1; transform: translate(-50%, -55%) scale(1.1); }
  100% { opacity: 0; transform: translate(-50%, -135%) scale(0.95); }
}
.mfb-spark {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  pointer-events: none;
  animation: mfb-spark-fly 0.55s ease-out forwards;
}
@keyframes mfb-spark-fly {
  0% { opacity: 1; transform: translate(0, 0) scale(1); }
  100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.2); }
}

/* 4-Choice Cards */
.mfb-choices {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  flex: 1;
  align-content: start;
}
@media (max-width: 520px) {
  .mfb-choices {
    grid-template-columns: 1fr;
    gap: 10px;
  }
}
.mfb-choice-btn {
  position: relative;
  appearance: none;
  width: 100%;
  min-height: 76px;
  padding: 12px 16px 12px 54px;
  border-radius: 16px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #0f172a;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  transition: transform 0.1s, border-color 0.14s, box-shadow 0.14s, background 0.14s;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
}
.mfb-choice-btn:hover:not(:disabled) {
  border-color: #f59e0b;
  background: #fffbeb;
  box-shadow: 0 6px 16px rgba(245, 158, 11, 0.2);
  transform: translateY(-2px);
}
.mfb-choice-btn:active:not(:disabled) {
  transform: scale(0.97);
}
.mfb-choice-key {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: #fef3c7;
  border: 1.5px solid #fbbf24;
  color: #b45309;
  font-size: 0.86rem;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
}
.mfb-root.input-touch .mfb-choice-key {
  opacity: 0.55;
  border-color: #cbd5e1;
  background: #f1f5f9;
  color: #64748b;
}
.mfb-choice-main {
  font-size: clamp(1.25rem, 3.4vw, 1.55rem);
  font-weight: 900;
  line-height: 1.15;
  color: #0f172a;
}
.mfb-choice-sub {
  font-size: 0.8rem;
  font-weight: 700;
  color: #64748b;
}
.mfb-choice-btn.is-correct {
  border-color: #10b981 !important;
  background: #d1fae5 !important;
  box-shadow: 0 6px 18px rgba(16, 185, 129, 0.25) !important;
}
.mfb-choice-btn.is-correct .mfb-choice-main { color: #065f46; }
.mfb-choice-btn.is-correct .mfb-choice-key {
  background: #10b981;
  border-color: #059669;
  color: #ffffff;
}
.mfb-choice-btn.is-wrong {
  border-color: #ef4444 !important;
  background: #fee2e2 !important;
  box-shadow: 0 6px 18px rgba(239, 68, 68, 0.22) !important;
}
.mfb-choice-btn.is-wrong .mfb-choice-main { color: #991b1b; }
.mfb-choice-btn.is-wrong .mfb-choice-key {
  background: #ef4444;
  border-color: #dc2626;
  color: #ffffff;
}
.mfb-choice-btn.is-dim {
  opacity: 0.5;
}

/* Result Screen */
.mfb-result-card {
  background: #ffffff;
  border: 2px solid #fde68a;
  border-radius: 24px;
  padding: 22px 18px;
  box-shadow: 0 14px 38px rgba(245, 158, 11, 0.14);
}
.mfb-result-head {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}
.mfb-rank-badge {
  width: 82px;
  height: 82px;
  border-radius: 22px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-weight: 900;
  border: 2.5px solid currentColor;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.1);
}
.mfb-rank-badge.rank-S { color: #d97706; background: #fef3c7; }
.mfb-rank-badge.rank-A { color: #059669; background: #d1fae5; }
.mfb-rank-badge.rank-B { color: #0284c7; background: #e0f2fe; }
.mfb-rank-badge.rank-C { color: #ea580c; background: #ffedd5; }
.mfb-rank-letter {
  font-size: 2.5rem;
  line-height: 1;
}
.mfb-rank-sub {
  font-size: 0.65rem;
  letter-spacing: 0.12em;
}
.mfb-result-score-wrap {
  text-align: left;
}
.mfb-new-record {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  background: linear-gradient(90deg, #f59e0b, #0ea5e9);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  margin-bottom: 4px;
}
.mfb-result-score {
  font-size: 2.3rem;
  font-weight: 900;
  color: #d97706;
  line-height: 1.1;
}
.mfb-result-best {
  font-size: 0.82rem;
  font-weight: 600;
  color: #475569;
  margin-top: 2px;
}

.mfb-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 18px;
}
.mfb-metric {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  padding: 10px 8px;
  text-align: center;
}
.mfb-metric-k {
  font-size: 0.72rem;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 3px;
}
.mfb-metric-v {
  font-size: 1.12rem;
  font-weight: 900;
  color: #0f172a;
}

.mfb-action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  margin-bottom: 20px;
}
.mfb-btn-primary {
  appearance: none;
  border: none;
  border-radius: 14px;
  padding: 13px 22px;
  font-size: 0.96rem;
  font-weight: 900;
  color: #ffffff;
  background: linear-gradient(90deg, #f59e0b, #0ea5e9);
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(245, 158, 11, 0.28);
  transition: transform 0.12s, filter 0.15s;
}
.mfb-btn-primary:hover { filter: brightness(1.06); transform: translateY(-1px); }
.mfb-btn-primary:active { transform: scale(0.96); }

.mfb-btn-discord {
  appearance: none;
  border: none;
  border-radius: 14px;
  padding: 13px 18px;
  font-size: 0.92rem;
  font-weight: 800;
  color: #ffffff;
  background: #5865f2;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(88, 101, 242, 0.28);
  transition: transform 0.12s, filter 0.15s;
}
.mfb-btn-discord:hover { filter: brightness(1.08); }
.mfb-btn-discord:active { transform: scale(0.96); }

.mfb-btn-sub {
  appearance: none;
  border: 1.5px solid #cbd5e1;
  border-radius: 14px;
  padding: 13px 18px;
  font-size: 0.9rem;
  font-weight: 700;
  color: #334155;
  background: #f8fafc;
  cursor: pointer;
  transition: transform 0.12s, border-color 0.15s, background 0.15s;
}
.mfb-btn-sub:hover { border-color: #f59e0b; background: #fffbeb; color: #b45309; }
.mfb-btn-sub:active { transform: scale(0.96); }

/* Review List */
.mfb-review-box {
  border-top: 1.5px solid #e2e8f0;
  padding-top: 16px;
}
.mfb-review-title {
  font-size: 0.95rem;
  font-weight: 900;
  color: #b45309;
  margin: 0 0 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.mfb-perfect-msg {
  padding: 14px;
  border-radius: 14px;
  background: #d1fae5;
  border: 1.5px solid #34d399;
  color: #065f46;
  font-weight: 800;
  text-align: center;
  font-size: 0.92rem;
}
.mfb-review-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 300px;
  overflow-y: auto;
  padding-right: 4px;
}
.mfb-review-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 13px;
  background: #fffbeb;
  border: 1.5px solid #fde68a;
}
.mfb-review-main {
  min-width: 0;
  flex: 1;
}
.mfb-review-head {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}
.mfb-review-label {
  font-size: 1.08rem;
  font-weight: 900;
  color: #0f172a;
}
.mfb-review-sub {
  font-size: 0.78rem;
  font-weight: 700;
  color: #0369a1;
}
.mfb-review-morse {
  font-size: 0.96rem;
  font-weight: 900;
  letter-spacing: 0.12em;
  color: #d97706;
  margin-top: 2px;
}
.mfb-review-kana {
  font-size: 0.76rem;
  font-weight: 700;
  color: #64748b;
  margin-left: 6px;
  letter-spacing: 0;
}
.mfb-review-tip {
  font-size: 0.78rem;
  font-weight: 600;
  color: #334155;
  margin-top: 3px;
  line-height: 1.4;
}
.mfb-mini-cw {
  appearance: none;
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  border: 1.5px solid #38bdf8;
  background: #e0f2fe;
  color: #0284c7;
  font-size: 1.05rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.12s, background 0.15s;
}
.mfb-mini-cw:hover { background: #bae6fd; }
.mfb-mini-cw:active { transform: scale(0.92); }

@keyframes mfb-pop {
  from { transform: scale(0.8); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
`;

export function mount(container, ctx = {}) {
  let destroyed = false;
  let rafId = null;
  let feedbackTimeoutId = null;
  let flashTimeoutId = null;
  let copyResetTimeoutId = null;

  // Clean Web Audio API CW Scheduler state
  let audioCtx = null;
  let activeNodes = [];
  let ledTimers = [];
  let playToken = 0;

  const state = {
    screen: 'title', // 'title' | 'playing' | 'result'
    mode: 'alpha',   // 'alpha' | 'ham' | 'listening'
    wpm: 15,         // 10 | 15 | 20
    inputMode: ctx.input?.getMode?.() || 'keyboard',

    deck: [],
    currentItem: null,
    choices: [],
    correctIndex: 0,
    questionCount: 0,
    correctCount: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    wrongMap: new Map(),
    locked: false,
    revealCode: false,
    questionStartAt: 0,
    endAt: 0,
    remainingMs: GAME_DURATION_MS,
    lastSubmit: null,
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

  function setLedState(isOn, isDash = false) {
    if (destroyed) return;
    const ledWrap = wrap.querySelector('.mfb-led-wrap');
    const lcd = wrap.querySelector('.mfb-lcd');
    const bigLed = wrap.querySelector('.mfb-big-led');
    if (ledWrap) {
      ledWrap.classList.toggle('is-on', isOn);
      ledWrap.classList.toggle('is-dash', isOn && isDash);
      const label = ledWrap.querySelector('.mfb-led-text');
      if (label) label.textContent = isOn ? (isDash ? 'TX ツー' : 'TX ト') : 'CW LED';
    }
    if (lcd) {
      lcd.classList.toggle('is-tx', isOn);
    }
    if (bigLed) {
      bigLed.classList.toggle('is-on', isOn);
      bigLed.classList.toggle('is-dash', isOn && isDash);
    }
  }

  function stopCw() {
    playToken += 1;
    for (const tid of ledTimers) {
      clearTimeout(tid);
    }
    ledTimers = [];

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
    setLedState(false, false);
  }

  function playMorse(code, wpm = state.wpm, syncLed = true) {
    if (destroyed || !code) return;
    stopCw();
    const myToken = playToken;
    const { segments, totalSec } = buildMorseTimeline(code, wpm);
    if (segments.length === 0) return;

    const leadSec = 0.025;

    // Schedule 700Hz sine wave CW audio if not muted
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
          osc.stop(t1 + 0.01);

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

    // Schedule LED lamp visual flash (runs even when muted)
    if (syncLed) {
      for (const seg of segments) {
        const onMs = Math.max(0, Math.round((leadSec + seg.startSec) * 1000));
        const offMs = Math.max(onMs + 10, Math.round((leadSec + seg.startSec + seg.durSec) * 1000));
        ledTimers.push(setTimeout(() => {
          if (!destroyed && playToken === myToken) setLedState(true, seg.isDash);
        }, onMs));
        ledTimers.push(setTimeout(() => {
          if (!destroyed && playToken === myToken) setLedState(false, false);
        }, offMs));
      }
      const endMs = Math.round((leadSec + totalSec) * 1000) + 40;
      ledTimers.push(setTimeout(() => {
        if (!destroyed && playToken === myToken) setLedState(false, false);
      }, endMs));
    }
  }

  // Root DOM setup
  container.innerHTML = '';
  const styleEl = document.createElement('style');
  styleEl.id = STYLE_ID;
  styleEl.textContent = STYLES;
  container.appendChild(styleEl);

  const root = document.createElement('div');
  root.className = `mfb-root input-${state.inputMode}`;
  root.innerHTML = `<div class="mfb-grid-bg"></div><div class="mfb-wrap"></div>`;
  container.appendChild(root);

  const wrap = root.querySelector('.mfb-wrap');

  const unsubInput = ctx.input?.onModeChange?.((mode) => {
    state.inputMode = mode;
    root.classList.toggle('input-touch', mode === 'touch');
    root.classList.toggle('input-keyboard', mode === 'keyboard');
  });

  function clearTimers() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (feedbackTimeoutId !== null) {
      clearTimeout(feedbackTimeoutId);
      feedbackTimeoutId = null;
    }
    if (flashTimeoutId !== null) {
      clearTimeout(flashTimeoutId);
      flashTimeoutId = null;
    }
    if (copyResetTimeoutId !== null) {
      clearTimeout(copyResetTimeoutId);
      copyResetTimeoutId = null;
    }
  }

  function triggerFlash(type) {
    root.classList.remove('flash-correct', 'flash-wrong');
    void root.offsetWidth;
    root.classList.add(type === 'correct' ? 'flash-correct' : 'flash-wrong');
    if (flashTimeoutId) clearTimeout(flashTimeoutId);
    flashTimeoutId = setTimeout(() => {
      root.classList.remove('flash-correct', 'flash-wrong');
    }, 400);
  }

  function spawnFeedbackFX(text, variant, originEl) {
    const floatLayer = wrap.querySelector('.mfb-float-layer');
    if (!floatLayer) return;

    const pop = document.createElement('div');
    pop.className = `mfb-popup ${variant}`;
    pop.textContent = text;
    floatLayer.appendChild(pop);
    setTimeout(() => pop.remove(), 800);

    if (variant !== 'bad') {
      const colors = variant === 'fever'
        ? ['#f59e0b', '#fbbf24', '#0ea5e9', '#10b981']
        : ['#10b981', '#f59e0b', '#0ea5e9'];
      const count = variant === 'fever' ? 16 : 10;
      const rect = floatLayer.getBoundingClientRect();
      let cx = rect.width * 0.5;
      let cy = rect.height * 0.5;
      if (originEl) {
        const oRect = originEl.getBoundingClientRect();
        cx = oRect.left - rect.left + oRect.width * 0.5;
        cy = oRect.top - rect.top + oRect.height * 0.5;
      }
      for (let i = 0; i < count; i++) {
        const sp = document.createElement('div');
        sp.className = 'mfb-spark';
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const dist = 36 + Math.random() * 58;
        sp.style.left = `${cx}px`;
        sp.style.top = `${cy}px`;
        sp.style.background = colors[i % colors.length];
        sp.style.boxShadow = `0 2px 6px ${colors[i % colors.length]}`;
        sp.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
        sp.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
        floatLayer.appendChild(sp);
        setTimeout(() => sp.remove(), 600);
      }
    }
  }

  function getPoolForMode(mode) {
    if (mode === 'alpha') return ALPHA_ITEMS;
    if (mode === 'ham') return HAM_ITEMS;
    return ALL_ITEMS;
  }

  function nextQuestion() {
    if (destroyed || state.screen !== 'playing') return;
    stopCw();

    const pool = getPoolForMode(state.mode);
    if (state.deck.length === 0) {
      state.deck = shuffle(pool);
    }
    const item = state.deck.pop();
    state.currentItem = item;
    state.questionCount += 1;
    state.locked = false;
    state.revealCode = state.mode !== 'listening';
    state.questionStartAt = performance.now();

    // Pick 3 distractors from the same group (alpha/digit/abbr) for fair & educational choices
    const sameGroup = pool.filter((v) => v.id !== item.id && v.group === item.group);
    const otherGroup = pool.filter((v) => v.id !== item.id && v.group !== item.group);
    const candidates = [...shuffle(sameGroup), ...shuffle(otherGroup)];
    const distractors = [];
    const usedIds = new Set([item.id]);
    for (const cand of candidates) {
      if (distractors.length >= 3) break;
      if (!usedIds.has(cand.id)) {
        usedIds.add(cand.id);
        distractors.push(cand);
      }
    }
    const options = shuffle([item, ...distractors]);
    state.choices = options;
    state.correctIndex = options.findIndex((o) => o.id === item.id);

    renderPlayQuestion();
    playMorse(item.code, state.wpm, true);
  }

  function startGame(mode) {
    clearTimers();
    stopCw();
    state.screen = 'playing';
    state.mode = mode;
    state.deck = shuffle(getPoolForMode(mode));
    state.questionCount = 0;
    state.correctCount = 0;
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.wrongMap = new Map();
    state.locked = false;
    state.lastSubmit = null;
    state.remainingMs = GAME_DURATION_MS;
    state.endAt = performance.now() + GAME_DURATION_MS;

    root.classList.remove('is-fever');
    playSfx('click');
    renderPlayShell();
    nextQuestion();
    tickTimer();
  }

  function tickTimer() {
    if (destroyed || state.screen !== 'playing') return;
    const now = performance.now();
    state.remainingMs = Math.max(0, state.endAt - now);

    const timerNum = wrap.querySelector('.mfb-timer-num');
    const timerBox = wrap.querySelector('.mfb-timer-box');
    const barFill = wrap.querySelector('.mfb-timebar-fill');

    const secText = (state.remainingMs / 1000).toFixed(1);
    const pct = (state.remainingMs / GAME_DURATION_MS) * 100;
    const isUrgent = state.remainingMs <= 10000;

    if (timerNum) timerNum.textContent = secText;
    if (timerBox) timerBox.classList.toggle('urgent', isUrgent);
    if (barFill) {
      barFill.style.width = `${pct}%`;
      barFill.classList.toggle('urgent', isUrgent);
    }

    if (state.remainingMs <= 0) {
      finishGame();
      return;
    }
    rafId = requestAnimationFrame(tickTimer);
  }

  function handleAnswer(idx) {
    if (destroyed || state.screen !== 'playing' || state.locked) return;
    if (idx < 0 || idx >= state.choices.length) return;

    state.locked = true;
    stopCw();

    const isCorrect = idx === state.correctIndex;
    const buttons = wrap.querySelectorAll('.mfb-choice-btn');
    const pickedBtn = buttons[idx];
    const correctBtn = buttons[state.correctIndex];

    buttons.forEach((btn, i) => {
      btn.disabled = true;
      if (i === state.correctIndex) {
        btn.classList.add('is-correct');
      } else if (i === idx && !isCorrect) {
        btn.classList.add('is-wrong');
      } else {
        btn.classList.add('is-dim');
      }
    });

    // Reveal Morse code in listening mode right after answering
    if (state.mode === 'listening' && state.currentItem) {
      state.revealCode = true;
      const lcd = wrap.querySelector('.mfb-lcd');
      if (lcd) {
        lcd.innerHTML = `
          <div class="mfb-morse-bars">${renderMorseBarsHtml(state.currentItem.code)}</div>
          <div class="mfb-morse-text">${escapeHtml(formatMorseText(state.currentItem.code))}（${escapeHtml(state.currentItem.kana)}）</div>
        `;
      }
    }

    if (isCorrect) {
      state.correctCount += 1;
      state.combo += 1;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;

      const mult = getComboMultiplier(state.combo);
      const elapsedSec = (performance.now() - state.questionStartAt) / 1000;
      const speedBonus = Math.max(0, Math.round((4.0 - elapsedSec) * 14));
      const modeBonus = MODE_INFO[state.mode]?.bonus || 0;
      const wpmBonus = state.wpm === 20 ? 20 : state.wpm === 15 ? 10 : 0;
      const gained = Math.round((100 + speedBonus + modeBonus + wpmBonus) * mult);
      state.score += gained;

      const isFever = state.combo >= 10;
      root.classList.toggle('is-fever', isFever);

      if (state.combo === 10 || state.combo === 15) {
        playSfx('powerup');
      } else {
        playSfx('correct');
      }
      triggerFlash('correct');
      const popLabel = isFever
        ? `📡 FEVER +${gained} (x${mult})`
        : state.combo >= 3
          ? `+${gained}  ${state.combo} COMBO!`
          : `+${gained}`;
      spawnFeedbackFX(popLabel, isFever ? 'fever' : 'good', pickedBtn);
      updateHudStats();

      feedbackTimeoutId = setTimeout(() => {
        nextQuestion();
      }, state.mode === 'listening' ? 460 : 280);
    } else {
      state.combo = 0;
      root.classList.remove('is-fever');
      if (state.currentItem && !state.wrongMap.has(state.currentItem.id)) {
        state.wrongMap.set(state.currentItem.id, state.currentItem);
      }

      playSfx('wrong');
      triggerFlash('wrong');
      const stage = wrap.querySelector('.mfb-stage');
      if (stage) {
        stage.classList.remove('shake');
        void stage.offsetWidth;
        stage.classList.add('shake');
      }
      spawnFeedbackFX(`MISS! 正解: ${state.currentItem.label}`, 'bad', correctBtn);
      updateHudStats();

      feedbackTimeoutId = setTimeout(() => {
        nextQuestion();
      }, 820);
    }
  }

  function finishGame() {
    clearTimers();
    stopCw();
    state.screen = 'result';
    root.classList.remove('is-fever');

    const submitRes = ctx.score?.submit?.(meta.id, state.score) || {
      isNewRecord: false,
      best: state.score,
      seasonKey: '',
    };
    state.lastSubmit = submitRes;

    const answered = state.locked ? state.questionCount : Math.max(0, state.questionCount - 1);
    const accuracy = answered > 0 ? Math.round((state.correctCount / answered) * 100) : 0;
    const rank = calcRank(state.score, accuracy, answered);

    if (rank === 'S' || submitRes.isNewRecord) {
      playSfx('fanfare');
    } else {
      playSfx('win');
    }

    renderResult(answered, accuracy, rank);
  }

  function updateHudStats() {
    const scoreEl = wrap.querySelector('.mfb-stat-val.score');
    const comboEl = wrap.querySelector('.mfb-combo-val');
    if (scoreEl) scoreEl.textContent = state.score.toLocaleString();
    if (comboEl) {
      const mult = getComboMultiplier(state.combo);
      comboEl.textContent = `${state.combo} (x${mult.toFixed(1)})`;
      comboEl.classList.toggle('fever', state.combo >= 10);
    }
  }

  function renderTopBar(showAbort = false, showWpmMini = false) {
    const wpmHtml = showWpmMini
      ? `
        <div class="mfb-wpm-group" role="group" aria-label="CW速度切替">
          ${WPM_OPTIONS.map((opt) => `
            <button type="button" class="mfb-wpm-btn ${state.wpm === opt.wpm ? 'active' : ''}" data-wpm="${opt.wpm}">
              ${opt.wpm}W
            </button>
          `).join('')}
        </div>
      `
      : '';

    return `
      <div class="mfb-topbar">
        <div class="mfb-brand">📡 モールス信号フラッシュバトル</div>
        <div class="mfb-top-actions">
          ${wpmHtml}
          ${showAbort
            ? `<button type="button" class="mfb-pill-btn danger" data-action="abort">タイトルへ</button>`
            : `<button type="button" class="mfb-pill-btn" data-action="exit">← 戻る</button>`
          }
        </div>
      </div>
    `;
  }

  function renderTitle() {
    clearTimers();
    stopCw();
    state.screen = 'title';
    root.classList.remove('is-fever');

    const best = ctx.score?.getBest?.(meta.id) || 0;
    const season = ctx.score?.getSeasonInfo?.();
    const seasonText = season ? `${season.label}のベスト` : '今月のハイスコア';

    wrap.innerHTML = `
      ${renderTopBar(false, false)}
      <div class="mfb-title-card">
        <div class="mfb-badge-row">
          <span class="mfb-badge">アマチュア無線3級 CW対応</span>
          <span class="mfb-badge sky">700Hz 本格CW音＆LED光信号</span>
        </div>
        <h1 class="mfb-title">モールス信号フラッシュバトル</h1>
        <p class="mfb-subtitle">ト・ツーを聴き分けろ！60秒の爽快CWトレーニング＆復習つき</p>
        <div class="mfb-best-banner">
          🏆 ${escapeHtml(seasonText)}: <strong>${best.toLocaleString()} pts</strong>
        </div>

        <div class="mfb-wpm-panel">
          <span class="mfb-wpm-panel-label">⏱️ 速度 (WPM):</span>
          <div class="mfb-wpm-cards">
            ${WPM_OPTIONS.map((opt) => `
              <button type="button" class="mfb-wpm-card ${state.wpm === opt.wpm ? 'active' : ''}" data-wpm="${opt.wpm}">
                ${opt.label}（${opt.desc}）
              </button>
            `).join('')}
          </div>
          <button type="button" class="mfb-test-cw-btn" data-action="test-cq">🔊 CQ 試聴</button>
        </div>

        <div class="mfb-mode-grid">
          <button type="button" class="mfb-mode-btn" data-action="start-alpha">
            <div class="mfb-mode-title">🔤 欧文 A〜Z バトル</div>
            <div class="mfb-mode-desc">アルファベット全26文字のモールス符号を60秒で攻略！初心者にもおすすめ。</div>
            <span class="mfb-mode-tag">全26文字・符号表示あり</span>
          </button>
          <button type="button" class="mfb-mode-btn ham" data-action="start-ham">
            <div class="mfb-mode-title">📻 数字＆3級略語バトル</div>
            <div class="mfb-mode-desc">数字0〜9とCQ・SOS・73・QTH・RSTなど3級頻出略語を実践マスター！</div>
            <span class="mfb-mode-tag">数字10＋略語16・+15pt</span>
          </button>
          <button type="button" class="mfb-mode-btn listening" data-action="start-listening">
            <div class="mfb-mode-title">🎧 リスニングCW特訓</div>
            <div class="mfb-mode-desc">「・－」表示を隠してCW音とLEDの光だけで受信！耳を鍛える本格モード。</div>
            <span class="mfb-mode-tag">音＆光のみ・+45ptボーナス</span>
          </button>
        </div>

        <div class="mfb-controls-hint">
          <span>📱 タップで4択回答</span>
          <span>💻 <span class="mfb-kbd">1</span><span class="mfb-kbd">2</span><span class="mfb-kbd">3</span><span class="mfb-kbd">4</span> 爆速回答</span>
          <span>📡 <span class="mfb-kbd">R</span> CWリピート</span>
          <span>⌨️ <span class="mfb-kbd">Space</span> 開始</span>
        </div>
      </div>
    `;
  }

  function renderPlayShell() {
    wrap.innerHTML = `
      ${renderTopBar(true, true)}
      <div class="mfb-hud">
        <div class="mfb-stat-box">
          <div class="mfb-stat-label">SCORE</div>
          <div class="mfb-stat-val score">0</div>
        </div>
        <div class="mfb-timer-box">
          <div class="mfb-stat-label">TIME</div>
          <div class="mfb-timer-num">60.0</div>
        </div>
        <div class="mfb-stat-box mfb-combo-box">
          <div class="mfb-stat-label">COMBO</div>
          <div class="mfb-stat-val mfb-combo-val">0 (x1.0)</div>
        </div>
      </div>
      <div class="mfb-timebar-wrap">
        <div class="mfb-timebar-fill"></div>
      </div>
      <div class="mfb-stage">
        <div class="mfb-float-layer"></div>
        <div class="mfb-stage-inner"></div>
      </div>
      <div class="mfb-choices"></div>
    `;
  }

  function renderPlayQuestion() {
    const stageInner = wrap.querySelector('.mfb-stage-inner');
    const choicesEl = wrap.querySelector('.mfb-choices');
    const item = state.currentItem;
    if (!stageInner || !choicesEl || !item) return;

    const isFever = state.combo >= 10;
    const isListeningHidden = state.mode === 'listening' && !state.revealCode;
    const catClass = item.group === 'abbr' ? 'amber' : '';

    const lcdInner = isListeningHidden
      ? `
        <div class="mfb-listen-beacon">
          <div class="mfb-big-led" aria-hidden="true">📡</div>
          <div class="mfb-listen-msg">
            <div>音とLEDの光で受信せよ！</div>
            <div class="mfb-listen-sub">符号を隠して出題中（ボーナス +45pt）</div>
          </div>
        </div>
      `
      : `
        <div class="mfb-morse-bars">${renderMorseBarsHtml(item.code)}</div>
        <div class="mfb-morse-text">${escapeHtml(formatMorseText(item.code))}</div>
      `;

    stageInner.innerHTML = `
      ${isFever ? `<div class="mfb-fever-tag">📡 FEVER MODE x${getComboMultiplier(state.combo).toFixed(1)} 📡</div>` : ''}
      <div class="mfb-q-meta">
        <div class="mfb-q-left">
          <span class="mfb-cat-tag ${catClass}">${escapeHtml(item.category)}</span>
          <span class="mfb-q-num">Q.${state.questionCount}</span>
        </div>
        <div class="mfb-led-wrap">
          <span class="mfb-led-dot"></span>
          <span class="mfb-led-text">CW LED</span>
        </div>
      </div>
      <div class="mfb-lcd">
        ${lcdInner}
      </div>
      <button type="button" class="mfb-replay-btn" data-action="replay-cw">
        🔊 CWもう1回聴く (R)
      </button>
    `;

    choicesEl.innerHTML = state.choices.map((opt, idx) => `
      <button type="button" class="mfb-choice-btn" data-choice="${idx}">
        <span class="mfb-choice-key">${idx + 1}</span>
        <span class="mfb-choice-main">${escapeHtml(opt.label)}</span>
        <span class="mfb-choice-sub">${escapeHtml(opt.sub)}</span>
      </button>
    `).join('');
  }

  function renderResult(answered, accuracy, rank) {
    const wrongItems = Array.from(state.wrongMap.values());
    const best = state.lastSubmit?.best ?? state.score;
    const isNewRecord = Boolean(state.lastSubmit?.isNewRecord);
    const modeLabel = MODE_INFO[state.mode]?.short || 'CWバトル';

    const reviewHtml = wrongItems.length === 0
      ? `<div class="mfb-perfect-msg">🎉 パーフェクト！今回間違えた符号はありません！</div>`
      : `
        <div class="mfb-review-list">
          ${wrongItems.map((it) => `
            <div class="mfb-review-item">
              <div class="mfb-review-main">
                <div class="mfb-review-head">
                  <span class="mfb-review-label">${escapeHtml(it.label)}</span>
                  <span class="mfb-review-sub">${escapeHtml(it.sub)}</span>
                </div>
                <div class="mfb-review-morse">
                  ${escapeHtml(formatMorseText(it.code))}
                  <span class="mfb-review-kana">（${escapeHtml(it.kana)}）</span>
                </div>
                <div class="mfb-review-tip">💡 ${escapeHtml(it.tip)}</div>
              </div>
              <button type="button" class="mfb-mini-cw" data-cw="${escapeHtml(it.code)}" aria-label="${escapeHtml(it.label)}のCW音を再生">🔊</button>
            </div>
          `).join('')}
        </div>
      `;

    wrap.innerHTML = `
      ${renderTopBar(false, true)}
      <div class="mfb-result-card">
        <div class="mfb-result-head">
          <div class="mfb-rank-badge rank-${rank}">
            <span class="mfb-rank-sub">RANK</span>
            <span class="mfb-rank-letter">${rank}</span>
          </div>
          <div class="mfb-result-score-wrap">
            ${isNewRecord ? `<div class="mfb-new-record">🏆 NEW RECORD!</div>` : ''}
            <div class="mfb-result-score">${state.score.toLocaleString()} <span style="font-size:1rem;color:#64748b">pts</span></div>
            <div class="mfb-result-best">今月ベスト: ${best.toLocaleString()} pts ｜ ${escapeHtml(modeLabel)} (${state.wpm} WPM)</div>
          </div>
        </div>

        <div class="mfb-metrics">
          <div class="mfb-metric">
            <div class="mfb-metric-k">正答率</div>
            <div class="mfb-metric-v">${accuracy}% <span style="font-size:0.76rem;color:#64748b">(${state.correctCount}/${answered})</span></div>
          </div>
          <div class="mfb-metric">
            <div class="mfb-metric-k">最大コンボ</div>
            <div class="mfb-metric-v">${state.maxCombo}</div>
          </div>
          <div class="mfb-metric">
            <div class="mfb-metric-k">復習符号</div>
            <div class="mfb-metric-v">${wrongItems.length}個</div>
          </div>
        </div>

        <div class="mfb-action-row">
          <button type="button" class="mfb-btn-primary" data-action="retry">📡 もう1回挑戦</button>
          <button type="button" class="mfb-btn-discord" data-action="copy-discord" data-rank="${rank}" data-accuracy="${accuracy}" data-answered="${answered}">📋 Discord用結果コピー</button>
          <button type="button" class="mfb-btn-sub" data-action="to-title">モード選択</button>
        </div>

        <div class="mfb-review-box">
          <div class="mfb-review-title">
            <span>📝 間違えた符号の復習リスト</span>
            <span style="font-size:0.76rem;color:#64748b">🔊を押すと700Hz CW再生</span>
          </div>
          ${reviewHtml}
        </div>
      </div>
    `;
  }

  function setWpm(nextWpm) {
    if (![10, 15, 20].includes(nextWpm)) return;
    state.wpm = nextWpm;
    playSfx('click');

    // Update all WPM buttons in current screen
    wrap.querySelectorAll('[data-wpm]').forEach((el) => {
      el.classList.toggle('active', Number(el.getAttribute('data-wpm')) === state.wpm);
    });

    // If currently playing and unlocked, replay current question at new speed
    if (state.screen === 'playing' && !state.locked && state.currentItem) {
      playMorse(state.currentItem.code, state.wpm, true);
    }
  }

  async function onRootClick(e) {
    const btn = e.target.closest('button');
    if (!btn || !root.contains(btn)) return;

    const choiceAttr = btn.getAttribute('data-choice');
    if (choiceAttr !== null) {
      handleAnswer(Number(choiceAttr));
      return;
    }

    const wpmAttr = btn.getAttribute('data-wpm');
    if (wpmAttr !== null) {
      setWpm(Number(wpmAttr));
      return;
    }

    const cwCode = btn.getAttribute('data-cw');
    if (cwCode) {
      playMorse(cwCode, state.wpm, false);
      return;
    }

    const action = btn.getAttribute('data-action');
    switch (action) {
      case 'start-alpha':
        startGame('alpha');
        break;
      case 'start-ham':
        startGame('ham');
        break;
      case 'start-listening':
        startGame('listening');
        break;
      case 'test-cq':
        playMorse('-.-. --.-', state.wpm, false);
        break;
      case 'replay-cw':
        if (state.currentItem) {
          playMorse(state.currentItem.code, state.wpm, true);
        }
        break;
      case 'retry':
        startGame(state.mode);
        break;
      case 'to-title':
      case 'abort':
        playSfx('click');
        renderTitle();
        break;
      case 'exit':
        playSfx('click');
        stopCw();
        ctx.onExit?.();
        break;
      case 'copy-discord': {
        playSfx('click');
        const rank = btn.getAttribute('data-rank') || 'C';
        const accuracy = btn.getAttribute('data-accuracy') || '0';
        const answered = btn.getAttribute('data-answered') || '0';
        const modeLabel = MODE_INFO[state.mode]?.short || 'CWバトル';
        const ok = await ctx.share?.copyResult?.({
          gameTitle: `${meta.title}（${modeLabel} / ${state.wpm}WPM）`,
          scoreText: `${state.score.toLocaleString()} pts`,
          rank: `Rank ${rank}`,
          extra: `正答率 ${accuracy}% (${state.correctCount}/${answered}) / 最大コンボ ${state.maxCombo}`,
        });
        const orig = '📋 Discord用結果コピー';
        btn.textContent = ok !== false ? '✅ コピー完了！' : '⚠️ コピー失敗';
        if (copyResetTimeoutId) clearTimeout(copyResetTimeoutId);
        copyResetTimeoutId = setTimeout(() => {
          if (!destroyed && btn.isConnected) btn.textContent = orig;
        }, 2000);
        break;
      }
      default:
        break;
    }
  }

  function onKeyDown(e) {
    if (destroyed) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const key = e.key;
    if (state.screen === 'playing') {
      if (key >= '1' && key <= '4') {
        e.preventDefault();
        handleAnswer(Number(key) - 1);
      } else if (key === 'r' || key === 'R') {
        e.preventDefault();
        if (state.currentItem) playMorse(state.currentItem.code, state.wpm, true);
      } else if (key === 'Escape') {
        e.preventDefault();
        playSfx('click');
        renderTitle();
      }
    } else if (state.screen === 'title') {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        startGame(state.mode || 'alpha');
      }
    } else if (state.screen === 'result') {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        startGame(state.mode);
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
      clearTimers();
      stopCw();
      root.removeEventListener('click', onRootClick);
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
