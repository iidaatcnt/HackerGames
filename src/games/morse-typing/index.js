/**
 * HackerGames 学習ゲーム
 * 『モールス・タイピング』
 *
 * シンプルな画面と操作で、モールス信号を打ってそのままタイピングできるアプリ
 * - 外部ライブラリ依存なし（Vanilla JS + Scoped CSS `mt-`）
 * - 2つのシンプルモード：
 *   1) 自由タイピング：Spaceキー / 電鍵ボタン（または F・J / 短点・長点ボタン）で自由に文字を打鍵＆リアルタイム変換・音声再生・コピー
 *   2) お題タイピング：入門 / 英単語 / 無線略語 の3コース（5語チャレンジ、ヒントON/OFF、ハイスコア保存）
 * - Web Audio API 700Hz 純サイン波 + 5msアタック/リリース（クリックノイズなし）
 * - 13インチノートPCでも1画面にすっきり収まるミニマル設計
 * - 必要なときだけ開けるコンパクト符号表（合調法つき）
 */

export const meta = {
  id: 'morse-typing',
  title: 'モールス・タイピング',
  subtitle: 'Spaceキーやタップでト・ツーと打って文字をタイプ！自由打鍵＆お題練習',
  category: 'study',
  grade: ['all'],
  playTime: 'short',
  tags: ['モールス信号', 'タイピング', '電鍵', '練習'],
  controls: 'Spaceキー / タップ（F:短点・J:長点も対応）',
  accent: '#0284c7',
  emoji: '⌨️',
  concierge: {
    isStudy: true,
    isAction: false,
    isThinking: true,
    isQuick: true,
  },
};

const STYLE_ID = 'hg-morse-typing-styles';
const CW_FREQ = 700;
const CW_RAMP = 0.005;
const CW_GAIN = 0.22;

const SPEEDS = {
  slow: { id: 'slow', label: 'ゆっくり', wpm: 10, dashMs: 220, charGapMs: 780, wordGapMs: 1750 },
  normal: { id: 'normal', label: 'ふつう', wpm: 15, dashMs: 175, charGapMs: 560, wordGapMs: 1350 },
  fast: { id: 'fast', label: 'はやい', wpm: 20, dashMs: 140, charGapMs: 420, wordGapMs: 1050 },
};

const MORSE_LIST = [
  ['A', '.-', 'アレー'],
  ['B', '-...', 'ボータオシ'],
  ['C', '-.-.', 'チャートルーム'],
  ['D', '-..', 'ドートク'],
  ['E', '.', 'エ'],
  ['F', '..-.', 'フルドーグ'],
  ['G', '--.', 'ゴージョーダ'],
  ['H', '....', 'ハチャメチャ'],
  ['I', '..', 'イシ'],
  ['J', '.---', 'ジエーホーホー'],
  ['K', '-.-', 'ケーシチョー'],
  ['L', '.-..', 'ルロースル'],
  ['M', '--', 'メーデー'],
  ['N', '-.', 'ノート'],
  ['O', '---', 'オーキューホー'],
  ['P', '.--.', 'プレーボール'],
  ['Q', '--.-', 'キューキューシキュー'],
  ['R', '.-.', 'リコーダ'],
  ['S', '...', 'ススメ'],
  ['T', '-', 'ティー'],
  ['U', '..-', 'ウンメー'],
  ['V', '...-', 'ベニスフー'],
  ['W', '.--', 'ワヨーフー'],
  ['X', '-..-', 'エークスレー'],
  ['Y', '-.--', 'ヨーイシュートー'],
  ['Z', '--..', 'ザーザーアメ'],
  ['0', '-----', '長×5'],
  ['1', '.----', '短1＋長4'],
  ['2', '..---', '短2＋長3'],
  ['3', '...--', '短3＋長2'],
  ['4', '....-', '短4＋長1'],
  ['5', '.....', '短×5'],
  ['6', '-....', '長1＋短4'],
  ['7', '--...', '長2＋短3'],
  ['8', '---..', '長3＋短2'],
  ['9', '----.', '長4＋短1'],
];

const CHAR_TO_MORSE = {};
const MORSE_TO_CHAR = {};
const CHAR_TO_GOCHO = {};
for (const [ch, code, gocho] of MORSE_LIST) {
  CHAR_TO_MORSE[ch] = code;
  MORSE_TO_CHAR[code] = ch;
  CHAR_TO_GOCHO[ch] = gocho;
}

