/**
 * ============================================================================
 * コイン落とし！メダルパーク — 落ち着いたアーケード効果音エンジン (sound.js)
 * ============================================================================
 *
 * 段差落下や着地バウンド時の重みのある金属音（「コトリッ」「カラン」「コロン」）を
 * 金属倍音＋微細なピッチ揺らぎ＋レート制限付きで Web Audio API 合成します。
 * 待機状態（READY）では一切再生されず、ポータル共通ミュートと自動連動します。
 */

export function createCoinSoundEngine(coreSound) {
  let audioCtx = null;
  let lastShootAt = 0;
  let lastClinkAt = 0;
  let lastTipAt = 0;
  let lastLandAt = 0;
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
      env.gain.linearRampToValueAtTime(gain, start + 0.004);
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
      const base = side === 'L' ? 960 : 1100;
      playTone({ type: 'triangle', freq: base, freqEnd: base * 1.24, duration: 0.046, gain: 0.052 });
      playTone({ type: 'sine', freq: base * 1.85, freqEnd: base * 1.52, delay: 0.014, duration: 0.036, gain: 0.024 });
    },

    /** 段差のフチでメダルが傾き離れる瞬間の軽い「コトリッ」 */
    playLedgeTip() {
      const now = performance.now();
      if (now - lastTipAt < 95) return;
      lastTipAt = now;
      const jitter = 0.94 + Math.random() * 0.12;
      playTone({ type: 'triangle', freq: 620 * jitter, freqEnd: 460 * jitter, duration: 0.028, gain: 0.026 });
      playTone({ type: 'sine', freq: 1920 * jitter, freqEnd: 1680 * jitter, delay: 0.004, duration: 0.032, gain: 0.02 });
    },

    /** 段差落下・投入着地バウンドの重みある金属音（「カラン」「コロン」） */
    playCoinLand(strength = 1.0, kind = 'tier') {
      const now = performance.now();
      const minInterval = strength >= 0.7 ? 72 : 95;
      if (now - lastLandAt < minInterval) return;
      lastLandAt = now;

      const s = Math.max(0.3, Math.min(1.1, strength));
      const jitter = 0.92 + Math.random() * 0.16;
      const bodyFreq = (kind === 'shoot' ? 580 : 510) * jitter;
      const ring1 = (kind === 'shoot' ? 2350 : 2180) * jitter;
      const ring2 = ring1 * (1.52 + Math.random() * 0.08);

      // 重みを感じる短い低中域インパクト
      playTone({
        type: 'triangle',
        freq: bodyFreq,
        freqEnd: bodyFreq * 0.72,
        duration: 0.032,
        gain: 0.042 * s,
      });
      // 金属メダル特有の非整数倍音リング
      playTone({
        type: 'sine',
        freq: ring1,
        freqEnd: ring1 * 0.94,
        delay: 0.003,
        duration: 0.052,
        gain: 0.036 * s,
      });
      playTone({
        type: 'sine',
        freq: ring2,
        freqEnd: ring2 * 0.92,
        delay: 0.006,
        duration: 0.04,
        gain: 0.02 * s,
      });
    },

    /** 銀メダル同士の軽い接触音（重みある短い倍音＋レート制限） */
    playClink() {
      const now = performance.now();
      if (now - lastClinkAt < 120) return;
      lastClinkAt = now;
      const pitch = 2050 + Math.random() * 520;
      playTone({ type: 'triangle', freq: 540 + Math.random() * 90, freqEnd: 420, duration: 0.024, gain: 0.02 });
      playTone({ type: 'sine', freq: pitch, freqEnd: pitch * 0.91, duration: 0.038, gain: 0.025 });
      playTone({ type: 'sine', freq: pitch * 1.48, freqEnd: pitch * 1.38, delay: 0.004, duration: 0.028, gain: 0.013 });
    },

    /** 手前獲得時の澄んだ銀メダル音 */
    playWinCoin(isStar = false) {
      const now = performance.now();
      if (!isStar && now - lastWinAt < 115) return;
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
      if (now - lastOutAt < 170) return;
      lastOutAt = now;
      playTone({ type: 'triangle', freq: 220, freqEnd: 135, duration: 0.065, gain: 0.028 });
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

    /** メダルタワー崩壊音 */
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

    /** ジャックポットファンファーレ */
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
