/**
 * ============================================================================
 * コイン落とし！メダルパーク — 2.5D物理エンジン (physics.js)
 * ============================================================================
 *
 * 1) 明示的な待機状態 (started = false) と未投入放置ゼロの完全平衡初期配置
 * 2) 各コインの 2.5D 垂直物理＋姿勢状態（高さ z・鉛直速度 vz・前後傾き tiltX・
 *    左右傾き tiltY・角速度・バウンド回数）による段差ジャンプ＆コロン着地
 * 3) 手前獲得エッジ・左右OUTエッジでのフチ傾き＋放物線落下モーション
 * 4) 左右OUTガターへの自然な逃げ・希少オーブ・JP連鎖防止ロック
 *
 * DOM 非依存の純粋シミュレーションモジュールのため Node.js で直接検証可能です。
 */

import {
  BASE_PUSHER_OMEGA,
  CHACKER,
  ECONOMY,
  ORB,
  PHYSICS,
  SHOOTER,
  TIERS,
  TOWER,
} from './config.js';

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * 下段左右のアウト溝手前のガイドピン
 */
export const SIDE_PINS = [
  { x: -TIERS.PLAY_HALF_W + 0.02, y: TIERS.SIDE_WALL_END_Y + 0.03, rx: 0.028, ry: 0.018 },
  { x: TIERS.PLAY_HALF_W - 0.02, y: TIERS.SIDE_WALL_END_Y + 0.03, rx: 0.028, ry: 0.018 },
];

/**
 * 物理ワールド全体を生成する（初期状態は静かな READY 待機状態）
 */
export function createPhysicsWorld(rng = Math.random) {
  const world = {
    nextId: 1,
    coins: [],
    orbs: [],
    tower: null,

    /** 待機状態 (false) / 稼働中 (true) */
    started: false,

    /** プッシャー位相（0 = 上段は最も引っ込んだ位置から開始） */
    pusherPhase: 0,
    upperFrontY: TIERS.UPPER_MIN_Y,
    prevUpperFrontY: TIERS.UPPER_MIN_Y,
    upperVy: 0,

    lowerPushY: TIERS.LOWER_PUSH_MIN_Y,
    prevLowerPushY: TIERS.LOWER_PUSH_MIN_Y,
    lowerVy: 0,

    /** 左右シューターの狙い位置 */
    leftAim: 0.42,
    rightAim: 0.58,
    leftSwingDir: 1,
    rightSwingDir: -1,
    lastShotSide: 'R',
    leftFlash: 0,
    rightFlash: 0,

    /** 中央 LUCKY! チャッカーの光演出タイマー */
    chackerFlash: 0,

    /** ボーナス払い出しキュー */
    payoutQueue: [],
    payoutCooldown: 0,

    /** JP払い出し・タワー崩壊由来の落下でJPゲージが増えないようにするロックタイマー（秒） */
    jpLockTimer: 0,

    /** 稼働経過時間（秒） */
    elapsed: 0,
  };

  updatePusherPositions(world, 0);
  populateInitialField(world, rng);
  return world;
}

/**
 * 待機状態からゲームを開始する
 */
export function startPhysicsWorld(world) {
  world.started = true;
}

/**
 * 上段・下段2つのプッシャー位置を計算する
 */
function updatePusherPositions(world, dt) {
  world.prevUpperFrontY = world.upperFrontY || TIERS.UPPER_MIN_Y;
  world.prevLowerPushY = world.lowerPushY || TIERS.LOWER_PUSH_MIN_Y;

  const tUpper = 0.5 - 0.5 * Math.cos(world.pusherPhase);
  const tLower = 0.5 - 0.5 * Math.cos(world.pusherPhase - 0.65);

  world.upperFrontY = lerp(TIERS.UPPER_MIN_Y, TIERS.UPPER_MAX_Y, tUpper);
  world.lowerPushY = lerp(TIERS.LOWER_PUSH_MIN_Y, TIERS.LOWER_PUSH_MAX_Y, tLower);

  if (dt > 0) {
    world.upperVy = (world.upperFrontY - world.prevUpperFrontY) / dt;
    world.lowerVy = (world.lowerPushY - world.prevLowerPushY) / dt;
  } else {
    world.upperVy = 0;
    world.lowerVy = 0;
  }
}

/**
 * シューター狙い値 (0..1) から着地予定の奥行き (wy) とチャッカー一致判定を返す
 */
export function getShooterTarget(side, aim) {
  const clampedAim = clamp(aim, SHOOTER.AIM_MIN, SHOOTER.AIM_MAX);
  const norm = (clampedAim - SHOOTER.AIM_MIN) / (SHOOTER.AIM_MAX - SHOOTER.AIM_MIN);
  const targetY = lerp(SHOOTER.TARGET_Y_MIN, SHOOTER.TARGET_Y_MAX, norm);
  const chackerSweetSpot = Math.abs(targetY - CHACKER.Y) <= CHACKER.SWEET_SPOT_Y;
  const targetX = side === 'L'
    ? lerp(-0.24, -0.68, norm)
    : lerp(0.24, 0.68, norm);
  return { targetX, targetY, chackerSweetSpot };
}

/**
 * 完全な物理平衡の初期盤面を構築する
 */
