/**
 * ============================================================================
 * コイン落とし！メダルパーク — 落ち着いたアーケード効果音エンジン (sound.js)
 * ============================================================================
 *
 * 音量・発音頻度を抑え、心地よい金属音と控えめな演出音を Web Audio API で合成します。
 * 待機状態（READY）では一切再生されず、ポータル共通ミュートと自動連動します。
 */

export function createCoinSoundEngine(coreSound) {
  let audioCtx = null;
  let lastShootAt = 0;
  let lastClinkAt = 0;
  let lastWinAt = 0;
  let lastOutAt = 0;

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
    duration = 0.08,
    gain = 0.06,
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
      // Web Audio の一時エラーは無視
    }
  }

  return {
    /** 左右シューター発射音（控えめな金属クリック） */
    playShoot(side = 'L') {
      const now = performance.now();
      if (now - lastShootAt < 85) return;
      lastShootAt = now;
      const base = side === 'L' ? 980 : 1120;
      playTone({ type: 'triangle', freq: base, freqEnd: base * 1.28, duration: 0.048, gain: 0.055 });
      playTone({ type: 'sine', freq: base * 1.8, freqEnd: base * 1.5, delay: 0.015, duration: 0.036, gain: 0.026 });
    },

    /** 銀メダルの軽い接触音（頻度制限を厳しめに設定） */
    playClink() {
      const now = performance.now();
      if (now - lastClinkAt < 130) return;
      lastClinkAt = now;
      const pitch = 2100 + Math.random() * 480;
      playTone({ type: 'sine', freq: pitch, freqEnd: pitch * 0.92, duration: 0.034, gain: 0.024 });
    },

    /** 手前獲得時の澄んだ銀メダル音 */
    playWinCoin(isStar = false) {
      const now = performance.now();
      if (!isStar && now - lastWinAt < 120) return;
      lastWinAt = now;
      if (isStar) {
        playTone({ type: 'triangle', freq: 1046.5, duration: 0.08, gain: 0.068 });
        playTone({ type: 'sine', freq: 1567.98, delay: 0.055, duration: 0.12, gain: 0.062 });
      } else {
        const base = 1480 + Math.random() * 140;
        playTone({ type: 'sine', freq: base, duration: 0.055, gain: 0.052 });
        playTone({ type: 'triangle', freq: base * 1.33, delay: 0.028, duration: 0.07, gain: 0.04 });
      }
    },

    /** 左右アウト溝への落下音 */
    playOutCoin() {
      const now = performance.now();
      if (now - lastOutAt < 180) return;
      lastOutAt = now;
      playTone({ type: 'triangle', freq: 210, freqEnd: 135, duration: 0.065, gain: 0.028 });
    },

    /** オーブ獲得音 */
    playOrbWin(isChance = false) {
      const notes = isChance
        ? [587.33, 739.99, 880, 1174.66]
        : [659.25, 880, 1174.66];
      notes.forEach((f, i) => {
        playTone({ type: 'triangle', freq: f, delay: i * 0.06, duration: 0.14, gain: 0.065 });
      });
    },

    /** 中央メダルタワー出現音 */
    playTowerEmerge() {
      const seq = [261.63, 329.63, 392.0, 523.25];
      seq.forEach((f, i) => {
        playTone({ type: 'triangle', freq: f, delay: i * 0.075, duration: 0.13, gain: 0.055 });
      });
    },

    /** メダルタワー崩壊音（控えめな連続コイン音） */
    playTowerCollapse() {
      for (let i = 0; i < 4; i++) {
        const f = 1750 + Math.random() * 650;
        playTone({
          type: 'sine',
          freq: f,
          freqEnd: f * 0.84,
          delay: i * 0.07,
          duration: 0.07,
          gain: 0.045,
        });
      }
    },

    /** 中央 LUCKY! チャッカー入賞音 */
    playChacker() {
      playTone({ type: 'triangle', freq: 987.77, duration: 0.06, gain: 0.065 });
      playTone({ type: 'sine', freq: 1318.51, delay: 0.055, duration: 0.09, gain: 0.06 });
    },

    /** スロットリール停止音 */
    playReelStop(reelIndex) {
      const freqs = [480, 580, 700];
      const f = freqs[reelIndex] || 560;
      playTone({ type: 'triangle', freq: f, freqEnd: f * 0.9, duration: 0.045, gain: 0.04 });
    },

    /** リーチ音 */
    playReach() {
      const notes = [659.25, 783.99, 987.77];
      notes.forEach((f, i) => {
        playTone({ type: 'triangle', freq: f, delay: i * 0.065, duration: 0.10, gain: 0.05 });
      });
    },

    /** スロット当選ジングル */
    playSlotWin() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        playTone({ type: 'triangle', freq: f, delay: i * 0.075, duration: 0.16, gain: 0.07 });
      });
    },

    /** ジャックポットファンファーレ（落ち着いた和音） */
    playJackpot() {
      const seq = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      seq.forEach((f, i) => {
        playTone({ type: 'triangle', freq: f, delay: i * 0.085, duration: 0.22, gain: 0.075 });
      });
    },

    playRefill() {
      playTone({ type: 'triangle', freq: 660, freqEnd: 990, duration: 0.11, gain: 0.055 });
    },

    playClick() {
      playTone({ type: 'triangle', freq: 860, freqEnd: 1080, duration: 0.036, gain: 0.045 });
    },

    destroy() {
      if (audioCtx && typeof audioCtx.close === 'function') {
        audioCtx.close().catch(() => {});
      }
      audioCtx = null;
    },
  };
}
