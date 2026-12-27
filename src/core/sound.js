/**
 * HackerGames Core - Zero-Dependency Web Audio Synth & Speech Engine
 * 効果音10種・ループBGM4種・Web Speech発音読み上げ・ミュート管理
 */

const MUTE_STORAGE_KEY = 'hackergames:muted';

let audioCtx = null;
let masterGain = null;
let sfxGain = null;
let bgmGain = null;
let noiseBuffer = null;
let unlockBound = false;

let muted = loadInitialMute();
const muteListeners = new Set();

// BGM スケジューラ状態
let currentBgmStyle = null;
let bgmTimerId = null;
let bgmNextStepTime = 0;
let bgmStepIndex = 0;

function loadInitialMute() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

function saveMute(value) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(MUTE_STORAGE_KEY, value ? '1' : '0');
    }
  } catch {
    // ignore storage errors
  }
}

function getAudioContextClass() {
  if (typeof window === 'undefined') return null;
  return window.AudioContext || window.webkitAudioContext || null;
}

function bindAutoUnlock() {
  if (unlockBound || typeof window === 'undefined') return;
  unlockBound = true;

  const unlock = () => {
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    if (audioCtx.state === 'running') {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      window.removeEventListener('touchstart', unlock, true);
      unlockBound = false;
    }
  };

  window.addEventListener('pointerdown', unlock, { passive: true, capture: true });
  window.addEventListener('keydown', unlock, { passive: true, capture: true });
  window.addEventListener('touchstart', unlock, { passive: true, capture: true });
}

function ensureAudio() {
  const AudioCtx = getAudioContextClass();
  if (!AudioCtx) return null;

  if (!audioCtx) {
    try {
      audioCtx = new AudioCtx();
      masterGain = audioCtx.createGain();
      sfxGain = audioCtx.createGain();
      bgmGain = audioCtx.createGain();

      masterGain.gain.setValueAtTime(muted ? 0 : 0.85, audioCtx.currentTime);
      sfxGain.gain.setValueAtTime(0.9, audioCtx.currentTime);
      bgmGain.gain.setValueAtTime(0.32, audioCtx.currentTime);

      sfxGain.connect(masterGain);
      bgmGain.connect(masterGain);
      masterGain.connect(audioCtx.destination);
    } catch {
      audioCtx = null;
      return null;
    }
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
    bindAutoUnlock();
  }

  return audioCtx;
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.5);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return noiseBuffer;
}

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * 単音シンセをスケジュールする汎用ヘルパー
 */
function scheduleTone(ctx, dest, {
  type = 'sine',
  freq = 440,
  freqEnd = null,
  startTime = ctx.currentTime,
  duration = 0.12,
  attack = 0.006,
  gain = 0.25,
  filterFreq = null,
  filterQ = 1,
}) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(20, freq), startTime);
  if (freqEnd !== null && freqEnd > 0) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);
  }

  const peakTime = startTime + Math.min(attack, duration * 0.45);
  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), peakTime);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  if (filterFreq) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);
    filter.Q.setValueAtTime(filterQ, startTime);
    osc.connect(filter);
    filter.connect(env);
  } else {
    osc.connect(env);
  }

  env.connect(dest);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

/**
 * ノイズバースト（パーカッション・ヒット音用）
 */
function scheduleNoise(ctx, dest, {
  startTime = ctx.currentTime,
  duration = 0.06,
  gain = 0.15,
  filterType = 'highpass',
  filterFreq = 2500,
  filterQ = 1,
}) {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(filterFreq, startTime);
  filter.Q.setValueAtTime(filterQ, startTime);

  const env = ctx.createGain();
  env.gain.setValueAtTime(Math.max(0.0002, gain), startTime);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  src.connect(filter);
  filter.connect(env);
  env.connect(dest);

  src.start(startTime);
  src.stop(startTime + duration + 0.02);
}

/**
 * 効果音を再生する
 * @param {'click' | 'move' | 'drop' | 'hit' | 'correct' | 'wrong' | 'win' | 'lose' | 'powerup' | 'fanfare'} name
 */