export function populateInitialField(world, rng = Math.random) {
  world.coins = [];
  world.orbs = [];
  world.payoutQueue = [];
  world.payoutCooldown = 0;
  world.jpLockTimer = 0;
  world.tower = null;

  // 1) オーブを奥寄りに2個配置
  const initialOrbSpots = [
    { x: -0.40, y: 0.665 },
    { x: 0.40, y: 0.675 },
    { x: 0.0, y: 0.655 },
  ];
  for (let i = 0; i < Math.min(ORB.FIELD_COUNT, initialOrbSpots.length); i++) {
    const spot = initialOrbSpots[i];
    world.orbs.push(createOrb(world, spot.x, spot.y, 6));
  }

  // 2) 上段プッシャー：2列×9枚（非重なり、安全帯 y ∈ [0.142, 0.248]）
  const upperCols = 9;
  const upperRows = [0.142, 0.248];
  let upperPlaced = 0;
  for (let r = 0; r < upperRows.length && upperPlaced < PHYSICS.INITIAL_UPPER_COINS; r++) {
    const wy = upperRows[r];
    for (let c = 0; c < upperCols && upperPlaced < PHYSICS.INITIAL_UPPER_COINS; c++) {
      const wx = lerp(-0.75, 0.75, c / (upperCols - 1)) + (r === 1 ? 0.015 : -0.015);
      world.coins.push(createCoin(world, {
        x: clamp(wx, -0.78, 0.78),
        y: wy,
        z: TIERS.UPPER_HEIGHT_Z,
        tier: 1,
        kind: 'silver',
        source: 'initial',
      }));
      upperPlaced += 1;
    }
  }

  // 3) 下段フィールド：4段ベース層＋中段2層目の落ち着いた配置
  const lowerBaseRows = [0.630, 0.715, 0.800, 0.885];
  const lowerCols = 9;
  let starPlaced = false;

  for (let r = 0; r < lowerBaseRows.length; r++) {
    const baseY = lowerBaseRows[r];
    const xMax = r === 3 ? 0.72 : 0.76;
    const cols = r === 3 ? 8 : lowerCols;
    for (let c = 0; c < cols; c++) {
      const wx = lerp(-xMax, xMax, c / (cols - 1)) + (r % 2 ? 0.018 : -0.018);
      const wy = baseY + (rng() - 0.5) * 0.006;

      if (overlapsAnyOrb(world.orbs, wx, wy, 0.02)) continue;

      const isStar = !starPlaced && r === 1 && c === 4;
      if (isStar) starPlaced = true;

      world.coins.push(createCoin(world, {
        x: clamp(wx, -0.78, 0.78),
        y: clamp(wy, PHYSICS.INITIAL_LOWER_MIN_Y, PHYSICS.INITIAL_LOWER_MAX_Y),
        z: 0,
        tier: 0,
        kind: isStar ? 'star' : 'silver',
        source: 'initial',
      }));
    }
  }

  const upperLayerSpots = [
    { x: -0.58, y: 0.70 },
    { x: -0.22, y: 0.69 },
    { x: 0.0, y: 0.70 },
    { x: 0.22, y: 0.69 },
    { x: 0.58, y: 0.70 },
    { x: -0.44, y: 0.79 },
    { x: -0.15, y: 0.79 },
    { x: 0.15, y: 0.79 },
    { x: 0.44, y: 0.79 },
    { x: 0.0, y: 0.85 },
  ];
  for (let i = 0; i < upperLayerSpots.length; i++) {
    const s = upperLayerSpots[i];
    if (overlapsAnyOrb(world.orbs, s.x, s.y, 0.02)) continue;
    world.coins.push(createCoin(world, {
      x: s.x,
      y: s.y,
      z: PHYSICS.COIN_THICKNESS,
      tier: 0,
      kind: 'silver',
      source: 'initial',
    }));
  }

  // 初期重なりを完全に解消し、静止平衡に整える
  for (let iter = 0; iter < 16; iter++) {
    resolveCoinCollisionsGrid(world, 0.016, false);
    constrainEntitiesToWalls(world);
    for (let k = 0; k < world.coins.length; k++) {
      const c = world.coins[k];
      if (c.tier === 0) {
        c.y = clamp(c.y, PHYSICS.INITIAL_LOWER_MIN_Y, PHYSICS.INITIAL_LOWER_MAX_Y);
        c.x = clamp(c.x, -0.78, 0.78);
      } else {
        c.y = clamp(c.y, TIERS.UPPER_BACK_Y + PHYSICS.COIN_R_Y + 0.025, TIERS.UPPER_MIN_Y - 0.042);
        c.x = clamp(c.x, -0.78, 0.78);
      }
      c.vx = 0;
      c.vy = 0;
      c.vz = 0;
      c.tiltX = 0;
      c.tiltY = 0;
      c.tiltVx = 0;
      c.tiltVy = 0;
      c.bounceCount = 0;
    }
  }
}

function overlapsAnyOrb(orbs, x, y, extraMargin = 0) {
  const rx = ORB.RADIUS_X + PHYSICS.COIN_R_X + extraMargin;
  const ry = ORB.RADIUS_Y + PHYSICS.COIN_R_Y + extraMargin;
  for (let i = 0; i < orbs.length; i++) {
    const o = orbs[i];
    const dx = (x - o.x) / rx;
    const dy = (y - o.y) / ry;
    if (dx * dx + dy * dy < 1) return true;
  }
  return false;
}

/** コイン生成（2.5D 高さ・姿勢・バウンド状態を含む） */
export function createCoin(world, {
  x,
  y,
  z = 0,
  vx = 0,
  vy = 0,
  vz = 0,
  tiltX = 0,
  tiltY = 0,
  tiltVx = 0,
  tiltVy = 0,
  tier = 0,
  kind = 'silver',
  state = 'play',
  chackerEligible = false,
  source = 'player',
}) {
  const jpEligible = source !== 'jp' && source !== 'tower';
  return {
    id: world.nextId++,
    x,
    y,
    z,
    vx,
    vy,
    vz,
    /** 前後傾き角 (rad): 正=手前へ前傾 */
    tiltX,
    /** 左右傾き角 (rad): 正=右へロール、負=左へロール */
    tiltY,
    tiltVx,
    tiltVy,
    /** 着地バウンド回数（段差落下・発射着地で1〜2回重く跳ねる） */
    bounceCount: 0,
    everBounced: false,
    /** 獲得・アウト落下カウント済みフラグ（放物線落下の途中で1回だけ確定） */
    dropCounted: false,
    /** 落下元種別（着地音・バウンド挙動用） */
    airSource: state === 'flying' ? 'shoot' : 'none',
    tier,
    kind,
    value: kind === 'star' ? ECONOMY.STAR_COIN_VALUE : ECONOMY.SILVER_COIN_VALUE,
    state,
    source,
    jpEligible,
    chackerEligible,
    chackerChecked: false,
    rot: Math.random() * Math.PI * 2,
    shine: Math.random() * Math.PI * 2,
    alpha: 1,
    clinkCooldown: 0,
  };
}

/** 黄色いオーブ生成 */
function createOrb(world, x, y, z = 0) {
  return {
    id: world.nextId++,
    x,
    y,
    z,
    vx: 0,
    vy: 0,
    vz: 0,
    state: z > 18 ? 'dropping' : 'play',
    rollPhase: Math.random() * Math.PI * 2,
    glowPhase: Math.random() * Math.PI * 2,
    alpha: 1,
  };
}

/** 中央メダルタワー生成 */
function createTower(world, coinCount, options = {}) {
  const count = clamp(Math.floor(coinCount), 8, 28);
  return {
    id: world.nextId++,
    x: 0,
    y: options.y ?? TOWER.SPAWN_Y,
    totalCoins: count,
    remainingCoins: count,
    phase: options.phase ?? 'emerging',
    emergeProgress: options.phase === 'standing' ? 1 : 0,
    tilt: 0,
    tiltVel: 0,
    wobble: 0,
    collapseTimer: 0,
    label: options.label || 'メダルタワー',
  };
}

/**
 * 中央アーチから新しいメダルタワーを出現させる
 */
export function spawnMedalTower(world, coinCount = TOWER.BONUS_COINS, label = 'メダルタワー') {
  if (world.tower && world.tower.phase !== 'collapsing') {
    const add = Math.round(coinCount * 0.4);
    world.tower.totalCoins = Math.min(28, world.tower.totalCoins + add);
    world.tower.remainingCoins = Math.min(28, world.tower.remainingCoins + add);
    world.tower.wobble = 0.16;
    return { upgraded: true, tower: world.tower };
  }
  world.tower = createTower(world, coinCount, {
    y: TOWER.SPAWN_Y,
    phase: 'emerging',
    label,
  });
  return { upgraded: false, tower: world.tower };
}

