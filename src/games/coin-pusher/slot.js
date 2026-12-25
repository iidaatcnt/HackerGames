/**
 * ============================================================================
 * コイン落とし！メダルパーク — スロット＆ジャックポット管理 (slot.js)
 * ============================================================================
 *
 * 【このファイルの役割】
 * チャッカー入賞時の保留ストック、3リールスロットの抽選・リーチ演出、
 * ジャックポットゲージの蓄積＆満タン発動を DOM 非依存で管理します。
 */

import {
  CHACKER,
  DEFAULT_SETTINGS,
  ECONOMY,
  SLOT_LUCK_PRESETS,
  SLOT_SYMBOLS,
} from './config.js';

/**
 * スロット＆ジャックポット管理オブジェクトを生成する
 */
export function createSlotAndJackpot() {
  return {
    /** 現在の表示リール（3つの図柄インデックス） */
    reels: [0, 1, 2],
    /** 抽選で決まった停止予定の図柄インデックス */
    targetReels: [0, 1, 2],
    /** 各リールの回転状態（true=回転中, false=停止） */
    spinning: [false, false, false],
    /** スピン中か */
    isSpinning: false,
    /** リーチ（1・2番目が一致して3番目がドキドキ減速）中か */
    isReach: false,
    /** 現在のスピン経過時間（秒） */
    spinTimer: 0,
    /** 結果表示の余韻タイマー（秒） */
    resultTimer: 0,
    /** 回転中の見た目シャッフル用カウンタ */
    reelAnimTimer: 0,
    /** 保留ストック数（チャッカーに連続入賞しても無駄にならない） */
    stock: 0,
    /** 今回のスピンの当たり図柄（ハズレなら null） */
    pendingWinSymbol: null,
    /** 直近の結果メッセージ */
    lastResult: null,
    /** スロット当たり累計回数 */
    winCount: 0,

    /** ジャックポットゲージ現在値 */
    jpGauge: 0,
    /** ジャックポット達成回数 */
    jpCount: 0,
    /** ジャックポットお祝い演出タイマー（秒） */
    jpCelebrationTimer: 0,
  };
}

/**
 * 重み付きランダムで図柄インデックスを1つ選ぶ
 */
function pickWeightedSymbolIndex(rng = Math.random) {
  const totalWeight = SLOT_SYMBOLS.reduce((sum, s) => sum + s.weight, 0);
  let r = rng() * totalWeight;
  for (let i = 0; i < SLOT_SYMBOLS.length; i++) {
    r -= SLOT_SYMBOLS[i].weight;
    if (r <= 0) return i;
  }
  return SLOT_SYMBOLS.length - 1;
}

/**
 * チャッカー入賞を登録する（スピン中なら保留ストックに追加）
 * @returns {{ queued: boolean, startedNow: boolean, stock: number }}
 */
export function triggerChackerEntry(sj, settings = DEFAULT_SETTINGS, rng = Math.random) {
  if (!sj.isSpinning && sj.resultTimer <= 0) {
    startNextSpin(sj, settings, rng);
    return { queued: false, startedNow: true, stock: sj.stock };
  }

  if (sj.stock < CHACKER.MAX_STOCK) {
    sj.stock += 1;
    return { queued: true, startedNow: false, stock: sj.stock };
  }

  // 保留満タン時はゲージに還元して損させない
  return { queued: false, startedNow: false, stock: sj.stock };
}

/**
 * 次のスロット回転を開始し、内部抽選を行う
 */
export function startNextSpin(sj, settings = DEFAULT_SETTINGS, rng = Math.random) {
  const preset = SLOT_LUCK_PRESETS[settings.slotLuck] || SLOT_LUCK_PRESETS.normal;
  const isWin = rng() < preset.winChance;

  let target;
  let winSymbol = null;
  let isReach = false;

  if (isWin) {
    const idx = pickWeightedSymbolIndex(rng);
    target = [idx, idx, idx];
    winSymbol = SLOT_SYMBOLS[idx];
    isReach = true;
  } else {
    const first = Math.floor(rng() * SLOT_SYMBOLS.length);
    const makeReach = rng() < preset.reachChance;
    if (makeReach) {
      // リーチハズレ（1・2番目が一致、3番目だけズレる）
      const third = (first + 1 + Math.floor(rng() * (SLOT_SYMBOLS.length - 1))) % SLOT_SYMBOLS.length;
      target = [first, first, third];
      isReach = true;
    } else {
      const second = (first + 1 + Math.floor(rng() * (SLOT_SYMBOLS.length - 1))) % SLOT_SYMBOLS.length;
      const third = Math.floor(rng() * SLOT_SYMBOLS.length);
      target = [first, second, third];
      isReach = false;
    }
  }

  sj.targetReels = target;
  sj.pendingWinSymbol = winSymbol;
  sj.isReach = isReach;
  sj.isSpinning = true;
  sj.spinning = [true, true, true];
  sj.spinTimer = 0;
  sj.resultTimer = 0;
  sj.reelAnimTimer = 0;
}