export function play(name) {
  if (muted) return;
  try {
    const ctx = ensureAudio();
    if (!ctx || !sfxGain) return;

    const t = ctx.currentTime;

  switch (name) {
    case 'click': {
      scheduleTone(ctx, sfxGain, {
        type: 'triangle',
        freq: 920,
        freqEnd: 1380,
        startTime: t,
        duration: 0.045,
        attack: 0.003,
        gain: 0.22,
      });
      scheduleNoise(ctx, sfxGain, {
        startTime: t,
        duration: 0.02,
        gain: 0.06,
        filterType: 'highpass',
        filterFreq: 4200,
      });
      break;
    }

    case 'move': {
      scheduleTone(ctx, sfxGain, {
        type: 'sine',
        freq: 420,
        freqEnd: 620,
        startTime: t,
        duration: 0.065,
        attack: 0.004,
        gain: 0.18,
      });
      break;
    }

    case 'drop': {
      scheduleTone(ctx, sfxGain, {
        type: 'triangle',
        freq: 280,
        freqEnd: 92,
        startTime: t,
        duration: 0.13,
        attack: 0.004,
        gain: 0.34,
      });
      scheduleNoise(ctx, sfxGain, {
        startTime: t + 0.01,
        duration: 0.06,
        gain: 0.12,
        filterType: 'lowpass',
        filterFreq: 900,
      });
      break;
    }

    case 'hit': {
      scheduleTone(ctx, sfxGain, {
        type: 'sawtooth',
        freq: 190,
        freqEnd: 48,
        startTime: t,
        duration: 0.16,
        attack: 0.003,
        gain: 0.32,
        filterFreq: 900,
      });
      scheduleNoise(ctx, sfxGain, {
        startTime: t,
        duration: 0.11,
        gain: 0.26,
        filterType: 'bandpass',
        filterFreq: 1100,
        filterQ: 0.9,
      });
      break;
    }

    case 'correct': {
      const notes = [880, 1174.66, 1567.98]; // A5, D6, G6 -> 爽快な上昇チャイム
      notes.forEach((freq, i) => {
        const start = t + i * 0.055;
        scheduleTone(ctx, sfxGain, {
          type: 'sine',
          freq,
          startTime: start,
          duration: i === 2 ? 0.28 : 0.12,
          attack: 0.005,
          gain: 0.24,
        });
        scheduleTone(ctx, sfxGain, {
          type: 'triangle',
          freq: freq * 2,
          startTime: start,
          duration: 0.09,
          attack: 0.004,
          gain: 0.07,
        });
      });
      break;
    }

    case 'wrong': {
      scheduleTone(ctx, sfxGain, {
        type: 'sawtooth',
        freq: 210,
        freqEnd: 185,
        startTime: t,
        duration: 0.14,
        attack: 0.006,
        gain: 0.22,
        filterFreq: 750,
      });
      scheduleTone(ctx, sfxGain, {
        type: 'sawtooth',
        freq: 155,
        freqEnd: 125,
        startTime: t + 0.12,
        duration: 0.22,
        attack: 0.006,
        gain: 0.24,
        filterFreq: 650,
      });
      break;
    }

    case 'win': {
      const melody = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
      melody.forEach((freq, i) => {
        const start = t + i * 0.085;
        const dur = i === melody.length - 1 ? 0.42 : 0.16;
        scheduleTone(ctx, sfxGain, {
          type: 'triangle',
          freq,
          startTime: start,
          duration: dur,
          attack: 0.006,
          gain: 0.26,
        });
        scheduleTone(ctx, sfxGain, {
          type: 'sine',
          freq: freq * 1.5,
          startTime: start,
          duration: dur * 0.7,
          attack: 0.006,
          gain: 0.08,
        });
      });
      break;
    }

    case 'lose': {
      const notes = [392.0, 349.23, 311.13, 261.63]; // G4 F4 Eb4 C4
      notes.forEach((freq, i) => {
        const start = t + i * 0.12;
        const dur = i === notes.length - 1 ? 0.38 : 0.16;
        scheduleTone(ctx, sfxGain, {
          type: 'triangle',
          freq,
          freqEnd: freq * 0.96,
          startTime: start,
          duration: dur,
          attack: 0.008,
          gain: 0.24,
          filterFreq: 1200,
        });
      });
      break;
    }

    case 'powerup': {
      const arp = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
      arp.forEach((freq, i) => {
        const start = t + i * 0.045;
        scheduleTone(ctx, sfxGain, {
          type: 'square',
          freq,
          freqEnd: freq * 1.03,
          startTime: start,
          duration: i === arp.length - 1 ? 0.28 : 0.09,
          attack: 0.004,
          gain: 0.14,
          filterFreq: 2600,
        });
      });
      break;
    }

    case 'fanfare': {
      // C5-C5-C5-G5-A5-G5-C6 の祝祭ファンファーレ
      const seq = [
        { f: 523.25, at: 0.0, d: 0.11 },
        { f: 523.25, at: 0.12, d: 0.11 },
        { f: 523.25, at: 0.24, d: 0.11 },
        { f: 783.99, at: 0.36, d: 0.24 },
        { f: 880.0, at: 0.62, d: 0.14 },
        { f: 783.99, at: 0.78, d: 0.14 },
        { f: 1046.5, at: 0.94, d: 0.55 },
      ];
      for (const n of seq) {
        scheduleTone(ctx, sfxGain, {
          type: 'sawtooth',
          freq: n.f,
          startTime: t + n.at,
          duration: n.d,
          attack: 0.01,
          gain: 0.18,
          filterFreq: 2400,
        });
        scheduleTone(ctx, sfxGain, {
          type: 'triangle',
          freq: n.f * 0.5,
          startTime: t + n.at,
          duration: n.d,
          attack: 0.01,
          gain: 0.14,
        });
      }
      // フィナーレ和音
      [523.25, 659.25, 783.99].forEach((chordFreq) => {
        scheduleTone(ctx, sfxGain, {
          type: 'sine',
          freq: chordFreq,
          startTime: t + 0.94,
          duration: 0.6,
          attack: 0.015,
          gain: 0.12,
        });
      });
      break;
    }

    default:
      break;
  }
  } catch {
    // ignore Web Audio transient errors
  }
}