/**
 * 左右シューター（'L' または 'R'）からシルバーメダルを放物線発射する
 */
export function shootCoinFromSide(world, side = 'L', options = {}, rng = Math.random) {
  const isLeft = side === 'L';
  const aim = isLeft ? world.leftAim : world.rightAim;
  const { targetX, targetY, chackerSweetSpot } = getShooterTarget(side, aim);

  if (isLeft) {
    world.leftFlash = 0.20;
  } else {
    world.rightFlash = 0.20;
  }
  world.lastShotSide = isLeft ? 'L' : 'R';

  if (world.coins.length >= PHYSICS.MAX_COINS) {
    const idx = world.coins.findIndex((c) => c.state === 'out' || c.state === 'win');
    if (idx >= 0) world.coins.splice(idx, 1);
  }

  const startX = isLeft ? -TIERS.PLAY_HALF_W - 0.04 : TIERS.PLAY_HALF_W + 0.04;
  const startY = lerp(0.11, 0.42, (aim - SHOOTER.AIM_MIN) / (SHOOTER.AIM_MAX - SHOOTER.AIM_MIN));
  const startZ = TIERS.UPPER_HEIGHT_Z + 38;

  const flightT = 0.34;
  const jitterX = (rng() - 0.5) * 0.14;
  const jitterY = (rng() - 0.5) * 0.028;
  const destX = clamp(
    chackerSweetSpot ? (rng() - 0.5) * 0.22 : targetX + jitterX,
    -0.80,
    0.80
  );
  const destY = clamp(targetY + jitterY, TIERS.UPPER_BACK_Y + 0.04, TIERS.UPPER_MAX_Y - 0.04);

  const vx = (destX - startX) / flightT;
  const vy = (destY - startY) / flightT;
  const vz = 96;

  const coin = createCoin(world, {
    x: startX,
    y: startY,
    z: startZ,
    vx,
    vy,
    vz,
    tiltX: -0.22,
    tiltY: isLeft ? 0.48 : -0.48,
    tiltVx: 2.6,
    tiltVy: isLeft ? -4.2 : 4.2,
    tier: 1,
    kind: options.kind || 'silver',
    state: 'flying',
    chackerEligible: true,
    source: 'player',
  });

  world.coins.push(coin);
  return coin;
}

/**
 * スロット当たり・オーブ・JP時のボーナス払い出しをキューに積む
 */
export function enqueuePayout(world, count, starCount = 0, options = {}) {
  const source = options.source || 'slot';
  const total = Math.max(0, Math.floor(count));
  const stars = clamp(Math.floor(starCount), 0, total);
  if (source === 'jp') {
    world.jpLockTimer = Math.max(world.jpLockTimer, 6.5);
  }
  for (let i = 0; i < total; i++) {
    const isStar = i < stars;
    const x = lerp(-0.72, 0.72, (i % 7) / 6) + (Math.random() - 0.5) * 0.12;
    const y = TIERS.UPPER_BACK_Y + 0.06 + Math.random() * 0.12;
    world.payoutQueue.push({
      x: clamp(x, -0.78, 0.78),
      y,
      kind: isStar ? 'star' : 'silver',
      source,
    });
  }
}

/**
 * オーブが不足しているときだけ奥側へ1個補給する
 */
function ensureFieldOrbs(world) {
  const activeCount = world.orbs.filter((o) => o.state !== 'win').length;
  if (activeCount >= ORB.FIELD_COUNT) return;

  const leftCount = world.orbs.filter((o) => o.state !== 'win' && o.x < 0).length;
  const rightCount = activeCount - leftCount;
  const side = leftCount <= rightCount ? -1 : 1;
  const spawnX = side * (0.32 + Math.random() * 0.24);
  const spawnY = TIERS.LOWER_PUSH_MAX_Y + 0.04;
  world.orbs.push(createOrb(world, spawnX, spawnY, 38));
}

/**
 * 物理ワールドを dt 秒進める（started=false の待機中は一切進めない）
 */
export function stepPhysicsWorld(world, dt, settings = {}) {
  const events = {
    wonCoins: [],
    outCoins: [],
    wonOrbs: [],
    chackerHits: [],
    towerEvents: [],
    ledgeDrops: [],
    landings: [],
    clinks: 0,
    payoutSpawned: 0,
  };

  if (!world.started) return events;

  const safeDt = clamp(dt, 0, 0.05);
  if (safeDt <= 0) return events;

  const pusherSpeed = clamp(Number(settings.pusherSpeed) || 1.0, 0.5, 2.0);
  const autoSwing = settings.autoSwing !== false;
  world.elapsed += safeDt;

  if (world.jpLockTimer > 0) {
    world.jpLockTimer = Math.max(0, world.jpLockTimer - safeDt);
  }

  // 1) 左右シューターの上下スイング
  if (autoSwing) {
    world.leftAim += world.leftSwingDir * SHOOTER.SWING_SPEED * safeDt;
    if (world.leftAim >= SHOOTER.AIM_MAX) {
      world.leftAim = SHOOTER.AIM_MAX;
      world.leftSwingDir = -1;
    } else if (world.leftAim <= SHOOTER.AIM_MIN) {
      world.leftAim = SHOOTER.AIM_MIN;
      world.leftSwingDir = 1;
    }

    world.rightAim += world.rightSwingDir * SHOOTER.SWING_SPEED * safeDt;
    if (world.rightAim >= SHOOTER.AIM_MAX) {
      world.rightAim = SHOOTER.AIM_MAX;
      world.rightSwingDir = -1;
    } else if (world.rightAim <= SHOOTER.AIM_MIN) {
      world.rightAim = SHOOTER.AIM_MIN;
      world.rightSwingDir = 1;
    }
  }

  if (world.leftFlash > 0) world.leftFlash = Math.max(0, world.leftFlash - safeDt);
  if (world.rightFlash > 0) world.rightFlash = Math.max(0, world.rightFlash - safeDt);
  if (world.chackerFlash > 0) world.chackerFlash = Math.max(0, world.chackerFlash - safeDt);

  // 2) ボーナス払い出しキューから順次メダルを降らせる
  if (world.payoutQueue.length > 0) {
    world.payoutCooldown -= safeDt;
    while (world.payoutQueue.length > 0 && world.payoutCooldown <= 0) {
      const item = world.payoutQueue.shift();
      if (item.source === 'jp') {
        world.jpLockTimer = Math.max(world.jpLockTimer, 5.5);
      }
      if (world.coins.length < PHYSICS.MAX_COINS) {
        world.coins.push(createCoin(world, {
          x: item.x,
          y: item.y,
          z: TIERS.UPPER_HEIGHT_Z + 44,
          vx: (Math.random() - 0.5) * 0.24,
          vy: 0.14 + Math.random() * 0.1,
          vz: -35,
          tiltX: (Math.random() - 0.5) * 0.5,
          tiltY: (Math.random() - 0.5) * 0.5,
          tiltVx: (Math.random() - 0.5) * 5.0,
          tiltVy: (Math.random() - 0.5) * 5.0,
          tier: 1,
          kind: item.kind,
          state: 'flying',
          chackerEligible: false,
          source: item.source,
        }));
      }
      events.payoutSpawned += 1;
      world.payoutCooldown += 0.095;
    }
  } else {
    world.payoutCooldown = 0;
  }

  // 3) サブステップ物理更新
  const subDt = safeDt / PHYSICS.SUBSTEPS;
  for (let s = 0; s < PHYSICS.SUBSTEPS; s++) {
    stepSub(world, subDt, pusherSpeed, events);
  }

  // 4) オーブが獲得されて減ったときだけ補給
  ensureFieldOrbs(world);

  // 5) 落下演出が終わったコイン・オーブを掃除
  for (let i = world.coins.length - 1; i >= 0; i--) {
    const c = world.coins[i];
    if ((c.state === 'win' || c.state === 'out') && c.alpha <= 0.02) {
      world.coins.splice(i, 1);
    }
  }
  for (let i = world.orbs.length - 1; i >= 0; i--) {
    if (world.orbs[i].state === 'win' && world.orbs[i].alpha <= 0.02) {
      world.orbs.splice(i, 1);
    }
  }

  return events;
}

