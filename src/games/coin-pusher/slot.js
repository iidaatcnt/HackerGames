/**
 * ============================================================================
 * コイン落とし！メダルパーク — スロット・オーブ抽選・ジャックポット管理 (slot.js)
 * ============================================================================
 *
 * 【このファイルの役割】
 * 1) 中央 LUCKY! チャッカー入賞時の保留ストック（最大5個）＆3リールスロット抽選
 * 2) リーチ演出・役ごとの払い出し＆メダルタワー出現フラグ
 * 3) 黄色いボール（オーブ）獲得時のステップアップ＆オーブ大抽選
 * 4) ジャックポットゲージ蓄積＆満タン発動（演出中の無限連鎖防止ガード付き）
 */

import {
  CHACKER,
  DEFAULT_SETTINGS,
  ECONOMY,
  ORB,
  SLOT_LUCK_PRESETS,
  SLOT_SYMBOLS,
} from './config.js';

export function createSlotAndJackpot() {
  return {
    /** 現在の表示リール（3つの図柄インデックス） */
    reels: [0, 1, 2],
    /** 抽選で決まった停止予定の図柄インデックス */
    targetReels: [0, 1, 2],
    /** 各リールの回転状態 */
    spinning: [false, false, false],
    isSpinning: false,
    isReach: false,
    spinTimer: 0,
    resultTimer: 0,
    reelAnimTimer: 0,
    /** 保留ストック（0..CHACKER.MAX_STOCK） */
    stock: 0,
    pendingWinSymbol: null,
    lastResult: null,
    winCount: 0,

    /** 黄色いオーブのステップ進捗（ORB.TARGET_COUNT 個でオーブ大抽選！） */
    orbStep: 0,
    orbsCollected: 0,

    /** ジャックポットゲージ現在値 */
    jpGauge: 0,
    jpCount: 0,
    jpCelebrationTimer: 0,

    /** タワー出現・オーブ大抽選などのお祝いバナー表示 */
    bannerText: '',
    bannerSub: '',
    bannerTimer: 0,
  };
}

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
 * LUCKY! チャッカー入賞を登録（スピン中なら保留ストックへ積む）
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

  return { queued: false, startedNow: false, stock: sj.stock };
}

/**
 * 次のスロット回転を開始し、内部抽選を実行する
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
 * 黄色いボール（オーブ）を1個獲得したときのステップアップ＆オーブ抽選処理
 * @returns {{
 *   orbStep: number,
 *   triggeredChance: boolean,
 *   payout: number,
 *   starCoins: number,
 *   jpGain: number,
 *   spawnTower: null | 'bonus' | 'mega',
 *   label: string,
 * }}
 */
export function collectOrb(sj, rng = Math.random) {
  sj.orbsCollected += 1;
  sj.orbStep += 1;

  if (sj.orbStep >= ORB.TARGET_COUNT) {
    sj.orbStep = 0;
    // 3個達成：オーブ大抽選（MEGAメダルタワー or 大量JPチャージ！）
    const roll = rng();
    if (roll < 0.65) {
      return {
        orbStep: 0,
        triggeredChance: true,
        payout: 14,
        starCoins: 3,
        jpGain: 30,
        spawnTower: 'mega',
        label: '🟡 オーブ大抽選！MEGAタワー出現！！',
      };
    }
    return {
      orbStep: 0,
      triggeredChance: true,
      payout: 20,
      starCoins: 4,
      jpGain: 45,
      spawnTower: 'bonus',
      label: '🟡 オーブ大抽選！JPスーパーチャージ！！',
    };
  }

  // 通常のステップアップボーナス（1個目・2個目でも嬉しい特典！）
  const roll = rng();
  if (roll < 0.45) {
    return {
      orbStep: sj.orbStep,
      triggeredChance: false,
      payout: ORB.BONUS_COINS + 4,
      starCoins: 1,
      jpGain: ORB.JP_GAIN,
      spawnTower: 'bonus',
      label: `🟡 オーブGET(${sj.orbStep}/${ORB.TARGET_COUNT})！ミニタワー出現！`,
    };
  }
  return {
    orbStep: sj.orbStep,
    triggeredChance: false,
    payout: ORB.BONUS_COINS,
    starCoins: 1,
    jpGain: ORB.JP_GAIN + 6,
    spawnTower: null,
    label: `🟡 オーブGET(${sj.orbStep}/${ORB.TARGET_COUNT})！+${ORB.BONUS_COINS}枚＆JP UP!`,
  };
}

