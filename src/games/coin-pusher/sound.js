/**
 * ============================================================================
 * コイン落とし！メダルパーク — 効果音エンジン (sound.js)
 * ============================================================================
 *
 * 【このファイルの役割】
 * 外部音声ファイルを使わず、ブラウザ標準の Web Audio API だけで
 * 「チャリン！」「ピロリン♪」「ジャックポットファンファーレ」などの
 * コイン落とし専用効果音を合成します。
 * ポータル共通のミュート状態 (ctx.sound.isMuted()) と自動連動します。
 */

export function createCoinSoundEngine(coreSound) {
  let audioCtx = null;
  let lastClinkAt = 0;
  let lastWinAt = 0;

  function isMuted() {
    if (coreSound && typeof coreSound.isMuted === 'function') {
      return Boolean(coreSound.isMuted());
    }
    return false;
  }

  function ensureCtx() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) {
      try {
        audioCtx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone({
    type = 'sine',
    freq = 880,
    freqEnd = null,
    delay = 0,
    duration = 0.09,
    gain = 0.14,
  }) {
    if (isMuted()) return;
    const ctx = ensureCtx();
    if (!ctx) return;

    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freq), start);
      if (freqEnd !== null && freqEnd > 0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + duration);
      }

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(gain, start + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch {
      // Web Audio の一時エラーは無視してゲーム進行を止めない
    }
  }

  return {
    /** コイン投入時の軽快な「シュッ・チャッ」音 */
    playDrop() {
      playTone({ type: 'triangle', freq: 1180, freqEnd: 1760, duration: 0.055, gain: 0.11 });
      playTone({ type: 'sine', freq: 2450, freqEnd: 1920, delay: 0.025, duration: 0.05, gain: 0.06 });
    },

    /** コイン同士がぶつかる金属的な「チャリン」（連打時の音割れを防ぐ間隔制限付き） */
    playClink() {
      const now = performance.now();
      if (now - lastClinkAt < 65) return;
      lastClinkAt = now;
      const pitch = 2100 + Math.random() * 520;
      playTone({ type: 'sine', freq: pitch, freqEnd: pitch * 0.92, duration: 0.045, gain: 0.05 });
    },

    /** 手前からメダル獲得したときの気持ちいい「チャリーン♪」 */
    playWinCoin(isStar = false) {
      const now = performance.now();
      if (!isStar && now - lastWinAt < 50) return;
      lastWinAt = now;
      if (isStar) {
        playTone({ type: 'triangle', freq: 1046.5, duration: 0.09, gain: 0.16 });
        playTone({ type: 'triangle', freq: 1318.5, delay: 0.055, duration: 0.1, gain: 0.16 });
        playTone({ type: 'sine', freq: 2093.0, delay: 0.11, duration: 0.18, gain: 0.14 });
      } else {
        const base = 1380 + Math.random() * 180;
        playTone({ type: 'sine', freq: base, duration: 0.065, gain: 0.12 });
        playTone({ type: 'triangle', freq: base * 1.498, delay: 0.035, duration: 0.11, gain: 0.11 });
      }
    },

    /** 左右アウト溝へ落ちたときの控えめな「コツン」 */
    playOutCoin() {
      playTone({ type: 'triangle', freq: 260, freqEnd: 140, duration: 0.08, gain: 0.06 });
    },

    /** チャッカー入賞時の「ピロリン♪」 */
    playChacker() {
      playTone({ type: 'triangle', freq: 880, duration: 0.07, gain: 0.16 });
      playTone({ type: 'triangle', freq: 1174.66, delay: 0.055, duration: 0.08, gain: 0.16 });
      playTone({ type: 'sine', freq: 1760, delay: 0.11, duration: 0.15, gain: 0.14 });
    },

    /** スロットのリール停止音 */
    playReelStop(reelIndex) {
      const freqs = [520, 640, 780];
      const f = freqs[reelIndex] || 600;
      playTone({ type: 'square', freq: f, freqEnd: f * 0.85, duration: 0.06, gain: 0.08 });
    },

    /** リーチ演出のワクワク上昇音 */
    playReach() {
      const notes = [659.25, 783.99, 987.77, 1174.66];
      notes.forEach((f, i) => {
        playTone({ type: 'triangle', freq: f, delay: i * 0.06, duration: 0.11, gain: 0.13 });
      });
    },

    /** スロット大当たりジングル */
    playSlotWin() {
      if (coreSound && typeof coreSound.play === 'function') {
        coreSound.play('win');
      } else {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => {
          playTone({ type: 'triangle', freq: f, delay: i * 0.075, duration: 0.18, gain: 0.16 });
        });
      }
    },

    /** ジャックポット発動の豪華ファンファーレ */
    playJackpot() {
      if (coreSound && typeof coreSound.play === 'function') {
        coreSound.play('fanfare');
      } else {
        const seq = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
        seq.forEach((f, i) => {
          playTone({ type: 'sawtooth', freq: f, delay: i * 0.08, duration: 0.24, gain: 0.11 });
        });
      }
    },

    /** 無料補充・リセットなどのUI操作音 */
    playRefill() {
      if (coreSound && typeof coreSound.play === 'function') {
        coreSound.play('powerup');
      } else {
        playTone({ type: 'triangle', freq: 660, freqEnd: 1320, duration: 0.16, gain: 0.14 });
      }
    },

    playClick() {
      if (coreSound && typeof coreSound.play === 'function') {
        coreSound.play('click');
      } else {
        playTone({ type: 'triangle', freq: 920, freqEnd: 1240, duration: 0.04, gain: 0.1 });
      }
    },

    destroy() {
      if (audioCtx && typeof audioCtx.close === 'function') {
        audioCtx.close().catch(() => {});
      }
      audioCtx = null;
    },
  };
}
