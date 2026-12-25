/**
 * ============================================================================
 * コイン落とし！メダルパーク — 物理エンジン (physics.js)
 * ============================================================================
 *
 * 【このファイルの役割】
 * 1段プッシャーの動き、コイン同士の押し合い・重なり・摩擦、
 * 手前エッジからのメダル獲得、左右アウト溝への落下、チャッカー入賞判定を
 * すべて DOM 非依存で計算します（Node.js でのテストも可能）。
 */

import {
  BASE_PUSHER_OMEGA,
  CHACKER,
  ECONOMY,
  PHYSICS,
  STAGE,
} from './config.js';

/** 値を [min, max] に収めるユーティリティ */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * サイドのガイドピン座標（左右アウト溝の手前で自然な跳ね返りを作る）
 * コインが中心寄りなら前へ、端寄りならアウト溝へ落ちる絶妙なバランス
 */
export const SIDE_PINS = [
  { x: STAGE.PLAY_LEFT + 4, y: STAGE.SIDE_WALL_END_Y + 6, r: 7 },
  { x: STAGE.PLAY_RIGHT - 4, y: STAGE.SIDE_WALL_END_Y + 6, r: 7 },
  { x: STAGE.PLAY_LEFT + 3, y: 386, r: 6 },
  { x: STAGE.PLAY_RIGHT - 3, y: 386, r: 6 },
];

/**
 * 物理ワールドの初期状態を生成する
 * @returns {object} world
 */
export function createPhysicsWorld() {
  const world = {
    nextCoinId: 1,
    coins: [],
    /** プッシャーの位相（ラジアン） */
    pusherPhase: Math.PI * 0.6,
    /** 現在のプッシャー先端Y座標 */
    pusherY: 0,
    /** 前フレームのプッシャー先端Y座標 */
    prevPusherY: 0,
    /** プッシャーの現在速度（px/秒、正=前進・負=後退） */
    pusherVy: 0,
    /** 動くチャッカーの現在状態 */
    chacker: {
      x: STAGE.WIDTH / 2,
      y: CHACKER.Y,
      width: CHACKER.WIDTH,
      dir: 1,
      flashTimer: 0,
    },
    /** プレイヤーの照準X座標 */
    aimX: STAGE.WIDTH / 2,
    /** 払い出しキュー（スロット当たり・JP時に順番に盤面へ降らせる） */
    payoutQueue: [],
    payoutCooldown: 0,
    /** 経過時間 */
    elapsed: 0,
  };

  world.pusherY = computePusherY(world.pusherPhase);
  world.prevPusherY = world.pusherY;
  populateInitialCoins(world);
  return world;
}

/**
 * プッシャー位相から先端Y座標を計算する
 * 0 で最奥（PUSHER_MIN_Y）、PI で最前（PUSHER_MAX_Y）
 */
export function computePusherY(phase) {
  const t = 0.5 - 0.5 * Math.cos(phase);
  return STAGE.PUSHER_MIN_Y + (STAGE.PUSHER_MAX_Y - STAGE.PUSHER_MIN_Y) * t;
}

/**
 * 投入口で狙える X 座標の有効範囲を返す
 */
export function getAimBounds() {
  const margin = PHYSICS.COIN_RADIUS + 10;
  return {
    minX: STAGE.PLAY_LEFT + margin,
    maxX: STAGE.PLAY_RIGHT - margin,
  };
}

/**
 * 照準がチャッカーの真上（当たり圏内）にあるか判定する
 */
export function isAimAlignedWithChacker(world, aimX = world.aimX) {
  const half = world.chacker.width * 0.5;
  return Math.abs(aimX - world.chacker.x) <= half;
}

/**
 * 盤面の初期コインを「すぐ落ちそうでワクワクする配置」で並べる
 */