/**
 * 筐体上部の大きな演出バナーをセットする
 */
export function showCabinetBanner(sj, text, sub = '', duration = 2.6) {
  sj.bannerText = text;
  sj.bannerSub = sub;
  sj.bannerTimer = duration;
}

/**
 * ジャックポットゲージを加算し、満タンになったら発動イベントを返す
 */
export function addJackpotGauge(sj, amount, settings = DEFAULT_SETTINGS) {
  const target = Math.max(20, Number(settings.jpTarget) || DEFAULT_SETTINGS.jpTarget);
  const payout = Math.max(10, Number(settings.jpPayout) || DEFAULT_SETTINGS.jpPayout);
  const gain = Math.max(0, amount);

  // JP演出中は無限ループ防止のため緩やかに蓄積し、再発動を抑制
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
    sj.jpCelebrationTimer = 4.4;
    const starCoins = Math.max(3, Math.round(payout * 0.2));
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
  if (sj.bannerTimer > 0) {
    sj.bannerTimer = Math.max(0, sj.bannerTimer - dt);
  }

  if (sj.isSpinning) {
    sj.spinTimer += dt;
    sj.reelAnimTimer += dt;

    const tickInterval = sj.isReach && !sj.spinning[1] ? 0.085 : 0.055;
    if (sj.reelAnimTimer >= tickInterval) {
      sj.reelAnimTimer = 0;
      for (let i = 0; i < 3; i++) {
        if (sj.spinning[i]) {
          sj.reels[i] = (sj.reels[i] + 1) % SLOT_SYMBOLS.length;
        }
      }
    }

    if (sj.spinning[0] && sj.spinTimer >= 0.50) {
      sj.spinning[0] = false;
      sj.reels[0] = sj.targetReels[0];
      events.reelStopped.push(0);
    }

    if (sj.spinning[1] && sj.spinTimer >= 0.98) {
      sj.spinning[1] = false;
      sj.reels[1] = sj.targetReels[1];
      events.reelStopped.push(1);
      if (sj.isReach) {
        events.reachStarted = true;
      }
    }

    const stop3At = sj.isReach ? 1.95 : 1.46;
    if (sj.spinning[2] && sj.spinTimer >= stop3At) {
      sj.spinning[2] = false;
      sj.reels[2] = sj.targetReels[2];
      events.reelStopped.push(2);
      sj.isSpinning = false;
      sj.resultTimer = sj.pendingWinSymbol ? 1.45 : 0.72;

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
          spawnTower: sym.spawnTower || null,
        };
      } else {
        sj.lastResult = {
          win: false,
          symbol: null,
          isReach: sj.isReach,
          payout: 0,
          starCoins: 0,
          jpGain: sj.isReach ? ECONOMY.JP_GAIN_REACH_MISS : ECONOMY.JP_GAIN_MISS,
          spawnTower: null,
        };
      }
      events.spinResult = sj.lastResult;
    }
    return events;
  }

  if (sj.resultTimer > 0) {
    sj.resultTimer = Math.max(0, sj.resultTimer - dt);
  }

  if (sj.resultTimer <= 0 && sj.stock > 0) {
    sj.stock -= 1;
    startNextSpin(sj, settings, rng);
    events.spinStartedFromStock = true;
  }

  return events;
}
