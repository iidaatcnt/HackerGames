/**
 * HackerGames クリエイティブツール（27本目）
 * 『ピコピコ作曲スタジオ』
 *
 * マス目をポチポチ押すだけで作曲できる！メロディ＆ドラム16ステップ・シーケンサー
 * - 明るく可愛いポップ楽器デザイン（脱ネオン、白×ピンク×スカイブルー×ミント、CSSプレフィックス cts-）
 * - Web Audio API ゼロ依存（精密Lookaheadスケジューラ＋3音色シンセ＋3種ドラム合成＋コンプレッサー）
 * - 8音階×16ステップのメロディ（ヨナ抜きペンタトニック / ドレミメジャースケール切替）＋3レーンドラム
 * - タップ＆ドラッグ連続塗り対応、Spaceキー再生/停止、BPM 80〜180、プリセット3曲、ランダム作曲
 * - 曲コードのエンコード＆デコード（Discordシェアメッセージ丸ごと貼付でも自動抽出！）
 * - 創作ポイント・月間ハイスコア（ctx.score.submit）・Discord結果コピー（ctx.share.copyResult）
 */

export const meta = {
  id: 'chiptune-studio',
  title: 'ピコピコ作曲スタジオ',
  subtitle: 'マス目をポチポチ押すだけで作曲！完成した曲はWAV保存してスマホの着信音にもできる',
  category: 'tool',
  grade: ['all'],
  playTime: 'medium',
  tags: ['作曲', '音楽', '着信音', 'クリエイティブ'],
  controls: 'タップ＆ドラッグ / Space再生',
  accent: '#ec4899',
  emoji: '🎹',
  concierge: {
    isStudy: false,
    isAction: false,
    isThinking: true,
    isQuick: false,
  },
};

const STYLE_ID = 'hg-chiptune-studio-styles';
const STEPS = 16;
const MELODY_ROWS = 8;
const DRUM_ROWS = 3;
const BPM_MIN = 80;
const BPM_MAX = 180;
const CODE_PREFIX = 'CTS1-';

// 上（index 0）が高い音、下（index 7）が低い音
const SCALES = {
  penta: {
    id: 'penta',
    name: 'ヨナ抜きペンタ',
    shortName: 'ペンタ(ハズレなし)',
    badge: '✨ 絶対カッコいい',
    notes: [
      { label: '高ミ', sub: 'E5', freq: 659.25 },
      { label: '高レ', sub: 'D5', freq: 587.33 },
      { label: '高ド', sub: 'C5', freq: 523.25 },
      { label: 'ラ', sub: 'A4', freq: 440.00 },
      { label: 'ソ', sub: 'G4', freq: 392.00 },
      { label: 'ミ', sub: 'E4', freq: 329.63 },
      { label: 'レ', sub: 'D4', freq: 293.66 },
      { label: 'ド', sub: 'C4', freq: 261.63 },
    ],
  },
  major: {
    id: 'major',
    name: 'ドレミ8音',
    shortName: 'ドレミ(メジャー)',
    badge: '🎵 定番スケール',
    notes: [
      { label: '高ド', sub: 'C5', freq: 523.25 },
      { label: 'シ', sub: 'B4', freq: 493.88 },
      { label: 'ラ', sub: 'A4', freq: 440.00 },
      { label: 'ソ', sub: 'G4', freq: 392.00 },
      { label: 'ファ', sub: 'F4', freq: 349.23 },
      { label: 'ミ', sub: 'E4', freq: 329.63 },
      { label: 'レ', sub: 'D4', freq: 293.66 },
      { label: 'ド', sub: 'C4', freq: 261.63 },
    ],
  },
};

const ROW_COLORS = [
  { main: '#ec4899', light: '#fce7f3', border: '#db2777' }, // Pink
  { main: '#f43f5e', light: '#ffe4e6', border: '#e11d48' }, // Rose
  { main: '#f97316', light: '#ffedd5', border: '#ea580c' }, // Orange
  { main: '#eab308', light: '#fef9c3', border: '#ca8a04' }, // Yellow
  { main: '#10b981', light: '#d1fae5', border: '#059669' }, // Mint
  { main: '#06b6d4', light: '#cffafe', border: '#0891b2' }, // Cyan
  { main: '#0ea5e9', light: '#e0f2fe', border: '#0284c7' }, // Sky
  { main: '#8b5cf6', light: '#ede9fe', border: '#7c3aed' }, // Violet
];

const TIMBRES = [
  { id: '8bit', name: '8bitピコピコ', emoji: '👾', idx: 0 },
  { id: 'epiano', name: 'エレピ', emoji: '🎹', idx: 1 },
  { id: 'bell', name: 'シンセベル', emoji: '🔔', idx: 2 },
];

const DRUM_TRACKS = [
  { id: 'hihat', name: 'ハイハット', emoji: '✨', color: '#06b6d4', light: '#ecfeff', border: '#0891b2' },
  { id: 'snare', name: 'スネア', emoji: '🪘', color: '#f59e0b', light: '#fffbeb', border: '#d97706' },
  { id: 'kick', name: 'キック', emoji: '🥁', color: '#ec4899', light: '#fdf2f8', border: '#db2777' },
];

// 楽しいプリセット曲 3種
const PRESETS = {
  adventure: {
    id: 'adventure',
    name: '冒険スタート',
    emoji: '⚔️',
    scale: 'penta',
    timbre: '8bit',
    bpm: 132,
    // 8行(高ミ〜ド) x 16ステップ
    melody: [
      '0000001000000010', // 高ミ
      '0000100000001001', // 高レ
      '0010000010100000', // 高ド
      '0000000000010000', // ラ
      '1000000101000000', // ソ
      '0101000000000000', // ミ
      '0000000000000000', // レ
      '1000100010001000', // ド(ベース感)
    ],
    drums: [
      '1010101010101011', // ハイハット
      '0000100000001000', // スネア
      '1000001010100000', // キック
    ],
  },
  afterschool: {
    id: 'afterschool',
    name: '放課後ポップ',
    emoji: '🎀',
    scale: 'major',
    timbre: 'epiano',
    bpm: 118,
    // 8行(高ド〜ド) x 16ステップ
    melody: [
      '0000001000001000', // 高ド
      '0000000000000100', // シ
      '0000100000100000', // ラ
      '1001000010000010', // ソ
      '0000010000010000', // ファ
      '0100000101000000', // ミ
      '0010000000000001', // レ
      '1000000010000000', // ド
    ],
    drums: [
      '1011101010111010', // ハイハット
      '0000100000001001', // スネア
      '1000001010000010', // キック
    ],
  },
  boss: {
    id: 'boss',
    name: 'ボス戦風',
    emoji: '🔥',
    scale: 'penta',
    timbre: '8bit',
    bpm: 158,
    melody: [
      '1000001000101000', // 高ミ
      '0010010001000100', // 高レ
      '0100100010000010', // 高ド
      '0001000100010001', // ラ
      '0000000000000000', // ソ
      '1000100010001000', // ミ
      '0010001000100010', // レ
      '1010101010101010', // ド(刻みベース)
    ],
    drums: [
      '1111111111111111', // ハイハット
      '0010001000101010', // スネア
      '1001100010011001', // キック
    ],
  },
};

function createEmptyGrid(rows) {
  return Array.from({ length: rows }, () => Array(STEPS).fill(false));
}

function parsePatternRows(strRows) {
  return strRows.map((row) =>
    Array.from({ length: STEPS }, (_, i) => row[i] === '1')
  );
}