export function populateInitialCoins(world) {
  world.coins = [];
  world.payoutQueue = [];
  world.payoutCooldown = 0;

  const r = PHYSICS.COIN_RADIUS;
  const diameter = r * 2;
  const cols = 9;
  const usableW = STAGE.PLAY_RIGHT - STAGE.PLAY_LEFT - diameter - 6;
  const stepX = usableW / (cols - 1);

  // 1) プッシャー上面に1〜2列並べる
  const shelfRows = [STAGE.BACK_WALL_Y + r + 2, STAGE.BACK_WALL_Y + r + diameter * 0.9];
  for (let rowIdx = 0; rowIdx < shelfRows.length; rowIdx++) {
    const baseY = shelfRows[rowIdx];
    if (baseY > world.pusherY - 4) continue;
    for (let c = 0; c < cols - 1; c++) {
      if ((rowIdx + c) % 4 === 0) continue;
      const x = STAGE.PLAY_LEFT + r + 8 + c * stepX + (rowIdx % 2 ? 12 : 0) + (Math.random() - 0.5) * 3;
      const y = baseY + (Math.random() - 0.5) * 3;
      world.coins.push(createCoin(world, {
        x: clamp(x, STAGE.PLAY_LEFT + r + 2, STAGE.PLAY_RIGHT - r - 2),
        y,
        z: STAGE.PUSHER_HEIGHT,
        layer: 1,
        kind: 'normal',
      }));
    }
  }

  // 2) メインテーブル（下段）に手前エッジギリギリまでびっしり並べる（初回投入からすぐ落ちる爽快感！）
  const startY = Math.max(world.pusherY + r + 2, STAGE.PUSHER_MAX_Y + r - 6);
  const endY = STAGE.FRONT_EDGE_Y - 4;
  const rowSpacing = diameter * 0.86;
  let row = 0;
  for (let y = startY; y <= endY; y += rowSpacing) {
    const count = row % 2 === 0 ? cols : cols - 1;
    const offset = row % 2 === 0 ? 0 : stepX * 0.5;
    for (let c = 0; c < count; c++) {
      // 端の列だけ少し間引いて、最初から大量アウトにならないように調整
      if ((c === 0 || c === count - 1) && y > STAGE.SIDE_WALL_END_Y + 28 && Math.random() < 0.35) {
        continue;
      }
      if (world.coins.length >= PHYSICS.INITIAL_FIELD_COINS) break;
      const x = STAGE.PLAY_LEFT + r + 4 + offset + c * stepX + (Math.random() - 0.5) * 3;
      const jitterY = y + (Math.random() - 0.5) * 3;
      world.coins.push(createCoin(world, {
        x: clamp(x, STAGE.PLAY_LEFT + r + 4, STAGE.PLAY_RIGHT - r - 4),
        y: clamp(jitterY, world.pusherY + r + 1, STAGE.FRONT_EDGE_Y - 3),
        z: 0,
        layer: 0,
        kind: 'normal',
      }));
    }
    row += 1;
  }

  // 手前エッジ付近に1枚スター金貨を置いて「あれを落としたい！」の目標を作る
  world.coins.push(createCoin(world, {
    x: STAGE.WIDTH * 0.5,
    y: STAGE.FRONT_EDGE_Y - r * 1.4,
    z: PHYSICS.COIN_THICKNESS * 0.9,
    layer: 0,
    kind: 'star',
  }));

  // 初期配置の重なりを軽く解消しておく
  for (let i = 0; i < 10; i++) {
    resolveCoinCollisions(world, 0.016, false);
    constrainToWalls(world);
  }
}

/**
 * 新しいコインオブジェクトを生成する
 */