/**
 * 傾き姿勢を自然な減衰バネで水平（または目標傾き）へ戻す
 */
function dampCoinTilt(c, targetX, targetY, dt) {
  const k = 72;
  const damp = 12;
  c.tiltVx += (k * (targetX - c.tiltX) - damp * c.tiltVx) * dt;
  c.tiltVy += (k * (targetY - c.tiltY) - damp * c.tiltVy) * dt;
  c.tiltX = clamp(c.tiltX + c.tiltVx * dt, -1.15, 1.15);
  c.tiltY = clamp(c.tiltY + c.tiltVy * dt, -1.15, 1.15);

  if (
    Math.abs(c.tiltX - targetX) < 0.004
    && Math.abs(c.tiltVx) < 0.015
  ) {
    c.tiltX = targetX;
    c.tiltVx = 0;
  }
  if (
    Math.abs(c.tiltY - targetY) < 0.004
    && Math.abs(c.tiltVy) < 0.015
  ) {
    c.tiltY = targetY;
    c.tiltVy = 0;
  }
}

/**
 * コインが台面に着地したときの重みあるバウンド＆「コロン」転がり処理
 */
function handleCoinSurfaceImpact(c, floorZ, events, kind) {
  const impactSpeed = Math.abs(c.vz);
  c.z = floorZ;

  if (impactSpeed > 44 && c.bounceCount < 2) {
    const rest = c.bounceCount === 0
      ? PHYSICS.BOUNCE_RESTITUTION
      : PHYSICS.BOUNCE_RESTITUTION_2ND;
    c.vz = impactSpeed * rest;
    c.bounceCount += 1;
    c.everBounced = true;

    // バウンド時にわずかに傾きながら数ミリ「コロン」と転がる挙動
    const rollSign = ((c.id + c.bounceCount) % 2 === 0) ? 1 : -1;
    c.vx = c.vx * 0.68 + rollSign * (0.042 / c.bounceCount);
    c.vy = c.vy * 0.64 + (kind === 'tier' ? 0.048 / c.bounceCount : 0.025);

    c.tiltX = clamp(c.tiltX * 0.55, -0.78, 0.78);
    c.tiltY = clamp(c.tiltY * 0.6, -0.78, 0.78);
    c.tiltVx = (c.bounceCount === 1 ? -3.6 : 2.2) * (kind === 'tier' ? 1 : 0.85);
    c.tiltVy = rollSign * (2.9 / c.bounceCount);

    events.landings.push({
      x: c.x,
      y: c.y,
      strength: c.bounceCount === 1 ? clamp(impactSpeed / 190, 0.55, 1.0) : 0.45,
      kind,
    });
    return true;
  }

  // 静止着地（最後に軽い着地揺れを残して落ち着く）
  if (impactSpeed > 24) {
    events.landings.push({
      x: c.x,
      y: c.y,
      strength: 0.35,
      kind: 'settle',
    });
  }
  c.vz = 0;
  c.bounceCount = 0;
  c.airSource = 'none';
  return false;
}

/**
 * 上段エッジを越えて飛び降りる放物線ジャンプの開始
 */
function launchOffUpperLedge(c, world, events) {
  c.tier = 0;
  c.airSource = 'tier';
  c.bounceCount = 0;
  // フチで前傾しながら小さく飛び出し、重力で放物線を描いて下段へ落下
  c.vy = Math.max(c.vy, 0.21 + Math.max(0, world.upperVy * 0.52));
  const scatter = ((c.id % 5) - 2) * 0.018;
  c.vx += scatter;
  c.vz = 42 + Math.max(0, world.upperVy * 55);
  c.tiltX = Math.max(c.tiltX, 0.44);
  c.tiltVx = 4.4;
  c.tiltVy = ((c.id % 3) - 1) * 1.9;
  events.ledgeDrops.push({ x: c.x, y: c.y });
}

/**
 * 1サブステップ分の物理計算
 */