// ============================================================
// 曲コード エンコード / デコード（Base64URL 34文字＋プレフィックス）
// ============================================================
function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(str) {
  let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function encodeSongCode(state) {
  // 25バイト: [0..1]=メタ(scale, timbre, bpm), [2..17]=メロディ16B, [18..23]=ドラム6B, [24]=チェックサム
  const bytes = new Uint8Array(25);
  const scaleBit = state.scale === 'major' ? 1 : 0;
  const timbreObj = TIMBRES.find((t) => t.id === state.timbre) || TIMBRES[0];
  const bpmOffset = Math.max(0, Math.min(100, Math.round(state.bpm) - BPM_MIN));

  bytes[0] = (scaleBit << 7) | ((timbreObj.idx & 0x03) << 5) | 0x01; // version 1
  bytes[1] = bpmOffset & 0x7f;

  // メロディ: 8行 × 16ステップ = 16バイト（1行2バイト）
  for (let r = 0; r < MELODY_ROWS; r++) {
    let hi = 0;
    let lo = 0;
    for (let s = 0; s < 8; s++) {
      if (state.melody[r][s]) hi |= (1 << (7 - s));
      if (state.melody[r][s + 8]) lo |= (1 << (7 - s));
    }
    bytes[2 + r * 2] = hi;
    bytes[2 + r * 2 + 1] = lo;
  }

  // ドラム: 3行 × 16ステップ = 6バイト（1行2バイト）
  for (let r = 0; r < DRUM_ROWS; r++) {
    let hi = 0;
    let lo = 0;
    for (let s = 0; s < 8; s++) {
      if (state.drums[r][s]) hi |= (1 << (7 - s));
      if (state.drums[r][s + 8]) lo |= (1 << (7 - s));
    }
    bytes[18 + r * 2] = hi;
    bytes[18 + r * 2 + 1] = lo;
  }

  // シンプルなXOR+加算チェックサム
  let sum = 0x5a;
  for (let i = 0; i < 24; i++) {
    sum = (sum + ((bytes[i] ^ (i * 17)) & 0xff)) & 0xff;
  }
  bytes[24] = sum;

  return CODE_PREFIX + bytesToBase64Url(bytes);
}

function decodeSongCode(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') return null;
  // Discordメッセージ丸ごと貼り付けても CTS1-... を自動抽出！
  const match = rawInput.match(/CTS1-[A-Za-z0-9_-]{30,44}/);
  if (!match) return null;

  const payload = match[0].slice(CODE_PREFIX.length);
  let bytes;
  try {
    bytes = base64UrlToBytes(payload);
  } catch {
    return null;
  }
  if (bytes.length !== 25) return null;

  let sum = 0x5a;
  for (let i = 0; i < 24; i++) {
    sum = (sum + ((bytes[i] ^ (i * 17)) & 0xff)) & 0xff;
  }
  if (bytes[24] !== sum) return null;

  const scaleBit = (bytes[0] >> 7) & 1;
  const timbreIdx = (bytes[0] >> 5) & 0x03;
  const bpmOffset = bytes[1] & 0x7f;

  const scale = scaleBit === 1 ? 'major' : 'penta';
  const timbreObj = TIMBRES.find((t) => t.idx === timbreIdx) || TIMBRES[0];
  const bpm = Math.max(BPM_MIN, Math.min(BPM_MAX, BPM_MIN + bpmOffset));

  const melody = createEmptyGrid(MELODY_ROWS);
  for (let r = 0; r < MELODY_ROWS; r++) {
    const hi = bytes[2 + r * 2];
    const lo = bytes[2 + r * 2 + 1];
    for (let s = 0; s < 8; s++) {
      melody[r][s] = Boolean((hi >> (7 - s)) & 1);
      melody[r][s + 8] = Boolean((lo >> (7 - s)) & 1);
    }
  }

  const drums = createEmptyGrid(DRUM_ROWS);
  for (let r = 0; r < DRUM_ROWS; r++) {
    const hi = bytes[18 + r * 2];
    const lo = bytes[18 + r * 2 + 1];
    for (let s = 0; s < 8; s++) {
      drums[r][s] = Boolean((hi >> (7 - s)) & 1);
      drums[r][s + 8] = Boolean((lo >> (7 - s)) & 1);
    }
  }

  return { scale, timbre: timbreObj.id, bpm, melody, drums };
}

// ============================================================
// ランダム作曲ジェネレーター（音楽的に気持ちいい曲を生成）
// ============================================================
function generateRandomSong(currentScale) {
  const melody = createEmptyGrid(MELODY_ROWS);
  const drums = createEmptyGrid(DRUM_ROWS);

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // 1. ベースライン（低い行 6 or 7）
  const bassStyle = pick(['four', 'sync', 'octave']);
  for (let s = 0; s < STEPS; s++) {
    if (bassStyle === 'four' && s % 4 === 0) {
      melody[7][s] = true;
    } else if (bassStyle === 'sync' && (s === 0 || s === 3 || s === 8 || s === 11)) {
      melody[7][s] = true;
    } else if (bassStyle === 'octave') {
      if (s % 4 === 0) melody[7][s] = true;
      if (s % 4 === 2 && Math.random() < 0.7) melody[5][s] = true;
    }
  }

  // 2. メロディ（歩進＋適度な跳躍、前半4拍と後半4拍でモチーフ感）
  const motif = [];
  let row = Math.floor(Math.random() * 5); // 0..4
  for (let s = 0; s < 8; s++) {
    const isStrongBeat = s % 2 === 0;
    const prob = isStrongBeat ? 0.78 : 0.42;
    if (Math.random() < prob) {
      motif.push(row);
      const delta = pick([-2, -1, -1, 0, 1, 1, 2]);
      row = Math.max(0, Math.min(5, row + delta));
    } else {
      motif.push(-1);
    }
  }

  for (let s = 0; s < 8; s++) {
    if (motif[s] >= 0) melody[motif[s]][s] = true;
    // 後半はモチーフを少しアレンジして繰り返す
    if (motif[s] >= 0 && Math.random() < 0.8) {
      let r2 = motif[s];
      if (s >= 5) {
        r2 = Math.max(0, Math.min(5, r2 + pick([-1, 0, 1])));
      }
      melody[r2][s + 8] = true;
    } else if (Math.random() < 0.28) {
      melody[Math.floor(Math.random() * 5)][s + 8] = true;
    }
  }

  // 3. ドラムパターン（3種のグルーヴからランダム）
  const drumStyle = pick(['pop', 'dance', 'rock']);
  for (let s = 0; s < STEPS; s++) {
    if (drumStyle === 'pop') {
      if (s % 2 === 0 || s === 15) drums[0][s] = true; // HH
      if (s === 4 || s === 12) drums[1][s] = true;     // Snare
      if (s === 0 || s === 6 || s === 8 || s === 14) drums[2][s] = true; // Kick
    } else if (drumStyle === 'dance') {
      if (s % 2 === 1) drums[0][s] = true;             // 裏打ちHH
      if (s === 4 || s === 12) drums[1][s] = true;     // Snare
      if (s % 4 === 0) drums[2][s] = true;             // 4つ打ちKick
    } else {
      if (s % 2 === 0 || s % 4 === 3) drums[0][s] = true;
      if (s === 4 || s === 12 || s === 15) drums[1][s] = true;
      if (s === 0 || s === 3 || s === 8 || s === 10) drums[2][s] = true;
    }
  }

  return {
    scale: currentScale,
    timbre: pick(TIMBRES).id,
    bpm: pick([108, 116, 124, 130, 138, 146]),
    melody,
    drums,
  };
}

// ============================================================
// Web Audio API シンセサイザー＆ドラムエンジン（リアルタイム／WAV書き出し共通）
// ============================================================
function createWhiteNoiseBuffer(audioCtx) {
  const sampleRate = audioCtx.sampleRate;
  const length = Math.floor(sampleRate * 0.5);
  const buffer = audioCtx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function triggerNoteOnContext(ctx, destination, freq, timbre, t, duration = 0.2) {
  if (timbre === '8bit') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, t);

    // チップチューン特有の歯切れよいアタック
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.08, t + duration * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(gain);
    gain.connect(destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  } else if (timbre === 'epiano') {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    const gain2 = ctx.createGain();
    const dur = Math.max(duration, 0.34);

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, t);

    gain1.gain.setValueAtTime(0.0001, t);
    gain1.gain.linearRampToValueAtTime(0.24, t + 0.012);
    gain1.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    gain2.gain.setValueAtTime(0.0001, t);
    gain2.gain.linearRampToValueAtTime(0.075, t + 0.008);
    gain2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.45);

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(destination);
    gain2.connect(destination);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + dur + 0.02);
    osc2.stop(t + dur + 0.02);
  } else {
    // bell: キラキラしたシンセベル
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    const gain2 = ctx.createGain();
    const dur = Math.max(duration, 0.42);

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 3, t);

    gain1.gain.setValueAtTime(0.0001, t);
    gain1.gain.linearRampToValueAtTime(0.22, t + 0.006);
    gain1.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    gain2.gain.setValueAtTime(0.0001, t);
    gain2.gain.linearRampToValueAtTime(0.08, t + 0.004);
    gain2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.32);

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(destination);
    gain2.connect(destination);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + dur + 0.02);
    osc2.stop(t + dur + 0.02);
  }
}

function triggerDrumOnContext(ctx, destination, noiseBuffer, type, t) {
  if (type === 'kick') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.11);

    gain.gain.setValueAtTime(0.55, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

    osc.connect(gain);
    gain.connect(destination);
    osc.start(t);
    osc.stop(t + 0.18);
  } else if (type === 'snare') {
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1200, t);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28, t);
    nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(destination);
    noise.start(t);
    noise.stop(t + 0.15);

    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.07);
    oGain.gain.setValueAtTime(0.24, t);
    oGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);

    osc.connect(oGain);
    oGain.connect(destination);
    osc.start(t);
    osc.stop(t + 0.1);
  } else if (type === 'hihat') {
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7200, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    noise.start(t);
    noise.stop(t + 0.065);
  }
}