function createCoin(world, {
  x,
  y,
  z = 0,
  vx = 0,
  vy = 0,
  vz = 0,
  layer = 0,
  kind = 'normal',
  state = 'play',
  chackerEligible = false,
}) {
  return {
    id: world.nextCoinId++,
    x,
    y,
    z,
    vx,
    vy,
    vz,
    r: PHYSICS.COIN_RADIUS,
    /** 1 = プッシャー上面, 0 = 下段メインテーブル */
    layer,
    /** 'normal' (1枚) | 'star' (ボーナス3枚) */
    kind,
    value: kind === 'star' ? ECONOMY.STAR_COIN_VALUE : ECONOMY.NORMAL_COIN_VALUE,
    /** 'dropping' (落下中) | 'play' (盤面上) | 'win' (獲得落下中) | 'out' (アウト落下中) */
    state,
    /** 投入口からのコインだけチャッカー入賞判定を行う */
    chackerEligible,
    chackerChecked: false,
    /** 見た目の回転角・キラメキ位相 */
    angle: Math.random() * Math.PI * 2,
    shinePhase: Math.random() * Math.PI * 2,
    /** 獲得/アウト演出のタイマー */
    fallAlpha: 1,
    /** 衝突音のクールダウン */
    clinkCooldown: 0,
  };
}

/**
 * プレイヤー（またはボーナス払い出し）のコインを1枚投入する
 * @param {object} world
 * @param {number} targetX 投入X座標
 * @param {{ kind?: 'normal'|'star', chackerEligible?: boolean }} [options]
 * @returns {object} 生成されたコイン
 */
export function spawnDroppedCoin(world, targetX, options = {}) {
  const { kind = 'normal', chackerEligible = true } = options;
  const bounds = getAimBounds();
  const safeX = clamp(targetX, bounds.minX, bounds.maxX);

  // 最大枚数を超える場合、演出終了間近や最奥の古い通常コインを整理して負荷を抑える
  if (world.coins.length >= PHYSICS.MAX_COINS) {
    const removableIdx = world.coins.findIndex((c) => c.state === 'out' || c.state === 'win');
    if (removableIdx >= 0) {
      world.coins.splice(removableIdx, 1);
    }
  }

  // 投入口から少し勢いよく前へ落ちる
  const coin = createCoin(world, {
    x: safeX + (Math.random() - 0.5) * 2.5,
    y: STAGE.DROP_RAIL_Y + 8,
    z: PHYSICS.DROP_Z_HEIGHT,
    vx: (Math.random() - 0.5) * 14,
    vy: 230 + Math.random() * 24,
    vz: -20,
    layer: 1,
    kind,
    state: 'dropping',
    chackerEligible,
  });

  world.coins.push(coin);
  return coin;
}

/**
 * スロット当たりやジャックポット時の大量払い出しをキューに積む
 * @param {object} world
 * @param {number} count 合計枚数
 * @param {number} starCount うちスター金貨の枚数
 */
export function enqueuePayout(world, count, starCount = 0) {
  const total = Math.max(0, Math.floor(count));
  const stars = clamp(Math.floor(starCount), 0, total);
  const bounds = getAimBounds();

  // 盤面全体に均等に降り注ぐようにX座標を分散させる
  for (let i = 0; i < total; i++) {
    const isStar = i < stars;
    const ratio = total > 1 ? (i % 7) / 6 : 0.5;
    const x = bounds.minX + 12 + ratio * (bounds.maxX - bounds.minX - 24) + (Math.random() - 0.5) * 26;
    world.payoutQueue.push({
      x: clamp(x, bounds.minX, bounds.maxX),
      kind: isStar ? 'star' : 'normal',
    });
  }
}

/**
 * 物理ワールドを dt 秒進める
 * @param {object} world
 * @param {number} dt 秒
 * @param {{ pusherSpeed?: number }} [settings]
 * @returns {{
 *   wonCoins: Array<{ x: number, y: number, value: number, kind: string }>,
 *   outCoins: Array<{ x: number, y: number, side: 'left'|'right' }>,
 *   chackerHits: Array<{ x: number, y: number }>,
 *   clinks: number,
 *   payoutSpawned: number,
 * }}
 */