function stepSub(world, dt, pusherSpeed, events) {
  world.pusherPhase += BASE_PUSHER_OMEGA * pusherSpeed * dt;
  updatePusherPositions(world, dt);

  const deltaUpperY = world.upperFrontY - world.prevUpperFrontY;
  const deltaLowerY = world.lowerPushY - world.prevLowerPushY;
  const jpLocked = world.jpLockTimer > 0;

  for (let i = 0; i < world.coins.length; i++) {
    const c = world.coins[i];
    if (c.clinkCooldown > 0) c.clinkCooldown = Math.max(0, c.clinkCooldown - dt);

    // 手前獲得口への放物線落下モーション（コトリッと傾いて落ち込んでからカウント＆消滅）
    if (c.state === 'win') {
      c.vz -= PHYSICS.GRAVITY_Z * 0.88 * dt;
      c.z += c.vz * dt;
      c.y += c.vy * dt;
      c.x += c.vx * dt;
      c.tiltX = clamp(c.tiltX + c.tiltVx * dt, -1.35, 1.35);
      c.tiltY = clamp(c.tiltY + c.tiltVy * dt, -1.25, 1.25);

      if (!c.dropCounted && c.z <= -16) {
        c.dropCounted = true;
        events.wonCoins.push({
          x: c.x,
          y: TIERS.FRONT_EDGE_Y,
          value: c.value,
          kind: c.kind,
          source: c.source,
          jpEligible: c.jpEligible && !jpLocked,
        });
      }

      if (c.z < -24) {
        c.alpha = Math.max(0, c.alpha - dt * 4.2);
      }
      continue;
    }

    // 左右 OUT 溝への放物線落下モーション（横へ傾いて落ち込む）
    if (c.state === 'out') {
      c.vz -= PHYSICS.GRAVITY_Z * 0.9 * dt;
      c.z += c.vz * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.tiltX = clamp(c.tiltX + c.tiltVx * dt, -1.25, 1.25);
      c.tiltY = clamp(c.tiltY + c.tiltVy * dt, -1.35, 1.35);

      if (!c.dropCounted && c.z <= -16) {
        c.dropCounted = true;
        events.outCoins.push({
          x: c.x < 0 ? -TIERS.PLAY_HALF_W : TIERS.PLAY_HALF_W,
          y: c.y,
          side: c.x < 0 ? 'left' : 'right',
        });
      }

      if (c.z < -22) {
        c.alpha = Math.max(0, c.alpha - dt * 4.4);
      }
      continue;
    }

    // 左右シューター・払い出しからの飛行中
    if (c.state === 'flying') {
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vz -= PHYSICS.GRAVITY_Z * dt;
      c.z += c.vz * dt;
      c.rot += 7 * dt;
      c.tiltX = clamp(c.tiltX + c.tiltVx * dt, -1.05, 1.05);
      c.tiltY = clamp(c.tiltY + c.tiltVy * dt, -1.05, 1.05);

      if (c.chackerEligible && !c.chackerChecked) {
        const dx = Math.abs(c.x - CHACKER.X);
        const dy = Math.abs(c.y - CHACKER.Y);
        if (dx <= CHACKER.HIT_RADIUS_X && dy <= CHACKER.HIT_RADIUS_Y && c.z >= TIERS.UPPER_HEIGHT_Z + 8) {
          c.chackerChecked = true;
          world.chackerFlash = 0.55;
          events.chackerHits.push({ x: CHACKER.X, y: CHACKER.Y });
        }
      }

      const onUpper = c.y < world.upperFrontY - 0.015;
      const floorZ = onUpper ? TIERS.UPPER_HEIGHT_Z : 0;
      if (c.z <= floorZ) {
        c.tier = onUpper ? 1 : 0;
        c.state = 'play';
        c.vx *= 0.24;
        c.vy = clamp(c.vy * 0.22 + 0.03, -0.08, 0.16);
        handleCoinSurfaceImpact(c, floorZ, events, 'shoot');
      }
      continue;
    }

    // 盤面上 ('play')
    if (c.tier === 1) {
      const floorZ = TIERS.UPPER_HEIGHT_Z;
      const isAirborne = c.z > floorZ + 0.1 || c.vz > 0;

      if (isAirborne) {
        c.vz -= PHYSICS.GRAVITY_Z * dt;
        c.z += c.vz * dt;
        c.tiltX = clamp(c.tiltX + c.tiltVx * dt, -1.05, 1.05);
        c.tiltY = clamp(c.tiltY + c.tiltVy * dt, -1.05, 1.05);
        if (c.z <= floorZ) {
          handleCoinSurfaceImpact(c, floorZ, events, c.airSource === 'shoot' ? 'shoot' : 'tier');
        }
      } else {
        // 上段プッシャーの上：完全グリップで往復し、未投入時は自然滑りゼロ
        c.y += deltaUpperY * PHYSICS.PUSHER_GRIP;

        // 上段エッジに半分近くせり出したらフチで手前へ傾き始める
        const distToEdge = world.upperFrontY - c.y;
        const tipZone = PHYSICS.COIN_R_Y * 0.85;
        let targetTiltX = 0;
        if (distToEdge < tipZone) {
          const overhang = clamp(1 - distToEdge / tipZone, 0, 1);
          targetTiltX = overhang * 0.42;
        }
        dampCoinTilt(c, targetTiltX, 0, dt);
      }

      // 上段の先端を超えたら重心が外れて放物線ジャンプで下段へ落下！
      if (c.y > world.upperFrontY - 0.005) {
        launchOffUpperLedge(c, world, events);
      }
    } else {
      // 下段フィールド上のコイン
      const isAirborne = c.z > 0.15 || c.vz > 0;
      if (isAirborne) {
        c.vz -= PHYSICS.GRAVITY_Z * dt;
        c.z += c.vz * dt;
        c.tiltX = clamp(c.tiltX + c.tiltVx * dt, -1.15, 1.15);
        c.tiltY = clamp(c.tiltY + c.tiltVy * dt, -1.15, 1.15);
        if (c.z <= 0) {
          handleCoinSurfaceImpact(c, 0, events, c.airSource === 'none' ? 'tier' : c.airSource);
        }
      } else {
        // 下段のフチ（手前獲得エッジ／左右OUTエッジ）にせり出したコインは自然に傾く
        let targetTiltX = 0;
        let targetTiltY = 0;
        const frontDist = TIERS.FRONT_EDGE_Y - c.y;
        if (frontDist < PHYSICS.COIN_R_Y * 1.15) {
          const overhang = clamp(1 - frontDist / (PHYSICS.COIN_R_Y * 1.15), 0, 1);
          targetTiltX = overhang * 0.40;
        }
        if (c.y > TIERS.SIDE_WALL_END_Y + 0.02) {
          const sideDist = TIERS.PLAY_HALF_W - Math.abs(c.x);
          if (sideDist < PHYSICS.COIN_R_X * 1.15) {
            const sideOverhang = clamp(1 - sideDist / (PHYSICS.COIN_R_X * 1.15), 0, 1);
            targetTiltY = Math.sign(c.x) * sideOverhang * 0.42;
          }
        }
        dampCoinTilt(c, targetTiltX, targetTiltY, dt);
      }

      // 左右OUTガター付近で押されて動いているコインは自然な横傾斜で外へ逃げやすい
      if (c.y > TIERS.SIDE_WALL_END_Y && Math.abs(c.x) > TIERS.PLAY_HALF_W - 0.17 && c.z <= PHYSICS.COIN_THICKNESS * 1.8) {
        const speed = Math.hypot(c.vx, c.vy);
        if (speed > 0.015) {
          c.vx += Math.sign(c.x) * 0.18 * dt;
        }
      }
    }

    // 空中は空気抵抗を弱め、着地中はテーブル摩擦でピタッと止まる
    const floorNow = c.tier === 1 ? TIERS.UPPER_HEIGHT_Z : 0;
    const inAir = c.z > floorNow + 1.5;
    const damping = Math.exp(-(inAir ? 1.4 : PHYSICS.TABLE_FRICTION) * dt);
    c.vx *= damping;
    c.vy *= damping;
    if (!inAir && Math.abs(c.vx) < 0.004) c.vx = 0;
    if (!inAir && Math.abs(c.vy) < 0.004) c.vy = 0;

    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.rot += (c.vx * 1.2 + c.vy * 0.7) * dt;
  }

  // オーブの移動＆重力
  for (let i = 0; i < world.orbs.length; i++) {
    const o = world.orbs[i];
    if (o.state === 'win') {
      o.vy += 1.4 * dt;
      o.y += o.vy * dt;
      o.z -= 120 * dt;
      o.alpha = Math.max(0, o.alpha - dt * 2.3);
      continue;
    }
    if (o.state === 'dropping') {
      o.vz -= PHYSICS.GRAVITY_Z * dt;
      o.z += o.vz * dt;
      o.y += 0.08 * dt;
      if (o.z <= 6) {
        o.z = 6;
        o.vz = 0;
        o.state = 'play';
        events.clinks += 1;
      }
      continue;
    }
    const orbDamp = Math.exp(-10.5 * dt);
    o.vx *= orbDamp;
    o.vy *= orbDamp;
    if (Math.abs(o.vx) < 0.002) o.vx = 0;
    if (Math.abs(o.vy) < 0.002) o.vy = 0;
    o.x += o.vx * dt;
    o.y += o.vy * dt;
    o.rollPhase += o.vy * 12 * dt;
  }

  stepMedalTower(world, dt, deltaLowerY, events);

  for (let iter = 0; iter < PHYSICS.SOLVER_ITERS; iter++) {
    applyTwoTierPushers(world, events);
    const iterClinks = resolveCoinCollisionsGrid(world, dt, iter === 0);
    if (iter === 0) events.clinks += iterClinks;
    resolveOrbInteractions(world);
    constrainEntitiesToWalls(world);
  }

  checkEdgeDrops(world, events);
}