// ============================================================
// オフラインレンダリング → 着信音用 WAV (16bit PCM / 44.1kHz) 生成
// ============================================================
function encodeAudioBufferToWav(audioBuffer) {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const numFrames = audioBuffer.length;
  const bytesPerSample = 2; // 16-bit PCM
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true);  // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // 16-bit
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(audioBuffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function getEffectiveLoops(bpm, requestedLoops) {
  const barSec = (60 / bpm / 4) * STEPS;
  // iPhone着信音の上限（30秒）に必ず収まる最大ループ数
  const maxLoops = Math.max(1, Math.floor(29.0 / barSec));
  return Math.max(1, Math.min(requestedLoops, maxLoops));
}

function getRenderDurationSec(bpm, requestedLoops) {
  const loops = getEffectiveLoops(bpm, requestedLoops);
  const barSec = (60 / bpm / 4) * STEPS;
  return loops * barSec + 0.45;
}

async function renderSongToWavBlob(songState, requestedLoops = 4) {
  const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OfflineCtx) {
    throw new Error('このブラウザは音声ファイル書き出しに対応していません');
  }

  const sampleRate = 44100;
  const stepDuration = 60 / songState.bpm / 4;
  const loops = getEffectiveLoops(songState.bpm, requestedLoops);
  const totalSec = Math.min(29.8, loops * STEPS * stepDuration + 0.45);
  const totalFrames = Math.ceil(totalSec * sampleRate);

  const offlineCtx = new OfflineCtx(2, totalFrames, sampleRate);

  const comp = offlineCtx.createDynamicsCompressor();
  comp.threshold.setValueAtTime(-16, 0);
  comp.knee.setValueAtTime(18, 0);
  comp.ratio.setValueAtTime(6, 0);
  comp.attack.setValueAtTime(0.004, 0);
  comp.release.setValueAtTime(0.12, 0);

  const master = offlineCtx.createGain();
  master.gain.setValueAtTime(0.82, 0);
  // 終端のプチノイズ防止フェードアウト
  const fadeStart = Math.max(0, totalSec - 0.12);
  master.gain.setValueAtTime(0.82, fadeStart);
  master.gain.linearRampToValueAtTime(0.0001, totalSec);

  master.connect(comp);
  comp.connect(offlineCtx.destination);

  const noiseBuffer = createWhiteNoiseBuffer(offlineCtx);
  const scaleNotes = SCALES[songState.scale].notes;

  for (let loop = 0; loop < loops; loop++) {
    for (let step = 0; step < STEPS; step++) {
      const t = 0.02 + (loop * STEPS + step) * stepDuration;
      for (let r = 0; r < MELODY_ROWS; r++) {
        if (songState.melody[r][step]) {
          triggerNoteOnContext(offlineCtx, master, scaleNotes[r].freq, songState.timbre, t, stepDuration * 1.45);
        }
      }
      for (let r = 0; r < DRUM_ROWS; r++) {
        if (songState.drums[r][step]) {
          triggerDrumOnContext(offlineCtx, master, noiseBuffer, DRUM_TRACKS[r].id, t);
        }
      }
    }
  }

  const renderedBuffer = await offlineCtx.startRendering();
  return {
    blob: encodeAudioBufferToWav(renderedBuffer),
    durationSec: totalSec,
    loops,
  };
}

class ChiptuneAudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuffer = null;
    this.muted = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-16, this.ctx.currentTime);
      comp.knee.setValueAtTime(18, this.ctx.currentTime);
      comp.ratio.setValueAtTime(6, this.ctx.currentTime);
      comp.attack.setValueAtTime(0.004, this.ctx.currentTime);
      comp.release.setValueAtTime(0.12, this.ctx.currentTime);

      this.master = this.ctx.createGain();
      this.master.gain.setValueAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime);

      this.master.connect(comp);
      comp.connect(this.ctx.destination);

      this.noiseBuffer = createWhiteNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.015);
    }
  }

  get currentTime() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  playNote(freq, timbre, time = null, duration = 0.2) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = time !== null ? time : ctx.currentTime;
    triggerNoteOnContext(ctx, this.master, freq, timbre, t, duration);
  }

  playDrum(type, time = null) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const t = time !== null ? time : ctx.currentTime;
    triggerDrumOnContext(ctx, this.master, this.noiseBuffer, type, t);
  }

  destroy() {
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch {
        // ignore
      }
      this.ctx = null;
      this.master = null;
      this.noiseBuffer = null;
    }
  }
}