export function stepPhysicsWorld(world, dt, settings = {}) {
  const events = {
    wonCoins: [],
    outCoins: [],
    chackerHits: [],
    clinks: 0,
    payoutSpawned: 0,
  };

  const safeDt = clamp(dt, 0, 0.05);
  if (safeDt <= 0) return events;

  const pusherSpeed = clamp(Number(settings.pusherSpeed) || 1.0, 0.4, 2.5);
  world.elapsed += safeDt;

  // 1) チャッカーの左右往復移動
  const ch = world.chacker;
  ch.x += ch.dir * CHACKER.SPEED * safeDt;
  if (ch.x >= CHACKER.MAX_X) {
    ch.x = CHACKER.MAX_X;
    ch.dir = -1;
  } else if (ch.x <= CHACKER.MIN_X) {
    ch.x = CHACKER.MIN_X;
    ch.dir = 1;
  }
  if (ch.flashTimer > 0) {
    ch.flashTimer = Math.max(0, ch.flashTimer - safeDt);
  }

  // 2) ボーナス払い出しキューから順次コインを降らせる
  if (world.payoutQueue.length > 0) {
    world.payoutCooldown -= safeDt;
    while (world.payoutQueue.length > 0 && world.payoutCooldown <= 0) {
      const next = world.payoutQueue.shift();
      spawnDroppedCoin(world, next.x, {
        kind: next.kind,
        chackerEligible: false,
      });
      events.payoutSpawned += 1;
      // 枚数が多いほどテンポよくシャワー状に降らせる
      world.payoutCooldown += world.payoutQueue.length > 15 ? 0.065 : 0.095;
    }
  } else {
    world.payoutCooldown = 0;
  }

  // 3) サブステップ物理更新
  const subDt = safeDt / PHYSICS.SUBSTEPS;
  for (let s = 0; s < PHYSICS.SUBSTEPS; s++) {
    stepSub(world, subDt, pusherSpeed, events);
  }

  // 4) 落下演出が終わったコインを配列から掃除
  for (let i = world.coins.length - 1; i >= 0; i--) {
    const c = world.coins[i];
    if ((c.state === 'win' || c.state === 'out') && c.fallAlpha <= 0.02) {
      world.coins.splice(i, 1);
    }
  }

  return events;
}

/**
 * 1サブステップ分の物理計算
 */