// --- BGM パターン定義（16ステップ = 1小節の16分音符） ---
const BGM_STYLES = {
  cyber: {
    bpm: 128,
    scheduleStep(ctx, dest, step, time, stepDur) {
      const s = step % 32;
      // キック（4つ打ち）
      if (s % 4 === 0) {
        scheduleTone(ctx, dest, {
          type: 'sine',
          freq: 130,
          freqEnd: 42,
          startTime: time,
          duration: 0.12,
          attack: 0.003,
          gain: 0.42,
        });
      }
      // オフビート・ハイハット
      if (s % 2 === 1) {
        scheduleNoise(ctx, dest, {
          startTime: time,
          duration: 0.035,
          gain: s % 4 === 2 ? 0.1 : 0.06,
          filterType: 'highpass',
          filterFreq: 6500,
        });
      }
      // シンセベース（Aマイナー進行: A - F - G - E）
      const bassRoot = [45, 45, 41, 41, 43, 43, 40, 40][Math.floor(s / 4)];
      if (s % 2 === 0) {
        scheduleTone(ctx, dest, {
          type: 'sawtooth',
          freq: midiToFreq(bassRoot),
          startTime: time,
          duration: stepDur * 1.6,
          attack: 0.005,
          gain: 0.2,
          filterFreq: 680,
          filterQ: 2.2,
        });
      }
      // ネオンアルペジオ
      const arpNotes = [69, 72, 76, 79, 76, 72, 67, 72];
      const arpMidi = arpNotes[s % arpNotes.length] + (s >= 16 ? -2 : 0);
      scheduleTone(ctx, dest, {
        type: 'triangle',
        freq: midiToFreq(arpMidi),
        startTime: time,
        duration: stepDur * 0.85,
        attack: 0.004,
        gain: 0.11,
        filterFreq: 2200,
      });
    },
  },

  retro: {
    bpm: 140,
    scheduleStep(ctx, dest, step, time, stepDur) {
      const s = step % 32;
      // 8bit チップチューンメロディ
      const lead = [
        72, null, 76, null, 79, null, 76, 79,
        84, null, 79, null, 76, null, 72, null,
        74, null, 77, null, 81, null, 77, 81,
        79, null, 76, null, 74, null, 71, null,
      ];
      const leadMidi = lead[s];
      if (leadMidi !== null) {
        scheduleTone(ctx, dest, {
          type: 'square',
          freq: midiToFreq(leadMidi),
          startTime: time,
          duration: stepDur * 1.2,
          attack: 0.004,
          gain: 0.12,
          filterFreq: 2800,
        });
      }
      // トライアングルベース
      const bass = [48, 55, 48, 55, 45, 52, 45, 52, 50, 57, 50, 57, 43, 50, 43, 50];
      if (s % 2 === 0) {
        scheduleTone(ctx, dest, {
          type: 'triangle',
          freq: midiToFreq(bass[(s / 2) % bass.length]),
          startTime: time,
          duration: stepDur * 1.5,
          attack: 0.004,
          gain: 0.28,
        });
      }
      // スネア/ハット
      if (s % 8 === 4) {
        scheduleNoise(ctx, dest, {
          startTime: time,
          duration: 0.07,
          gain: 0.14,
          filterType: 'bandpass',
          filterFreq: 2200,
        });
      }
    },
  },

  chill: {
    bpm: 90,
    scheduleStep(ctx, dest, step, time, stepDur) {
      const s = step % 32;
      // メロウなコード（Fmaj7 -> Em7 -> Dm7 -> Cmaj7）
      const chords = [
        [53, 57, 60, 64],
        [52, 55, 59, 62],
        [50, 53, 57, 60],
        [48, 52, 55, 59],
      ];
      if (s % 8 === 0) {
        const chord = chords[Math.floor(s / 8)];
        for (const m of chord) {
          scheduleTone(ctx, dest, {
            type: 'sine',
            freq: midiToFreq(m),
            startTime: time,
            duration: stepDur * 7.5,
            attack: 0.04,
            gain: 0.085,
          });
        }
      }
      // 控えめなベルアルペジオ
      const bellPattern = [0, null, 2, null, 3, null, 1, null];
      const idx = bellPattern[s % 8];
      if (idx !== null) {
        const chord = chords[Math.floor(s / 8)];
        scheduleTone(ctx, dest, {
          type: 'triangle',
          freq: midiToFreq(chord[idx] + 12),
          startTime: time,
          duration: stepDur * 2.2,
          attack: 0.01,
          gain: 0.07,
          filterFreq: 1600,
        });
      }
      // 柔らかいキック
      if (s % 8 === 0 || s % 8 === 5) {
        scheduleTone(ctx, dest, {
          type: 'sine',
          freq: 95,
          freqEnd: 40,
          startTime: time,
          duration: 0.14,
          attack: 0.005,
          gain: 0.24,
        });
      }
    },
  },

  boss: {
    bpm: 156,
    scheduleStep(ctx, dest, step, time, stepDur) {
      const s = step % 32;
      // 高速キック＆スネア
      if (s % 4 === 0 || s % 16 === 14) {
        scheduleTone(ctx, dest, {
          type: 'sine',
          freq: 150,
          freqEnd: 44,
          startTime: time,
          duration: 0.1,
          attack: 0.002,
          gain: 0.44,
        });
      }
      if (s % 8 === 4) {
        scheduleNoise(ctx, dest, {
          startTime: time,
          duration: 0.08,
          gain: 0.22,
          filterType: 'bandpass',
          filterFreq: 1800,
        });
      }
      // 緊迫感のあるオクターブベース（Dマイナー）
      const root = [38, 38, 41, 40][Math.floor(s / 8)];
      const octave = s % 2 === 0 ? root : root + 12;
      scheduleTone(ctx, dest, {
        type: 'sawtooth',
        freq: midiToFreq(octave),
        startTime: time,
        duration: stepDur * 0.85,
        attack: 0.003,
        gain: 0.19,
        filterFreq: 950,
        filterQ: 2.5,
      });
      // シャープなリードフレーズ
      const riff = [
        62, null, 65, 69, 68, null, 65, null,
        62, null, 70, 69, 65, null, 64, null,
      ];
      const leadMidi = riff[s % 16];
      if (leadMidi !== null) {
        scheduleTone(ctx, dest, {
          type: 'square',
          freq: midiToFreq(leadMidi),
          startTime: time,
          duration: stepDur * 0.9,
          attack: 0.004,
          gain: 0.11,
          filterFreq: 2400,
        });
      }
    },
  },
};

