/**
 * ============================================================================
 * コイン落とし！メダルパーク — 2段プッシャー＆タワー＆オーブ物理エンジン (physics.js)
 * ============================================================================
 *
 * 【このファイルの役割】
 * 1) 空間ハッシュグリッドを使った高速コイン衝突計算（150枚以上の銀メダルが山盛りでも軽快！）
 * 2) 2段プッシャー構造（上段スライド台 → 下段押し出し＆山盛りフィールド）
 * 3) 左右 L / R シューターからの放物線発射＆中央 LUCKY! チャッカー通過判定
 * 4) フィールド上の光る黄色いボール（オーブ）の転がり・押し出し・獲得・自動補充
 * 5) 中央アーチからせり出すメダルタワーの出現・押し出し・傾き・豪快な雪崩崩壊！
 *
 * DOM 非依存の純粋なシミュレーションモジュールなので、Node.js でテスト可能です。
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
 * 下段左右のアウト溝手前のガイドピン（端へ寄りすぎたコインを自然に振り分ける）
 */
export const SIDE_PINS = [
  { x: -TIERS.PLAY_HALF_W + 0.04, y: TIERS.SIDE_WALL_END_Y + 0.02, rx: 0.045, ry: 0.028 },
  { x: TIERS.PLAY_HALF_W - 0.04, y: TIERS.SIDE_WALL_END_Y + 0.02, rx: 0.045, ry: 0.028 },
  { x: -TIERS.PLAY_HALF_W + 0.03, y: 0.84, rx: 0.04, ry: 0.024 },
  { x: TIERS.PLAY_HALF_W - 0.03, y: 0.84, rx: 0.04, ry: 0.024 },
];

/**
 * 物理ワールド全体を生成する
 */
export function createPhysicsWorld() {
  const world = {
    nextId: 1,
    coins: [],
    orbs: [],
    /** 中央から出現するメダルタワー（同時1基、崩壊すると大量のリアル銀メダルに変わる！） */
    tower: null,

    /** プッシャー位相（rad：初期ロード時は少し引っ込みながら始まるので無操作こぼれを防ぐ） */
    pusherPhase: Math.PI * 1.15,
    /** 上段プッシャーの先端位置 (wy) */
    upperFrontY: 0,
    prevUpperFrontY: 0,
    upperVy: 0,

    /** 下段プッシャー押し出しバーの先端位置 (wy) */
    lowerPushY: 0,
    prevLowerPushY: 0,
    lowerVy: 0,

    /** 左右シューターの狙い位置（0.0=上端/奥狙い 〜 1.0=下端/手前狙い） */
    leftAim: 0.34,
    rightAim: 0.34,
    leftSwingDir: 1,
    rightSwingDir: -1,
    /** 最後に発射した側（Spaceキー交互発射＆発射フラッシュ演出用） */
    lastShotSide: 'R',
    leftFlash: 0,
    rightFlash: 0,

    /** 中央 LUCKY! チャッカーの光演出タイマー */
    chackerFlash: 0,

    /** ボーナス払い出しキュー */
    payoutQueue: [],
    payoutCooldown: 0,

    /** 経過時間（秒） */
    elapsed: 0,
  };

  updatePusherPositions(world, 0);
  populateInitialField(world);
  return world;
}

/**
 * 上段・下段2つのプッシャー位置を計算する
 * 上段と下段が少し位相差をもって連動することで、本物の2段アーケード筐体の押し出し感を再現！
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
  // 中央 LUCKY! チャッカーを狙いやすいスイートスポット（上寄り〜中ほど）
  const chackerSweetSpot = Math.abs(targetY - CHACKER.Y) <= 0.055;
  // 横着地位置：狙いが上（奥）寄りほど中央チャッカーを通過し、下寄りほど手前サイド寄りに落ちる
  const targetX = side === 'L'
    ? lerp(-0.08, -0.46, norm)
    : lerp(0.08, 0.46, norm);
  return { targetX, targetY, chackerSweetSpot };
}

/**
 * 初期盤面を参考画像のように「山盛りシルバーメダル＋黄色いオーブ4個＋中央スタータータワー」で構築する
 */