function stepSub(world, dt, pusherSpeed, events) {
  // プッシャー移動の更新
  world.prevPusherY = world.pusherY;
  world.pusherPhase += BASE_PUSHER_OMEGA * pusherSpeed * dt;
  world.pusherY = computePusherY(world.pusherPhase);
  const deltaPusherY = world.pusherY - world.prevPusherY;
  world.pusherVy = deltaPusherY / dt;

  // 各コインの移動・重力・チャッカー判定
  for (let i = 0; i < world.coins.length; i++) {
    const c = world.coins[i];
    if (c.clinkCooldown > 0) c.clinkCooldown = Math.max(0, c.clinkCooldown - dt);

    // 獲得・アウトの落下演出中コイン
    if (c.state === 'win') {
      c.vy += 420 * dt;
      c.y += c.vy * dt;
      c.x += c.vx * dt;
      c.z = Math.max(-24, c.z - 90 * dt);
      c.fallAlpha = Math.max(0, c.fallAlpha - dt * 2.4);
      continue;
    }

    if (c.state === 'out') {
      c.vy += 260 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.z = Math.max(-24, c.z - 110 * dt);
      c.fallAlpha = Math.max(0, c.fallAlpha - dt * 2.8);
      continue;
    }

    // 投入口から落下中のコイン
    if (c.state === 'dropping') {
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vz -= PHYSICS.GRAVITY_Z * dt;
      c.z += c.vz * dt;

      // チャッカー通過判定（投入口から落としたコインがチャッカー高さを通過した瞬間）
      if (c.chackerEligible && !c.chackerChecked && c.y >= CHACKER.Y - 4) {
        c.chackerChecked = true;
        const halfW = world.chacker.width * 0.5 + c.r * 0.28;
        if (Math.abs(c.x - world.chacker.x) <= halfW) {
          world.chacker.flashTimer = 0.55;
          events.chackerHits.push({ x: world.chacker.x, y: CHACKER.Y });
        }
      }

      // 着地先の高さを判定（プッシャー上面か、下段メインテーブルか）
      const landsOnPusher = c.y < world.pusherY - c.r * 0.15;
      const floorZ = landsOnPusher ? STAGE.PUSHER_HEIGHT : 0;

      if (c.z <= floorZ && c.y >= STAGE.BACK_WALL_Y + c.r * 0.5) {
        c.z = floorZ;
        c.vz = 0;
        c.layer = landsOnPusher ? 1 : 0;
        c.state = 'play';
        // 着地時に自然な摩擦で速度を落とす
        c.vx *= 0.35;
        c.vy *= 0.32;
        events.clinks += 1;
      }
      continue;
    }

    // 盤面上 ('play') のコイン挙動
    if (c.layer === 1) {
      // プッシャー上面に乗っているコイン：プッシャーの前後移動に摩擦で追従
      c.y += deltaPusherY * PHYSICS.PUSHER_GRIP;
      // わずかな前進傾斜で、単体コインも自然にしだいに手前へ進む
      c.vy += PHYSICS.PUSHER_SHELF_SLOPE * dt;

      // プッシャーの先端を超えたら下段メインテーブルへ落ちる！
      if (c.y > world.pusherY - c.r * 0.2) {
        c.layer = 0;
        c.vy = Math.max(c.vy, 36 + Math.max(0, world.pusherVy * 0.45));
        c.vz = -18;
      }
    } else {
      // 下段メインテーブル上のコイン：重力で z=0 へ落ち着く（重なったコインは自然に滑って降りる）
      if (c.z > 0) {
        c.vz -= PHYSICS.GRAVITY_Z * dt;
        c.z += c.vz * dt;
        if (c.z <= 0) {
          c.z = 0;
          if (Math.abs(c.vz) > 45) events.clinks += 1;
          c.vz = 0;
        }
      }
    }

    // 速度積分＋テーブル摩擦減衰（氷の上みたいに滑らない自然な摩擦）
    const damping = Math.exp(-PHYSICS.TABLE_FRICTION * dt);
    c.vx *= damping;
    c.vy *= damping;

    // 微小速度のノイズをゼロ丸めして静止時のブルブルを防止
    if (Math.abs(c.vx) < 0.8) c.vx = 0;
    if (Math.abs(c.vy) < 0.8) c.vy = 0;

    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.angle += (c.vx * 0.004 + c.vy * 0.002) * dt;
  }

  // 反復ソルバー：プッシャー前壁の押し出し ＋ コイン同士の衝突・重なり ＋ 壁制約
  for (let iter = 0; iter < PHYSICS.SOLVER_ITERS; iter++) {
    applyPusherFrontWall(world);
    const iterClinks = resolveCoinCollisions(world, dt, iter === 0);
    if (iter === 0) events.clinks += iterClinks;
    constrainToWalls(world);
  }

  // 手前エッジ獲得 ＆ 左右アウト溝判定
  checkEdgeDrops(world, events);
}

/**
 * プッシャーの前壁が下段テーブルのコインをぐいっと押し出す処理
 */
function applyPusherFrontWall(world) {
  const frontY = world.pusherY;
  for (let i = 0; i < world.coins.length; i++) {
    const c = world.coins[i];
    if (c.state !== 'play') continue;

    // 上段（プッシャー上面）のコインは奥の固定壁でせき止められる
    // → プッシャーが引っ込むと固定壁に押されて手前へこぼれ落ちる！
    if (c.layer === 1) {
      const minY = STAGE.BACK_WALL_Y + c.r;
      if (c.y < minY) {
        c.y = minY;
        if (c.vy < 0) c.vy = 0;
      }
      // 固定壁で止められた結果、プッシャー先端を飛び出したら下段へ落下
      if (c.y > frontY - c.r * 0.2) {
        c.layer = 0;
        c.vy = Math.max(c.vy, 30);
      }
      continue;
    }

    // 下段（メインテーブル）のコインがプッシャー前壁に押される
    const minTableY = frontY + c.r;
    if (c.y < minTableY && c.z < STAGE.PUSHER_HEIGHT - 3) {
      c.y = minTableY;
      if (world.pusherVy > 0) {
        c.vy = Math.max(c.vy, world.pusherVy * 0.96);
      } else if (c.vy < 0) {
        c.vy = 0;
      }
    }
  }
}

