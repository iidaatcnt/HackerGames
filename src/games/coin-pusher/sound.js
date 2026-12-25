/**
 * ============================================================================
 * コイン落とし！メダルパーク — アーケード効果音エンジン (sound.js)
 * ============================================================================
 *
 * 【このファイルの役割】
 * 外部ファイルゼロの Web Audio API シンセで、大型アーケード筐体らしい
 * ・L / R メダル発射音（シュパッ・チャリン）
 * ・山盛りシルバーメダルのジャラジャラ衝突音
 * ・手前獲得の澄んだ銀メダル音 / スター金貨音
 * ・黄色いボール（オーブ）獲得のキラキラ音
 * ・中央メダルタワー出現の重低音＆豪快な崩壊ジャラジャラ音
 * ・LUCKY! チャッカー / スロット / ジャックポットファンファーレ
 * を合成します。ポータル共通のミュート状態 (ctx.sound.isMuted()) と自動連動します。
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
      // Web Audio の一時エラーは無視して進行を止めない
    }
  }

  return {
    /** 左右シューターからの発射音（Lは少し低め・Rは少し高めで立体感！） */
    playShoot(side = 'L') {
      const base = side === 'L' ? 1050 : 1220;
      playTone({ type: 'triangle', freq: base, freqEnd: base * 1.48, duration: 0.055, gain: 0.11 });
      playTone({ type: 'sine', freq: base * 2.1, freqEnd: base * 1.65, delay: 0.02, duration: 0.045, gain: 0.055 });
    },

    /** 銀メダル同士の金属的なジャラジャラ衝突音（音割れ防止の間隔制限付き） */
    playClink() {
      const now = performance.now();
      if (now - lastClinkAt < 58) return;
      lastClinkAt = now;
      const pitch = 2300 + Math.random() * 680;
      playTone({ type: 'sine', freq: pitch, freqEnd: pitch * 0.91, duration: 0.042, gain: 0.048 });
      playTone({ type: 'triangle', freq: pitch * 1.38, freqEnd: pitch * 1.15, delay: 0.012, duration: 0.032, gain: 0.025 });
    },

    /** 手前からメダル獲得時の爽快な「チャリーン♪」 */
    playWinCoin(isStar = false) {
      const now = performance.now();
      if (!isStar && now - lastWinAt < 45) return;
      lastWinAt = now;
      if (isStar) {
        playTone({ type: 'triangle', freq: 1046.5, duration: 0.09, gain: 0.15 });
        playTone({ type: 'triangle', freq: 1318.5, delay: 0.05, duration: 0.10, gain: 0.15 });
        playTone({ type: 'sine', freq: 2093.0, delay: 0.10, duration: 0.18, gain: 0.14 });
      } else {
        const base = 1520 + Math.random() * 220;
        playTone({ type: 'sine', freq: base, duration: 0.06, gain: 0.11 });
        playTone({ type: 'triangle', freq: base * 1.5, delay: 0.03, duration: 0.095, gain: 0.10 });
      }
    },

    /** 左右アウト溝への落下音 */
    playOutCoin() {
      playTone({ type: 'triangle', freq: 240, freqEnd: 130, duration: 0.075, gain: 0.055 });
    },

    /** 黄色いボール（オーブ）獲得時のキラキラ和音 */
    playOrbWin(isChance = false) {
      const notes = isChance
        ? [587.33, 739.99, 880, 1174.66, 1479.98, 1760]
        : [659.25, 880, 1174.66, 1567.98];
      notes.forEach((f, i) => {
        playTone({ type: 'triangle', freq: f, delay: i * 0.055, duration: 0.16, gain: 0.14 });
      });
    },

    /** 中央メダルタワーせり出し音（重厚な上昇音） */
    playTowerEmerge() {
      const seq = [220, 277.18, 329.63, 440, 554.37, 659.25];
      seq.forEach((f, i) => {
        playTone({ type: 'sawtooth', freq: f, delay: i * 0.065, duration: 0.14, gain: 0.075 });
        playTone({ type: 'triangle', freq: f * 2, delay: i * 0.065, duration: 0.12, gain: 0.06 });
      });
    },

    /** メダルタワー豪快崩壊時のジャラジャラ雪崩サウンド！ */
    playTowerCollapse() {
      for (let i = 0; i < 9; i++) {
        const f = 1900 + Math.random() * 1100;
        playTone({
          type: i % 2 === 0 ? 'sine' : 'triangle',
          freq: f,
          freqEnd: f * 0.78,
          delay: i * 0.048,
          duration: 0.085,
          gain: 0.095,
        });
      }
      playTone({ type: 'triangle', freq: 523.25, delay: 0.05, duration: 0.22, gain: 0.12 });
      playTone({ type: 'triangle', freq: 783.99, delay: 0.16, duration: 0.28, gain: 0.12 });
    },

    /** 中央 LUCKY! チャッカー入賞音 */
    playChacker() {
      playTone({ type: 'triangle', freq: 987.77, duration: 0.065, gain: 0.15 });
      playTone({ type: 'triangle', freq: 1318.51, delay: 0.05, duration: 0.075, gain: 0.15 });
      playTone({ type: 'sine', freq: 1975.53, delay: 0.10, duration: 0.15, gain: 0.13 });
    },

    /** スロットリール停止音 */
    playReelStop(reelIndex) {
      const freqs = [520, 650, 810];
      const f = freqs[reelIndex] || 600;
      playTone({ type: 'square', freq: f, freqEnd: f * 0.86, duration: 0.055, gain: 0.075 });
    },

    /** リーチ演出のドキドキ上昇音 */
    playReach() {
      const notes = [659.25, 783.99, 987.77, 1174.66];
      notes.forEach((f, i) => {
        playTone({ type: 'triangle', freq: f, delay: i * 0.058, duration: 0.11, gain: 0.12 });
      });
    },

    /** スロット大当たりジングル */
    playSlotWin() {
      if (coreSound && typeof coreSound.play === 'function') {
        coreSound.play('win');
      } else {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => {
          playTone({ type: 'triangle', freq: f, delay: i * 0.07, duration: 0.18, gain: 0.15 });
        });
      }
    },

    /** ジャックポット大ファンファーレ */
    playJackpot() {
      if (coreSound && typeof coreSound.play === 'function') {
        coreSound.play('fanfare');
      } else {
        const seq = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
        seq.forEach((f, i) => {
          playTone({ type: 'sawtooth', freq: f, delay: i * 0.08, duration: 0.24, gain: 0.1 });
        });
      }
    },

    playRefill() {
      if (coreSound && typeof coreSound.play === 'function') {
        coreSound.play('powerup');
      } else {
        playTone({ type: 'triangle', freq: 660, freqEnd: 1320, duration: 0.15, gain: 0.13 });
      }
    },

    playClick() {
      if (coreSound && typeof coreSound.play === 'function') {
        coreSound.play('click');
      } else {
        playTone({ type: 'triangle', freq: 920, freqEnd: 1240, duration: 0.04, gain: 0.09 });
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