const LOOKAHEAD_SEC = 0.15;
const SCHEDULER_INTERVAL_MS = 50;

function runBgmScheduler() {
  if (!currentBgmStyle || !audioCtx || !bgmGain) return;
  if (audioCtx.state !== 'running') {
    bgmNextStepTime = audioCtx.currentTime + 0.05;
    return;
  }

  const preset = BGM_STYLES[currentBgmStyle];
  if (!preset) return;

  const stepDur = 60 / preset.bpm / 4; // 16分音符
  const now = audioCtx.currentTime;

  // タブがバックグラウンドに回って時間が大きく飛んだ場合は追いつき暴走を防ぐ
  if (bgmNextStepTime < now - 0.5) {
    bgmNextStepTime = now + 0.04;
  }

  while (bgmNextStepTime < now + LOOKAHEAD_SEC) {
    preset.scheduleStep(audioCtx, bgmGain, bgmStepIndex, bgmNextStepTime, stepDur);
    bgmNextStepTime += stepDur;
    bgmStepIndex = (bgmStepIndex + 1) % 64;
  }
}

/**
 * ループBGMを開始する
 * @param {'cyber' | 'retro' | 'chill' | 'boss'} style
 */
export function startBgm(style = 'cyber') {
  const targetStyle = BGM_STYLES[style] ? style : 'cyber';

  if (currentBgmStyle === targetStyle && bgmTimerId !== null) {
    ensureAudio();
    return;
  }

  stopBgm();

  const ctx = ensureAudio();
  if (!ctx) return;

  currentBgmStyle = targetStyle;
  bgmStepIndex = 0;
  bgmNextStepTime = ctx.currentTime + 0.05;

  runBgmScheduler();
  bgmTimerId = setInterval(runBgmScheduler, SCHEDULER_INTERVAL_MS);
}