/**
 * コイン同士の押し合い＆自然な重なり（少し乗り上げて滑り降りる挙動）を解決する
 */
function resolveCoinCollisions(world, dt, allowClink) {
  const coins = world.coins;
  const n = coins.length;
  let clinks = 0;

  for (let i = 0; i < n; i++) {
    const a = coins[i];
    if (a.state !== 'play') continue;

    for (let j = i + 1; j < n; j++) {
      const b = coins[j];
      if (b.state !== 'play') continue;

      // 別の段にいるコイン同士は干渉しない
      if (a.layer !== b.layer) continue;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const minDist = a.r + b.r;
      const distSq = dx * dx + dy * dy;

      if (distSq >= minDist * minDist) continue;

      // 高さ差がある（片方が上から乗っている）場合は、そっと滑り降りる自然な重なり表現
      const dz = Math.abs(a.z - b.z);
      if (dz >= PHYSICS.COIN_THICKNESS * 0.78) {
        const dist = Math.sqrt(distSq) || 0.001;
        const nx = dx / dist;
        const ny = dy / dist;
        const top = a.z > b.z ? a : b;
        const dirSign = a.z > b.z ? -1 : 1;
        top.vx += nx * dirSign * 42 * dt;
        top.vy += ny * dirSign * 42 * dt;
        continue;
      }

      const dist = Math.sqrt(distSq);
      let nx;
      let ny;
      if (dist < 0.0001) {
        const angle = (a.id * 1.7 + b.id * 2.3) % (Math.PI * 2);
        nx = Math.cos(angle);
        ny = Math.sin(angle);
      } else {
        nx = dx / dist;
        ny = dy / dist;
      }

      const overlap = minDist - dist;

      // 強く押し込まれたとき、まれにわずかに縁が重なりかけるリアルな挙動（上限あり）
      const sepFactor = 0.53;
      const push = overlap * sepFactor;

      // プッシャー直前のコインは後ろへ戻れないので、前のコインをより強く押す
      const aPinned = a.layer === 0 && a.y <= world.pusherY + a.r + 2;
      const bPinned = b.layer === 0 && b.y <= world.pusherY + b.r + 2;

      if (aPinned && !bPinned) {
        b.x += nx * overlap * 0.88;
        b.y += ny * overlap * 0.88;
      } else if (bPinned && !aPinned) {
        a.x -= nx * overlap * 0.88;
        a.y -= ny * overlap * 0.88;
      } else {
        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;
      }

      // 大きくめり込んだ場合、片方が軽く浮いて自然な「コインの重なり感」を出す
      if (overlap > a.r * 0.35 && a.layer === 0 && a.z < 1 && b.z < 1) {
        const lifted = a.id > b.id ? a : b;
        lifted.z = Math.min(PHYSICS.COIN_THICKNESS * 0.9, lifted.z + 2.2);
      }

      // 法線方向の相対速度から運動量を伝達
      const rvx = b.vx - a.vx;
      const rvy = b.vy - a.vy;
      const velAlongNormal = rvx * nx + rvy * ny;

      if (velAlongNormal < 0) {
        const impulse = -(1 + PHYSICS.RESTITUTION) * velAlongNormal * 0.5;
        a.vx -= impulse * nx;
        a.vy -= impulse * ny;
        b.vx += impulse * nx;
        b.vy += impulse * ny;

        // 接線方向の軽い摩擦（コイン同士がくっついて一緒に動く感じ）
        const tx = -ny;
        const ty = nx;
        const velTangent = rvx * tx + rvy * ty;
        const frictionImpulse = velTangent * 0.14;
        a.vx += frictionImpulse * tx;
        a.vy += frictionImpulse * ty;
        b.vx -= frictionImpulse * tx;
        b.vy -= frictionImpulse * ty;

        if (allowClink && -velAlongNormal > 55 && a.clinkCooldown <= 0 && b.clinkCooldown <= 0) {
          a.clinkCooldown = 0.16;
          b.clinkCooldown = 0.16;
          clinks += 1;
        }
      }
    }
  }

  return clinks;
}