const PROMPT_COURSES = {
  basic: {
    id: 'basic',
    label: '入門（2〜3文字）',
    words: [
      { word: 'SOS', meaning: '救難信号' },
      { word: 'HI', meaning: 'やあ！' },
      { word: 'OK', meaning: '了解' },
      { word: 'YES', meaning: 'はい' },
      { word: 'CAT', meaning: 'ねこ' },
      { word: 'DOG', meaning: 'いぬ' },
      { word: 'SUN', meaning: '太陽' },
      { word: 'RUN', meaning: '走る' },
      { word: 'TOP', meaning: '頂上' },
      { word: 'MAP', meaning: '地図' },
      { word: 'KEY', meaning: 'カギ' },
      { word: 'FUN', meaning: '楽しい' },
    ],
  },
  words: {
    id: 'words',
    label: '英単語',
    words: [
      { word: 'HELLO', meaning: 'こんにちは' },
      { word: 'RADIO', meaning: '無線・ラジオ' },
      { word: 'MORSE', meaning: 'モールス' },
      { word: 'CODE', meaning: '暗号・コード' },
      { word: 'GAME', meaning: 'ゲーム' },
      { word: 'STAR', meaning: '星' },
      { word: 'TIME', meaning: '時間' },
      { word: 'WAVE', meaning: '電波・波' },
      { word: 'APPLE', meaning: 'りんご' },
      { word: 'MUSIC', meaning: '音楽' },
      { word: 'DREAM', meaning: '夢' },
      { word: 'WORLD', meaning: '世界' },
    ],
  },
  ham: {
    id: 'ham',
    label: '無線略語',
    words: [
      { word: 'CQ', meaning: '各局呼び出し' },
      { word: '73', meaning: 'さようなら（敬意）' },
      { word: '88', meaning: '愛とキスを' },
      { word: 'TNX', meaning: 'ありがとう' },
      { word: 'QTH', meaning: '運用場所' },
      { word: 'RST', meaning: '信号レポート' },
      { word: 'GM', meaning: 'おはよう' },
      { word: 'GE', meaning: 'こんばんは' },
      { word: 'GN', meaning: 'おやすみ' },
      { word: 'DE', meaning: 'こちらは〜' },
      { word: 'K', meaning: 'どうぞ' },
      { word: 'AR', meaning: '送信終了' },
    ],
  },
};

const PROMPT_COUNT = 5;