/**
 * 再生中のBGMを停止する
 */
export function stopBgm() {
  if (bgmTimerId !== null) {
    clearInterval(bgmTimerId);
    bgmTimerId = null;
  }
  currentBgmStyle = null;
  bgmStepIndex = 0;
}

// 高品質なネイティブ英語音声を優先選択するためのリスト
const PREFERRED_EN_VOICES = [
  'google us english',
  'microsoft aria online',
  'microsoft jenny online',
  'microsoft guy online',
  'samantha (enhanced)',
  'ava (enhanced)',
  'allison (enhanced)',
  'samantha',
  'ava',
  'allison',
  'alex',
  'karen',
  'daniel',
  'google uk english female',
  'google uk english male',
];

const EXCLUDED_NOVELTY_VOICES = [
  'albert', 'bad news', 'bahh', 'bells', 'boing', 'bubbles', 'cellos',
  'good news', 'jester', 'organ', 'superstar', 'trinoids', 'whisper',
  'wobble', 'zarvox', 'ralph', 'fred', 'junior', 'kathy', 'eddy', 'flo',
  'grandma', 'grandpa', 'reed', 'rocko', 'sandy', 'shelley',
];

let cachedVoices = [];
let voicesHooked = false;
let pendingSpeakTimer = null;
let pendingSpeakListener = null;
let speakSeq = 0;

function refreshVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return [];
  try {
    const list = window.speechSynthesis.getVoices();
    if (list && list.length > 0) cachedVoices = list;
  } catch {
    // ignore
  }
  if (!voicesHooked && typeof window.speechSynthesis.addEventListener === 'function') {
    voicesHooked = true;
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list && list.length > 0) cachedVoices = list;
      } catch {
        // ignore
      }
    });
  }
  return cachedVoices;
}

// ページ読み込み直後に音声リストを事前ロードしておく（初回再生で低品質デフォルト声になるのを防止）
if (typeof window !== 'undefined' && window.speechSynthesis) {
  refreshVoices();
}