/**
 * 左右のガイド壁・サイドピン・奥の壁にコインを収める
 */
function constrainToWalls(world) {
  for (let i = 0; i < world.coins.length; i++) {
    const c = world.coins[i];
    if (c.state !== 'play') continue;

    // 奥の壁
    const minBackY = STAGE.BACK_WALL_Y + c.r;
    if (c.y < minBackY) {
      c.y = minBackY;
      if (c.vy < 0) c.vy = 0;
    }

    // 上部〜中段（y <= SIDE_WALL_END_Y）はしっかり左右の壁でガード
    if (c.layer === 1 || c.y <= STAGE.SIDE_WALL_END_Y) {
      const minX = STAGE.PLAY_LEFT + c.r;
      const maxX = STAGE.PLAY_RIGHT - c.r;
      if (c.x < minX) {
        c.x = minX;
        if (c.vx < 0) c.vx *= -0.25;
      } else if (c.x > maxX) {
        c.x = maxX;
        if (c.vx > 0) c.vx *= -0.25;
      }
    } else {
      // 下部エリアでは左右に小さなガイドピンを配置（端すぎるとアウト溝へ落ちる）
      for (let p = 0; p < SIDE_PINS.length; p++) {
        const pin = SIDE_PINS[p];
        const dx = c.x - pin.x;
        const dy = c.y - pin.y;
        const minDist = c.r + pin.r;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;
          c.x += nx * overlap;
          c.y += ny * overlap;
          const vn = c.vx * nx + c.vy * ny;
          if (vn < 0) {
            c.vx -= 1.2 * vn * nx;
            c.vy -= 1.2 * vn * ny;
          }
        }
      }
    }
  }
}

/**
 * 手前エッジ（メダル獲得）＆ 左右アウト溝（アウト）の落下判定
 */
function checkEdgeDrops(world, events) {
  for (let i = 0; i < world.coins.length; i++) {
    const c = world.coins[i];
    if (c.state !== 'play' || c.layer !== 0) continue;

    // 手前エッジを超えたらメダル獲得！
    if (c.y >= STAGE.FRONT_EDGE_Y) {
      c.state = 'win';
      c.vy = Math.max(c.vy, 95);
      events.wonCoins.push({
        x: c.x,
        y: STAGE.FRONT_EDGE_Y,
        value: c.value,
        kind: c.kind,
      });
      continue;
    }

    // 下部の左右エッジからこぼれたらアウト溝へ落下
    if (c.y > STAGE.SIDE_WALL_END_Y + 8) {
      if (c.x < STAGE.PLAY_LEFT - 2) {
        c.state = 'out';
        c.vx = Math.min(c.vx, -55);
        c.vy = Math.max(c.vy, 40);
        events.outCoins.push({ x: STAGE.PLAY_LEFT, y: c.y, side: 'left' });
      } else if (c.x > STAGE.PLAY_RIGHT + 2) {
        c.state = 'out';
        c.vx = Math.max(c.vx, 55);
        c.vy = Math.max(c.vy, 40);
        events.outCoins.push({ x: STAGE.PLAY_RIGHT, y: c.y, side: 'right' });
      }
    }
  }
}
