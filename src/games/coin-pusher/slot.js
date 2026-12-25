/**
 * ============================================================================
 * コイン落とし！メダルパーク — スロット・オーブ抽選・ジャックポット管理 (slot.js)
 * ============================================================================
 *
 * 1) 中央 LUCKY! チャッカー入賞時の保留ストック（最大5個）＆3リールスロット抽選
 * 2) ハズレを基本としたリアルな確率（標準22%）と希少な大当たり
 * 3) オーブ獲得時のステップアップ（3個でオーブ抽選）
 * 4) ジャックポットゲージ管理（JP演出中・払い出し中・タワー崩壊中は一切加算しない）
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
    spinCount: 0,
    winCount: 0,

    /** オーブのステップ進捗（ORB.TARGET_COUNT 個でオーブ抽選） */
    orbStep: 0,
    orbsCollected: 0,

    /** ジャックポットゲージ現在値 */
    jpGauge: 0,
    jpCount: 0,
    jpCelebrationTimer: 0,

    /** 上部ヘッダー表示用の控えめなイベント通知（盤面は隠さない） */
    headerEventText: '',
    headerEventTimer: 0,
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

  sj.spinCount += 1;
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
 * 黄色いボール（オーブ）を1個獲得したときのステップアップ＆3個達成抽選
 */
export function collectOrb(sj, rng = Math.random) {
  sj.orbsCollected += 1;
  sj.orbStep += 1;

  if (sj.orbStep >= ORB.TARGET_COUNT) {
    sj.orbStep = 0;
    const roll = rng();
    if (roll < 0.55) {
      return {
        orbStep: 0,
        triggeredChance: true,
        payout: 10,
        starCoins: 1,
        jpGain: 18,
        spawnTower: 'bonus',
        label: 'オーブ3個達成：+10枚 ＆ タワー出現',
      };
    }
    return {
      orbStep: 0,
      triggeredChance: true,
      payout: 12,
      starCoins: 1,
      jpGain: 24,
      spawnTower: null,
      label: 'オーブ3個達成：+12枚 ＆ JPチャージ',
    };
  }

  return {
    orbStep: sj.orbStep,
    triggeredChance: false,
    payout: ORB.BONUS_COINS,
    starCoins: 0,
    jpGain: ORB.JP_GAIN,
    spawnTower: null,
    label: `オーブ獲得 (${sj.orbStep}/${ORB.TARGET_COUNT})：+${ORB.BONUS_COINS}枚`,
  };
}

/**
 * 上部ヘッダー枠内への短いイベント表示（盤面を覆わない）
 */
export function showHeaderEvent(sj, text, duration = 2.4) {
  sj.headerEventText = text;
  sj.headerEventTimer = duration;
}

/**
 * ジャックポットゲージを加算し、満タンになったら発動イベントを返す
 * JP演出中・JP払い出し中・タワー崩壊由来のイベントでは絶対に加算しない
 */
export function addJackpotGauge(sj, amount, settings = DEFAULT_SETTINGS, options = {}) {
  const target = Math.max(40, Number(settings.jpTarget) || DEFAULT_SETTINGS.jpTarget);
  const payout = Math.max(10, Number(settings.jpPayout) || DEFAULT_SETTINGS.jpPayout);
  const gain = Math.max(0, Number(amount) || 0);

  if (gain <= 0 || sj.jpCelebrationTimer > 0 || options.blocked) {
    return {
      triggered: false,
      payout: 0,
      starCoins: 0,
      jpCount: sj.jpCount,
      added: 0,
    };
  }

  sj.jpGauge += gain;

  if (sj.jpGauge >= target) {
    sj.jpGauge = 0;
    sj.jpCount += 1;
    sj.jpCelebrationTimer = 4.0;
    const starCoins = Math.min(3, Math.max(1, Math.round(payout * 0.1)));
    return {
      triggered: true,
      payout,
      starCoins,
      jpCount: sj.jpCount,
      added: gain,
    };
  }

  return {
    triggered: false,
    payout: 0,
    starCoins: 0,
    jpCount: sj.jpCount,
    added: gain,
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
  if (sj.headerEventTimer > 0) {
    sj.headerEventTimer = Math.max(0, sj.headerEventTimer - dt);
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

    if (sj.spinning[0] && sj.spinTimer >= 0.48) {
      sj.spinning[0] = false;
      sj.reels[0] = sj.targetReels[0];
      events.reelStopped.push(0);
    }

    if (sj.spinning[1] && sj.spinTimer >= 0.94) {
      sj.spinning[1] = false;
      sj.reels[1] = sj.targetReels[1];
      events.reelStopped.push(1);
      if (sj.isReach) {
        events.reachStarted = true;
      }
    }

    const stop3At = sj.isReach ? 1.80 : 1.38;
    if (sj.spinning[2] && sj.spinTimer >= stop3At) {
      sj.spinning[2] = false;
      sj.reels[2] = sj.targetReels[2];
      events.reelStopped.push(2);
      sj.isSpinning = false;
      sj.resultTimer = sj.pendingWinSymbol ? 1.35 : 0.65;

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