export function populateInitialField(world) {
  world.coins = [];
  world.orbs = [];
  world.payoutQueue = [];
  world.payoutCooldown = 0;
  world.tower = null;

  // 1) 上段プッシャーにシルバーメダルを2層ぎっしり並べる
  const upperCols = 9;
  for (let i = 0; i < PHYSICS.INITIAL_UPPER_COINS; i++) {
    const col = i % upperCols;
    const row = Math.floor(i / upperCols);
    const layerStack = row >= 2 ? 1 : 0;
    const wx = lerp(-0.80, 0.80, col / (upperCols - 1)) + (row % 2 ? 0.06 : -0.03) + (Math.random() - 0.5) * 0.05;
    const wy = TIERS.UPPER_BACK_Y + 0.05 + (row % 2) * 0.11 + (Math.random() - 0.5) * 0.03;
    world.coins.push(createCoin(world, {
      x: clamp(wx, -TIERS.PLAY_HALF_W + 0.1, TIERS.PLAY_HALF_W - 0.1),
      y: clamp(wy, TIERS.UPPER_BACK_Y + 0.04, world.upperFrontY - 0.03),
      z: TIERS.UPPER_HEIGHT_Z + layerStack * PHYSICS.COIN_THICKNESS * 0.85,
      tier: 1,
      kind: 'silver',
    }));
  }

  // 2) 下段フィールド全面にシルバーメダルを山盛り（2層重ね）で敷き詰める！
  const lowerCols = 10;
  for (let i = 0; i < PHYSICS.INITIAL_LOWER_COINS; i++) {
    const col = i % lowerCols;
    const row = Math.floor(i / lowerCols);
    const baseRow = row % 6;
    const stackIdx = Math.floor(row / 6); // 0=ベース層, 1=上に重なる山盛り層
    const xSpread = baseRow >= 3 ? 0.84 : 0.80;
    const wx = lerp(-xSpread, xSpread, col / (lowerCols - 1)) + (baseRow % 2 ? 0.04 : -0.04) + (Math.random() - 0.5) * 0.05;
    const wy = lerp(TIERS.LOWER_PUSH_MAX_Y + 0.02, TIERS.FRONT_EDGE_Y - 0.055, baseRow / 5) + (Math.random() - 0.5) * 0.022;

    // 端のアウト付近だけ少し控えめにして開始直後の無駄アウトを防ぐ
    if (Math.abs(wx) > 0.80 && wy > 0.70 && Math.random() < 0.45) continue;

    // 数枚だけスター金貨（★3）を混ぜてワクワク感アップ
    const isStar = i === 44 || i === 65;
    world.coins.push(createCoin(world, {
      x: clamp(wx, -TIERS.PLAY_HALF_W + 0.09, TIERS.PLAY_HALF_W - 0.09),
      y: clamp(wy, TIERS.LOWER_PUSH_MAX_Y + 0.01, TIERS.FRONT_EDGE_Y - 0.045),
      z: stackIdx * PHYSICS.COIN_THICKNESS * 0.85,
      tier: 0,
      kind: isStar ? 'star' : 'silver',
    }));
  }

  // 3) 黄色いボール（オーブ）を左右にバランスよく4個配置（参考画像そっくり！）
  const initialOrbSpots = [
    { x: -0.56, y: 0.68 },
    { x: -0.42, y: 0.78 },
    { x: 0.42, y: 0.67 },
    { x: 0.58, y: 0.75 },
  ];
  for (let i = 0; i < Math.min(ORB.FIELD_COUNT, initialOrbSpots.length); i++) {
    const spot = initialOrbSpots[i];
    world.orbs.push(createOrb(world, spot.x, spot.y, 6));
  }

  // 4) 中央に迫力のスターター・メダルタワーを配置！（すぐに押し出して崩せる目玉）
  world.tower = createTower(world, TOWER.STARTER_COINS, {
    y: 0.62,
    phase: 'standing',
    label: 'シルバータワー',
  });

  // 初期の重なりを落ち着かせ、開始直後に無操作でこぼれないよう手前エッジ手前に整える
  for (let iter = 0; iter < 12; iter++) {
    resolveCoinCollisionsGrid(world, 0.016, false);
    constrainEntitiesToWalls(world);
    for (let k = 0; k < world.coins.length; k++) {
      const c = world.coins[k];
      if (c.tier === 0) {
        c.y = Math.min(c.y, TIERS.FRONT_EDGE_Y - 0.04);
        c.x = clamp(c.x, -TIERS.PLAY_HALF_W + 0.08, TIERS.PLAY_HALF_W - 0.08);
        c.vx = 0;
        c.vy = 0;
      }
    }
  }
}

/** コイン生成 */
function createCoin(world, {
  x,
  y,
  z = 0,
  vx = 0,
  vy = 0,
  vz = 0,
  tier = 0,
  kind = 'silver',
  state = 'play',
  chackerEligible = false,
}) {
  return {
    id: world.nextId++,
    x,
    y,
    z,
    vx,
    vy,
    vz,
    tier,
    /** 'silver' (1枚) | 'star' (3枚) */
    kind,
    value: kind === 'star' ? ECONOMY.STAR_COIN_VALUE : ECONOMY.SILVER_COIN_VALUE,
    /** 'flying' (発射飛行中) | 'play' (盤面上) | 'win' (獲得落下) | 'out' (アウト落下) */
    state,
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
    /** 'dropping' | 'play' | 'win' */
    state: z > 18 ? 'dropping' : 'play',
    rollPhase: Math.random() * Math.PI * 2,
    glowPhase: Math.random() * Math.PI * 2,
    alpha: 1,
  };
}