/**
 * 中央メダルタワーの更新
 */
function stepMedalTower(world, dt, deltaLowerY, events) {
  const tower = world.tower;
  if (!tower) return;

  if (tower.wobble > 0) {
    tower.wobble = Math.max(0, tower.wobble - dt * 0.6);
  }

  if (tower.phase === 'emerging') {
    tower.emergeProgress = Math.min(1, tower.emergeProgress + dt * 0.85);
    tower.y = lerp(TOWER.SPAWN_Y, 0.58, tower.emergeProgress);
    if (tower.emergeProgress >= 1) {
      tower.phase = 'standing';
      events.towerEvents.push({ type: 'emerged', x: tower.x, y: tower.y, coins: tower.totalCoins });
    }
    return;
  }

  if (tower.phase === 'standing') {
    if (deltaLowerY > 0 && tower.y <= world.lowerPushY + 0.115) {
      tower.y += deltaLowerY * 0.45;
      tower.wobble = Math.min(0.22, tower.wobble + deltaLowerY * 1.1);
    }

    let rearPushers = 0;
    let activeRearPush = 0;
    for (let i = 0; i < world.coins.length; i++) {
      const c = world.coins[i];
      if (c.state !== 'play' || c.tier !== 0 || c.z > PHYSICS.COIN_THICKNESS * 2) continue;
      const dx = Math.abs(c.x - tower.x);
      if (dx < 0.22 && c.y < tower.y && tower.y - c.y < 0.13) {
        rearPushers += 1;
        if (c.vy > 0.015) activeRearPush += 1;
      }
    }
    if (rearPushers >= 3 && activeRearPush >= 1) {
      tower.y += Math.min(0.04, rearPushers * 0.006) * dt;
    }

    for (let i = 0; i < world.coins.length; i++) {
      const c = world.coins[i];
      if (c.state !== 'play' || c.tier !== 0 || c.z > PHYSICS.COIN_THICKNESS * 2) continue;
      const dx = c.x - tower.x;
      const dy = c.y - tower.y;
      const rx = 0.19 + PHYSICS.COIN_R_X;
      const ry = 0.09 + PHYSICS.COIN_R_Y;
      const nd = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
      if (nd < 1 && nd > 0.0001) {
        const inv = 1 / Math.sqrt(nd);
        c.x = tower.x + dx * inv;
        c.y = tower.y + dy * inv;
        if (dy > 0) c.vy = Math.max(c.vy, 0.08);
      }
    }

    const tiltProgress = clamp((tower.y - 0.68) / (TOWER.COLLAPSE_Y - 0.68), 0, 1);
    tower.tilt = tiltProgress * 0.18 + Math.sin(world.elapsed * 7) * tower.wobble * 0.12;

    if (tower.y >= TOWER.COLLAPSE_Y) {
      tower.phase = 'collapsing';
      tower.collapseTimer = 0;
      world.jpLockTimer = Math.max(world.jpLockTimer, 6.0);
      events.towerEvents.push({ type: 'collapse_start', x: tower.x, y: tower.y, coins: tower.totalCoins });
    }
    return;
  }

  world.jpLockTimer = Math.max(world.jpLockTimer, 4.0);
  tower.tilt = Math.min(0.85, tower.tilt + dt * 1.35);
  tower.y += 0.05 * dt;
  tower.collapseTimer += dt;

  const dropInterval = 0.048;
  while (tower.collapseTimer >= dropInterval && tower.remainingCoins > 0) {
    tower.collapseTimer -= dropInterval;
    tower.remainingCoins -= 1;

    const layerH = Math.min(16, tower.remainingCoins) * 3.0 + 12;
    const spreadX = (Math.random() - 0.5) * 0.30;
    const isStar = tower.remainingCoins === 0 && tower.totalCoins >= TOWER.MEGA_COINS;

    if (world.coins.length >= PHYSICS.MAX_COINS) {
      const swapIdx = world.coins.findIndex((c) => c.state === 'play' && c.tier === 1);
      if (swapIdx >= 0) world.coins.splice(swapIdx, 1);
    }

    world.coins.push(createCoin(world, {
      x: clamp(tower.x + spreadX, -0.76, 0.76),
      y: clamp(tower.y + 0.02 + Math.random() * 0.08, 0.58, TIERS.FRONT_EDGE_Y - 0.05),
      z: layerH,
      vx: spreadX * 1.0 + (Math.random() - 0.5) * 0.20,
      vy: 0.22 + Math.random() * 0.18,
      vz: 30 + Math.random() * 30,
      tiltX: 0.35 + Math.random() * 0.3,
      tiltY: (Math.random() - 0.5) * 0.5,
      tiltVx: 3.5,
      tiltVy: (Math.random() - 0.5) * 4.0,
      tier: 0,
      kind: isStar ? 'star' : 'silver',
      state: 'play',
      source: 'tower',
    }));
    events.clinks += 1;
  }

  if (tower.remainingCoins <= 0) {
    events.towerEvents.push({ type: 'collapsed', x: tower.x, y: tower.y, coins: tower.totalCoins });
    world.tower = null;
  }
}