// ============================================================
// スタイル定義（脱ネオン・明るく可愛いポップ音楽スタジオ）
// ============================================================
function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .cts-root {
      --cts-pink: #ec4899;
      --cts-pink-dark: #db2777;
      --cts-sky: #0ea5e9;
      --cts-mint: #10b981;
      --cts-yellow: #f59e0b;
      --cts-text: #1e293b;
      --cts-muted: #64748b;
      --cts-border: #e2e8f0;
      --cts-card: #ffffff;

      width: 100%;
      min-height: 100%;
      box-sizing: border-box;
      padding: 8px 12px 14px;
      background: linear-gradient(155deg, #fff5f9 0%, #f0f9ff 52%, #ecfdf5 100%);
      color: var(--cts-text);
      font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Yu Gothic UI", "Segoe UI", sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      user-select: none;
      -webkit-user-select: none;
      overflow-x: hidden;
    }

    .cts-root *, .cts-root *::before, .cts-root *::after {
      box-sizing: border-box;
    }

    .cts-shell {
      width: 100%;
      max-width: 1040px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    /* コンパクト上部ステータス＆イコライザーバー */
    .cts-header {
      background: var(--cts-card);
      border: 2px solid #fbcfe8;
      border-radius: 14px;
      padding: 7px 12px;
      box-shadow: 0 4px 14px rgba(236, 72, 153, 0.08);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    /* イコライザー */
    .cts-eq-wrap {
      flex: 1;
      min-width: 160px;
      max-width: 280px;
      height: 32px;
      background: #f8fafc;
      border: 1.5px solid #e0f2fe;
      border-radius: 10px;
      padding: 4px 7px;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 3px;
      position: relative;
      overflow: hidden;
    }

    .cts-eq-bar {
      flex: 1;
      height: 14%;
      min-height: 3px;
      border-radius: 99px;
      background: linear-gradient(180deg, #ec4899, #0ea5e9);
      transition: height 60ms ease-out;
      will-change: height;
    }

    /* 創作ポイント＆ベスト */
    .cts-score-box {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .cts-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 9px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 800;
      background: #fdf2f8;
      color: #be185d;
      border: 1.5px solid #fbcfe8;
    }

    .cts-pill.sky {
      background: #f0f9ff;
      color: #0369a1;
      border-color: #bae6fd;
    }

    .cts-pill.mint {
      background: #ecfdf5;
      color: #047857;
      border-color: #a7f3d0;
    }

    /* コントロールバー */
    .cts-controls {
      background: var(--cts-card);
      border: 2px solid #e0f2fe;
      border-radius: 14px;
      padding: 8px 12px;
      box-shadow: 0 4px 12px rgba(14, 165, 233, 0.07);
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .cts-ctrl-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }

    .cts-btn {
      appearance: none;
      border: 2px solid transparent;
      border-radius: 10px;
      padding: 6px 12px;
      font-size: 12.5px;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      transition: transform 0.1s ease, box-shadow 0.15s ease, background 0.15s ease;
      font-family: inherit;
      line-height: 1.2;
      white-space: nowrap;
    }

    .cts-btn:active {
      transform: translateY(1px) scale(0.97);
    }

    .cts-btn:disabled {
      opacity: 0.55;
      cursor: not-allowed;
      transform: none;
    }

    .cts-btn-play {
      background: linear-gradient(135deg, #ec4899, #f43f5e);
      color: #fff;
      min-width: 96px;
      padding: 7px 14px;
      font-size: 13px;
      box-shadow: 0 3px 10px rgba(236, 72, 153, 0.32);
    }

    .cts-btn-play.playing {
      background: linear-gradient(135deg, #0ea5e9, #0284c7);
      box-shadow: 0 3px 10px rgba(14, 165, 233, 0.32);
    }

    .cts-btn-ringtone {
      background: linear-gradient(135deg, #0ea5e9, #6366f1);
      color: #fff;
      box-shadow: 0 3px 10px rgba(14, 165, 233, 0.32);
    }

    .cts-btn-mail {
      background: linear-gradient(135deg, #10b981, #059669);
      color: #fff;
      box-shadow: 0 3px 10px rgba(16, 185, 129, 0.28);
    }

    .cts-btn-secondary {
      background: #f8fafc;
      color: var(--cts-text);
      border-color: #cbd5e1;
    }
    .cts-btn-secondary:hover {
      background: #f1f5f9;
      border-color: #94a3b8;
    }

    .cts-btn-random {
      background: linear-gradient(135deg, #10b981, #06b6d4);
      color: #fff;
      box-shadow: 0 3px 8px rgba(16, 185, 129, 0.25);
    }

    .cts-btn-clear {
      background: #fff1f2;
      color: #be123c;
      border-color: #fecdd3;
    }

    .cts-btn-share {
      background: linear-gradient(135deg, #6366f1, #ec4899);
      color: #fff;
      box-shadow: 0 3px 8px rgba(99, 102, 241, 0.25);
    }

    .cts-btn-load {
      background: #f0f9ff;
      color: #0369a1;
      border-color: #7dd3fc;
    }

    /* セグメント切替（音階・音色） */
    .cts-seg-group {
      display: inline-flex;
      background: #f1f5f9;
      border-radius: 10px;
      padding: 2px;
      gap: 2px;
      border: 1.5px solid #e2e8f0;
    }

    .cts-seg-btn {
      appearance: none;
      border: none;
      background: transparent;
      color: #475569;
      font-weight: 800;
      font-size: 11.5px;
      padding: 5px 9px;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.15s ease;
      font-family: inherit;
      white-space: nowrap;
    }

    .cts-seg-btn.active {
      background: #ffffff;
      color: #db2777;
      box-shadow: 0 2px 5px rgba(15, 23, 42, 0.10);
    }

    /* BPM スライダー */
    .cts-bpm-wrap {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 10px;
      padding: 4px 9px;
      font-size: 11.5px;
      font-weight: 800;
      color: #334155;
    }

    .cts-bpm-val {
      min-width: 30px;
      text-align: center;
      color: #ec4899;
      font-size: 13px;
      font-variant-numeric: tabular-nums;
    }

    .cts-bpm-slider {
      width: 88px;
      accent-color: #ec4899;
      cursor: pointer;
    }

    /* プリセットバー */
    .cts-preset-label {
      font-size: 11.5px;
      font-weight: 800;
      color: var(--cts-muted);
      margin-right: 2px;
    }

    .cts-preset-btn {
      background: #fffbeb;
      color: #b45309;
      border: 1.5px solid #fde68a;
      padding: 5px 10px;
      font-size: 11.5px;
    }
    .cts-preset-btn:hover {
      background: #fef3c7;
    }
    .cts-preset-btn.active {
      background: #f59e0b;
      color: #fff;
      border-color: #d97706;
    }

    /* シーケンサー盤面カード */
    .cts-board-card {
      background: var(--cts-card);
      border: 2px solid #fbcfe8;
      border-radius: 16px;
      padding: 8px 10px;
      box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06);
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }

    .cts-board-inner {
      min-width: 650px;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .cts-section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2px;
    }

    .cts-section-title {
      font-size: 11.5px;
      font-weight: 800;
      color: #475569;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .cts-hint-inline {
      font-size: 10.5px;
      font-weight: 700;
      color: #94a3b8;
    }

    /* ステップ番号インジケーター行 */
    .cts-grid-row {
      display: grid;
      grid-template-columns: 82px repeat(16, minmax(30px, 1fr));
      gap: 3px;
      align-items: center;
    }

    .cts-step-num {
      text-align: center;
      font-size: 10.5px;
      font-weight: 800;
      color: #94a3b8;
      padding: 2px 0;
      border-radius: 6px;
      transition: background 0.08s ease, color 0.08s ease, transform 0.08s ease;
      font-variant-numeric: tabular-nums;
    }

    .cts-step-num.beat-start {
      color: #0284c7;
      background: #f0f9ff;
    }

    .cts-step-num.current {
      background: #ec4899;
      color: #ffffff;
      transform: scale(1.08);
      box-shadow: 0 2px 6px rgba(236, 72, 153, 0.40);
    }

    /* 行ラベル（音階・ドラム名） */
    .cts-row-label {
      appearance: none;
      border: 1.5px solid #e2e8f0;
      border-radius: 8px;
      padding: 3px 6px;
      font-size: 11.5px;
      font-weight: 800;
      color: var(--cts-text);
      background: #f8fafc;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 3px;
      height: 28px;
      font-family: inherit;
      transition: transform 0.08s ease, filter 0.1s ease;
    }

    .cts-row-label:active {
      transform: scale(0.95);
    }

    .cts-row-sub {
      font-size: 9.5px;
      font-weight: 700;
      opacity: 0.7;
    }

    /* シーケンサーセル */
    .cts-cell {
      height: 28px;
      border-radius: 7px;
      border: 1.5px solid #e2e8f0;
      background: #f8fafc;
      cursor: pointer;
      position: relative;
      transition: transform 0.08s ease, background 0.08s ease, border-color 0.08s ease, box-shadow 0.08s ease;
      touch-action: none;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* 4ステップごとのグループ色分け */
    .cts-cell.group-alt {
      background: #f1f5f9;
      border-color: #dbeafe;
    }

    .cts-cell:hover {
      border-color: #f472b6;
      transform: translateY(-1px);
    }

    .cts-cell.on {
      background: var(--cell-color, #ec4899);
      border-color: var(--cell-border, #db2777);
      box-shadow: 0 3px 0 var(--cell-border, #db2777), 0 4px 10px rgba(15, 23, 42, 0.12);
    }

    .cts-cell.on::after {
      content: '';
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.88);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
    }

    /* 再生中のステップ列ハイライト */
    .cts-cell.col-active {
      background: #fff1f2;
      border-color: #f472b6;
    }

    .cts-cell.on.col-active {
      background: var(--cell-color, #ec4899);
      transform: scale(1.1);
      box-shadow: 0 0 0 3px rgba(236, 72, 153, 0.35), 0 4px 12px rgba(236, 72, 153, 0.35);
      z-index: 2;
    }

    .cts-divider {
      height: 2px;
      background: linear-gradient(90deg, #fbcfe8, #bae6fd, #a7f3d0);
      border-radius: 99px;
      margin: 4px 0 2px;
    }

    /* フッターシェアバー */
    .cts-footer {
      background: var(--cts-card);
      border: 2px solid #a7f3d0;
      border-radius: 14px;
      padding: 8px 12px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.08);
    }

    .cts-code-preview {
      display: flex;
      align-items: center;
      gap: 6px;
      flex: 1;
      min-width: 200px;
      background: #f8fafc;
      border: 1.5px dashed #cbd5e1;
      border-radius: 10px;
      padding: 5px 10px;
      font-size: 11.5px;
      color: #475569;
    }

    .cts-code-text {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-weight: 700;
      color: #0f172a;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      user-select: text;
      -webkit-user-select: text;
    }

    .cts-footer-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    /* トースト通知 */
    .cts-toast {
      position: fixed;
      left: 50%;
      bottom: 24px;
      transform: translateX(-50%) translateY(20px);
      background: #0f172a;
      color: #ffffff;
      padding: 10px 18px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 800;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.25);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease, transform 0.2s ease;
      z-index: 9999;
      white-space: nowrap;
    }

    .cts-toast.show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }

    /* モーダル共通 */
    .cts-modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.45);
      backdrop-filter: blur(4px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 9990;
    }

    .cts-modal-backdrop.open {
      display: flex;
    }

    .cts-modal {
      width: 100%;
      max-width: 500px;
      max-height: 90vh;
      overflow-y: auto;
      background: #ffffff;
      border: 3px solid #bae6fd;
      border-radius: 20px;
      padding: 18px 20px;
      box-shadow: 0 20px 50px rgba(15, 23, 42, 0.22);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .cts-modal h2 {
      margin: 0;
      font-size: 17px;
      font-weight: 800;
      color: var(--cts-text);
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .cts-modal p {
      margin: 0;
      font-size: 12.5px;
      color: var(--cts-muted);
      line-height: 1.5;
    }

    .cts-field {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .cts-field-label {
      font-size: 12px;
      font-weight: 800;
      color: #334155;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .cts-field-hint {
      font-size: 11px;
      font-weight: 700;
      color: #0284c7;
    }

    .cts-input {
      width: 100%;
      border: 2px solid #cbd5e1;
      border-radius: 10px;
      padding: 8px 11px;
      font-size: 13px;
      font-weight: 700;
      font-family: inherit;
      color: #0f172a;
      background: #f8fafc;
      user-select: text;
      -webkit-user-select: text;
    }

    .cts-input:focus {
      outline: none;
      border-color: #0ea5e9;
      background: #ffffff;
    }

    .cts-export-actions {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 8px;
    }

    .cts-export-actions .cts-btn {
      padding: 10px 12px;
      font-size: 13px;
    }

    .cts-export-status {
      font-size: 12px;
      font-weight: 700;
      color: #0369a1;
      background: #f0f9ff;
      border: 1.5px solid #bae6fd;
      border-radius: 10px;
      padding: 8px 11px;
      line-height: 1.45;
      display: none;
    }

    .cts-export-status.show {
      display: block;
    }

    .cts-guide-box {
      background: #f8fafc;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 11.5px;
      color: #475569;
      line-height: 1.55;
    }

    .cts-guide-box summary {
      cursor: pointer;
      font-weight: 800;
      color: #1e293b;
      font-size: 12px;
    }

    .cts-guide-box ul {
      margin: 6px 0 0;
      padding-left: 18px;
    }

    .cts-guide-box li + li {
      margin-top: 4px;
    }

    .cts-textarea {
      width: 100%;
      min-height: 86px;
      border: 2px solid #cbd5e1;
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 13px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      color: #0f172a;
      background: #f8fafc;
      resize: vertical;
      user-select: text;
      -webkit-user-select: text;
    }

    .cts-textarea:focus {
      outline: none;
      border-color: #ec4899;
      background: #ffffff;
    }

    .cts-modal-error {
      font-size: 12px;
      font-weight: 800;
      color: #e11d48;
      min-height: 18px;
    }

    .cts-modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      flex-wrap: wrap;
    }

    @media (max-width: 680px) {
      .cts-root {
        padding: 6px 6px 16px;
      }
      .cts-header {
        padding: 8px 10px;
      }
      .cts-eq-wrap {
        max-width: 100%;
        order: 3;
        width: 100%;
      }
      .cts-cell, .cts-row-label {
        height: 28px;
      }
    }
  `;
  document.head.appendChild(style);
}

// ============================================================
// ランク判定（創作ポイント）
// ============================================================
function getCreatorRank(score) {
  if (score >= 1200) return '👑 天才ピコピコ作曲家';
  if (score >= 700) return '🌟 ポップクリエイター';
  if (score >= 350) return '🎹 ヒットメーカー';
  if (score >= 120) return '🎧 ビート職人';
  return '🎵 見習い作曲家';
}

// ============================================================
// メインマウント関数
// ============================================================
export function mount(container, ctx = {}) {
  injectStyles();

  // ポータルのBGMと被らないように停止
  if (ctx.sound && typeof ctx.sound.stopBgm === 'function') {
    try {
      ctx.sound.stopBgm();
    } catch {
      // ignore
    }
  }

  const audio = new ChiptuneAudioEngine();
  if (ctx.sound && typeof ctx.sound.isMuted === 'function') {
    audio.setMuted(ctx.sound.isMuted());
  }

  // 初期状態：「冒険スタート」プリセットを読み込んでおく（すぐ再生して楽しめる！）
  const initialPreset = PRESETS.adventure;
  const state = {
    scale: initialPreset.scale,
    timbre: initialPreset.timbre,
    bpm: initialPreset.bpm,
    melody: parsePatternRows(initialPreset.melody),
    drums: parsePatternRows(initialPreset.drums),
    activePreset: initialPreset.id,
    isPlaying: false,
    currentStep: -1,
    // 創作ポイント計算用
    editCount: 0,
    loopsCompleted: 0,
    shareBonus: 0,
    importBonus: 0,
    creationScore: 0,
    bestScore: (ctx.score && typeof ctx.score.getBest === 'function')
      ? (ctx.score.getBest(meta.id) || 0)
      : 0,
  };

  // スケジューラ用変数
  let schedulerTimerId = null;
  let rafId = null;
  let nextStepTime = 0;
  let scheduledStep = 0;
  const visualQueue = []; // { step, time, energy: number[] }
  const eqLevels = Array(STEPS).fill(0.12);

  // ドラッグ連続塗り状態
  let isDragging = false;
  let dragTargetValue = true;
  let dragTrackType = null; // 'melody' | 'drums'
  let lastPaintedKey = '';

  // DOM 構築
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'cts-root';

  root.innerHTML = `
    <div class="cts-shell">
      <!-- コンパクト上部バー（イコライザー・スコア・着信音書き出し） -->
      <header class="cts-header">
        <div class="cts-eq-wrap" aria-label="イコライザー">
          ${Array.from({ length: STEPS }, (_, i) => `<div class="cts-eq-bar" data-eq="${i}"></div>`).join('')}
        </div>

        <div class="cts-score-box">
          <span class="cts-pill" data-role="score-pill">✨ 創作 0 pt</span>
          <span class="cts-pill sky" data-role="best-pill">🏆 ベスト ${state.bestScore} pt</span>
          <span class="cts-pill mint" data-role="rank-pill">${getCreatorRank(0)}</span>
          <button type="button" class="cts-btn cts-btn-ringtone" data-action="open-export">📱 着信音として保存 / 送る</button>
        </div>
      </header>

      <!-- コントロールパネル -->
      <section class="cts-controls">
        <div class="cts-ctrl-row">
          <button type="button" class="cts-btn cts-btn-play" data-action="toggle-play">▶ 再生</button>

          <div class="cts-bpm-wrap">
            <span>BPM</span>
            <input type="range" class="cts-bpm-slider" min="${BPM_MIN}" max="${BPM_MAX}" value="${state.bpm}" data-role="bpm-slider" aria-label="BPM">
            <span class="cts-bpm-val" data-role="bpm-val">${state.bpm}</span>
          </div>

          <div class="cts-seg-group" role="group" aria-label="音階切替">
            <button type="button" class="cts-seg-btn ${state.scale === 'penta' ? 'active' : ''}" data-scale="penta">✨ ペンタ(ハズレなし)</button>
            <button type="button" class="cts-seg-btn ${state.scale === 'major' ? 'active' : ''}" data-scale="major">🎵 ドレミ8音</button>
          </div>

          <div class="cts-seg-group" role="group" aria-label="音色切替">
            ${TIMBRES.map((t) => `<button type="button" class="cts-seg-btn ${state.timbre === t.id ? 'active' : ''}" data-timbre="${t.id}">${t.emoji} ${t.name}</button>`).join('')}
          </div>
        </div>

        <div class="cts-ctrl-row">
          <span class="cts-preset-label">🎼 プリセット:</span>
          ${Object.values(PRESETS).map((p) => `<button type="button" class="cts-btn cts-preset-btn ${state.activePreset === p.id ? 'active' : ''}" data-preset="${p.id}">${p.emoji} ${p.name}</button>`).join('')}
          <button type="button" class="cts-btn cts-btn-random" data-action="random">🎲 ランダム作曲</button>
          <button type="button" class="cts-btn cts-btn-clear" data-action="clear">🗑️ クリア</button>
        </div>
      </section>

      <!-- シーケンサー盤面 -->
      <section class="cts-board-card">
        <div class="cts-board-inner">
          <div class="cts-section-head">
            <span class="cts-section-title">🎹 メロディ（8音階 × 16ステップ）</span>
            <span class="cts-hint-inline">💡 ドラッグで連続ON/OFF・Spaceで再生/停止</span>
          </div>

          <!-- ステップ番号 -->
          <div class="cts-grid-row" data-role="step-header">
            <div style="font-size:10.5px;font-weight:800;color:#94a3b8;text-align:center;">STEP</div>
            ${Array.from({ length: STEPS }, (_, s) => `<div class="cts-step-num ${s % 4 === 0 ? 'beat-start' : ''}" data-step-num="${s}">${s + 1}</div>`).join('')}
          </div>

          <!-- メロディグリッド -->
          <div data-role="melody-grid"></div>

          <div class="cts-divider"></div>

          <div class="cts-section-head">
            <span class="cts-section-title">🥁 ドラム（3レーン × 16ステップ）</span>
            <span class="cts-hint-inline">左のラベルで試聴</span>
          </div>

          <!-- ドラムグリッド -->
          <div data-role="drum-grid"></div>
        </div>
      </section>

      <!-- シェア＆曲コードバー -->
      <footer class="cts-footer">
        <div class="cts-code-preview">
          <span>🔗 曲コード:</span>
          <span class="cts-code-text" data-role="code-text"></span>
        </div>
        <div class="cts-footer-actions">
          <button type="button" class="cts-btn cts-btn-ringtone" data-action="open-export">⬇️ WAV保存 / メール送信</button>
          <button type="button" class="cts-btn cts-btn-share" data-action="share-discord">📋 曲コードコピー</button>
          <button type="button" class="cts-btn cts-btn-load" data-action="open-load">📥 曲コード読込</button>
        </div>
      </footer>
    </div>

    <!-- トースト -->
    <div class="cts-toast" data-role="toast"></div>

    <!-- スマホ着信音・WAV書き出しモーダル -->
    <div class="cts-modal-backdrop" data-role="export-modal" aria-hidden="true">
      <div class="cts-modal" role="dialog" aria-modal="true" aria-labelledby="cts-export-title">
        <h2 id="cts-export-title">📱 スマホ着信音として保存・送信</h2>
        <p>作った曲を <strong>WAV音声ファイル</strong> に書き出します。iPhoneの着信音上限（30秒）に収まる長さで出力されます。</p>

        <div class="cts-field">
          <label class="cts-field-label" for="cts-export-name">
            <span>ファイル名</span>
            <span class="cts-field-hint">.wav が自動で付きます</span>
          </label>
          <input id="cts-export-name" type="text" class="cts-input" data-role="export-name" value="my-ringtone" maxlength="40" placeholder="my-ringtone">
        </div>

        <div class="cts-field">
          <div class="cts-field-label">
            <span>長さ（ループ回数）</span>
            <span class="cts-field-hint" data-role="export-duration">約 8.0 秒</span>
          </div>
          <div class="cts-seg-group" role="group" aria-label="書き出し長さ">
            <button type="button" class="cts-seg-btn" data-export-loops="2">短め (2回)</button>
            <button type="button" class="cts-seg-btn active" data-export-loops="4">着信音おすすめ (4回)</button>
            <button type="button" class="cts-seg-btn" data-export-loops="8">長め (最大8回/30秒内)</button>
          </div>
        </div>

        <div class="cts-export-actions">
          <button type="button" class="cts-btn cts-btn-ringtone" data-action="download-wav">⬇️ WAVをダウンロード</button>
          <button type="button" class="cts-btn cts-btn-mail" data-action="email-wav">✉️ メールでスマホへ送る</button>
          <button type="button" class="cts-btn cts-btn-share" data-action="share-wav" style="display:none;">📤 スマホで共有する</button>
        </div>

        <div class="cts-export-status" data-role="export-status"></div>

        <details class="cts-guide-box">
          <summary>📖 スマホの着信音にする手順（Android / iPhone）</summary>
          <ul>
            <li><strong>Android</strong>：ダウンロードした <code>.wav</code>（またはメール添付から保存したファイル）を、スマホの「設定 → 音とバイブレーション → 着信音 → 追加」から選ぶだけで設定できます。</li>
            <li><strong>iPhone</strong>：保存した <code>.wav</code> を無料アプリ「GarageBand」で読み込み、「共有 → 着信音」として書き出すと設定できます（30秒以内対応済み）。</li>
          </ul>
        </details>

        <div class="cts-modal-actions">
          <button type="button" class="cts-btn cts-btn-secondary" data-action="close-export">閉じる</button>
        </div>
      </div>
    </div>

    <!-- 曲コード読み込みモーダル -->
    <div class="cts-modal-backdrop" data-role="load-modal" aria-hidden="true">
      <div class="cts-modal" role="dialog" aria-modal="true" aria-labelledby="cts-modal-title">
        <h2 id="cts-modal-title">📥 曲コードを読み込んで再生</h2>
        <p>友だちから送られた <strong>CTS1-...</strong> の曲コードを貼り付けてね！（Discordのシェア文を丸ごと貼り付けてもOK！）</p>
        <textarea class="cts-textarea" data-role="load-input" placeholder="例: CTS1-gT... または Discordのメッセージ丸ごと"></textarea>
        <div class="cts-modal-error" data-role="load-error"></div>
        <div class="cts-modal-actions">
          <button type="button" class="cts-btn cts-btn-secondary" data-action="close-load">キャンセル</button>
          <button type="button" class="cts-btn cts-btn-play" data-action="apply-load">▶ 読み込んで再生</button>
        </div>
      </div>
    </div>
  `;

  container.appendChild(root);

  // 主要要素参照
  const playBtn = root.querySelector('[data-action="toggle-play"]');
  const bpmSlider = root.querySelector('[data-role="bpm-slider"]');
  const bpmValEl = root.querySelector('[data-role="bpm-val"]');
  const melodyGridEl = root.querySelector('[data-role="melody-grid"]');
  const drumGridEl = root.querySelector('[data-role="drum-grid"]');
  const codeTextEl = root.querySelector('[data-role="code-text"]');
  const scorePillEl = root.querySelector('[data-role="score-pill"]');
  const bestPillEl = root.querySelector('[data-role="best-pill"]');
  const rankPillEl = root.querySelector('[data-role="rank-pill"]');
  const toastEl = root.querySelector('[data-role="toast"]');
  const loadModalEl = root.querySelector('[data-role="load-modal"]');
  const loadInputEl = root.querySelector('[data-role="load-input"]');
  const loadErrorEl = root.querySelector('[data-role="load-error"]');
  const exportModalEl = root.querySelector('[data-role="export-modal"]');
  const exportNameEl = root.querySelector('[data-role="export-name"]');
  const exportDurationEl = root.querySelector('[data-role="export-duration"]');
  const exportStatusEl = root.querySelector('[data-role="export-status"]');
  const downloadWavBtn = root.querySelector('[data-action="download-wav"]');
  const emailWavBtn = root.querySelector('[data-action="email-wav"]');
  const shareWavBtn = root.querySelector('[data-action="share-wav"]');
  const eqBars = Array.from(root.querySelectorAll('.cts-eq-bar'));
  const stepNumEls = Array.from(root.querySelectorAll('[data-step-num]'));

  // セル参照キャッシュ（高速ハイライト更新用）
  const melodyCells = Array.from({ length: MELODY_ROWS }, () => Array(STEPS).fill(null));
  const drumCells = Array.from({ length: DRUM_ROWS }, () => Array(STEPS).fill(null));
  const melodyLabelBtns = [];

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2400);
  }

  // ============================================================
  // 創作ポイント計算＆月間スコア送信
  // ============================================================
  function updateCreationScore(shouldSubmit = false) {
    let melodyNotes = 0;
    let drumNotes = 0;
    const usedRows = new Set();
    for (let r = 0; r < MELODY_ROWS; r++) {
      for (let s = 0; s < STEPS; s++) {
        if (state.melody[r][s]) {
          melodyNotes++;
          usedRows.add(r);
        }
      }
    }
    for (let r = 0; r < DRUM_ROWS; r++) {
      for (let s = 0; s < STEPS; s++) {
        if (state.drums[r][s]) drumNotes++;
      }
    }

    const patternPoints = Math.min(260, melodyNotes * 6 + drumNotes * 4 + usedRows.size * 14);
    const editPoints = Math.min(400, state.editCount * 10);
    const loopPoints = Math.min(450, state.loopsCompleted * 35);
    const total = patternPoints + editPoints + loopPoints + state.shareBonus + state.importBonus;

    state.creationScore = total;
    scorePillEl.textContent = `✨ 創作 ${total} pt`;
    rankPillEl.textContent = getCreatorRank(total);

    if (shouldSubmit && total > 0 && ctx.score && typeof ctx.score.submit === 'function') {
      try {
        const res = ctx.score.submit(meta.id, total);
        if (res && typeof res.best === 'number') {
          state.bestScore = res.best;
          bestPillEl.textContent = `🏆 ベスト ${state.bestScore} pt`;
        }
      } catch {
        // ignore
      }
    }
  }

  function updateCodePreview() {
    codeTextEl.textContent = encodeSongCode(state);
  }

  // ============================================================
  // グリッドDOM生成＆同期
  // ============================================================
  function buildGrids() {
    melodyGridEl.innerHTML = '';
    melodyLabelBtns.length = 0;
    const scaleNotes = SCALES[state.scale].notes;

    for (let r = 0; r < MELODY_ROWS; r++) {
      const rowEl = document.createElement('div');
      rowEl.className = 'cts-grid-row';
      rowEl.style.marginTop = r === 0 ? '0' : '3px';

      const color = ROW_COLORS[r];
      const labelBtn = document.createElement('button');
      labelBtn.type = 'button';
      labelBtn.className = 'cts-row-label';
      labelBtn.style.background = color.light;
      labelBtn.style.borderColor = color.main;
      labelBtn.innerHTML = `<span>${scaleNotes[r].label}</span><span class="cts-row-sub">${scaleNotes[r].sub}</span>`;
      labelBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const note = SCALES[state.scale].notes[r];
        audio.playNote(note.freq, state.timbre, null, 0.25);
        boostEqBar(r * 2, 0.85);
      });
      melodyLabelBtns.push(labelBtn);
      rowEl.appendChild(labelBtn);

      for (let s = 0; s < STEPS; s++) {
        const cell = document.createElement('div');
        cell.className = 'cts-cell' + (Math.floor(s / 4) % 2 === 1 ? ' group-alt' : '');
        cell.style.setProperty('--cell-color', color.main);
        cell.style.setProperty('--cell-border', color.border);
        cell.dataset.track = 'melody';
        cell.dataset.row = String(r);
        cell.dataset.step = String(s);
        if (state.melody[r][s]) cell.classList.add('on');
        melodyCells[r][s] = cell;
        rowEl.appendChild(cell);
      }

      melodyGridEl.appendChild(rowEl);
    }

    drumGridEl.innerHTML = '';
    for (let r = 0; r < DRUM_ROWS; r++) {
      const track = DRUM_TRACKS[r];
      const rowEl = document.createElement('div');
      rowEl.className = 'cts-grid-row';
      rowEl.style.marginTop = r === 0 ? '0' : '3px';

      const labelBtn = document.createElement('button');
      labelBtn.type = 'button';
      labelBtn.className = 'cts-row-label';
      labelBtn.style.background = track.light;
      labelBtn.style.borderColor = track.color;
      labelBtn.innerHTML = `<span>${track.emoji} ${track.name}</span>`;
      labelBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        audio.playDrum(track.id);
        boostEqBar(r * 5 + 2, 0.9);
      });
      rowEl.appendChild(labelBtn);

      for (let s = 0; s < STEPS; s++) {
        const cell = document.createElement('div');
        cell.className = 'cts-cell' + (Math.floor(s / 4) % 2 === 1 ? ' group-alt' : '');
        cell.style.setProperty('--cell-color', track.color);
        cell.style.setProperty('--cell-border', track.border);
        cell.dataset.track = 'drums';
        cell.dataset.row = String(r);
        cell.dataset.step = String(s);
        if (state.drums[r][s]) cell.classList.add('on');
        drumCells[r][s] = cell;
        rowEl.appendChild(cell);
      }

      drumGridEl.appendChild(rowEl);
    }
  }

  function syncGridVisuals() {
    const scaleNotes = SCALES[state.scale].notes;
    for (let r = 0; r < MELODY_ROWS; r++) {
      if (melodyLabelBtns[r]) {
        melodyLabelBtns[r].innerHTML = `<span>${scaleNotes[r].label}</span><span class="cts-row-sub">${scaleNotes[r].sub}</span>`;
      }
      for (let s = 0; s < STEPS; s++) {
        melodyCells[r][s].classList.toggle('on', state.melody[r][s]);
      }
    }
    for (let r = 0; r < DRUM_ROWS; r++) {
      for (let s = 0; s < STEPS; s++) {
        drumCells[r][s].classList.toggle('on', state.drums[r][s]);
      }
    }
    // UIボタン状態同期
    bpmSlider.value = String(state.bpm);
    bpmValEl.textContent = String(state.bpm);
    root.querySelectorAll('[data-scale]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.scale === state.scale);
    });
    root.querySelectorAll('[data-timbre]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.timbre === state.timbre);
    });
    root.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.preset === state.activePreset);
    });

    updateCodePreview();
    updateCreationScore(false);
  }

  // ============================================================
  // セル操作（タップ＆ドラッグ連続塗り）
  // ============================================================
  function applyCellValue(track, r, s, value) {
    const key = `${track}:${r}:${s}`;
    if (key === lastPaintedKey) return;
    lastPaintedKey = key;

    const grid = track === 'melody' ? state.melody : state.drums;
    const cellEl = track === 'melody' ? melodyCells[r][s] : drumCells[r][s];

    if (grid[r][s] === value) return;
    grid[r][s] = value;
    cellEl.classList.toggle('on', value);
    state.activePreset = null;
    root.querySelectorAll('[data-preset]').forEach((b) => b.classList.remove('active'));

    // ONにした瞬間はプレビュー音＆イコライザー反応
    if (value) {
      if (track === 'melody') {
        const note = SCALES[state.scale].notes[r];
        audio.playNote(note.freq, state.timbre, null, 0.22);
        boostEqBar(s, 0.85);
      } else {
        audio.playDrum(DRUM_TRACKS[r].id);
        boostEqBar(s, 0.9);
      }
    }

    state.editCount++;
    updateCodePreview();
    updateCreationScore(state.editCount % 5 === 0);
  }

  function handleBoardPointerDown(e) {
    const cell = e.target.closest('.cts-cell');
    if (!cell) return;
    e.preventDefault();
    const track = cell.dataset.track;
    const r = Number(cell.dataset.row);
    const s = Number(cell.dataset.step);
    const grid = track === 'melody' ? state.melody : state.drums;

    isDragging = true;
    dragTrackType = track;
    dragTargetValue = !grid[r][s];
    lastPaintedKey = '';
    applyCellValue(track, r, s, dragTargetValue);
  }

  function handleBoardPointerMove(e) {
    if (!isDragging) return;
    const target = document.elementFromPoint(e.clientX, e.clientY);
    if (!target) return;
    const cell = target.closest('.cts-cell');
    if (!cell || cell.dataset.track !== dragTrackType) return;
    const r = Number(cell.dataset.row);
    const s = Number(cell.dataset.step);
    applyCellValue(dragTrackType, r, s, dragTargetValue);
  }

  function handlePointerUp() {
    isDragging = false;
    dragTrackType = null;
    lastPaintedKey = '';
  }

  // ============================================================
  // イコライザー＆ステップ列ハイライト
  // ============================================================
  function boostEqBar(index, amount) {
    const idx = Math.max(0, Math.min(STEPS - 1, index));
    eqLevels[idx] = Math.max(eqLevels[idx], amount);
    if (idx > 0) eqLevels[idx - 1] = Math.max(eqLevels[idx - 1], amount * 0.55);
    if (idx < STEPS - 1) eqLevels[idx + 1] = Math.max(eqLevels[idx + 1], amount * 0.55);
  }

  function setActiveColumn(stepIndex) {
    if (state.currentStep === stepIndex) return;
    const prev = state.currentStep;
    if (prev >= 0 && prev < STEPS) {
      stepNumEls[prev].classList.remove('current');
      for (let r = 0; r < MELODY_ROWS; r++) melodyCells[r][prev].classList.remove('col-active');
      for (let r = 0; r < DRUM_ROWS; r++) drumCells[r][prev].classList.remove('col-active');
    }
    state.currentStep = stepIndex;
    if (stepIndex >= 0 && stepIndex < STEPS) {
      stepNumEls[stepIndex].classList.add('current');
      for (let r = 0; r < MELODY_ROWS; r++) melodyCells[r][stepIndex].classList.add('col-active');
      for (let r = 0; r < DRUM_ROWS; r++) drumCells[r][stepIndex].classList.add('col-active');
    }
  }

  // ============================================================
  // Lookahead 精密スケジューラ
  // ============================================================
  function scheduleStep(step, time) {
    const stepDuration = 60 / state.bpm / 4; // 16分音符
    const scaleNotes = SCALES[state.scale].notes;
    const hitRows = [];

    for (let r = 0; r < MELODY_ROWS; r++) {
      if (state.melody[r][step]) {
        audio.playNote(scaleNotes[r].freq, state.timbre, time, stepDuration * 1.45);
        hitRows.push(r);
      }
    }

    let drumHit = 0;
    for (let r = 0; r < DRUM_ROWS; r++) {
      if (state.drums[r][step]) {
        audio.playDrum(DRUM_TRACKS[r].id, time);
        drumHit += r === 2 ? 0.95 : 0.7;
      }
    }

    visualQueue.push({ step, time, hitRows, drumHit });
  }

  function schedulerTick() {
    if (!state.isPlaying) return;
    const lookahead = 0.11; // 110ms 先まで予約
    const now = audio.currentTime;
    while (nextStepTime < now + lookahead) {
      scheduleStep(scheduledStep, nextStepTime);
      const stepDuration = 60 / state.bpm / 4;
      nextStepTime += stepDuration;
      scheduledStep = (scheduledStep + 1) % STEPS;
    }
  }

  function animationLoop() {
    const now = audio.currentTime;

    // 予約時刻に達したステップを画面反映
    while (visualQueue.length > 0 && visualQueue[0].time <= now + 0.015) {
      const ev = visualQueue.shift();
      setActiveColumn(ev.step);

      // 16ステップ完走ごとに創作ポイント加算＆スコア記録
      if (ev.step === STEPS - 1 && state.isPlaying) {
        state.loopsCompleted++;
        updateCreationScore(true);
      }

      // イコライザーを跳ねさせる
      if (ev.hitRows.length > 0) {
        ev.hitRows.forEach((r) => {
          const barIdx = Math.min(STEPS - 1, (MELODY_ROWS - 1 - r) * 2 + (ev.step % 2));
          boostEqBar(barIdx, 0.85 + Math.random() * 0.15);
        });
      }
      if (ev.drumHit > 0) {
        boostEqBar(ev.step, Math.min(1, 0.55 + ev.drumHit * 0.4));
        boostEqBar(0, Math.min(1, ev.drumHit * 0.85));
      }
    }

    // イコライザーバーの滑らかな減衰描画
    for (let i = 0; i < STEPS; i++) {
      eqLevels[i] = Math.max(0.12, eqLevels[i] * 0.88);
      const pct = Math.round(eqLevels[i] * 100);
      eqBars[i].style.height = `${pct}%`;
    }

    rafId = requestAnimationFrame(animationLoop);
  }

  function startPlayback() {
    if (state.isPlaying) return;
    const audioCtx = audio.ensureContext();
    if (!audioCtx) {
      showToast('音声を再生できませんでした');
      return;
    }
    state.isPlaying = true;
    scheduledStep = 0;
    visualQueue.length = 0;
    nextStepTime = audio.currentTime + 0.04;

    playBtn.textContent = '⏹ 停止';
    playBtn.classList.add('playing');

    schedulerTimerId = setInterval(schedulerTick, 25);
    schedulerTick();
  }

  function stopPlayback() {
    if (!state.isPlaying) return;
    state.isPlaying = false;
    if (schedulerTimerId) {
      clearInterval(schedulerTimerId);
      schedulerTimerId = null;
    }
    visualQueue.length = 0;
    setActiveColumn(-1);

    playBtn.textContent = '▶ 再生';
    playBtn.classList.remove('playing');
  }

  function togglePlayback() {
    if (state.isPlaying) stopPlayback();
    else startPlayback();
  }

  // ============================================================
  // モーダル操作（スマホ着信音・WAV書き出し＆メール送信）
  // ============================================================
  let exportLoops = 4;
  let isExporting = false;

  function hasAnyNotes() {
    for (let r = 0; r < MELODY_ROWS; r++) {
      for (let s = 0; s < STEPS; s++) {
        if (state.melody[r][s]) return true;
      }
    }
    for (let r = 0; r < DRUM_ROWS; r++) {
      for (let s = 0; s < STEPS; s++) {
        if (state.drums[r][s]) return true;
      }
    }
    return false;
  }

  function sanitizeFilename(raw) {
    const cleaned = (raw || '')
      .trim()
      .replace(/\.wav$/i, '')
      .replace(/[\\/:*?"<>|]/g, '_')
      .slice(0, 40);
    return cleaned || 'my-ringtone';
  }

  function updateExportDurationLabel() {
    const loops = getEffectiveLoops(state.bpm, exportLoops);
    const sec = getRenderDurationSec(state.bpm, exportLoops);
    exportDurationEl.textContent = `約 ${sec.toFixed(1)} 秒（${loops}ループ・30秒以内）`;
  }

  function supportsFileShare() {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
      return false;
    }
    try {
      const dummy = new File([new Uint8Array(4)], 'test.wav', { type: 'audio/wav' });
      return navigator.canShare({ files: [dummy] });
    } catch {
      return false;
    }
  }

  function setExportBusy(busy) {
    isExporting = busy;
    downloadWavBtn.disabled = busy;
    emailWavBtn.disabled = busy;
    shareWavBtn.disabled = busy;
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function openExportModal() {
    if (!hasAnyNotes()) {
      showToast('先にマス目をポチッと押して曲を作ってね！');
      return;
    }
    exportStatusEl.textContent = '';
    exportStatusEl.classList.remove('show');
    shareWavBtn.style.display = supportsFileShare() ? 'inline-flex' : 'none';
    updateExportDurationLabel();
    exportModalEl.classList.add('open');
    exportModalEl.setAttribute('aria-hidden', 'false');
  }

  function closeExportModal() {
    exportModalEl.classList.remove('open');
    exportModalEl.setAttribute('aria-hidden', 'true');
  }

  async function handleDownloadWav() {
    if (isExporting) return;
    setExportBusy(true);
    exportStatusEl.textContent = '🎵 WAV音声ファイルを作成中...';
    exportStatusEl.classList.add('show');
    try {
      const baseName = sanitizeFilename(exportNameEl.value);
      const filename = `${baseName}.wav`;
      const { blob, durationSec } = await renderSongToWavBlob(state, exportLoops);
      triggerBlobDownload(blob, filename);

      state.shareBonus = Math.min(200, state.shareBonus + 80);
      updateCreationScore(true);

      exportStatusEl.textContent = `✅ 「${filename}」（${durationSec.toFixed(1)}秒）をダウンロードしました！スマホの着信音やアラームに設定できます。`;
      showToast(`⬇️ ${filename} を保存しました！`);
    } catch (err) {
      exportStatusEl.textContent = `❌ 書き出しに失敗しました：${err && err.message ? err.message : 'エラーが発生しました'}`;
    } finally {
      setExportBusy(false);
    }
  }

  async function handleEmailWav() {
    if (isExporting) return;
    setExportBusy(true);
    exportStatusEl.textContent = '🎵 WAVファイルを作成してメールを準備中...';
    exportStatusEl.classList.add('show');
    try {
      const baseName = sanitizeFilename(exportNameEl.value);
      const filename = `${baseName}.wav`;
      const { blob, durationSec } = await renderSongToWavBlob(state, exportLoops);
      // ブラウザからはメール添付を自動化できないため、先にWAVを保存してからメーラーを開く
      triggerBlobDownload(blob, filename);

      const code = encodeSongCode(state);
      const tObj = TIMBRES.find((t) => t.id === state.timbre) || TIMBRES[0];
      const subject = `【着信音】ピコピコ作曲スタジオ「${baseName}」`;
      const body = [
        `ピコピコ作曲スタジオで作った音楽（${durationSec.toFixed(1)}秒 / BPM ${state.bpm} / ${tObj.name}）です！`,
        '',
        `※ダウンロードされた「${filename}」をこのメールに添付して、自分のスマホ宛に送信してください。`,
        '',
        '【スマホ着信音の設定メモ】',
        '・Android：添付のWAVを保存 → 設定 → 音とバイブレーション → 着信音 → 追加',
        '・iPhone：添付のWAVを保存 → GarageBandで開く → 共有 → 着信音',
        '',
        `曲コード（ブラウザで再編集用）：${code}`,
      ].join('\n');

      const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoUrl;

      state.shareBonus = Math.min(200, state.shareBonus + 80);
      updateCreationScore(true);

      exportStatusEl.textContent = `✉️ 「${filename}」をダウンロードしてメール作成画面を開きました！ダウンロードフォルダの「${filename}」を添付してスマホ宛に送信してください。`;
      showToast('✉️ WAVを保存してメールを開きました！');
    } catch (err) {
      exportStatusEl.textContent = `❌ 準備に失敗しました：${err && err.message ? err.message : 'エラーが発生しました'}`;
    } finally {
      setExportBusy(false);
    }
  }

  async function handleShareWav() {
    if (isExporting) return;
    setExportBusy(true);
    exportStatusEl.textContent = '🎵 共有用のWAVファイルを作成中...';
    exportStatusEl.classList.add('show');
    try {
      const baseName = sanitizeFilename(exportNameEl.value);
      const filename = `${baseName}.wav`;
      const { blob, durationSec } = await renderSongToWavBlob(state, exportLoops);
      const file = new File([blob], filename, { type: 'audio/wav' });

      await navigator.share({
        title: `ピコピコ着信音：${baseName}`,
        text: `ピコピコ作曲スタジオで作った着信音（${durationSec.toFixed(1)}秒）`,
        files: [file],
      });

      state.shareBonus = Math.min(200, state.shareBonus + 80);
      updateCreationScore(true);
      exportStatusEl.textContent = `✅ 「${filename}」を共有しました！`;
      showToast('📤 WAVファイルを共有しました！');
    } catch (err) {
      if (err && err.name === 'AbortError') {
        exportStatusEl.textContent = '共有をキャンセルしました。';
      } else {
        exportStatusEl.textContent = '❌ 共有できませんでした。「WAVをダウンロード」をお試しください。';
      }
    } finally {
      setExportBusy(false);
    }
  }

  // ============================================================
  // モーダル操作（曲コード読み込み）
  // ============================================================
  function openLoadModal() {
    loadErrorEl.textContent = '';
    loadInputEl.value = '';
    loadModalEl.classList.add('open');
    loadModalEl.setAttribute('aria-hidden', 'false');
    setTimeout(() => loadInputEl.focus(), 50);
  }

  function closeLoadModal() {
    loadModalEl.classList.remove('open');
    loadModalEl.setAttribute('aria-hidden', 'true');
  }

  function applyLoadedCode() {
    const decoded = decodeSongCode(loadInputEl.value.trim());
    if (!decoded) {
      loadErrorEl.textContent = '❌ 曲コードが正しくないみたい！CTS1- から始まるコードを貼ってね。';
      return;
    }
    state.scale = decoded.scale;
    state.timbre = decoded.timbre;
    state.bpm = decoded.bpm;
    state.melody = decoded.melody;
    state.drums = decoded.drums;
    state.activePreset = null;
    state.importBonus = Math.min(200, state.importBonus + 100);

    syncGridVisuals();
    updateCreationScore(true);
    closeLoadModal();
    stopPlayback();
    startPlayback();
    showToast('🎵 曲コードを読み込んで再生したよ！');
  }

  // ============================================================
  // イベントリスナー登録
  // ============================================================
  const boardCardEl = root.querySelector('.cts-board-card');
  boardCardEl.addEventListener('pointerdown', handleBoardPointerDown);
  boardCardEl.addEventListener('pointermove', handleBoardPointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);

  playBtn.addEventListener('click', togglePlayback);

  bpmSlider.addEventListener('input', () => {
    state.bpm = Number(bpmSlider.value);
    bpmValEl.textContent = String(state.bpm);
    updateCodePreview();
  });

  // 音階切替
  root.querySelectorAll('[data-scale]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextScale = btn.dataset.scale;
      if (state.scale === nextScale) return;
      state.scale = nextScale;
      state.activePreset = null;
      syncGridVisuals();
      showToast(`🎼 音階を「${SCALES[nextScale].name}」にしたよ！`);
    });
  });

  // 音色切替
  root.querySelectorAll('[data-timbre]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTimbre = btn.dataset.timbre;
      if (state.timbre === nextTimbre) return;
      state.timbre = nextTimbre;
      const tObj = TIMBRES.find((t) => t.id === nextTimbre);
      syncGridVisuals();
      // 試聴音
      audio.playNote(SCALES[state.scale].notes[2].freq, state.timbre, null, 0.25);
      showToast(`${tObj.emoji} 音色を「${tObj.name}」にしたよ！`);
    });
  });

  // プリセット切替
  root.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = PRESETS[btn.dataset.preset];
      if (!preset) return;
      state.scale = preset.scale;
      state.timbre = preset.timbre;
      state.bpm = preset.bpm;
      state.melody = parsePatternRows(preset.melody);
      state.drums = parsePatternRows(preset.drums);
      state.activePreset = preset.id;
      syncGridVisuals();
      stopPlayback();
      startPlayback();
      showToast(`${preset.emoji} プリセット「${preset.name}」を再生中！`);
    });
  });

  // ランダム作曲
  root.querySelector('[data-action="random"]').addEventListener('click', () => {
    const song = generateRandomSong(state.scale);
    state.timbre = song.timbre;
    state.bpm = song.bpm;
    state.melody = song.melody;
    state.drums = song.drums;
    state.activePreset = null;
    state.editCount += 3;
    syncGridVisuals();
    updateCreationScore(true);
    stopPlayback();
    startPlayback();
    showToast('🎲 ランダムで新曲を作ったよ！アレンジしてみてね');
  });

  // クリア
  root.querySelector('[data-action="clear"]').addEventListener('click', () => {
    state.melody = createEmptyGrid(MELODY_ROWS);
    state.drums = createEmptyGrid(DRUM_ROWS);
    state.activePreset = null;
    syncGridVisuals();
    showToast('🗑️ 盤面をクリアしたよ！自由にポチポチ押してね');
  });

  // Discord シェア＆曲コードコピー
  root.querySelector('[data-action="share-discord"]').addEventListener('click', async () => {
    const code = encodeSongCode(state);
    state.shareBonus = Math.min(200, state.shareBonus + 80);
    updateCreationScore(true);

    const tObj = TIMBRES.find((t) => t.id === state.timbre) || TIMBRES[0];
    let ok = false;

    if (ctx.share && typeof ctx.share.copyResult === 'function') {
      ok = await ctx.share.copyResult({
        gameTitle: meta.title,
        scoreText: `創作 ${state.creationScore} pt`,
        rank: getCreatorRank(state.creationScore),
        extra: `曲コード: ${code} (BPM ${state.bpm} / ${tObj.name}) 🎹 読み込んで聴いてね！`,
      });
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(code);
        ok = true;
      } catch {
        ok = false;
      }
    }

    if (ok) {
      showToast('📋 Discord用の曲コードをコピーしたよ！友だちに貼ろう');
    } else {
      showToast('曲コードを選択してコピーしてね！');
    }
  });

  // スマホ着信音・WAV書き出しモーダル
  root.querySelectorAll('[data-action="open-export"]').forEach((btn) => {
    btn.addEventListener('click', openExportModal);
  });
  root.querySelector('[data-action="close-export"]').addEventListener('click', closeExportModal);
  exportModalEl.addEventListener('click', (e) => {
    if (e.target === exportModalEl) closeExportModal();
  });
  root.querySelectorAll('[data-export-loops]').forEach((btn) => {
    btn.addEventListener('click', () => {
      exportLoops = Number(btn.dataset.exportLoops) || 4;
      root.querySelectorAll('[data-export-loops]').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      updateExportDurationLabel();
    });
  });
  downloadWavBtn.addEventListener('click', handleDownloadWav);
  emailWavBtn.addEventListener('click', handleEmailWav);
  shareWavBtn.addEventListener('click', handleShareWav);

  // 読み込みモーダル
  root.querySelector('[data-action="open-load"]').addEventListener('click', openLoadModal);
  root.querySelector('[data-action="close-load"]').addEventListener('click', closeLoadModal);
  root.querySelector('[data-action="apply-load"]').addEventListener('click', applyLoadedCode);
  loadModalEl.addEventListener('click', (e) => {
    if (e.target === loadModalEl) closeLoadModal();
  });

  // Space キーで再生/停止（入力欄・モーダル中は無効）
  function handleKeyDown(e) {
    if (exportModalEl.classList.contains('open')) {
      if (e.key === 'Escape') closeExportModal();
      return;
    }
    if (loadModalEl.classList.contains('open')) {
      if (e.key === 'Escape') closeLoadModal();
      return;
    }
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.code === 'Space') {
      e.preventDefault();
      togglePlayback();
    }
  }
  window.addEventListener('keydown', handleKeyDown);

  // 初期レンダリング＆アニメーションループ開始
  buildGrids();
  syncGridVisuals();
  rafId = requestAnimationFrame(animationLoop);

  return {
    destroy() {
      stopPlayback();
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
      }
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('keydown', handleKeyDown);
      boardCardEl.removeEventListener('pointerdown', handleBoardPointerDown);
      boardCardEl.removeEventListener('pointermove', handleBoardPointerMove);

      audio.destroy();

      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl && styleEl.parentNode) {
        styleEl.parentNode.removeChild(styleEl);
      }
      container.innerHTML = '';
    },
  };
}