function prettyCode(code) {
  return String(code || '').replace(/\./g, '・').replace(/-/g, 'ー');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pickWords(list, count) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .mt-wrap {
      max-width: 780px;
      margin: 0 auto;
      padding: 10px 12px 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Noto Sans JP", sans-serif;
      color: #0f172a;
      user-select: none;
      -webkit-user-select: none;
    }

    .mt-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 18px;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
      padding: 14px 16px;
    }

    /* Top bar */
    .mt-topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 12px;
    }

    .mt-mode-tabs {
      display: inline-flex;
      background: #f1f5f9;
      padding: 3px;
      border-radius: 11px;
      gap: 3px;
    }

    .mt-mode-btn {
      border: none;
      background: transparent;
      color: #475569;
      font-weight: 700;
      font-size: 13px;
      padding: 6px 13px;
      border-radius: 8px;
      cursor: pointer;
      transition: background 0.15s, color 0.15s, box-shadow 0.15s;
    }

    .mt-mode-btn.is-active {
      background: #ffffff;
      color: #0284c7;
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.1);
    }

    .mt-tools {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .mt-speed-group {
      display: inline-flex;
      background: #f1f5f9;
      padding: 2px;
      border-radius: 9px;
      gap: 2px;
    }

    .mt-speed-btn {
      border: none;
      background: transparent;
      color: #64748b;
      font-size: 12px;
      font-weight: 700;
      padding: 5px 9px;
      border-radius: 7px;
      cursor: pointer;
    }

    .mt-speed-btn.is-active {
      background: #0284c7;
      color: #ffffff;
    }

    .mt-icon-btn {
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      font-size: 12px;
      font-weight: 700;
      padding: 5px 10px;
      border-radius: 9px;
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s;
    }

    .mt-icon-btn:hover {
      background: #f8fafc;
      border-color: #94a3b8;
    }

    .mt-icon-btn.is-on {
      background: #e0f2fe;
      border-color: #38bdf8;
      color: #0369a1;
    }

    /* Main display box */
    .mt-display {
      background: #0f172a;
      color: #f8fafc;
      border-radius: 14px;
      padding: 14px 16px;
      margin-bottom: 10px;
      position: relative;
    }

    /* Free typing screen */
    .mt-free-text {
      min-height: 76px;
      max-height: 128px;
      overflow-y: auto;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: 0.12em;
      line-height: 1.35;
      word-break: break-all;
      white-space: pre-wrap;
      color: #f8fafc;
    }

    .mt-free-placeholder {
      color: #64748b;
      font-size: 15px;
      letter-spacing: 0.02em;
      font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif;
      font-weight: 500;
    }

    .mt-cursor {
      display: inline-block;
      width: 2.5px;
      height: 1.05em;
      background: #38bdf8;
      vertical-align: -0.14em;
      margin-left: 2px;
      animation: mt-blink 1s steps(1) infinite;
    }

    @keyframes mt-blink {
      50% { opacity: 0; }
    }

    .mt-free-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-top: 10px;
      padding-top: 8px;
      border-top: 1px solid rgba(148, 163, 184, 0.2);
    }

    .mt-free-actions-left,
    .mt-free-actions-right {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .mt-dark-btn {
      border: 1px solid rgba(148, 163, 184, 0.35);
      background: rgba(30, 41, 59, 0.9);
      color: #e2e8f0;
      font-size: 12px;
      font-weight: 700;
      padding: 5px 10px;
      border-radius: 8px;
      cursor: pointer;
    }

    .mt-dark-btn:hover {
      background: rgba(51, 65, 85, 0.95);
    }

    .mt-dark-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .mt-toast {
      font-size: 12px;
      color: #38bdf8;
      font-weight: 700;
    }

    /* Prompt typing screen */
    .mt-prompt-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
      flex-wrap: wrap;
    }

    .mt-course-pills {
      display: inline-flex;
      gap: 4px;
      flex-wrap: wrap;
    }

    .mt-course-pill {
      border: 1px solid rgba(148, 163, 184, 0.35);
      background: rgba(30, 41, 59, 0.8);
      color: #cbd5e1;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 9px;
      border-radius: 999px;
      cursor: pointer;
    }

    .mt-course-pill.is-active {
      background: #0284c7;
      border-color: #38bdf8;
      color: #ffffff;
    }

    .mt-prompt-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: #94a3b8;
      font-weight: 700;
    }

    .mt-word-row {
      display: flex;
      align-items: baseline;
      justify-content: center;
      gap: 8px;
      margin: 8px 0 6px;
      flex-wrap: wrap;
    }

    .mt-word-char {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 42px;
      height: 52px;
      padding: 0 6px;
      border-radius: 10px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 32px;
      font-weight: 800;
      background: rgba(30, 41, 59, 0.8);
      color: #64748b;
      border: 2px solid transparent;
      transition: transform 0.12s, background 0.12s, color 0.12s;
    }

    .mt-word-char.is-done {
      background: rgba(16, 185, 129, 0.2);
      color: #34d399;
      border-color: rgba(52, 211, 153, 0.45);
    }

    .mt-word-char.is-current {
      background: rgba(14, 165, 233, 0.25);
      color: #ffffff;
      border-color: #38bdf8;
      transform: scale(1.06);
    }

    .mt-word-char.is-wrong {
      background: rgba(239, 68, 68, 0.25);
      border-color: #f87171;
      color: #fecaca;
    }

    .mt-word-sub {
      text-align: center;
      font-size: 13px;
      color: #cbd5e1;
      min-height: 22px;
    }

    .mt-hint-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(56, 189, 248, 0.16);
      border: 1px solid rgba(56, 189, 248, 0.35);
      color: #bae6fd;
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 700;
      margin-left: 6px;
    }

    /* Prompt finish box */
    .mt-finish {
      text-align: center;
      padding: 8px 4px;
    }

    .mt-finish-title {
      font-size: 20px;
      font-weight: 800;
      color: #38bdf8;
      margin-bottom: 6px;
    }

    .mt-finish-stats {
      display: flex;
      justify-content: center;
      gap: 16px;
      flex-wrap: wrap;
      font-size: 14px;
      color: #e2e8f0;
      margin-bottom: 10px;
    }

    .mt-finish-btn {
      border: none;
      background: #0284c7;
      color: #ffffff;
      font-size: 14px;
      font-weight: 800;
      padding: 8px 20px;
      border-radius: 10px;
      cursor: pointer;
    }

    .mt-finish-btn:hover {
      background: #0369a1;
    }

    /* Live Morse Signal Strip */
    .mt-signal-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 9px 14px;
      margin-bottom: 10px;
      min-height: 48px;
    }

    .mt-signal-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .mt-led {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #cbd5e1;
      flex-shrink: 0;
      transition: background 0.05s, box-shadow 0.05s;
    }

    .mt-led.is-lit {
      background: #38bdf8;
      box-shadow: 0 0 12px #38bdf8, 0 0 22px rgba(56, 189, 248, 0.7);
    }

    .mt-live-code {
      font-size: 24px;
      font-weight: 900;
      letter-spacing: 0.14em;
      color: #0f172a;
      min-height: 28px;
    }

    .mt-live-code.is-empty {
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.02em;
      color: #94a3b8;
    }

    .mt-live-preview {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
      font-weight: 800;
      color: #0284c7;
      background: #e0f2fe;
      padding: 3px 10px;
      border-radius: 8px;
      flex-shrink: 0;
    }

    .mt-live-preview.is-unknown {
      color: #dc2626;
      background: #fee2e2;
    }

    .mt-meter-track {
      height: 5px;
      background: #e2e8f0;
      border-radius: 999px;
      overflow: hidden;
      margin-bottom: 10px;
      position: relative;
    }

    .mt-meter-mark {
      position: absolute;
      left: 50%;
      top: 0;
      bottom: 0;
      width: 2px;
      background: rgba(15, 23, 42, 0.25);
      z-index: 2;
    }

    .mt-meter-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #38bdf8, #0284c7);
      transition: width 0.03s linear;
    }

    /* Controls */
    .mt-controls {
      display: grid;
      grid-template-columns: 1fr;
      gap: 8px;
    }

    .mt-key-btn {
      width: 100%;
      height: 82px;
      border: none;
      border-radius: 16px;
      background: linear-gradient(180deg, #0ea5e9 0%, #0284c7 100%);
      color: #ffffff;
      box-shadow: 0 6px 0 #0369a1, 0 10px 20px rgba(2, 132, 199, 0.25);
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      touch-action: manipulation;
      transition: transform 0.04s, box-shadow 0.04s, background 0.08s;
    }

    .mt-key-btn:active,
    .mt-key-btn.is-pressed {
      transform: translateY(5px);
      box-shadow: 0 1px 0 #0369a1, 0 3px 8px rgba(2, 132, 199, 0.25);
      background: linear-gradient(180deg, #38bdf8 0%, #0284c7 100%);
    }

    .mt-key-main {
      font-size: 19px;
      font-weight: 800;
      letter-spacing: 0.04em;
    }

    .mt-key-sub {
      font-size: 12px;
      opacity: 0.92;
      font-weight: 600;
    }

    .mt-sub-keys {
      display: grid;
      grid-template-columns: 1fr 1fr auto;
      gap: 8px;
    }

    .mt-paddle-btn {
      height: 44px;
      border: 1.5px solid #cbd5e1;
      border-radius: 11px;
      background: #ffffff;
      color: #0f172a;
      font-size: 14px;
      font-weight: 800;
      cursor: pointer;
      touch-action: manipulation;
      transition: background 0.08s, transform 0.05s, border-color 0.08s;
    }

    .mt-paddle-btn:hover {
      background: #f8fafc;
      border-color: #94a3b8;
    }

    .mt-paddle-btn:active,
    .mt-paddle-btn.is-pressed {
      background: #e0f2fe;
      border-color: #0284c7;
      transform: translateY(1px);
    }

    .mt-paddle-dot {
      color: #0284c7;
    }

    .mt-paddle-dash {
      color: #d97706;
    }

    /* Cheat Sheet Drawer */
    .mt-sheet {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
    }

    .mt-sheet-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
      gap: 6px;
    }

    .mt-sheet-item {
      border: 1px solid #e2e8f0;
      background: #f8fafc;
      border-radius: 9px;
      padding: 6px 7px;
      text-align: center;
      cursor: pointer;
      transition: background 0.12s, border-color 0.12s;
    }

    .mt-sheet-item:hover {
      background: #e0f2fe;
      border-color: #38bdf8;
    }

    .mt-sheet-ch {
      font-size: 15px;
      font-weight: 800;
      color: #0f172a;
    }

    .mt-sheet-code {
      font-size: 13px;
      font-weight: 800;
      color: #0284c7;
      letter-spacing: 0.06em;
    }

    .mt-sheet-gocho {
      font-size: 10px;
      color: #64748b;
      margin-top: 1px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    @media (max-width: 560px) {
      .mt-card { padding: 12px; }
      .mt-free-text { font-size: 22px; min-height: 64px; }
      .mt-word-char { min-width: 34px; height: 44px; font-size: 24px; }
      .mt-key-btn { height: 74px; }
    }
  `;
  document.head.appendChild(style);
}

export function mount(container, ctx = {}) {
  injectStyles();

  let destroyed = false;
  let audioCtx = null;
  let liveOsc = null;
  let liveGain = null;
  let playbackNodes = [];
  let charTimer = null;
  let wordTimer = null;
  let toastTimer = null;
  let wrongFlashTimer = null;
  let rafId = null;

  const state = {
    mode: 'free', // 'free' | 'prompt'
    speedId: 'normal',
    soundOn: true,
    showSheet: false,
    showHint: true,

    // Live keying
    isKeyDown: false,
    keyDownAt: 0,
    currentCode: '',

    // Free typing state
    typedText: '',
    toast: '',
    isPlayingBack: false,

    // Prompt typing state
    courseId: 'basic',
    words: [],
    wordIdx: 0,
    charIdx: 0,
    wrongFlash: false,
    mistakes: 0,
    totalTypedChars: 0,
    startedAt: 0,
    finished: false,
    elapsedSec: 0,
    score: 0,
    isNewRecord: false,
  };

  function getSpeed() {
    return SPEEDS[state.speedId] || SPEEDS.normal;
  }

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function setLed(lit) {
    const led = container.querySelector('.mt-led');
    if (led) led.classList.toggle('is-lit', !!lit);
  }

  function startTone() {
    setLed(true);
    if (!state.soundOn) return;
    const ac = ensureAudio();
    if (!ac) return;
    stopTone(true);
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(CW_FREQ, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(CW_GAIN, now + CW_RAMP);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    liveOsc = osc;
    liveGain = gain;
  }

  function stopTone(immediate = false) {
    setLed(false);
    if (!liveOsc || !liveGain || !audioCtx) {
      liveOsc = null;
      liveGain = null;
      return;
    }
    const osc = liveOsc;
    const gain = liveGain;
    liveOsc = null;
    liveGain = null;
    try {
      const now = audioCtx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
      if (immediate) {
        gain.gain.linearRampToValueAtTime(0.0001, now + 0.003);
        osc.stop(now + 0.005);
      } else {
        gain.gain.linearRampToValueAtTime(0.0001, now + CW_RAMP);
        osc.stop(now + CW_RAMP + 0.005);
      }
    } catch (_) {}
  }

  function playShortBeep(symbol) {
    if (!state.soundOn) {
      setLed(true);
      setTimeout(() => !destroyed && setLed(false), symbol === '-' ? 180 : 70);
      return;
    }
    const ac = ensureAudio();
    if (!ac) return;
    const unitSec = 1.2 / getSpeed().wpm;
    const dur = symbol === '-' ? unitSec * 3 : unitSec;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(CW_FREQ, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(CW_GAIN, now + CW_RAMP);
    gain.gain.setValueAtTime(CW_GAIN, now + Math.max(CW_RAMP, dur - CW_RAMP));
    gain.gain.linearRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
    setLed(true);
    setTimeout(() => !destroyed && setLed(false), Math.round(dur * 1000));
  }

  function playSfx(type) {
    if (!state.soundOn) return;
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    if (type === 'ok') {
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1174, now + 0.06);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } else if (type === 'ng') {
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(170, now + 0.14);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } else if (type === 'win') {
      [523, 659, 784, 1046].forEach((freq, i) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, now + i * 0.08);
        g.gain.setValueAtTime(0.001, now + i * 0.08);
        g.gain.linearRampToValueAtTime(0.14, now + i * 0.08 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.2);
        o.connect(g);
        g.connect(ac.destination);
        o.start(now + i * 0.08);
        o.stop(now + i * 0.08 + 0.22);
      });
    }
  }

  function stopPlayback() {
    playbackNodes.forEach((n) => {
      try {
        if (n.stop) n.stop();
        if (n.clear) clearTimeout(n.clear);
      } catch (_) {}
    });
    playbackNodes = [];
    if (state.isPlayingBack) {
      state.isPlayingBack = false;
      setLed(false);
      render();
    }
  }

  function playMorseString(text) {
    stopPlayback();
    const cleaned = String(text || '').toUpperCase().trim();
    if (!cleaned) return;
    const ac = ensureAudio();
    if (!ac) return;

    state.isPlayingBack = true;
    render();

    const unit = 1.2 / getSpeed().wpm;
    let t = ac.currentTime + 0.05;
    const startWall = performance.now() + 50;
    const baseAudio = t;

    for (let i = 0; i < cleaned.length; i++) {
      const ch = cleaned[i];
      if (ch === ' ' || ch === '\n') {
        t += unit * 4;
        continue;
      }
      const code = CHAR_TO_MORSE[ch];
      if (!code) continue;
      for (let j = 0; j < code.length; j++) {
        const dur = code[j] === '-' ? unit * 3 : unit;
        if (state.soundOn) {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(CW_FREQ, t);
          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.linearRampToValueAtTime(CW_GAIN, t + CW_RAMP);
          gain.gain.setValueAtTime(CW_GAIN, t + Math.max(CW_RAMP, dur - CW_RAMP));
          gain.gain.linearRampToValueAtTime(0.0001, t + dur);
          osc.connect(gain);
          gain.connect(ac.destination);
          osc.start(t);
          osc.stop(t + dur + 0.01);
          playbackNodes.push(osc);
        }
        const onDelay = Math.max(0, Math.round((t - baseAudio) * 1000) + (startWall - performance.now()));
        const offDelay = onDelay + Math.round(dur * 1000);
        const onId = setTimeout(() => !destroyed && setLed(true), Math.max(0, onDelay));
        const offId = setTimeout(() => !destroyed && setLed(false), Math.max(0, offDelay));
        playbackNodes.push({ clear: onId }, { clear: offId });
        t += dur + unit;
      }
      t += unit * 2;
    }

    const endDelay = Math.max(100, Math.round((t - baseAudio) * 1000) + 80);
    const endId = setTimeout(() => {
      if (destroyed) return;
      state.isPlayingBack = false;
      setLed(false);
      render();
    }, endDelay);
    playbackNodes.push({ clear: endId });
  }

  function clearGapTimers() {
    if (charTimer) {
      clearTimeout(charTimer);
      charTimer = null;
    }
    if (wordTimer) {
      clearTimeout(wordTimer);
      wordTimer = null;
    }
  }

  function showToast(msg) {
    state.toast = msg;
    if (toastTimer) clearTimeout(toastTimer);
    render();
    toastTimer = setTimeout(() => {
      if (destroyed) return;
      state.toast = '';
      render();
    }, 1600);
  }

  function startPromptRound(courseId = state.courseId) {
    clearGapTimers();
    stopPlayback();
    state.courseId = courseId;
    const course = PROMPT_COURSES[courseId] || PROMPT_COURSES.basic;
    state.words = pickWords(course.words, PROMPT_COUNT);
    state.wordIdx = 0;
    state.charIdx = 0;
    state.currentCode = '';
    state.wrongFlash = false;
    state.mistakes = 0;
    state.totalTypedChars = 0;
    state.startedAt = 0;
    state.finished = false;
    state.elapsedSec = 0;
    state.score = 0;
    state.isNewRecord = false;
    render();
  }

  function commitCurrentCode() {
    clearGapTimers();
    const code = state.currentCode;
    if (!code) return;
    state.currentCode = '';

    const decoded = MORSE_TO_CHAR[code] || null;

    if (state.mode === 'free') {
      if (decoded) {
        state.typedText += decoded;
        // Schedule automatic word space if user pauses
        wordTimer = setTimeout(() => {
          if (destroyed || state.mode !== 'free' || state.isKeyDown || state.currentCode) return;
          if (state.typedText && !state.typedText.endsWith(' ') && !state.typedText.endsWith('\n')) {
            state.typedText += ' ';
            render();
          }
        }, Math.max(400, getSpeed().wordGapMs - getSpeed().charGapMs));
      } else {
        showToast(`未登録の符号（${prettyCode(code)}）`);
      }
      render();
      return;
    }

    // Prompt mode
    if (state.finished) {
      render();
      return;
    }
    const targetObj = state.words[state.wordIdx];
    if (!targetObj) return;
    const targetChar = targetObj.word[state.charIdx];

    if (decoded === targetChar) {
      state.totalTypedChars += 1;
      playSfx('ok');
      state.charIdx += 1;
      if (state.charIdx >= targetObj.word.length) {
        state.wordIdx += 1;
        state.charIdx = 0;
        if (state.wordIdx >= state.words.length) {
          finishPromptRound();
          return;
        }
      }
    } else {
      state.mistakes += 1;
      state.wrongFlash = true;
      playSfx('ng');
      if (wrongFlashTimer) clearTimeout(wrongFlashTimer);
      wrongFlashTimer = setTimeout(() => {
        if (destroyed) return;
        state.wrongFlash = false;
        render();
      }, 360);
    }
    render();
  }

  function finishPromptRound() {
    state.finished = true;
    const now = performance.now();
    state.elapsedSec = state.startedAt ? Math.max(1, Math.round((now - state.startedAt) / 100) / 10) : 1;
    const attempts = state.totalTypedChars + state.mistakes;
    const acc = attempts > 0 ? state.totalTypedChars / attempts : 1;
    const speedBonus = Math.max(0, Math.round(600 - state.elapsedSec * 8));
    state.score = Math.max(100, Math.round(state.totalTypedChars * 80 * acc + speedBonus));
    try {
      if (ctx.score?.submit) {
        const res = ctx.score.submit(meta.id, state.score);
        state.isNewRecord = !!(res && res.isNewRecord);
      }
    } catch (_) {}
    playSfx('win');
    render();
  }

  function appendSymbol(sym) {
    if (state.mode === 'prompt' && state.finished) return;
    if (state.mode === 'prompt' && !state.startedAt) {
      state.startedAt = performance.now();
    }
    stopPlayback();
    clearGapTimers();

    if (state.currentCode.length < 6) {
      state.currentCode += sym;
    }
    renderSignalStrip();

    charTimer = setTimeout(() => {
      if (destroyed || state.isKeyDown) return;
      commitCurrentCode();
    }, getSpeed().charGapMs);
  }

  function updateMeter() {
    if (destroyed || !state.isKeyDown) return;
    const elapsed = performance.now() - state.keyDownAt;
    const dashMs = getSpeed().dashMs;
    const pct = Math.min(100, Math.round((elapsed / (dashMs * 2)) * 100));
    const fill = container.querySelector('.mt-meter-fill');
    if (fill) {
      fill.style.width = `${pct}%`;
      fill.style.background =
        elapsed >= dashMs
          ? 'linear-gradient(90deg, #f59e0b, #ea580c)'
          : 'linear-gradient(90deg, #38bdf8, #0284c7)';
    }
    rafId = requestAnimationFrame(updateMeter);
  }

  function onStraightKeyDown() {
    if (destroyed || state.isKeyDown) return;
    if (state.mode === 'prompt' && state.finished) return;
    if (state.mode === 'prompt' && !state.startedAt) {
      state.startedAt = performance.now();
    }
    stopPlayback();
    clearGapTimers();
    state.isKeyDown = true;
    state.keyDownAt = performance.now();
    startTone();
    const btn = container.querySelector('.mt-key-btn');
    if (btn) btn.classList.add('is-pressed');
    updateMeter();
  }

  function onStraightKeyUp() {
    if (!state.isKeyDown) return;
    state.isKeyDown = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    stopTone(false);
    const btn = container.querySelector('.mt-key-btn');
    if (btn) btn.classList.remove('is-pressed');
    const fill = container.querySelector('.mt-meter-fill');
    if (fill) fill.style.width = '0%';

    const elapsed = performance.now() - state.keyDownAt;
    const sym = elapsed >= getSpeed().dashMs ? '-' : '.';
    appendSymbol(sym);
  }

  function onPaddlePress(sym) {
    if (destroyed) return;
    playShortBeep(sym);
    appendSymbol(sym);
  }

  function onBackspace() {
    clearGapTimers();
    if (state.currentCode) {
      state.currentCode = state.currentCode.slice(0, -1);
      render();
      return;
    }
    if (state.mode === 'free' && state.typedText.length > 0) {
      state.typedText = state.typedText.slice(0, -1);
      render();
    }
  }

  function onEnterKey() {
    if (state.currentCode) {
      commitCurrentCode();
      return;
    }
    if (state.mode === 'free') {
      state.typedText += '\n';
      render();
    } else if (state.mode === 'prompt' && state.finished) {
      startPromptRound();
    }
  }

  function renderSignalStrip() {
    const codeEl = container.querySelector('.mt-live-code');
    const prevEl = container.querySelector('.mt-live-preview');
    if (!codeEl || !prevEl) return;

    if (!state.currentCode) {
      codeEl.className = 'mt-live-code is-empty';
      codeEl.textContent = 'Spaceキー または 下のボタンで打鍵...';
      prevEl.style.visibility = 'hidden';
    } else {
      codeEl.className = 'mt-live-code';
      codeEl.textContent = prettyCode(state.currentCode);
      const ch = MORSE_TO_CHAR[state.currentCode];
      prevEl.style.visibility = 'visible';
      if (ch) {
        prevEl.className = 'mt-live-preview';
        prevEl.textContent = `→ ${ch}`;
      } else {
        prevEl.className = 'mt-live-preview is-unknown';
        prevEl.textContent = '→ ?';
      }
    }
  }

  function renderDisplayHtml() {
    if (state.mode === 'free') {
      const hasText = state.typedText.length > 0;
      const bodyHtml = hasText
        ? `${escapeHtml(state.typedText)}<span class="mt-cursor"></span>`
        : `<span class="mt-free-placeholder">ここに打った文字が入ります（少し間をあけると自動で確定・スペースが入ります）</span><span class="mt-cursor"></span>`;
      return `
        <div class="mt-free-text">${bodyHtml}</div>
        <div class="mt-free-actions">
          <div class="mt-free-actions-left">
            <button type="button" class="mt-dark-btn" data-action="play-text" ${hasText ? '' : 'disabled'}>
              ${state.isPlayingBack ? '⏹ 停止' : '🔊 音を再生'}
            </button>
            <button type="button" class="mt-dark-btn" data-action="copy-text" ${hasText ? '' : 'disabled'}>📋 コピー</button>
            ${state.toast ? `<span class="mt-toast">${escapeHtml(state.toast)}</span>` : ''}
          </div>
          <div class="mt-free-actions-right">
            <button type="button" class="mt-dark-btn" data-action="backspace" ${hasText || state.currentCode ? '' : 'disabled'}>⌫ 1文字消す</button>
            <button type="button" class="mt-dark-btn" data-action="clear-text" ${hasText || state.currentCode ? '' : 'disabled'}>🗑 クリア</button>
          </div>
        </div>
      `;
    }

    // Prompt mode
    const coursePills = Object.values(PROMPT_COURSES)
      .map(
        (c) => `
        <button type="button" class="mt-course-pill ${state.courseId === c.id ? 'is-active' : ''}" data-course="${c.id}">
          ${escapeHtml(c.label)}
        </button>`
      )
      .join('');

    if (state.finished) {
      const attempts = state.totalTypedChars + state.mistakes;
      const accPct = attempts > 0 ? Math.round((state.totalTypedChars / attempts) * 100) : 100;
      return `
        <div class="mt-prompt-head">
          <div class="mt-course-pills">${coursePills}</div>
        </div>
        <div class="mt-finish">
          <div class="mt-finish-title">🎉 クリア！ ${state.isNewRecord ? '🏆 NEW RECORD!' : ''}</div>
          <div class="mt-finish-stats">
            <span>スコア <strong>${state.score}</strong></span>
            <span>タイム <strong>${state.elapsedSec}秒</strong></span>
            <span>正確率 <strong>${accPct}%</strong></span>
          </div>
          <button type="button" class="mt-finish-btn" data-action="retry-prompt">もう1回チャレンジ</button>
        </div>
      `;
    }

    const targetObj = state.words[state.wordIdx] || { word: 'SOS', meaning: '救難信号' };
    const currentChar = targetObj.word[state.charIdx] || '';
    const charsHtml = targetObj.word
      .split('')
      .map((ch, idx) => {
        let cls = 'mt-word-char';
        if (idx < state.charIdx) cls += ' is-done';
        else if (idx === state.charIdx) cls += state.wrongFlash ? ' is-current is-wrong' : ' is-current';
        return `<span class="${cls}">${escapeHtml(ch)}</span>`;
      })
      .join('');

    const hintHtml =
      state.showHint && currentChar
        ? `<span class="mt-hint-chip">${escapeHtml(currentChar)}：${prettyCode(CHAR_TO_MORSE[currentChar])}（${escapeHtml(CHAR_TO_GOCHO[currentChar] || '')}）</span>`
        : '';

    return `
      <div class="mt-prompt-head">
        <div class="mt-course-pills">${coursePills}</div>
        <div class="mt-prompt-meta">
          <span>${state.wordIdx + 1} / ${state.words.length}</span>
          <button type="button" class="mt-dark-btn" data-action="toggle-hint">
            ヒント：${state.showHint ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>
      <div class="mt-word-row">${charsHtml}</div>
      <div class="mt-word-sub">
        意味：${escapeHtml(targetObj.meaning)} ${hintHtml}
      </div>
    `;
  }

  function renderSheetHtml() {
    if (!state.showSheet) return '';
    const items = MORSE_LIST.map(
      ([ch, code, gocho]) => `
        <button type="button" class="mt-sheet-item" data-hear="${escapeHtml(ch)}" title="クリックで音を聴く">
          <div class="mt-sheet-ch">${escapeHtml(ch)}</div>
          <div class="mt-sheet-code">${prettyCode(code)}</div>
          <div class="mt-sheet-gocho">${escapeHtml(gocho)}</div>
        </button>`
    ).join('');
    return `
      <div class="mt-sheet">
        <div class="mt-sheet-grid">${items}</div>
      </div>
    `;
  }

  function render() {
    if (destroyed) return;
    const speedBtns = Object.values(SPEEDS)
      .map(
        (s) => `
        <button type="button" class="mt-speed-btn ${state.speedId === s.id ? 'is-active' : ''}" data-speed="${s.id}">
          ${escapeHtml(s.label)}
        </button>`
      )
      .join('');

    container.innerHTML = `
      <div class="mt-wrap">
        <div class="mt-card">
          <div class="mt-topbar">
            <div class="mt-mode-tabs">
              <button type="button" class="mt-mode-btn ${state.mode === 'free' ? 'is-active' : ''}" data-mode="free">
                ✍️ 自由タイピング
              </button>
              <button type="button" class="mt-mode-btn ${state.mode === 'prompt' ? 'is-active' : ''}" data-mode="prompt">
                🎯 お題タイピング
              </button>
            </div>
            <div class="mt-tools">
              <div class="mt-speed-group" title="判定スピード">${speedBtns}</div>
              <button type="button" class="mt-icon-btn ${state.soundOn ? 'is-on' : ''}" data-action="toggle-sound">
                ${state.soundOn ? '🔊 音ON' : '🔇 音OFF'}
              </button>
              <button type="button" class="mt-icon-btn ${state.showSheet ? 'is-on' : ''}" data-action="toggle-sheet">
                📖 符号表
              </button>
            </div>
          </div>

          <div class="mt-display">
            ${renderDisplayHtml()}
          </div>

          <div class="mt-signal-strip">
            <div class="mt-signal-left">
              <span class="mt-led ${state.isKeyDown ? 'is-lit' : ''}"></span>
              <div class="mt-live-code"></div>
            </div>
            <div class="mt-live-preview"></div>
          </div>

          <div class="mt-meter-track" title="中央の線より長く押すと長点（ー）">
            <div class="mt-meter-mark"></div>
            <div class="mt-meter-fill"></div>
          </div>

          <div class="mt-controls">
            <button type="button" class="mt-key-btn" data-keyer="straight">
              <span class="mt-key-main">電鍵を押す（Spaceキー）</span>
              <span class="mt-key-sub">短くポン＝「・」 ／ 長くグーッ＝「ー」</span>
            </button>
            <div class="mt-sub-keys">
              <button type="button" class="mt-paddle-btn" data-paddle=".">
                <span class="mt-paddle-dot">・</span> 短点（F）
              </button>
              <button type="button" class="mt-paddle-btn" data-paddle="-">
                <span class="mt-paddle-dash">ー</span> 長点（J）
              </button>
              <button type="button" class="mt-paddle-btn" data-action="commit">
                確定（Enter）
              </button>
            </div>
          </div>

          ${renderSheetHtml()}
        </div>
      </div>
    `;

    renderSignalStrip();

    // Auto-scroll free text to bottom
    const freeEl = container.querySelector('.mt-free-text');
    if (freeEl) freeEl.scrollTop = freeEl.scrollHeight;
  }

  // Event delegation inside container
  function handleClick(e) {
    const btn = e.target.closest('button');
    if (!btn || !container.contains(btn)) return;
    if (typeof btn.blur === 'function') btn.blur();

    if (btn.dataset.mode) {
      const next = btn.dataset.mode;
      if (next !== state.mode) {
        clearGapTimers();
        stopPlayback();
        state.mode = next;
        state.currentCode = '';
        if (next === 'prompt' && state.words.length === 0) {
          startPromptRound(state.courseId);
        } else {
          render();
        }
      }
      return;
    }

    if (btn.dataset.speed) {
      state.speedId = btn.dataset.speed;
      render();
      return;
    }

    if (btn.dataset.course) {
      startPromptRound(btn.dataset.course);
      return;
    }

    if (btn.dataset.hear) {
      playMorseString(btn.dataset.hear);
      return;
    }

    if (btn.dataset.paddle) {
      onPaddlePress(btn.dataset.paddle);
      return;
    }

    const action = btn.dataset.action;
    if (action === 'toggle-sound') {
      state.soundOn = !state.soundOn;
      if (!state.soundOn) stopTone(true);
      render();
    } else if (action === 'toggle-sheet') {
      state.showSheet = !state.showSheet;
      render();
    } else if (action === 'toggle-hint') {
      state.showHint = !state.showHint;
      render();
    } else if (action === 'play-text') {
      if (state.isPlayingBack) stopPlayback();
      else playMorseString(state.typedText);
    } else if (action === 'copy-text') {
      if (!state.typedText) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(state.typedText).then(
          () => showToast('コピーしました！'),
          () => showToast('コピーできませんでした')
        );
      } else {
        showToast('コピー非対応ブラウザです');
      }
    } else if (action === 'backspace') {
      onBackspace();
    } else if (action === 'clear-text') {
      clearGapTimers();
      stopPlayback();
      state.typedText = '';
      state.currentCode = '';
      render();
    } else if (action === 'commit') {
      onEnterKey();
    } else if (action === 'retry-prompt') {
      startPromptRound(state.courseId);
    }
  }

  function handlePointerDown(e) {
    const keyBtn = e.target.closest('[data-keyer="straight"]');
    if (!keyBtn || !container.contains(keyBtn)) return;
    e.preventDefault();
    onStraightKeyDown();
  }

  function handlePointerUp() {
    if (state.isKeyDown) onStraightKeyUp();
  }

  function handleKeyDown(e) {
    if (destroyed) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) onStraightKeyDown();
      return;
    }
    if (e.key === 'f' || e.key === 'F' || e.key === '.') {
      e.preventDefault();
      if (!e.repeat) onPaddlePress('.');
      return;
    }
    if (e.key === 'j' || e.key === 'J' || e.key === '-') {
      e.preventDefault();
      if (!e.repeat) onPaddlePress('-');
      return;
    }
    if (e.key === 'Backspace') {
      e.preventDefault();
      onBackspace();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      onEnterKey();
    }
  }

  function handleKeyUp(e) {
    if (destroyed) return;
    if (e.code === 'Space') {
      e.preventDefault();
      onStraightKeyUp();
    }
  }

  function handleBlur() {
    if (state.isKeyDown) onStraightKeyUp();
  }

  container.addEventListener('click', handleClick);
  container.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleBlur);

  render();

  return {
    destroy() {
      destroyed = true;
      clearGapTimers();
      stopPlayback();
      stopTone(true);
      if (toastTimer) clearTimeout(toastTimer);
      if (wrongFlashTimer) clearTimeout(wrongFlashTimer);
      if (rafId) cancelAnimationFrame(rafId);
      container.removeEventListener('click', handleClick);
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      if (audioCtx && audioCtx.state !== 'closed') {
        audioCtx.close().catch(() => {});
      }
      container.innerHTML = '';
    },
  };
}