/**
 * 2段プッシャー（上段奥壁・下段押し出しバー）による強制押し出し
 */
function applyTwoTierPushers(world, events) {
  for (let i = 0; i < world.coins.length; i++) {
    const c = world.coins[i];
    if (c.state !== 'play') continue;

    if (c.tier === 1) {
      const minY = TIERS.UPPER_BACK_Y + PHYSICS.COIN_R_Y;
      if (c.y < minY) {
        c.y = minY;
        if (c.vy < 0) c.vy = 0;
      }
      if (c.y > world.upperFrontY - 0.005) {
        launchOffUpperLedge(c, world, events);
      }
      continue;
    }

    // 空中ジャンプ中のコインは下段バーに引っかからず飛び越える
    if (c.z > TIERS.UPPER_HEIGHT_Z * 0.45) continue;

    const minLowerY = world.lowerPushY + PHYSICS.COIN_R_Y * 0.85;
    if (c.y < minLowerY) {
      c.y = minLowerY;
      if (world.lowerVy > 0) {
        c.vy = Math.max(c.vy, world.lowerVy * 0.90);
      } else if (c.vy < 0) {
        c.vy = 0;
      }
    }
  }
}

/**
 * 空間ハッシュグリッドを用いたコイン衝突計算（空中ジャンプ中のコインは床コインと干渉しない）
 */
function resolveCoinCollisionsGrid(world, dt, allowClink) {
  const coins = world.coins;
  const n = coins.length;
  let clinks = 0;

  const cellW = PHYSICS.COIN_R_X * 2.2;
  const cellH = PHYSICS.COIN_R_Y * 2.2;
  const grid = new Map();

  for (let i = 0; i < n; i++) {
    const c = coins[i];
    if (c.state !== 'play') continue;
    const floorZ = c.tier === 1 ? TIERS.UPPER_HEIGHT_Z : 0;
    if (c.z - floorZ > PHYSICS.COIN_THICKNESS * 2.0) continue;

    const gx = Math.floor((c.x + 1.5) / cellW);
    const gy = Math.floor((c.y + 0.5) / cellH);
    const key = (c.tier << 16) | ((gx & 0xff) << 8) | (gy & 0xff);
    let bucket = grid.get(key);
    if (!bucket) {
      bucket = [];
      grid.set(key, bucket);
    }
    bucket.push(i);
  }

  const rx2 = PHYSICS.COIN_R_X * 2;
  const ry2 = PHYSICS.COIN_R_Y * 2;

  for (let i = 0; i < n; i++) {
    const a = coins[i];
    if (a.state !== 'play') continue;
    const floorA = a.tier === 1 ? TIERS.UPPER_HEIGHT_Z : 0;
    if (a.z - floorA > PHYSICS.COIN_THICKNESS * 2.0) continue;

    const gx0 = Math.floor((a.x + 1.5) / cellW);
    const gy0 = Math.floor((a.y + 0.5) / cellH);

    for (let ox = -1; ox <= 1; ox++) {
      for (let oy = -1; oy <= 1; oy++) {
        const key = (a.tier << 16) | (((gx0 + ox) & 0xff) << 8) | ((gy0 + oy) & 0xff);
        const bucket = grid.get(key);
        if (!bucket) continue;

        for (let bIdx = 0; bIdx < bucket.length; bIdx++) {
          const j = bucket[bIdx];
          if (j <= i) continue;
          const b = coins[j];

          const ndx = (b.x - a.x) / rx2;
          const ndy = (b.y - a.y) / ry2;
          const distSq = ndx * ndx + ndy * ndy;
          if (distSq >= 1) continue;

          const dz = Math.abs(a.z - b.z);
          if (dz >= PHYSICS.COIN_THICKNESS * 0.72) {
            const moving = Math.hypot(a.vx, a.vy) > 0.02 || Math.hypot(b.vx, b.vy) > 0.02;
            if (moving) {
              const dist = Math.sqrt(distSq) || 0.001;
              const top = a.z > b.z ? a : b;
              const sign = a.z > b.z ? -1 : 1;
              top.vx += (ndx / dist) * sign * 0.06 * dt;
              top.vy += (ndy / dist) * sign * 0.04 * dt;
            }
            continue;
          }

          const dist = Math.sqrt(distSq);
          let nx;
          let ny;
          if (dist < 0.0001) {
            const ang = (a.id * 1.9 + b.id * 2.7) % (Math.PI * 2);
            nx = Math.cos(ang);
            ny = Math.sin(ang);
          } else {
            nx = ndx / dist;
            ny = ndy / dist;
          }

          const overlap = 1 - dist;
          const pushX = nx * overlap * rx2;
          const pushY = ny * overlap * ry2;

          const lateralSpread = a.tier === 0 ? 1.04 : 1.0;

          const aPinned = a.tier === 0 && a.y <= world.lowerPushY + PHYSICS.COIN_R_Y + 0.02;
          const bPinned = b.tier === 0 && b.y <= world.lowerPushY + PHYSICS.COIN_R_Y + 0.02;

          if (aPinned && !bPinned) {
            b.x += pushX * 0.76 * lateralSpread;
            b.y += pushY * 0.76;
          } else if (bPinned && !aPinned) {
            a.x -= pushX * 0.76 * lateralSpread;
            a.y -= pushY * 0.76;
          } else {
            a.x -= pushX * 0.45 * lateralSpread;
            a.y -= pushY * 0.45;
            b.x += pushX * 0.45 * lateralSpread;
            b.y += pushY * 0.45;
          }

          if (overlap > 0.40 && a.tier === 0 && a.z < PHYSICS.COIN_THICKNESS * 1.2) {
            const lifted = a.id > b.id ? a : b;
            lifted.z = Math.min(PHYSICS.COIN_THICKNESS * 1.35, lifted.z + 1.3);
          }

          const rvx = (b.vx - a.vx) / rx2;
          const rvy = (b.vy - a.vy) / ry2;
          const vn = rvx * nx + rvy * ny;
          if (vn < 0) {
            const imp = -(1 + PHYSICS.RESTITUTION) * vn * 0.46;
            a.vx -= imp * nx * rx2;
            a.vy -= imp * ny * ry2;
            b.vx += imp * nx * rx2;
            b.vy += imp * ny * ry2;

            if (allowClink && -vn > 1.5 && a.clinkCooldown <= 0 && b.clinkCooldown <= 0) {
              a.clinkCooldown = 0.22;
              b.clinkCooldown = 0.22;
              clinks += 1;
            }
          }
        }
      }
    }
  }

  return clinks;
}

/**
 * 黄色いボール（オーブ）とコイン・プッシャーの押し合い
 */