function clearPendingSpeak() {
  if (pendingSpeakTimer !== null) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (pendingSpeakListener && typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.removeEventListener === 'function') {
    try {
      window.speechSynthesis.removeEventListener('voiceschanged', pendingSpeakListener);
    } catch {
      // ignore
    }
    pendingSpeakListener = null;
  }
}

function pickBestVoice(lang = 'en-US') {
  const voices = refreshVoices();
  if (!voices.length) return null;

  const target = (lang || 'en-US').toLowerCase();
  const baseLang = target.split('-')[0];

  const candidates = voices.filter((v) => {
    const vl = (v.lang || '').toLowerCase();
    const vn = (v.name || '').toLowerCase();
    if (!vl.startsWith(baseLang)) return false;
    if (EXCLUDED_NOVELTY_VOICES.some((bad) => vn.includes(bad))) return false;
    return true;
  });

  if (baseLang === 'en') {
    for (const pref of PREFERRED_EN_VOICES) {
      const hit = candidates.find((v) => (v.name || '').toLowerCase().includes(pref));
      if (hit) return hit;
    }
    const natural = candidates.find((v) => /natural|neural|enhanced|premium|google/i.test(v.name || ''));
    if (natural) return natural;
    const usExact = candidates.find((v) => (v.lang || '').toLowerCase() === 'en-us');
    if (usExact) return usExact;
  }

  return candidates[0] || null;
}

function performSpeak(text, lang, rate) {
  if (muted) return;
  if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickBestVoice(lang);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || lang || 'en-US';
    } else {
      utterance.lang = lang || 'en-US';
    }
    utterance.rate = rate;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    window.speechSynthesis.speak(utterance);
  } catch {
    // 非対応環境やブラウザ制限時は静かに無視
  }
}

/**
 * Web Speech API による発音読み上げ（高品質ネイティブ音声を自動選択）
 * 初回ロード直後で音声一覧がまだ空の場合は voiceschanged を最大350ms待ってから発声する
 * @param {string} text
 * @param {string} [lang='en-US']
 * @param {number} [rate=0.95]
 */
export function speak(text, lang = 'en-US', rate = 0.95) {
  if (muted) return;
  if (!text || typeof text !== 'string') return;
  if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
    return;
  }

  const seq = ++speakSeq;
  clearPendingSpeak();

  const voices = refreshVoices();
  if (voices.length > 0) {
    performSpeak(text, lang, rate);
    return;
  }

  // 音声一覧がまだ非同期ロード中なら、揃った瞬間に高品質ボイスで発声（最大350ms待機）
  const flush = () => {
    if (seq !== speakSeq) return;
    clearPendingSpeak();
    performSpeak(text, lang, rate);
  };

  if (typeof window.speechSynthesis.addEventListener === 'function') {
    pendingSpeakListener = () => {
      if (refreshVoices().length > 0) flush();
    };
    window.speechSynthesis.addEventListener('voiceschanged', pendingSpeakListener);
  }
  pendingSpeakTimer = setTimeout(flush, 350);
}

/**
 * ミュート状態を取得する
 * @returns {boolean}
 */
export function isMuted() {
  return muted;
}

/**
 * ミュート状態変更時のリスナーを登録する
 * @param {(muted: boolean) => void} cb
 * @returns {() => void} リスナー解除関数
 */
export function onMuteChange(cb) {
  if (typeof cb !== 'function') {
    return () => {};
  }
  muteListeners.add(cb);
  return () => {
    muteListeners.delete(cb);
  };
}

/**
 * ミュート状態をトグルし、localStorage に保存する
 * @returns {boolean} 切り替え後のミュート状態
 */
export function toggleMute() {
  muted = !muted;
  saveMute(muted);

  if (audioCtx && masterGain) {
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, now, 0.015);
    if (!muted && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  if (muted) {
    speakSeq++;
    clearPendingSpeak();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  for (const cb of muteListeners) {
    try {
      cb(muted);
    } catch {
      // ignore listener errors
    }
  }

  return muted;
}

export const sound = {
  play,
  startBgm,
  stopBgm,
  speak,
  isMuted,
  toggleMute,
  onMuteChange,
};

export default sound;