/**
 * ジャックポットゲージを加算し、満タンになったら発動イベントを返す
 * @returns {{ triggered: boolean, payout: number, starCoins: number, jpCount: number }}
 */
export function addJackpotGauge(sj, amount, settings = DEFAULT_SETTINGS) {
  const target = Math.max(20, Number(settings.jpTarget) || DEFAULT_SETTINGS.jpTarget);
  const payout = Math.max(10, Number(settings.jpPayout) || DEFAULT_SETTINGS.jpPayout);
  const gain = Math.max(0, amount);

  // ジャックポット演出（大量払い出し）中は無限ループしないようゲージ増加を抑えて待機する
  if (sj.jpCelebrationTimer > 0) {
    sj.jpGauge = Math.min(target * 0.25, sj.jpGauge + gain * 0.2);
    return {
      triggered: false,
      payout: 0,
      starCoins: 0,
      jpCount: sj.jpCount,
    };
  }

  sj.jpGauge += gain;

  if (sj.jpGauge >= target) {
    sj.jpGauge = Math.min(target - 1, sj.jpGauge - target);
    sj.jpCount += 1;
    sj.jpCelebrationTimer = 4.2;
    const starCoins = Math.max(2, Math.round(payout * 0.2));
    return {
      triggered: true,
      payout,
      starCoins,
      jpCount: sj.jpCount,
    };
  }

  return {
    triggered: false,
    payout: 0,
    starCoins: 0,
    jpCount: sj.jpCount,
  };
}

/**
 * スロット＆ジャックポット状態を dt 秒進める
 * @returns {{
 *   reelStopped: number[],
 *   reachStarted: boolean,
 *   spinResult: null | { win: boolean, symbol: object|null, isReach: boolean, payout: number, starCoins: number, jpGain: number },
 *   spinStartedFromStock: boolean,
 * }}
 */
export function stepSlotAndJackpot(sj, dt, settings = DEFAULT_SETTINGS, rng = Math.random) {
  const events = {
    reelStopped: [],
    reachStarted: false,
    spinResult: null,
    spinStartedFromStock: false,
  };

  if (sj.jpCelebrationTimer > 0) {
    sj.jpCelebrationTimer = Math.max(0, sj.jpCelebrationTimer - dt);
  }

  if (sj.isSpinning) {
    sj.spinTimer += dt;
    sj.reelAnimTimer += dt;

    // 回転中のリール図柄をパラパラ送る
    const tickInterval = sj.isReach && !sj.spinning[1] ? 0.085 : 0.055;
    if (sj.reelAnimTimer >= tickInterval) {
      sj.reelAnimTimer = 0;
      for (let i = 0; i < 3; i++) {
        if (sj.spinning[i]) {
          sj.reels[i] = (sj.reels[i] + 1) % SLOT_SYMBOLS.length;
        }
      }
    }

    // リール1停止
    if (sj.spinning[0] && sj.spinTimer >= 0.52) {
      sj.spinning[0] = false;
      sj.reels[0] = sj.targetReels[0];
      events.reelStopped.push(0);
    }

    // リール2停止（1・2一致ならリーチ突入！）
    if (sj.spinning[1] && sj.spinTimer >= 1.02) {
      sj.spinning[1] = false;
      sj.reels[1] = sj.targetReels[1];
      events.reelStopped.push(1);
      if (sj.isReach) {
        events.reachStarted = true;
      }
    }

    // リール3停止（リーチ時は少し長めに引っ張ってワクワク感UP）
    const stop3At = sj.isReach ? 2.02 : 1.50;
    if (sj.spinning[2] && sj.spinTimer >= stop3At) {
      sj.spinning[2] = false;
      sj.reels[2] = sj.targetReels[2];
      events.reelStopped.push(2);
      sj.isSpinning = false;
      sj.resultTimer = sj.pendingWinSymbol ? 1.45 : 0.75;

      if (sj.pendingWinSymbol) {
        const sym = sj.pendingWinSymbol;
        sj.winCount += 1;
        sj.lastResult = {
          win: true,
          symbol: sym,
          isReach: true,
          payout: sym.payout,
          starCoins: sym.starCoins,
          jpGain: sym.jpBonus,
        };
      } else {
        sj.lastResult = {
          win: false,
          symbol: null,
          isReach: sj.isReach,
          payout: 0,
          starCoins: 0,
          jpGain: sj.isReach ? ECONOMY.JP_GAIN_REACH_MISS : ECONOMY.JP_GAIN_MISS,
        };
      }
      events.spinResult = sj.lastResult;
    }
    return events;
  }

  // 結果表示の余韻タイマー
  if (sj.resultTimer > 0) {
    sj.resultTimer = Math.max(0, sj.resultTimer - dt);
  }

  // 余韻が終わっていて保留ストックがあれば自動で次スピンを開始
  if (sj.resultTimer <= 0 && sj.stock > 0) {
    sj.stock -= 1;
    startNextSpin(sj, settings, rng);
    events.spinStartedFromStock = true;
  }

  return events;
}