function resolveOrbInteractions(world) {
  const orbs = world.orbs;
  const coins = world.coins;

  for (let i = 0; i < orbs.length; i++) {
    const o = orbs[i];
    if (o.state !== 'play') continue;

    const minY = world.lowerPushY + ORB.RADIUS_Y;
    if (o.y < minY) {
      o.y = minY;
      if (world.lowerVy > 0) o.vy = Math.max(o.vy, world.lowerVy * 0.35);
    }

    const rx = ORB.RADIUS_X + PHYSICS.COIN_R_X * 0.72;
    const ry = ORB.RADIUS_Y + PHYSICS.COIN_R_Y * 0.72;
    for (let j = 0; j < coins.length; j++) {
      const c = coins[j];
      if (c.state !== 'play' || c.tier !== 0 || c.z > PHYSICS.COIN_THICKNESS * 2.5) continue;
      const dx = o.x - c.x;
      const dy = o.y - c.y;
      const nd = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
      if (nd >= 1 || nd < 0.0001) continue;

      const dist = Math.sqrt(nd);
      const overlap = 1 - dist;
      const nx = dx / dist;
      const ny = dy / dist;

      o.x += nx * overlap * rx * 0.011;
      o.y += ny * overlap * ry * 0.013;
      if (c.y < o.y && c.vy > 0.02) {
        o.vy += c.vy * 0.009;
      }
      c.x -= nx * overlap * rx * 0.22;
      c.y -= ny * overlap * ry * 0.16;
    }

    if (world.tower && world.tower.phase !== 'collapsing') {
      const t = world.tower;
      const trx = 0.20 + ORB.RADIUS_X;
      const try_ = 0.095 + ORB.RADIUS_Y;
      const dx = o.x - t.x;
      const dy = o.y - t.y;
      const nd = (dx * dx) / (trx * trx) + (dy * dy) / (try_ * try_);
      if (nd < 1 && nd > 0.0001) {
        const inv = 1 / Math.sqrt(nd);
        o.x = t.x + dx * inv;
        o.y = t.y + dy * inv;
      }
    }

    for (let k = i + 1; k < orbs.length; k++) {
      const b = orbs[k];
      if (b.state !== 'play') continue;
      const ox = ORB.RADIUS_X * 2;
      const oy = ORB.RADIUS_Y * 2;
      const dx = b.x - o.x;
      const dy = b.y - o.y;
      const nd = (dx * dx) / (ox * ox) + (dy * dy) / (oy * oy);
      if (nd < 1 && nd > 0.0001) {
        const dist = Math.sqrt(nd);
        const push = (1 - dist) * 0.5;
        o.x -= (dx / dist) * push * ox;
        o.y -= (dy / dist) * push * oy;
        b.x += (dx / dist) * push * ox;
        b.y += (dy / dist) * push * oy;
      }
    }

    const maxOrbX = TIERS.PLAY_HALF_W - ORB.RADIUS_X - 0.06;
    if (o.x < -maxOrbX) {
      o.x = -maxOrbX;
      if (o.vx < 0) o.vx *= -0.2;
    } else if (o.x > maxOrbX) {
      o.x = maxOrbX;
      if (o.vx > 0) o.vx *= -0.2;
    }
  }
}

/**
 * 左右の金属壁・ガイドピン・奥壁の制約
 */
function constrainEntitiesToWalls(world) {
  for (let i = 0; i < world.coins.length; i++) {
    const c = world.coins[i];
    if (c.state !== 'play') continue;

    if (c.y < TIERS.UPPER_BACK_Y + PHYSICS.COIN_R_Y) {
      c.y = TIERS.UPPER_BACK_Y + PHYSICS.COIN_R_Y;
      if (c.vy < 0) c.vy = 0;
    }

    if (c.tier === 1 || c.y <= TIERS.SIDE_WALL_END_Y) {
      const limitX = TIERS.PLAY_HALF_W - PHYSICS.COIN_R_X;
      if (c.x < -limitX) {
        c.x = -limitX;
        if (c.vx < 0) c.vx *= -0.2;
      } else if (c.x > limitX) {
        c.x = limitX;
        if (c.vx > 0) c.vx *= -0.2;
      }
    } else if (c.z <= PHYSICS.COIN_THICKNESS * 2.2) {
      for (let p = 0; p < SIDE_PINS.length; p++) {
        const pin = SIDE_PINS[p];
        const rx = pin.rx + PHYSICS.COIN_R_X;
        const ry = pin.ry + PHYSICS.COIN_R_Y;
        const dx = c.x - pin.x;
        const dy = c.y - pin.y;
        const nd = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (nd < 1 && nd > 0.0001) {
          const inv = 1 / Math.sqrt(nd);
          c.x = pin.x + dx * inv;
          c.y = pin.y + dy * inv;
        }
      }
    }
  }
}

/**
 * 手前エッジ（獲得）＆左右アウト溝への落下開始判定
 * フチで傾いて放物線落下モーションに入り、落ち込んだタイミングでカウントする
 */
function checkEdgeDrops(world, events) {
  const jpLocked = world.jpLockTimer > 0;

  for (let i = 0; i < world.coins.length; i++) {
    const c = world.coins[i];
    if (c.state !== 'play' || c.tier !== 0) continue;

    if (c.y >= TIERS.FRONT_EDGE_Y) {
      c.state = 'win';
      c.dropCounted = false;
      c.vy = Math.max(c.vy, 0.24);
      c.vz = Math.max(c.vz, 16);
      c.tiltX = Math.max(c.tiltX, 0.46);
      c.tiltVx = 5.4;
      c.tiltVy = clamp(c.x * 2.2, -2.0, 2.0);
      events.ledgeDrops.push({ x: c.x, y: TIERS.FRONT_EDGE_Y });
      continue;
    }

    if (c.y > TIERS.SIDE_WALL_END_Y + 0.02) {
      if (c.x < -TIERS.PLAY_HALF_W + 0.01) {
        c.state = 'out';
        c.dropCounted = false;
        c.vx = Math.min(c.vx, -0.26);
        c.vy = Math.max(c.vy, 0.12);
        c.vz = Math.max(c.vz, 10);
        c.tiltY = -0.52;
        c.tiltVy = -5.8;
        c.tiltVx = 2.2;
      } else if (c.x > TIERS.PLAY_HALF_W - 0.01) {
        c.state = 'out';
        c.dropCounted = false;
        c.vx = Math.max(c.vx, 0.26);
        c.vy = Math.max(c.vy, 0.12);
        c.vz = Math.max(c.vz, 10);
        c.tiltY = 0.52;
        c.tiltVy = 5.8;
        c.tiltVx = 2.2;
      }
    }
  }

  for (let i = 0; i < world.orbs.length; i++) {
    const o = world.orbs[i];
    if (o.state !== 'play') continue;
    if (o.y >= TIERS.FRONT_EDGE_Y - 0.005) {
      o.state = 'win';
      o.vy = Math.max(o.vy, 0.40);
      events.wonOrbs.push({
        x: o.x,
        y: TIERS.FRONT_EDGE_Y,
        jpEligible: !jpLocked,
      });
    }
  }
}