/** 中央メダルタワー生成（参考画像のような極太の2列重なり銀メダルタワー！） */
function createTower(world, coinCount, options = {}) {
  const count = clamp(Math.floor(coinCount), 10, 44);
  return {
    id: world.nextId++,
    x: 0,
    y: options.y ?? TOWER.SPAWN_Y,
    /** 現在の積み上がり枚数（見た目＆崩壊時に実コインとして飛び散る枚数） */
    totalCoins: count,
    remainingCoins: count,
    /** 'emerging' (中央アーチからせり出し中) | 'standing' (押し出され中) | 'collapsing' (豪快に崩壊中！) */
    phase: options.phase ?? 'emerging',
    emergeProgress: options.phase === 'standing' ? 1 : 0,
    /** 前傾角度（ラジアン、大きく傾くと雪崩崩壊！） */
    tilt: 0,
    tiltVel: 0,
    wobble: 0,
    collapseTimer: 0,
    label: options.label || 'メダルタワー',
  };
}

/**
 * 中央アーチから新しいメダルタワーを出現させる
 * 既にタワーが立っている場合は、今のタワーをさらに高くパワーアップさせる！
 */
export function spawnMedalTower(world, coinCount = TOWER.BONUS_COINS, label = 'メダルタワー') {
  if (world.tower && world.tower.phase !== 'collapsing') {
    world.tower.totalCoins = Math.min(44, world.tower.totalCoins + Math.round(coinCount * 0.55));
    world.tower.remainingCoins = Math.min(44, world.tower.remainingCoins + Math.round(coinCount * 0.55));
    world.tower.wobble = 0.22;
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
 * 左右シューター（'L' または 'R'）からシルバーメダルを1枚撃ち込む！
 * @param {object} world
 * @param {'L'|'R'} side
 * @param {{ kind?: 'silver'|'star' }} [options]
 */
export function shootCoinFromSide(world, side = 'L', options = {}) {
  const isLeft = side === 'L';
  const aim = isLeft ? world.leftAim : world.rightAim;
  const { targetX, targetY, chackerSweetSpot } = getShooterTarget(side, aim);

  if (isLeft) {
    world.leftFlash = 0.22;
  } else {
    world.rightFlash = 0.22;
  }
  world.lastShotSide = isLeft ? 'L' : 'R';

  // 最大枚数上限の維持（演出終了間近の古いコインを整理）
  if (world.coins.length >= PHYSICS.MAX_COINS) {
    const idx = world.coins.findIndex((c) => c.state === 'out' || c.state === 'win');
    if (idx >= 0) world.coins.splice(idx, 1);
  }

  // 発射口の位置（左右の金属壁のガイドレール上）
  const startX = isLeft ? -TIERS.PLAY_HALF_W - 0.04 : TIERS.PLAY_HALF_W + 0.04;
  const startY = lerp(0.11, 0.42, (aim - SHOOTER.AIM_MIN) / (SHOOTER.AIM_MAX - SHOOTER.AIM_MIN));
  const startZ = TIERS.UPPER_HEIGHT_Z + 38;

  // 飛行時間約 0.34秒で狙った位置へ綺麗な放物線を描く
  const flightT = 0.34;
  const jitterX = (Math.random() - 0.5) * 0.08;
  const jitterY = (Math.random() - 0.5) * 0.025;
  const destX = clamp(chackerSweetSpot ? (Math.random() - 0.5) * 0.14 : targetX + jitterX, -0.78, 0.78);
  const destY = clamp(targetY + jitterY, TIERS.UPPER_BACK_Y + 0.04, TIERS.UPPER_MAX_Y - 0.04);

  const vx = (destX - startX) / flightT;
  const vy = (destY - startY) / flightT;
  const vz = 85; // 軽く山なりジャンプしてチャッカーリングをくぐる

  const coin = createCoin(world, {
    x: startX,
    y: startY,
    z: startZ,
    vx,
    vy,
    vz,
    tier: 1,
    kind: options.kind || 'silver',
    state: 'flying',
    chackerEligible: true,
  });

  world.coins.push(coin);
  return coin;
}

/**
 * スロット当たり・オーブ・JP時のボーナス払い出しをキューに積む
 */
export function enqueuePayout(world, count, starCount = 0) {
  const total = Math.max(0, Math.floor(count));
  const stars = clamp(Math.floor(starCount), 0, total);
  for (let i = 0; i < total; i++) {
    const isStar = i < stars;
    const x = lerp(-0.74, 0.74, (i % 7) / 6) + (Math.random() - 0.5) * 0.12;
    const y = TIERS.UPPER_BACK_Y + 0.06 + Math.random() * 0.14;
    world.payoutQueue.push({
      x: clamp(x, -0.78, 0.78),
      y,
      kind: isStar ? 'star' : 'silver',
    });
  }
}

/**
 * 黄色いボール（オーブ）が不足していたら上段から新しいオーブを1個補給する
 */
function ensureFieldOrbs(world) {
  const activeCount = world.orbs.filter((o) => o.state !== 'win').length;
  if (activeCount >= ORB.FIELD_COUNT) return;

  // 左右で少ない側へ優先的に補給
  const leftCount = world.orbs.filter((o) => o.state !== 'win' && o.x < 0).length;
  const rightCount = activeCount - leftCount;
  const side = leftCount <= rightCount ? -1 : 1;
  const spawnX = side * (0.34 + Math.random() * 0.36);
  const spawnY = TIERS.LOWER_PUSH_MAX_Y - 0.02;
  world.orbs.push(createOrb(world, spawnX, spawnY, 44));
}

/**
 * 物理ワールドを dt 秒進める
 */
export function stepPhysicsWorld(world, dt, settings = {}) {
  const events = {
    wonCoins: [],
    outCoins: [],
    wonOrbs: [],
    chackerHits: [],
    towerEvents: [], // { type: 'emerged' | 'collapse_start' | 'collapsed', x, y }
    clinks: 0,
    payoutSpawned: 0,
  };

  const safeDt = clamp(dt, 0, 0.05);
  if (safeDt <= 0) return events;

  const pusherSpeed = clamp(Number(settings.pusherSpeed) || 1.0, 0.4, 2.5);
  const autoSwing = settings.autoSwing !== false;
  world.elapsed += safeDt;

  // 1) 左右シューターの上下スイング（自動スイングON時）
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
      if (world.coins.length < PHYSICS.MAX_COINS) {
        world.coins.push(createCoin(world, {
          x: item.x,
          y: item.y,
          z: TIERS.UPPER_HEIGHT_Z + 42,
          vx: (Math.random() - 0.5) * 0.25,
          vy: 0.14 + Math.random() * 0.1,
          vz: -40,
          tier: 1,
          kind: item.kind,
          state: 'flying',
          chackerEligible: false,
        }));
      }
      events.payoutSpawned += 1;
      world.payoutCooldown += world.payoutQueue.length > 16 ? 0.055 : 0.085;
    }
  } else {
    world.payoutCooldown = 0;
  }

  // 3) サブステップ物理更新
  const subDt = safeDt / PHYSICS.SUBSTEPS;
  for (let s = 0; s < PHYSICS.SUBSTEPS; s++) {
    stepSub(world, subDt, pusherSpeed, events);
  }

  // 4) オーブが足りなければ自動補給
  ensureFieldOrbs(world);

  // 5) 落下演出の終わったコイン・オーブを配列から掃除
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
 * 1サブステップ分の物理計算
 */
function stepSub(world, dt, pusherSpeed, events) {
  // 2段プッシャーを前進・後退させる
  world.pusherPhase += BASE_PUSHER_OMEGA * pusherSpeed * dt;
  updatePusherPositions(world, dt);

  const deltaUpperY = world.upperFrontY - world.prevUpperFrontY;
  const deltaLowerY = world.lowerPushY - world.prevLowerPushY;

  // 各コインの移動・重力・チャッカー判定
  for (let i = 0; i < world.coins.length; i++) {
    const c = world.coins[i];
    if (c.clinkCooldown > 0) c.clinkCooldown = Math.max(0, c.clinkCooldown - dt);

    if (c.state === 'win') {
      c.vy += 1.4 * dt;
      c.y += c.vy * dt;
      c.x += c.vx * dt;
      c.z -= 120 * dt;
      c.alpha = Math.max(0, c.alpha - dt * 2.5);
      continue;
    }

    if (c.state === 'out') {
      c.vy += 0.9 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.z -= 130 * dt;
      c.alpha = Math.max(0, c.alpha - dt * 2.8);
      continue;
    }

    if (c.state === 'flying') {
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vz -= PHYSICS.GRAVITY_Z * dt;
      c.z += c.vz * dt;
      c.rot += 8 * dt;

      // 中央 LUCKY! チャッカーリング通過判定
      if (c.chackerEligible && !c.chackerChecked) {
        const dx = Math.abs(c.x - CHACKER.X);
        const dy = Math.abs(c.y - CHACKER.Y);
        if (dx <= CHACKER.HIT_RADIUS_X && dy <= CHACKER.HIT_RADIUS_Y && c.z >= TIERS.UPPER_HEIGHT_Z + 8) {
          c.chackerChecked = true;
          world.chackerFlash = 0.65;
          events.chackerHits.push({ x: CHACKER.X, y: CHACKER.Y });
        }
      }

      // 着地判定（上段プッシャー面 or 下段メインフィールド）
      const onUpper = c.y < world.upperFrontY - 0.015;
      const floorZ = onUpper ? TIERS.UPPER_HEIGHT_Z : 0;
      if (c.z <= floorZ) {
        c.z = floorZ;
        c.vz = 0;
        c.tier = onUpper ? 1 : 0;
        c.state = 'play';
        c.vx *= 0.25;
        c.vy = clamp(c.vy * 0.25 + 0.04, -0.1, 0.2);
        events.clinks += 1;
      }
      continue;
    }

    // 盤面上 ('play')
    if (c.tier === 1) {
      // 上段プッシャーの上に乗っている銀メダル
      c.y += deltaUpperY * PHYSICS.PUSHER_GRIP;
      // わずかな前進傾斜で自然に前へ送られる
      c.vy += 0.065 * dt;

      // 上段の先端を超えたら下段へ落下！
      if (c.y > world.upperFrontY - 0.01) {
        c.tier = 0;
        c.vy = Math.max(c.vy, 0.14 + Math.max(0, world.upperVy * 0.55));
        c.vz = -16;
      }
    } else {
      // 下段フィールド上のコイン
      if (c.z > 0) {
        c.vz -= PHYSICS.GRAVITY_Z * dt;
        c.z += c.vz * dt;
        if (c.z <= 0) {
          c.z = 0;
          if (Math.abs(c.vz) > 40) events.clinks += 1;
          c.vz = 0;
        }
      }
    }

    const damping = Math.exp(-PHYSICS.TABLE_FRICTION * dt);
    c.vx *= damping;
    c.vy *= damping;
    if (Math.abs(c.vx) < 0.004) c.vx = 0;
    if (Math.abs(c.vy) < 0.004) c.vy = 0;

    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.rot += (c.vx * 1.4 + c.vy * 0.8) * dt;
  }

  // 黄色いオーブの移動＆重力
  for (let i = 0; i < world.orbs.length; i++) {
    const o = world.orbs[i];
    if (o.state === 'win') {
      o.vy += 1.5 * dt;
      o.y += o.vy * dt;
      o.z -= 120 * dt;
      o.alpha = Math.max(0, o.alpha - dt * 2.2);
      continue;
    }
    if (o.state === 'dropping') {
      o.vz -= PHYSICS.GRAVITY_Z * dt;
      o.z += o.vz * dt;
      o.y += 0.12 * dt;
      if (o.z <= 6) {
        o.z = 6;
        o.vz = 0;
        o.state = 'play';
        events.clinks += 1;
      }
      continue;
    }
    // 盤面上：摩擦でゆっくり転がる
    const orbDamp = Math.exp(-5.8 * dt);
    o.vx *= orbDamp;
    o.vy *= orbDamp;
    o.x += o.vx * dt;
    o.y += o.vy * dt;
    o.rollPhase += o.vy * 14 * dt;
  }

  // 中央メダルタワーのせり出し・押し出し・傾き・豪快な雪崩崩壊！
  stepMedalTower(world, dt, deltaLowerY, events);

  // 反復ソルバー（空間ハッシュグリッドで軽量高速！）
  for (let iter = 0; iter < PHYSICS.SOLVER_ITERS; iter++) {
    applyTwoTierPushers(world);
    const iterClinks = resolveCoinCollisionsGrid(world, dt, iter === 0);
    if (iter === 0) events.clinks += iterClinks;
    resolveOrbInteractions(world, dt);
    constrainEntitiesToWalls(world);
  }

  // 獲得エッジ＆左右アウト溝の判定
  checkEdgeDrops(world, events);
}

/**
 * 中央メダルタワーの更新（出現 → プッシャーに押される → 揺れて豪快に大崩壊！）
 */
function stepMedalTower(world, dt, deltaLowerY, events) {
  const tower = world.tower;
  if (!tower) return;

  if (tower.wobble > 0) {
    tower.wobble = Math.max(0, tower.wobble - dt * 0.6);
  }

  if (tower.phase === 'emerging') {
    tower.emergeProgress = Math.min(1, tower.emergeProgress + dt * 0.85);
    tower.y = lerp(TOWER.SPAWN_Y, 0.59, tower.emergeProgress);
    if (tower.emergeProgress >= 1) {
      tower.phase = 'standing';
      events.towerEvents.push({ type: 'emerged', x: tower.x, y: tower.y, coins: tower.totalCoins });
    }
    return;
  }

  if (tower.phase === 'standing') {
    // 下段プッシャーが前進するとき、タワーをグイグイ前へ押し出す！
    if (deltaLowerY > 0) {
      const pushBoost = tower.y <= world.lowerPushY + 0.18 ? 0.58 : 0.24;
      tower.y += deltaLowerY * pushBoost;
      tower.wobble = Math.min(0.28, tower.wobble + deltaLowerY * 1.4);
    }

    // 周囲のコインが後ろから押すと、さらに少しずつ前へじわじわ動く
    let rearPushers = 0;
    for (let i = 0; i < world.coins.length; i++) {
      const c = world.coins[i];
      if (c.state !== 'play' || c.tier !== 0) continue;
      const dx = Math.abs(c.x - tower.x);
      if (dx < 0.22 && c.y < tower.y && tower.y - c.y < 0.14) {
        rearPushers += 1;
      }
    }
    if (rearPushers >= 2) {
      tower.y += Math.min(0.055, rearPushers * 0.008) * dt;
    }

    // タワー前面にいるコインをぐいっと前へ押し出す（タワーの重み！）
    for (let i = 0; i < world.coins.length; i++) {
      const c = world.coins[i];
      if (c.state !== 'play' || c.tier !== 0) continue;
      const dx = c.x - tower.x;
      const dy = c.y - tower.y;
      const rx = 0.20 + PHYSICS.COIN_R_X;
      const ry = 0.095 + PHYSICS.COIN_R_Y;
      const nd = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
      if (nd < 1 && nd > 0.0001) {
        const inv = 1 / Math.sqrt(nd);
        c.x = tower.x + dx * inv;
        c.y = tower.y + dy * inv;
        if (dy > 0) c.vy = Math.max(c.vy, 0.12);
      }
    }

    // 手前へ十分押されたら、ぐらっと傾いて豪快な雪崩崩壊スタート！！
    const tiltProgress = clamp((tower.y - 0.64) / (TOWER.COLLAPSE_Y - 0.64), 0, 1);
    tower.tilt = tiltProgress * 0.22 + Math.sin(world.elapsed * 9) * tower.wobble * 0.15;

    if (tower.y >= TOWER.COLLAPSE_Y) {
      tower.phase = 'collapsing';
      tower.collapseTimer = 0;
      events.towerEvents.push({ type: 'collapse_start', x: tower.x, y: tower.y, coins: tower.totalCoins });
    }
    return;
  }

  // 'collapsing'：上から順番にバラバラッと実コインへ分解して前方へ大雪崩！！
  tower.tilt = Math.min(0.95, tower.tilt + dt * 1.45);
  tower.y += 0.08 * dt;
  tower.collapseTimer += dt;

  const dropInterval = 0.036;
  while (tower.collapseTimer >= dropInterval && tower.remainingCoins > 0) {
    tower.collapseTimer -= dropInterval;
    tower.remainingCoins -= 1;

    const layerH = Math.min(18, tower.remainingCoins) * 3.4 + 12;
    const spreadX = (Math.random() - 0.5) * 0.34;
    const isStar = tower.remainingCoins % 7 === 0;

    if (world.coins.length >= PHYSICS.MAX_COINS) {
      // 上限に達している場合は奥の上段コインを1枚入れ替えて雪崩を止めない
      const swapIdx = world.coins.findIndex((c) => c.state === 'play' && c.tier === 1);
      if (swapIdx >= 0) world.coins.splice(swapIdx, 1);
    }

    world.coins.push(createCoin(world, {
      x: clamp(tower.x + spreadX, -0.78, 0.78),
      y: clamp(tower.y + 0.04 + Math.random() * 0.1, 0.55, TIERS.FRONT_EDGE_Y - 0.03),
      z: layerH,
      vx: spreadX * 1.2 + (Math.random() - 0.5) * 0.28,
      vy: 0.32 + Math.random() * 0.28,
      vz: 20 + Math.random() * 35,
      tier: 0,
      kind: isStar ? 'star' : 'silver',
      state: 'play',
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
function applyTwoTierPushers(world) {
  for (let i = 0; i < world.coins.length; i++) {
    const c = world.coins[i];
    if (c.state !== 'play') continue;

    if (c.tier === 1) {
      // 上段の固定奥壁：上段プッシャーが引っ込むとここでせき止められて前へこぼれ落ちる！
      const minY = TIERS.UPPER_BACK_Y + PHYSICS.COIN_R_Y;
      if (c.y < minY) {
        c.y = minY;
        if (c.vy < 0) c.vy = 0;
      }
      if (c.y > world.upperFrontY - 0.01) {
        c.tier = 0;
        c.vy = Math.max(c.vy, 0.12);
      }
      continue;
    }

    // 下段プッシャーバー：下段フィールドのコインをグイッと手前へ押し出す！
    const minLowerY = world.lowerPushY + PHYSICS.COIN_R_Y * 0.85;
    if (c.y < minLowerY && c.z < TIERS.UPPER_HEIGHT_Z - 6) {
      c.y = minLowerY;
      if (world.lowerVy > 0) {
        c.vy = Math.max(c.vy, world.lowerVy * 0.98);
      } else if (c.vy < 0) {
        c.vy = 0;
      }
    }
  }
}

/**
 * 空間ハッシュグリッドを用いた高速コイン衝突＆自然な山盛り重なり計算
 */
function resolveCoinCollisionsGrid(world, dt, allowClink) {
  const coins = world.coins;
  const n = coins.length;
  let clinks = 0;

  // グリッドセルサイズ（コイン直径より少し大きめ）
  const cellW = PHYSICS.COIN_R_X * 2.2;
  const cellH = PHYSICS.COIN_R_Y * 2.2;
  const grid = new Map();

  for (let i = 0; i < n; i++) {
    const c = coins[i];
    if (c.state !== 'play') continue;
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

          // 楕円空間（ワールドX/Yアスペクト差を補正した円形コイン）での距離判定
          const ndx = (b.x - a.x) / rx2;
          const ndy = (b.y - a.y) / ry2;
          const distSq = ndx * ndx + ndy * ndy;
          if (distSq >= 1) continue;

          // Z高さ差がある場合は、上に乗ったコインがゆっくり滑り降りる「山盛り重なり」挙動！
          const dz = Math.abs(a.z - b.z);
          if (dz >= PHYSICS.COIN_THICKNESS * 0.72) {
            const dist = Math.sqrt(distSq) || 0.001;
            const top = a.z > b.z ? a : b;
            const sign = a.z > b.z ? -1 : 1;
            top.vx += (ndx / dist) * sign * 0.09 * dt;
            top.vy += (ndy / dist) * sign * 0.07 * dt;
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

          // プッシャー直前のコインは後ろへ戻れないので前へしっかり押し出す
          const aPinned = a.tier === 0 && a.y <= world.lowerPushY + PHYSICS.COIN_R_Y + 0.02;
          const bPinned = b.tier === 0 && b.y <= world.lowerPushY + PHYSICS.COIN_R_Y + 0.02;

          if (aPinned && !bPinned) {
            b.x += pushX * 0.78;
            b.y += pushY * 0.78;
          } else if (bPinned && !aPinned) {
            a.x -= pushX * 0.78;
            a.y -= pushY * 0.78;
          } else {
            a.x -= pushX * 0.45;
            a.y -= pushY * 0.45;
            b.x += pushX * 0.45;
            b.y += pushY * 0.45;
          }

          // 強く圧迫されたら片方が軽く浮き上がって、リアルな銀メダルの重なり山を作る
          if (overlap > 0.34 && a.tier === 0 && a.z < PHYSICS.COIN_THICKNESS * 1.4) {
            const lifted = a.id > b.id ? a : b;
            lifted.z = Math.min(PHYSICS.COIN_THICKNESS * 1.7, lifted.z + 1.6);
          }

          // 速度インパルス伝達
          const rvx = (b.vx - a.vx) / rx2;
          const rvy = (b.vy - a.vy) / ry2;
          const vn = rvx * nx + rvy * ny;
          if (vn < 0) {
            const imp = -(1 + PHYSICS.RESTITUTION) * vn * 0.5;
            a.vx -= imp * nx * rx2;
            a.vy -= imp * ny * ry2;
            b.vx += imp * nx * rx2;
            b.vy += imp * ny * ry2;

            if (allowClink && -vn > 1.2 && a.clinkCooldown <= 0 && b.clinkCooldown <= 0) {
              a.clinkCooldown = 0.14;
              b.clinkCooldown = 0.14;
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
 * 黄色いボール（オーブ）とコイン・プッシャー・オーブ同士の押し合い
 */
function resolveOrbInteractions(world, dt) {
  const orbs = world.orbs;
  const coins = world.coins;

  for (let i = 0; i < orbs.length; i++) {
    const o = orbs[i];
    if (o.state !== 'play') continue;

    // 下段プッシャーバーで直接押される
    const minY = world.lowerPushY + ORB.RADIUS_Y;
    if (o.y < minY) {
      o.y = minY;
      if (world.lowerVy > 0) o.vy = Math.max(o.vy, world.lowerVy * 0.9);
    }

    // 周囲のシルバーメダルがボールを押して転がす！
    const rx = ORB.RADIUS_X + PHYSICS.COIN_R_X * 0.72;
    const ry = ORB.RADIUS_Y + PHYSICS.COIN_R_Y * 0.72;
    for (let j = 0; j < coins.length; j++) {
      const c = coins[j];
      if (c.state !== 'play' || c.tier !== 0) continue;
      const dx = o.x - c.x;
      const dy = o.y - c.y;
      const nd = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
      if (nd >= 1 || nd < 0.0001) continue;

      const dist = Math.sqrt(nd);
      const overlap = 1 - dist;
      // 後ろ側のコインが重量感のあるボールをじわじわ手前へ押す
      const nx = dx / dist;
      const ny = dy / dist;
      o.x += nx * overlap * rx * 0.038;
      o.y += ny * overlap * ry * 0.042;
      if (c.y < o.y && c.vy > 0.01) {
        o.vy += c.vy * 0.028;
      }
      c.x -= nx * overlap * rx * 0.14;
      c.y -= ny * overlap * ry * 0.10;
    }

    // タワーとは重ならないように左右へ自然に避ける
    if (world.tower && world.tower.phase !== 'collapsing') {
      const t = world.tower;
      const trx = 0.21 + ORB.RADIUS_X;
      const try_ = 0.10 + ORB.RADIUS_Y;
      const dx = o.x - t.x;
      const dy = o.y - t.y;
      const nd = (dx * dx) / (trx * trx) + (dy * dy) / (try_ * try_);
      if (nd < 1 && nd > 0.0001) {
        const inv = 1 / Math.sqrt(nd);
        o.x = t.x + dx * inv;
        o.y = t.y + dy * inv;
      }
    }

    // オーブ同士の反発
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

    // オーブは左右ガターへ落ちずに必ず手前へ転がり落ちる親切設計！
    const maxOrbX = TIERS.PLAY_HALF_W - ORB.RADIUS_X - 0.04;
    if (o.x < -maxOrbX) {
      o.x = -maxOrbX;
      if (o.vx < 0) o.vx *= -0.3;
    } else if (o.x > maxOrbX) {
      o.x = maxOrbX;
      if (o.vx > 0) o.vx *= -0.3;
    }
    // ごくわずかな前方転がりアシストで、メダルが動けば確実に前へ進む
    if (Math.abs(o.vy) > 0.005) {
      o.vy += 0.015 * dt;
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

    // 上段および下段の上半分は左右の壁でしっかりガード
    if (c.tier === 1 || c.y <= TIERS.SIDE_WALL_END_Y) {
      const limitX = TIERS.PLAY_HALF_W - PHYSICS.COIN_R_X;
      if (c.x < -limitX) {
        c.x = -limitX;
        if (c.vx < 0) c.vx *= -0.2;
      } else if (c.x > limitX) {
        c.x = limitX;
        if (c.vx > 0) c.vx *= -0.2;
      }
    } else {
      // 下部アウト溝手前のガイドピン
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
 * 手前エッジ獲得（コイン＆黄色いオーブ） ＆ 左右アウト溝の落下判定
 */
function checkEdgeDrops(world, events) {
  for (let i = 0; i < world.coins.length; i++) {
    const c = world.coins[i];
    if (c.state !== 'play' || c.tier !== 0) continue;

    // 手前エッジを越えたら獲得！
    if (c.y >= TIERS.FRONT_EDGE_Y) {
      c.state = 'win';
      c.vy = Math.max(c.vy, 0.36);
      events.wonCoins.push({ x: c.x, y: TIERS.FRONT_EDGE_Y, value: c.value, kind: c.kind });
      continue;
    }

    // 左右アウト溝への落下
    if (c.y > TIERS.SIDE_WALL_END_Y + 0.03) {
      if (c.x < -TIERS.PLAY_HALF_W - 0.01) {
        c.state = 'out';
        c.vx = Math.min(c.vx, -0.3);
        c.vy = Math.max(c.vy, 0.14);
        events.outCoins.push({ x: -TIERS.PLAY_HALF_W, y: c.y, side: 'left' });
      } else if (c.x > TIERS.PLAY_HALF_W + 0.01) {
        c.state = 'out';
        c.vx = Math.max(c.vx, 0.3);
        c.vy = Math.max(c.vy, 0.14);
        events.outCoins.push({ x: TIERS.PLAY_HALF_W, y: c.y, side: 'right' });
      }
    }
  }

  // 黄色いオーブの手前エッジ獲得！
  for (let i = 0; i < world.orbs.length; i++) {
    const o = world.orbs[i];
    if (o.state !== 'play') continue;
    if (o.y >= TIERS.FRONT_EDGE_Y - 0.01) {
      o.state = 'win';
      o.vy = Math.max(o.vy, 0.42);
      events.wonOrbs.push({ x: o.x, y: TIERS.FRONT_EDGE_Y });
    }
  }
}
