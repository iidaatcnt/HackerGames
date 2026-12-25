/**
 * コイン落とし！メダルパーク 自動検証テスト (coin-pusher.test.mjs)
 *
 * 1) 待機状態テスト：初期化後・操作前は獲得0・オーブ0・JP0・スロット0・プッシャー静止
 * 2) 15秒放置安定テスト：開始後にコイン未投入で15秒相当シミュレーションしても手前落下0・オーブ落下0・JP0
 * 3) バランス模擬テスト：50枚を無策投入した際にクレジットが爆増せず、通常回収率が現実的範囲、JP連発・オーブ大量落下が起きないこと
 * 4) JP連鎖防止テスト：JP払い出し・タワー崩壊由来の落下でJPゲージが増えないこと
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_SETTINGS,
  ECONOMY,
  ORB,
  PHYSICS,
  TIERS,
  TOWER,
} from './config.js';
import {
  createCoin,
  createPhysicsWorld,
  enqueuePayout,
  shootCoinFromSide,
  spawnMedalTower,
  startPhysicsWorld,
  stepPhysicsWorld,
} from './physics.js';
import {
  addJackpotGauge,
  collectOrb,
  createSlotAndJackpot,
  stepSlotAndJackpot,
  triggerChackerEntry,
} from './slot.js';

function createSeededRng(seed = 12345) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function simulateStep(world, sj, settings, state, dt, rng) {
  const phys = stepPhysicsWorld(world, dt, settings);

  for (const _hit of phys.chackerHits) {
    state.chackerHits += 1;
    triggerChackerEntry(sj, settings, rng);
    const jp = addJackpotGauge(sj, ECONOMY.JP_GAIN_CHACKER, settings, {
      blocked: world.jpLockTimer > 0,
    });
    if (jp.triggered) {
      enqueuePayout(world, jp.payout, jp.starCoins, { source: 'jp' });
      spawnMedalTower(world, TOWER.MEGA_COINS, 'JPタワー');
    }
  }

  for (const win of phys.wonCoins) {
    state.wonCoins += 1;
    state.wonValue += win.value;
    state.medals += win.value;
    if (win.kind === 'star' && win.jpEligible && ECONOMY.JP_GAIN_WIN_STAR > 0) {
      const jp = addJackpotGauge(sj, ECONOMY.JP_GAIN_WIN_STAR, settings, {
        blocked: world.jpLockTimer > 0,
      });
      if (jp.triggered) {
        enqueuePayout(world, jp.payout, jp.starCoins, { source: 'jp' });
        spawnMedalTower(world, TOWER.MEGA_COINS, 'JPタワー');
      }
    }
  }

  state.outCoins += phys.outCoins.length;

  for (const orbWin of phys.wonOrbs) {
    state.wonOrbs += 1;
    const orbRes = collectOrb(sj, rng);
    enqueuePayout(world, orbRes.payout, orbRes.starCoins, { source: 'orb' });
    if (orbRes.spawnTower) {
      spawnMedalTower(world, TOWER.BONUS_COINS, 'オーブタワー');
    }
    if (orbWin.jpEligible) {
      const jp = addJackpotGauge(sj, orbRes.jpGain, settings, {
        blocked: world.jpLockTimer > 0,
      });
      if (jp.triggered) {
        enqueuePayout(world, jp.payout, jp.starCoins, { source: 'jp' });
        spawnMedalTower(world, TOWER.MEGA_COINS, 'JPタワー');
      }
    }
  }

  const slotEvents = stepSlotAndJackpot(sj, dt, settings, rng);
  if (slotEvents.spinResult) {
    const r = slotEvents.spinResult;
    if (r.win && r.symbol) {
      state.slotWins += 1;
      enqueuePayout(world, r.payout, r.starCoins, { source: 'slot' });
      if (r.spawnTower) {
        spawnMedalTower(
          world,
          r.spawnTower === 'mega' ? TOWER.MEGA_COINS : TOWER.BONUS_COINS,
          r.symbol.name
        );
      }
    }
    if (r.jpGain > 0) {
      const jp = addJackpotGauge(sj, r.jpGain, settings, {
        blocked: world.jpLockTimer > 0,
      });
      if (jp.triggered) {
        enqueuePayout(world, jp.payout, jp.starCoins, { source: 'jp' });
        spawnMedalTower(world, TOWER.MEGA_COINS, 'JPタワー');
      }
    }
  }
}

test('1) 待機状態テスト: 初期化後・操作前は獲得0・オーブ0・JP0・スロット0で静止している', () => {
  const rng = createSeededRng(101);
  const world = createPhysicsWorld(rng);
  const sj = createSlotAndJackpot();
  const initialUpperY = world.upperFrontY;
  const initialLowerY = world.lowerPushY;

  assert.equal(world.started, false, '初期状態は待機 (started=false)');
  assert.equal(world.tower, null, '初期盤面にスタータータワーはない');
  assert.ok(world.orbs.length >= 2 && world.orbs.length <= 3, `盤面オーブは2〜3個 (実際: ${world.orbs.length})`);

  // 待機状態のまま 5秒分フレームを回しても何も起きない
  const state = { medals: ECONOMY.INITIAL_MEDALS, wonCoins: 0, wonValue: 0, outCoins: 0, wonOrbs: 0, chackerHits: 0, slotWins: 0 };
  for (let i = 0; i < 300; i++) {
    const ev = stepPhysicsWorld(world, PHYSICS.FIXED_DT, DEFAULT_SETTINGS);
    assert.equal(ev.wonCoins.length, 0);
    assert.equal(ev.outCoins.length, 0);
    assert.equal(ev.wonOrbs.length, 0);
    assert.equal(ev.chackerHits.length, 0);
  }

  assert.equal(world.upperFrontY, initialUpperY, '待機中は上段プッシャーが動かない');
  assert.equal(world.lowerPushY, initialLowerY, '待機中は下段プッシャーが動かない');
  assert.equal(world.elapsed, 0, '待機中は経過時間が進まない');
  assert.equal(state.wonCoins, 0);
  assert.equal(sj.orbsCollected, 0);
  assert.equal(sj.jpCount, 0);
  assert.equal(sj.jpGauge, 0);
  assert.equal(sj.spinCount, 0);
});

test('2) 15秒放置安定テスト: 開始後にコイン未投入で15秒放置しても手前落下0・オーブ落下0・JP0', () => {
  const seeds = [1, 42, 777, 2026];
  for (const seed of seeds) {
    const rng = createSeededRng(seed);
    const world = createPhysicsWorld(rng);
    const sj = createSlotAndJackpot();
    startPhysicsWorld(world);

    const state = {
      medals: ECONOMY.INITIAL_MEDALS,
      wonCoins: 0,
      wonValue: 0,
      outCoins: 0,
      wonOrbs: 0,
      chackerHits: 0,
      slotWins: 0,
    };

    const steps = 15 * 60; // 15秒 @ 60fps
    for (let i = 0; i < steps; i++) {
      simulateStep(world, sj, DEFAULT_SETTINGS, state, PHYSICS.FIXED_DT, rng);
    }

    assert.ok(world.elapsed >= 14.9, '開始後は時間が進んでいる');
    assert.equal(state.wonCoins, 0, `seed=${seed}: 15秒放置で手前落下は0枚 (実際: ${state.wonCoins})`);
    assert.equal(state.wonOrbs, 0, `seed=${seed}: 15秒放置でオーブ落下は0個 (実際: ${state.wonOrbs})`);
    assert.equal(state.outCoins, 0, `seed=${seed}: 15秒放置でアウト落下も0枚 (実際: ${state.outCoins})`);
    assert.equal(sj.jpCount, 0, `seed=${seed}: 15秒放置でJPは0回`);
    assert.equal(sj.jpGauge, 0, `seed=${seed}: 15秒放置でJPゲージも0`);
  }
});

test('3) バランス模擬テスト: 50枚無策投入でクレジット爆増せず、JP連発・オーブ大量落下が起きない', () => {
  const seeds = [11, 22, 33, 44, 55, 66];
  const results = [];

  for (const seed of seeds) {
    const rng = createSeededRng(seed);
    const world = createPhysicsWorld(rng);
    const sj = createSlotAndJackpot();
    startPhysicsWorld(world);

    const state = {
      medals: ECONOMY.INITIAL_MEDALS,
      wonCoins: 0,
      wonValue: 0,
      outCoins: 0,
      wonOrbs: 0,
      chackerHits: 0,
      slotWins: 0,
    };

    let shotsFired = 0;
    const totalShots = 50;
    const shootEveryFrames = 20; // 0.33秒間隔で L/R 交互に無策投入

    // 50枚投入 (約16.7秒) + その後12秒押し出しを落ち着かせる
    const totalFrames = totalShots * shootEveryFrames + 12 * 60;
    for (let f = 0; f < totalFrames; f++) {
      if (shotsFired < totalShots && f % shootEveryFrames === 0 && state.medals > 0) {
        const side = shotsFired % 2 === 0 ? 'L' : 'R';
        state.medals -= 1;
        shootCoinFromSide(world, side, { kind: 'silver' }, rng);
        shotsFired += 1;
      }
      simulateStep(world, sj, DEFAULT_SETTINGS, state, PHYSICS.FIXED_DT, rng);
    }

    const rtp = state.wonValue / totalShots;
    results.push({
      seed,
      wonValue: state.wonValue,
      outCoins: state.outCoins,
      finalMedals: state.medals,
      rtp: Number((rtp * 100).toFixed(1)),
      wonOrbs: state.wonOrbs,
      jpCount: sj.jpCount,
      jpGauge: sj.jpGauge,
      chackerHits: state.chackerHits,
      slotWins: state.slotWins,
    });

    assert.ok(state.medals <= ECONOMY.INITIAL_MEDALS + 10, `seed=${seed}: クレジットが爆増していない (final=${state.medals})`);
    assert.equal(sj.jpCount, 0, `seed=${seed}: 50枚無策投入でJP連発しない (jp=${sj.jpCount})`);
    assert.ok(state.wonOrbs <= 1, `seed=${seed}: 50枚無策投入でオーブ大量落下しない (orbs=${state.wonOrbs})`);
  }

  const avgRtp = results.reduce((s, r) => s + r.rtp, 0) / results.length;
  console.log('50-coin blind test summary:', JSON.stringify(results));
  console.log(`Average 50-coin blind RTP: ${avgRtp.toFixed(1)}%`);

  assert.ok(avgRtp >= 50 && avgRtp <= 75, `50枚無策投入の平均回収率が50〜75%の範囲内 (実際: ${avgRtp.toFixed(1)}%)`);
});

test('4) JP連鎖防止テスト: JP払い出し・タワー崩壊由来の落下ではJPゲージが増えない', () => {
  const rng = createSeededRng(999);
  const world = createPhysicsWorld(rng);
  const sj = createSlotAndJackpot();
  startPhysicsWorld(world);

  // JPを1回発動させる
  const jpRes = addJackpotGauge(sj, DEFAULT_SETTINGS.jpTarget, DEFAULT_SETTINGS);
  assert.equal(jpRes.triggered, true);
  assert.equal(sj.jpCount, 1);
  assert.equal(sj.jpGauge, 0);

  enqueuePayout(world, jpRes.payout, jpRes.starCoins, { source: 'jp' });
  spawnMedalTower(world, TOWER.MEGA_COINS, 'JPタワー');

  // JP演出中にゲージ加算しても一切増えない
  const duringJp = addJackpotGauge(sj, 50, DEFAULT_SETTINGS);
  assert.equal(duringJp.triggered, false);
  assert.equal(duringJp.added, 0);
  assert.equal(sj.jpGauge, 0);

  // タワー崩壊とJP払い出しを走らせても2回目のJPは発動しない
  const state = { medals: ECONOMY.INITIAL_MEDALS, wonCoins: 0, wonValue: 0, outCoins: 0, wonOrbs: 0, chackerHits: 0, slotWins: 0 };
  for (let i = 0; i < 12 * 60; i++) {
    simulateStep(world, sj, DEFAULT_SETTINGS, state, PHYSICS.FIXED_DT, rng);
  }
  assert.equal(sj.jpCount, 1, 'JP払い出し・タワー崩壊からJP連鎖しない');
  assert.equal(sj.jpGauge, 0, 'JP払い出し・タワー崩壊由来のコイン/オーブではJPゲージが増えない');
});

test('5) 2.5D段差ジャンプ・傾き・着地バウンド＆手前落下モーションテスト', () => {
  const rng = createSeededRng(2025);
  const world = createPhysicsWorld(rng);
  startPhysicsWorld(world);

  // 上段エッジ直前にテスト用コインを1枚配置して段差越えを観測する
  const ledgeCoin = createCoin(world, {
    x: 0.0,
    y: world.upperFrontY - 0.012,
    z: TIERS.UPPER_HEIGHT_Z,
    vy: 0.25,
    tier: 1,
    kind: 'silver',
    state: 'play',
    source: 'player',
  });
  world.coins.push(ledgeCoin);

  let sawLedgeDropEvent = false;
  let airborneFrames = 0;
  let maxZAfterDrop = 0;
  let maxTiltX = 0;
  let sawBounceUp = false;
  let landingEvents = 0;

  for (let i = 0; i < 90; i++) {
    const ev = stepPhysicsWorld(world, PHYSICS.FIXED_DT, { ...DEFAULT_SETTINGS, autoSwing: false });
    if (ev.ledgeDrops.length > 0) sawLedgeDropEvent = true;
    landingEvents += ev.landings.length;

    if (ledgeCoin.tier === 0) {
      if (ledgeCoin.z > 2 && ledgeCoin.z < TIERS.UPPER_HEIGHT_Z + 20) {
        airborneFrames += 1;
      }
      if (ledgeCoin.z > maxZAfterDrop) maxZAfterDrop = ledgeCoin.z;
      if (Math.abs(ledgeCoin.tiltX) > maxTiltX) maxTiltX = Math.abs(ledgeCoin.tiltX);
      if (ledgeCoin.everBounced && ledgeCoin.vz > 0) sawBounceUp = true;
    }
  }

  assert.equal(sawLedgeDropEvent, true, '上段エッジ離脱イベントが発火する');
  assert.ok(airborneFrames >= 10, `段差落下は複数フレームの放物線モーションになる (実際: ${airborneFrames}f)`);
  assert.ok(maxZAfterDrop >= TIERS.UPPER_HEIGHT_Z, `段差離脱時に小さなジャンプ高さがある (maxZ=${maxZAfterDrop.toFixed(1)})`);
  assert.ok(maxTiltX >= 0.4, `段差越え時に十分な傾き tiltX が付く (maxTiltX=${maxTiltX.toFixed(2)})`);
  assert.equal(ledgeCoin.everBounced, true, '下段着地時にバウンドが発生する');
  assert.equal(sawBounceUp, true, '着地後に上向き鉛直速度 vz > 0 の跳ね返りがある');
  assert.ok(landingEvents >= 1, `着地イベントが発火する (count=${landingEvents})`);

  // 手前獲得エッジを越えるコインが即消滅せず、傾いて放物線落下してからカウントされることを検証
  const edgeCoin = createCoin(world, {
    x: 0.0,
    y: TIERS.FRONT_EDGE_Y + 0.002,
    z: 0,
    vy: 0.25,
    tier: 0,
    kind: 'silver',
    state: 'play',
    source: 'player',
  });
  world.coins.push(edgeCoin);

  let wonDuringFall = 0;
  let winFramesVisible = 0;
  let minWinZ = 0;
  let maxWinTiltX = 0;

  for (let i = 0; i < 45; i++) {
    const ev = stepPhysicsWorld(world, PHYSICS.FIXED_DT, { ...DEFAULT_SETTINGS, autoSwing: false });
    wonDuringFall += ev.wonCoins.length;
    if (edgeCoin.state === 'win' && edgeCoin.alpha > 0.5) {
      winFramesVisible += 1;
      if (edgeCoin.z < minWinZ) minWinZ = edgeCoin.z;
      if (Math.abs(edgeCoin.tiltX) > maxWinTiltX) maxWinTiltX = Math.abs(edgeCoin.tiltX);
    }
  }

  assert.equal(wonDuringFall, 1, '手前エッジ落下後に1回だけ獲得カウントされる');
  assert.ok(winFramesVisible >= 8, `手前エッジ落下も複数フレーム可視描画される (frames=${winFramesVisible})`);
  assert.ok(minWinZ <= -14, `獲得トレイ方向へ放物線落下する (minZ=${minWinZ.toFixed(1)})`);
  assert.ok(maxWinTiltX >= 0.45, `手前エッジで前傾して落ち込む (maxWinTiltX=${maxWinTiltX.toFixed(2)})`);
});
