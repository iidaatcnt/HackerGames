/**
 * ============================================================================
 * コイン落とし！メダルパーク — 3D遠近パース筐体レンダラー (renderer.js)
 * ============================================================================
 *
 * 主役であるシルバーメダルと2段プッシャーの動きを主役にした、
 * 落ち着いた質感のアーケード筐体レンダラーです。
 * 盤面中央を覆う巨大バナーや過度な発光・紙吹雪を排し、視認性を最優先します。
 */

import { SHOOTER, STAGE, TIERS } from './config.js';
import { clamp, getShooterTarget, lerp, SIDE_PINS } from './physics.js';

/**
 * 3D ワールド座標 (wx, wy, wz) を Canvas 2D 画面座標 (sx, sy, scale) へ遠近投影する
 */
export function project(wx, wy, wz = 0) {
  const clampedY = clamp(wy, -0.25, 1.35);
  const depthCurve = clampedY >= 0 ? Math.pow(clampedY, 1.12) : clampedY * 0.9;
  const scale = lerp(STAGE.PERSP_SCALE_BACK, STAGE.PERSP_SCALE_FRONT, clampedY);
  const sx = STAGE.CENTER_X + wx * STAGE.WORLD_HALF_WIDTH_PX * scale;
  const sy = STAGE.BACK_SCREEN_Y
    + (STAGE.FRONT_SCREEN_Y - STAGE.BACK_SCREEN_Y) * depthCurve
    - wz * STAGE.Z_SCALE_PX * scale;
  return { sx, sy, scale };
}

/**
 * 左右スライドガイド矢印の画面レイアウト（コンパクト筐体高さ 420px 準拠）
 */
export const RAIL_LAYOUT = {
  TOP_Y: 82,
  BOTTOM_Y: 264,
  LEFT_X: 30,
  RIGHT_X: STAGE.WIDTH - 30,
};

/** 画面Y座標をシューター狙い値 (AIM_MIN..AIM_MAX) に変換する */
export function screenYToAim(screenY) {
  const t = clamp((screenY - RAIL_LAYOUT.TOP_Y) / (RAIL_LAYOUT.BOTTOM_Y - RAIL_LAYOUT.TOP_Y), 0, 1);
  return lerp(SHOOTER.AIM_MIN, SHOOTER.AIM_MAX, t);
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

// ============================================================================
// プリレンダリング済み高精細スプライト（落ち着いた金属シルバー＆控えめゴールド）
// ============================================================================
let spriteCache = null;

function createOffscreen(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function getSprites() {
  if (spriteCache) return spriteCache;

  // 1) 落ち着いたブラッシュド・シルバーメダル
  const silver = createOffscreen(96, 84);
  {
    const g = silver.getContext('2d');
    const cx = 48;
    const cy = 38;
    const rx = 39;
    const ry = 26;

    const rimGrad = g.createLinearGradient(cx - rx, cy, cx + rx, cy);
    rimGrad.addColorStop(0, '#475569');
    rimGrad.addColorStop(0.28, '#cbd5e1');
    rimGrad.addColorStop(0.55, '#64748b');
    rimGrad.addColorStop(0.82, '#e2e8f0');
    rimGrad.addColorStop(1, '#334155');
    g.beginPath();
    g.ellipse(cx, cy + 8.5, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = rimGrad;
    g.fill();
    g.strokeStyle = '#334155';
    g.lineWidth = 1.5;
    g.stroke();

    const faceGrad = g.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
    faceGrad.addColorStop(0, '#f8fafc');
    faceGrad.addColorStop(0.28, '#dbe3ec');
    faceGrad.addColorStop(0.55, '#eef2f6');
    faceGrad.addColorStop(0.8, '#c2ccd8');
    faceGrad.addColorStop(1, '#94a3b8');
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = faceGrad;
    g.fill();
    g.strokeStyle = '#f1f5f9';
    g.lineWidth = 1.8;
    g.stroke();

    // 刻印リング（上品な二重エンボス）
    g.beginPath();
    g.ellipse(cx, cy, rx * 0.74, ry * 0.72, 0, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(71, 85, 105, 0.42)';
    g.lineWidth = 1.8;
    g.stroke();

    g.beginPath();
    g.ellipse(cx, cy - 1, rx * 0.70, ry * 0.68, 0, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255, 255, 255, 0.68)';
    g.lineWidth = 1.1;
    g.stroke();

    // 中央の控えめなエンボス刻印（菱形）
    g.beginPath();
    g.moveTo(cx, cy - 6.5);
    g.lineTo(cx + 8, cy);
    g.lineTo(cx, cy + 6.5);
    g.lineTo(cx - 8, cy);
    g.closePath();
    g.strokeStyle = 'rgba(71, 85, 105, 0.36)';
    g.lineWidth = 1.6;
    g.stroke();

    // さりげない金属ハイライト
    g.beginPath();
    g.ellipse(cx - 13, cy - 9, 10, 4.5, -0.35, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.58)';
    g.fill();
  }

  // 2) 特別ゴールドメダル（派手なネオンを避けたシャンパン・アンティークゴールド質感）
  const star = createOffscreen(96, 84);
  {
    const g = star.getContext('2d');
    const cx = 48;
    const cy = 38;
    const rx = 39;
    const ry = 26;

    g.beginPath();
    g.ellipse(cx, cy + 8.5, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = '#785a28';
    g.fill();
    g.strokeStyle = '#5c431a';
    g.lineWidth = 1.5;
    g.stroke();

    const fGrad = g.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
    fGrad.addColorStop(0, '#fbf3d5');
    fGrad.addColorStop(0.32, '#e6c77a');
    fGrad.addColorStop(0.65, '#cfa149');
    fGrad.addColorStop(1, '#9e7528');
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = fGrad;
    g.fill();
    g.strokeStyle = '#f6e7be';
    g.lineWidth = 1.8;
    g.stroke();

    g.beginPath();
    g.ellipse(cx, cy, rx * 0.72, ry * 0.70, 0, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(92, 67, 26, 0.45)';
    g.lineWidth = 1.8;
    g.stroke();

    g.font = '800 18px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = 'rgba(92, 67, 26, 0.78)';
    g.fillText('×3', cx, cy + 1);

    g.beginPath();
    g.ellipse(cx - 13, cy - 9, 9, 4, -0.35, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.48)';
    g.fill();
  }

  // 3) 艶やかなアンバーイエローのオーブ（過剰な発光オーラを抑えたリアル球体質感）
  const orb = createOffscreen(96, 96);
  {
    const g = orb.getContext('2d');
    const cx = 48;
    const cy = 48;
    const r = 33;

    const body = g.createRadialGradient(cx - 11, cy - 12, 3, cx, cy, r);
    body.addColorStop(0, '#fffef2');
    body.addColorStop(0.24, '#f8e69a');
    body.addColorStop(0.58, '#d9b53b');
    body.addColorStop(0.86, '#a47b19');
    body.addColorStop(1, '#664a0d');
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fillStyle = body;
    g.fill();

    g.beginPath();
    g.arc(cx, cy, r - 1.2, 0.45, Math.PI - 0.45);
    g.strokeStyle = 'rgba(255, 251, 224, 0.36)';
    g.lineWidth = 2.2;
    g.stroke();

    g.beginPath();
    g.ellipse(cx - 10, cy - 12, 9.5, 5.5, -0.55, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255, 255, 255, 0.76)';
    g.fill();
  }

  spriteCache = { silver, star, orb };
  return spriteCache;
}

/**
 * 筐体全体のメイン描画関数（中央を覆うバナーは一切描かない）
 */
export function renderCabinet(ctx, world, sj, effects, uiState) {
  const W = STAGE.WIDTH;
  const H = STAGE.HEIGHT;
  const t = world.elapsed;
  const isJpActive = sj.jpCelebrationTimer > 0;
  const sprites = getSprites();

  ctx.clearRect(0, 0, W, H);

  drawCabinetBackAndHeader(ctx, W, H, world, isJpActive);
  drawPerspectiveSideWalls(ctx, W, H, isJpActive);
  drawLowerDeck(ctx, world, isJpActive);
  drawUpperPusherAndArch(ctx, world, isJpActive);
  drawSidePins(ctx);

  drawTierCoins(ctx, world.coins, 1, sprites);
  drawLowerDeckEntities(ctx, world, sprites, t);

  drawLuckyChackerRing(ctx, world, uiState.started, isJpActive);
  drawFlyingCoins(ctx, world.coins, sprites);

  drawSideShooterRails(ctx, world, uiState, t);

  drawParticles(ctx, effects.particles);
  drawPopups(ctx, effects.popups);
}

/**
 * 筐体最奥のバックパネル＆クリアアクリル装飾
 */
function drawCabinetBackAndHeader(ctx, W, H, world, isJpActive) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#475569');
  bg.addColorStop(0.24, '#64748b');
  bg.addColorStop(0.58, '#94a3b8');
  bg.addColorStop(1, '#334155');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const backL = project(-1.05, 0, 74);
  const backR = project(1.05, 0, 74);
  const deckL = project(-1.05, 0.06, TIERS.UPPER_HEIGHT_Z);
  const deckR = project(1.05, 0.06, TIERS.UPPER_HEIGHT_Z);

  const backGrad = ctx.createLinearGradient(0, 0, 0, deckL.sy);
  backGrad.addColorStop(0, isJpActive ? '#3b2f1e' : '#1e293b');
  backGrad.addColorStop(0.55, isJpActive ? '#524024' : '#334155');
  backGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = backGrad;
  ctx.fillRect(backL.sx, 0, backR.sx - backL.sx, deckL.sy + 6);

  // 奥の横長クリアアクリルパネル
  const glassX = STAGE.CENTER_X - 114;
  const glassY = 16;
  const glassW = 228;
  const glassH = 44;
  const glassGrad = ctx.createLinearGradient(glassX, glassY, glassX, glassY + glassH);
  glassGrad.addColorStop(0, 'rgba(226, 232, 240, 0.28)');
  glassGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
  glassGrad.addColorStop(1, 'rgba(148, 163, 184, 0.22)');
  roundRectPath(ctx, glassX, glassY, glassW, glassH, 10);
  ctx.fillStyle = glassGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // 奥壁の左右インジケータ（発射時だけ軽く点灯）
  for (const side of ['L', 'R']) {
    const isL = side === 'L';
    const lx = isL ? STAGE.CENTER_X - 138 : STAGE.CENTER_X + 138;
    const ly = 78;
    const active = (isL ? world.leftFlash : world.rightFlash) > 0;

    ctx.save();
    roundRectPath(ctx, lx - 14, ly - 8, 28, 16, 4);
    ctx.fillStyle = active ? '#fef3c7' : '#cbd5e1';
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = active ? '#b91c1c' : '#64748b';
    ctx.beginPath();
    if (isL) {
      ctx.moveTo(lx + 6, ly - 4.5);
      ctx.lineTo(lx - 7, ly);
      ctx.lineTo(lx + 6, ly + 4.5);
    } else {
      ctx.moveTo(lx - 6, ly - 4.5);
      ctx.lineTo(lx + 7, ly);
      ctx.lineTo(lx - 6, ly + 4.5);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 奥壁下部のメタリック仕切りバー
  ctx.save();
  const barY = deckL.sy - 2;
  ctx.fillStyle = '#334155';
  ctx.fillRect(deckL.sx + 6, barY - 5, deckR.sx - deckL.sx - 12, 6);
  ctx.fillStyle = '#94a3b8';
  for (let i = 0; i < 9; i++) {
    const px = lerp(deckL.sx + 20, deckR.sx - 20, i / 8);
    ctx.beginPath();
    ctx.arc(px, barY - 2, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * 左右のシャンパンゴールド＆ブラシドメタル傾斜サイドウォール ＋ 下部アウト溝
 */
function drawPerspectiveSideWalls(ctx, W, H, isJpActive) {
  for (const sign of [-1, 1]) {
    const pBackTop = project(sign * 1.02, 0.04, 66);
    const pMidTop = project(sign * 1.02, TIERS.SIDE_WALL_END_Y, 40);
    const pMidBot = project(sign * 1.02, TIERS.SIDE_WALL_END_Y, 0);
    const pBackBot = project(sign * 1.02, 0.04, 0);
    const edgeX = sign < 0 ? 0 : W;

    const outerGrad = ctx.createLinearGradient(edgeX, 0, pMidTop.sx, 0);
    outerGrad.addColorStop(0, '#9d8a64');
    outerGrad.addColorStop(0.55, '#c7b896');
    outerGrad.addColorStop(1, '#857350');

    ctx.beginPath();
    ctx.moveTo(edgeX, 0);
    ctx.lineTo(pBackTop.sx, 0);
    ctx.lineTo(pBackTop.sx, pBackTop.sy);
    ctx.lineTo(pMidTop.sx, pMidTop.sy);
    ctx.lineTo(edgeX, pMidTop.sy + 38);
    ctx.closePath();
    ctx.fillStyle = outerGrad;
    ctx.fill();

    const innerGrad = ctx.createLinearGradient(pBackTop.sx, pBackTop.sy, pMidBot.sx, pMidBot.sy);
    innerGrad.addColorStop(0, '#94a3b8');
    innerGrad.addColorStop(0.45, '#d5dde7');
    innerGrad.addColorStop(1, '#64748b');

    ctx.beginPath();
    ctx.moveTo(pBackTop.sx, pBackTop.sy);
    ctx.lineTo(pMidTop.sx, pMidTop.sy);
    ctx.lineTo(pMidBot.sx, pMidBot.sy);
    ctx.lineTo(pBackBot.sx, pBackBot.sy);
    ctx.closePath();
    ctx.fillStyle = innerGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 下部フロント側の暗い OUT ガター（横穴）
    const pFrontBot = project(sign * 1.02, TIERS.FRONT_EDGE_Y, 0);
    const gGrad = ctx.createLinearGradient(edgeX, pMidBot.sy, pFrontBot.sx, pFrontBot.sy);
    gGrad.addColorStop(0, '#1e293b');
    gGrad.addColorStop(1, '#0f172a');
    ctx.beginPath();
    ctx.moveTo(edgeX, pMidTop.sy + 34);
    ctx.lineTo(pMidBot.sx, pMidBot.sy);
    ctx.lineTo(pFrontBot.sx, pFrontBot.sy + 10);
    ctx.lineTo(edgeX, H);
    ctx.closePath();
    ctx.fillStyle = gGrad;
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    const outX = sign < 0 ? 18 : W - 18;
    const outY = (pMidBot.sy + pFrontBot.sy) * 0.56;
    ctx.save();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
    ctx.font = '800 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OUT', outX, outY);
    ctx.restore();

    // 控えめなサイドピン装飾（虹色点滅を廃止し上品なウォームライトに）
    for (let i = 0; i < 5; i++) {
      const f = i / 4;
      const bx = lerp(pBackTop.sx, pMidTop.sx, f);
      const by = lerp(pBackTop.sy + 6, pMidTop.sy - 6, f);
      ctx.beginPath();
      ctx.arc(bx, by, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = isJpActive ? 'rgba(245, 208, 108, 0.85)' : 'rgba(241, 245, 249, 0.55)';
      ctx.fill();
    }
  }
}

/**
 * 下段フィールド（2段目プッシャーバー＆金属盤面＆手前の獲得エッジ）
 */
function drawLowerDeck(ctx, world, isJpActive) {
  const tl = project(-TIERS.PLAY_HALF_W, TIERS.LOWER_PUSH_MIN_Y, 0);
  const tr = project(TIERS.PLAY_HALF_W, TIERS.LOWER_PUSH_MIN_Y, 0);
  const br = project(TIERS.PLAY_HALF_W, TIERS.FRONT_EDGE_Y, 0);
  const bl = project(-TIERS.PLAY_HALF_W, TIERS.FRONT_EDGE_Y, 0);

  const deckGrad = ctx.createLinearGradient(0, tl.sy, 0, bl.sy);
  deckGrad.addColorStop(0, '#8b99ab');
  deckGrad.addColorStop(0.38, '#b8c4d2');
  deckGrad.addColorStop(0.85, '#cfd8e3');
  deckGrad.addColorStop(1, '#dde4ed');

  ctx.beginPath();
  ctx.moveTo(tl.sx, tl.sy);
  ctx.lineTo(tr.sx, tr.sy);
  ctx.lineTo(br.sx, br.sy);
  ctx.lineTo(bl.sx, bl.sy);
  ctx.closePath();
  ctx.fillStyle = deckGrad;
  ctx.fill();

  // 盤面の遠近ライン
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 1.2;
  for (let i = -3; i <= 3; i++) {
    const wx = (i / 3.4) * TIERS.PLAY_HALF_W;
    const p0 = project(wx, TIERS.LOWER_PUSH_MIN_Y, 0);
    const p1 = project(wx, TIERS.FRONT_EDGE_Y, 0);
    ctx.beginPath();
    ctx.moveTo(p0.sx, p0.sy);
    ctx.lineTo(p1.sx, p1.sy);
    ctx.stroke();
  }
  ctx.restore();

  // 下段（2段目）のスライド押し出しバー
  const lpL = project(-TIERS.PLAY_HALF_W, world.lowerPushY, 0);
  const lpR = project(TIERS.PLAY_HALF_W, world.lowerPushY, 0);
  const lpTopL = project(-TIERS.PLAY_HALF_W, world.lowerPushY, 9);
  const lpTopR = project(TIERS.PLAY_HALF_W, world.lowerPushY, 9);

  const barGrad = ctx.createLinearGradient(0, lpTopL.sy, 0, lpL.sy);
  barGrad.addColorStop(0, isJpActive ? '#f3dfa2' : '#e2e8f0');
  barGrad.addColorStop(0.5, isJpActive ? '#c99a3a' : '#64748b');
  barGrad.addColorStop(1, isJpActive ? '#785a20' : '#334155');
  ctx.beginPath();
  ctx.moveTo(lpTopL.sx, lpTopL.sy);
  ctx.lineTo(lpTopR.sx, lpTopR.sy);
  ctx.lineTo(lpR.sx, lpR.sy);
  ctx.lineTo(lpL.sx, lpL.sy);
  ctx.closePath();
  ctx.fillStyle = barGrad;
  ctx.fill();

  // 手前の獲得エッジ（落ち着いた金属リップ）
  const lipGrad = ctx.createLinearGradient(0, bl.sy - 2, 0, bl.sy + 12);
  lipGrad.addColorStop(0, '#f8fafc');
  lipGrad.addColorStop(0.4, isJpActive ? '#e6c77a' : '#94a3b8');
  lipGrad.addColorStop(0.8, isJpActive ? '#9e7528' : '#475569');
  lipGrad.addColorStop(1, '#1e293b');
  ctx.beginPath();
  ctx.moveTo(bl.sx - 4, bl.sy - 2);
  ctx.lineTo(br.sx + 4, br.sy - 2);
  ctx.lineTo(br.sx + 8, br.sy + 12);
  ctx.lineTo(bl.sx - 8, bl.sy + 12);
  ctx.closePath();
  ctx.fillStyle = lipGrad;
  ctx.fill();

  // 獲得トレイ（余計な煽り文をなくしすっきりした金属受け口）
  const trayGrad = ctx.createLinearGradient(0, bl.sy + 12, 0, STAGE.HEIGHT);
  trayGrad.addColorStop(0, '#273449');
  trayGrad.addColorStop(0.55, '#1e293b');
  trayGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = trayGrad;
  ctx.fillRect(0, bl.sy + 12, STAGE.WIDTH, STAGE.HEIGHT - (bl.sy + 12));

  ctx.save();
  ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
  ctx.font = '700 10px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('手前に落ちたメダルを獲得', STAGE.CENTER_X, bl.sy + 27);
  ctx.restore();
}

/**
 * 上段プッシャー台（1段目スライド台）＆ 中央のアーチ型出現口
 */
function drawUpperPusherAndArch(ctx, world, isJpActive) {
  const backY = TIERS.UPPER_BACK_Y;
  const frontY = world.upperFrontY;
  const h = TIERS.UPPER_HEIGHT_Z;

  // 上段が下段へ落とす影
  const sL = project(-TIERS.PLAY_HALF_W, frontY, 0);
  const sR = project(TIERS.PLAY_HALF_W, frontY, 0);
  const sBL = project(-TIERS.PLAY_HALF_W, frontY + 0.08, 0);
  const sBR = project(TIERS.PLAY_HALF_W, frontY + 0.08, 0);
  const shad = ctx.createLinearGradient(0, sL.sy, 0, sBL.sy);
  shad.addColorStop(0, 'rgba(15, 23, 42, 0.32)');
  shad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.beginPath();
  ctx.moveTo(sL.sx, sL.sy);
  ctx.lineTo(sR.sx, sR.sy);
  ctx.lineTo(sBR.sx, sBR.sy);
  ctx.lineTo(sBL.sx, sBL.sy);
  ctx.closePath();
  ctx.fillStyle = shad;
  ctx.fill();

  // 上段の上面
  const uBL = project(-TIERS.PLAY_HALF_W, backY, h);
  const uBR = project(TIERS.PLAY_HALF_W, backY, h);
  const uFL = project(-TIERS.PLAY_HALF_W, frontY, h);
  const uFR = project(TIERS.PLAY_HALF_W, frontY, h);

  const topGrad = ctx.createLinearGradient(0, uBL.sy, 0, uFL.sy);
  topGrad.addColorStop(0, '#bcc7d4');
  topGrad.addColorStop(0.55, '#dfe6ee');
  topGrad.addColorStop(1, '#cfd8e3');
  ctx.beginPath();
  ctx.moveTo(uBL.sx, uBL.sy);
  ctx.lineTo(uBR.sx, uBR.sy);
  ctx.lineTo(uFR.sx, uFR.sy);
  ctx.lineTo(uFL.sx, uFL.sy);
  ctx.closePath();
  ctx.fillStyle = topGrad;
  ctx.fill();

  // 上段の立体前面パネル
  const fGrad = ctx.createLinearGradient(0, uFL.sy, 0, sL.sy);
  fGrad.addColorStop(0, isJpActive ? '#f3dfa2' : '#e2e8f0');
  fGrad.addColorStop(0.32, isJpActive ? '#c99a3a' : '#94a3b8');
  fGrad.addColorStop(0.85, isJpActive ? '#785a20' : '#475569');
  fGrad.addColorStop(1, '#1e293b');

  ctx.beginPath();
  ctx.moveTo(uFL.sx, uFL.sy);
  ctx.lineTo(uFR.sx, uFR.sy);
  ctx.lineTo(sR.sx, sR.sy);
  ctx.lineTo(sL.sx, sL.sy);
  ctx.closePath();
  ctx.fillStyle = fGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(uFL.sx, uFL.sy);
  ctx.lineTo(uFR.sx, uFR.sy);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // 中央アーチ型出現口
  const archCenter = project(0, frontY, 0);
  const archW = 32 * archCenter.scale;
  const archH = 34 * archCenter.scale;
  const ax = archCenter.sx;
  const ay = archCenter.sy + 2;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ax - archW, ay);
  ctx.lineTo(ax - archW, ay - archH * 0.48);
  ctx.arc(ax, ay - archH * 0.48, archW, Math.PI, 0, false);
  ctx.lineTo(ax + archW, ay);
  ctx.closePath();
  const archGrad = ctx.createLinearGradient(ax, ay - archH, ax, ay);
  archGrad.addColorStop(0, '#0f172a');
  archGrad.addColorStop(0.7, '#1e293b');
  archGrad.addColorStop(1, '#334155');
  ctx.fillStyle = archGrad;
  ctx.fill();
  ctx.strokeStyle = isJpActive ? '#e6c77a' : '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawSidePins(ctx) {
  for (const pin of SIDE_PINS) {
    const p = project(pin.x, pin.y, 4);
    const r = 5.2 * p.scale;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy + 1.5, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.fill();

    const g = ctx.createRadialGradient(p.sx - 1.5, p.sy - 1.5, 1, p.sx, p.sy, r);
    g.addColorStop(0, '#f8fafc');
    g.addColorStop(0.55, '#cbd5e1');
    g.addColorStop(1, '#475569');
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
  }
}

/**
 * 2.5D 傾き・ジャンプ・バウンド中のコインを動的パース＆金属リム＆光沢ハイライトで描画する
 */
function drawTiltedCoin(ctx, c, coinP, w, h) {
  const isStar = c.kind === 'star';
  const tiltX = c.tiltX || 0;
  const tiltY = c.tiltY || 0;

  const rx = w * 0.44;
  // 通常静止時は約48度見下ろし（縦横比 ~0.67）。前傾(tiltX)に応じて楕円縦横比がリアルに変化
  const pitchCos = Math.cos(0.84 - tiltX);
  const absCos = clamp(Math.abs(pitchCos), 0.20, 0.96);
  const ry = rx * absCos;

  // 傾きが大きいほど金属側面（厚みリム）がしっかり見える
  const tiltMag = clamp(Math.hypot(tiltX, tiltY), 0, 1.3);
  const rimOffsetY = (pitchCos >= 0 ? 1 : -1) * rx * (0.19 + 0.14 * Math.sin(tiltMag));
  const rimOffsetX = clamp(Math.sin(tiltY), -0.8, 0.8) * rx * 0.14;
  const rollAngle = clamp(tiltY * 0.62, -0.78, 0.78);

  ctx.save();
  ctx.translate(coinP.sx, coinP.sy);
  ctx.rotate(rollAngle);

  // 1) 金属の側面（厚みリム）
  const rimGrad = ctx.createLinearGradient(-rx, 0, rx, 0);
  if (isStar) {
    rimGrad.addColorStop(0, '#5c431a');
    rimGrad.addColorStop(0.35, '#cfa149');
    rimGrad.addColorStop(0.68, '#785a28');
    rimGrad.addColorStop(1, '#4a3514');
  } else {
    rimGrad.addColorStop(0, '#334155');
    rimGrad.addColorStop(0.28, '#cbd5e1');
    rimGrad.addColorStop(0.58, '#64748b');
    rimGrad.addColorStop(0.84, '#e2e8f0');
    rimGrad.addColorStop(1, '#334155');
  }

  ctx.beginPath();
  ctx.ellipse(rimOffsetX, rimOffsetY, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = rimGrad;
  ctx.fill();
  ctx.strokeStyle = isStar ? '#4a3514' : '#334155';
  ctx.lineWidth = Math.max(0.8, 1.1 * coinP.scale);
  ctx.stroke();

  // 2) 表面の金属グラデーション（傾きに応じて光沢方向がシフト！）
  const lightShiftX = Math.sin(tiltY) * rx * 0.65;
  const lightShiftY = -Math.sin(tiltX) * ry * 0.65;
  const faceGrad = ctx.createLinearGradient(
    -rx + lightShiftX,
    -ry + lightShiftY,
    rx + lightShiftX,
    ry + lightShiftY
  );
  if (isStar) {
    faceGrad.addColorStop(0, '#fbf3d5');
    faceGrad.addColorStop(0.35, '#e6c77a');
    faceGrad.addColorStop(0.7, '#cfa149');
    faceGrad.addColorStop(1, '#9e7528');
  } else {
    faceGrad.addColorStop(0, '#ffffff');
    faceGrad.addColorStop(0.28, '#e2e8f0');
    faceGrad.addColorStop(0.55, '#f1f5f9');
    faceGrad.addColorStop(0.8, '#bcc7d4');
    faceGrad.addColorStop(1, '#94a3b8');
  }

  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = faceGrad;
  ctx.fill();
  ctx.strokeStyle = isStar ? '#f6e7be' : '#f8fafc';
  ctx.lineWidth = Math.max(0.9, 1.2 * coinP.scale);
  ctx.stroke();

  // 3) 内側の刻印リング
  if (ry > 3.5) {
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.72, ry * 0.70, 0, 0, Math.PI * 2);
    ctx.strokeStyle = isStar ? 'rgba(92, 67, 26, 0.45)' : 'rgba(71, 85, 105, 0.40)';
    ctx.lineWidth = Math.max(0.7, 1.0 * coinP.scale);
    ctx.stroke();

    // 動的なキラリ反射ハイライト（傾き角度で位置がスライド）
    const hlX = clamp(-rx * 0.28 + lightShiftX * 0.45, -rx * 0.48, rx * 0.48);
    const hlY = clamp(-ry * 0.28 + lightShiftY * 0.45, -ry * 0.48, ry * 0.48);
    ctx.beginPath();
    ctx.ellipse(hlX, hlY, rx * 0.25, Math.max(1.2, ry * 0.19), -0.3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.42 + 0.34 * Math.min(1, tiltMag)})`;
    ctx.fill();
  }

  ctx.restore();
}

function drawCoinSprite(ctx, c, sprites) {
  const floorZ = c.tier === 1 ? TIERS.UPPER_HEIGHT_Z : 0;
  const baseP = project(c.x, c.y, floorZ);
  const coinP = project(c.x, c.y, c.z);

  const w = 40 * coinP.scale;
  const h = 34 * coinP.scale;
  const lift = Math.max(0, c.z - floorZ);
  const tiltMag = Math.abs(c.tiltX || 0) + Math.abs(c.tiltY || 0);

  ctx.save();
  ctx.globalAlpha = c.alpha;

  // 台面上の接地影（浮き上がった高さ z 分しっかり本体と分離し、高さに応じて淡く小さく変化）
  if (c.state !== 'win' && c.state !== 'out') {
    const shadowScale = clamp(1 - lift * 0.006, 0.62, 1.0);
    const shadowAlpha = clamp(0.26 - lift * 0.0042, 0.07, 0.26);
    const shadowOffX = 1 + lift * 0.13;
    const shadowOffY = 2.4 * baseP.scale + lift * 0.07;

    ctx.beginPath();
    ctx.ellipse(
      baseP.sx + shadowOffX,
      baseP.sy + shadowOffY,
      w * 0.41 * shadowScale,
      h * 0.28 * shadowScale,
      0,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = `rgba(15, 23, 42, ${shadowAlpha.toFixed(3)})`;
    ctx.fill();
  }

  // 浮いている or 傾いているコインは 2.5D 動的描画、静止平坦コインは高速スプライト描画
  if (lift >= 1.5 || tiltMag >= 0.045 || c.state === 'win' || c.state === 'out' || c.state === 'flying') {
    drawTiltedCoin(ctx, c, coinP, w, h);
  } else {
    const img = c.kind === 'star' ? sprites.star : sprites.silver;
    ctx.drawImage(img, coinP.sx - w * 0.5, coinP.sy - h * 0.52, w, h);
  }
  ctx.restore();
}

function drawTierCoins(ctx, coins, tier, sprites) {
  const list = [];
  for (let i = 0; i < coins.length; i++) {
    const c = coins[i];
    if (c.state === 'play' && c.tier === tier) list.push(c);
  }
  list.sort((a, b) => (a.y - b.y) || (a.z - b.z));
  for (let i = 0; i < list.length; i++) {
    drawCoinSprite(ctx, list[i], sprites);
  }
}

function drawFlyingCoins(ctx, coins, sprites) {
  for (let i = 0; i < coins.length; i++) {
    if (coins[i].state === 'flying') {
      drawCoinSprite(ctx, coins[i], sprites);
    }
  }
}

function drawLowerDeckEntities(ctx, world, sprites, t) {
  const renderList = [];

  for (let i = 0; i < world.coins.length; i++) {
    const c = world.coins[i];
    if ((c.state === 'play' && c.tier === 0) || c.state === 'win' || c.state === 'out') {
      renderList.push({ type: 'coin', sortY: c.y, sortZ: c.z, item: c });
    }
  }

  for (let i = 0; i < world.orbs.length; i++) {
    const o = world.orbs[i];
    renderList.push({ type: 'orb', sortY: o.y + 0.015, sortZ: o.z + 20, item: o });
  }

  if (world.tower) {
    renderList.push({ type: 'tower', sortY: world.tower.y + 0.03, sortZ: 100, item: world.tower });
  }

  renderList.sort((a, b) => {
    if (Math.abs(a.sortY - b.sortY) > 0.012) return a.sortY - b.sortY;
    return a.sortZ - b.sortZ;
  });

  for (let i = 0; i < renderList.length; i++) {
    const entry = renderList[i];
    if (entry.type === 'coin') {
      drawCoinSprite(ctx, entry.item, sprites);
    } else if (entry.type === 'orb') {
      drawOrbSprite(ctx, entry.item, sprites);
    } else if (entry.type === 'tower') {
      drawMedalTower(ctx, entry.item, sprites, t);
    }
  }
}

function drawOrbSprite(ctx, o, sprites) {
  const floorP = project(o.x, o.y, 0);
  const orbP = project(o.x, o.y, o.z + 9);
  const size = 38 * orbP.scale;

  ctx.save();
  ctx.globalAlpha = o.alpha;

  ctx.beginPath();
  ctx.ellipse(floorP.sx + 2, floorP.sy + 2.5 * floorP.scale, size * 0.34, size * 0.18, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
  ctx.fill();

  ctx.drawImage(sprites.orb, orbP.sx - size * 0.5, orbP.sy - size * 0.54, size, size);
  ctx.restore();
}

/**
 * 中央メダルタワー描画（派手なテキストバッジをなくしコイン積みの立体感だけで見せる）
 */
function drawMedalTower(ctx, tower, sprites, t) {
  const count = Math.max(0, tower.remainingCoins);
  if (count <= 0) return;

  const baseP = project(tower.x, tower.y, 0);
  const s = baseP.scale;

  const cols = [
    { ox: -0.088, oy: -0.025, ratio: 0.9 },
    { ox: 0.088, oy: -0.025, ratio: 0.9 },
    { ox: 0.0, oy: 0.024, ratio: 1.0 },
  ];

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(baseP.sx, baseP.sy + 4 * s, 38 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.fill();
  ctx.restore();

  const stackStepZ = 4.0;
  const maxHeightLayers = Math.min(20, Math.max(6, Math.round(count * 0.85)));

  for (let cIdx = 0; cIdx < cols.length; cIdx++) {
    const col = cols[cIdx];
    const layers = Math.max(3, Math.round(maxHeightLayers * col.ratio));

    for (let layer = 0; layer < layers; layer++) {
      const heightRatio = layer / Math.max(1, maxHeightLayers);
      const tiltForwardY = tower.tilt * heightRatio * 0.13;
      const swayX = Math.sin(t * 6 + cIdx) * tower.wobble * heightRatio * 0.04;
      const wx = tower.x + col.ox + swayX;
      const wy = tower.y + col.oy + tiltForwardY;
      const wz = layer * stackStepZ;

      const p = project(wx, wy, wz);
      const cw = 33 * p.scale;
      const ch = 27 * p.scale;
      const isTopGold = layer === layers - 1 && cIdx === 2 && count >= 16;
      const img = isTopGold ? sprites.star : sprites.silver;
      ctx.drawImage(img, p.sx - cw * 0.5, p.sy - ch * 0.52, cw, ch);
    }
  }
}

/**
 * 中央リング状 LUCKY! チャッカー（落ち着いた金属リング＆控えめハイライト）
 */
function drawLuckyChackerRing(ctx, world, started, isJpActive) {
  const cx = STAGE.CENTER_X;
  const cy = 38;
  const r = 18;
  const flashing = world.chackerFlash > 0;
  const leftSweet = started && getShooterTarget('L', world.leftAim).chackerSweetSpot;
  const rightSweet = started && getShooterTarget('R', world.rightAim).chackerSweetSpot;
  const anyAligned = leftSweet || rightSweet;

  ctx.save();

  if (flashing || anyAligned) {
    ctx.beginPath();
    ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
    ctx.fillStyle = flashing
      ? 'rgba(234, 179, 8, 0.34)'
      : 'rgba(225, 29, 72, 0.16)';
    ctx.fill();
  }

  const ringGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  ringGrad.addColorStop(0, flashing ? '#f6e7be' : '#e2b969');
  ringGrad.addColorStop(0.5, flashing ? '#d97706' : '#c84b61');
  ringGrad.addColorStop(1, isJpActive ? '#e6c77a' : '#a16207');

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 4.2;
  ctx.stroke();

  const badgeW = 48;
  const badgeH = 15;
  roundRectPath(ctx, cx - badgeW * 0.5, cy + 7, badgeW, badgeH, 7.5);
  ctx.fillStyle = flashing ? '#e6c77a' : '#b45309';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#fffbeb';
  ctx.font = '800 9.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LUCKY!', cx, cy + 15);
  ctx.restore();
}

/**
 * 左右の上下矢印ガイドレール＆シューター（待機中は軌道ガイド非表示でスッキリ）
 */
function drawSideShooterRails(ctx, world, uiState, t) {
  const topY = RAIL_LAYOUT.TOP_Y;
  const botY = RAIL_LAYOUT.BOTTOM_Y;
  const showGuide = uiState.started && uiState.medals > 0;

  for (const side of ['L', 'R']) {
    const isLeft = side === 'L';
    const x = isLeft ? RAIL_LAYOUT.LEFT_X : RAIL_LAYOUT.RIGHT_X;
    const aim = isLeft ? world.leftAim : world.rightAim;
    const flash = isLeft ? world.leftFlash : world.rightFlash;
    const { targetX, targetY, chackerSweetSpot } = getShooterTarget(side, aim);

    const norm = (aim - SHOOTER.AIM_MIN) / (SHOOTER.AIM_MAX - SHOOTER.AIM_MIN);
    const knobY = lerp(topY + 20, botY - 20, norm);

    ctx.save();
    const arrowGrad = ctx.createLinearGradient(x - 8, topY, x + 8, botY);
    arrowGrad.addColorStop(0, '#dfc47d');
    arrowGrad.addColorStop(0.5, '#b08b3a');
    arrowGrad.addColorStop(1, '#856522');

    ctx.fillStyle = arrowGrad;
    ctx.strokeStyle = '#3f3014';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.rect(x - 3, topY + 12, 6, botY - topY - 24);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x + 9, topY + 14);
    ctx.lineTo(x - 9, topY + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, botY);
    ctx.lineTo(x + 9, botY - 14);
    ctx.lineTo(x - 9, botY - 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // シューターノブ
    const knobR = flash > 0 ? 13 : 12;
    ctx.beginPath();
    ctx.arc(x, knobY + 1.5, knobR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.fill();

    const kGrad = ctx.createRadialGradient(x - 3, knobY - 3, 2, x, knobY, knobR);
    kGrad.addColorStop(0, flash > 0 ? '#fde68a' : '#f1a7a7');
    kGrad.addColorStop(0.55, chackerSweetSpot && uiState.started ? '#be123c' : '#991b1b');
    kGrad.addColorStop(1, '#5c1414');
    ctx.beginPath();
    ctx.arc(x, knobY, knobR, 0, Math.PI * 2);
    ctx.fillStyle = kGrad;
    ctx.fill();
    ctx.strokeStyle = chackerSweetSpot && uiState.started ? '#f6e7be' : 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 10.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(side, x, knobY + 0.5);

    // 稼働中のみ控えめな狙いガイドを表示
    if (showGuide) {
      const destP = project(chackerSweetSpot ? 0 : targetX, targetY, TIERS.UPPER_HEIGHT_Z);
      const ctrlX = (x + destP.sx) * 0.5;
      const ctrlY = Math.min(knobY, destP.sy) - (chackerSweetSpot ? 38 : 22);

      ctx.setLineDash([3, 5]);
      ctx.lineDashOffset = -t * 20;
      ctx.beginPath();
      ctx.moveTo(x + (isLeft ? 12 : -12), knobY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, destP.sx, destP.sy);
      ctx.strokeStyle = chackerSweetSpot
        ? 'rgba(190, 18, 60, 0.58)'
        : 'rgba(100, 116, 139, 0.36)';
      ctx.lineWidth = chackerSweetSpot ? 1.8 : 1.3;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.ellipse(destP.sx, destP.sy, 9 * destP.scale, 5.5 * destP.scale, 0, 0, Math.PI * 2);
      ctx.strokeStyle = chackerSweetSpot ? 'rgba(190, 18, 60, 0.65)' : 'rgba(100, 116, 139, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    ctx.restore();
  }
}

/**
 * さりげない金属光沢パーティクル（紙吹雪なし・小粒のみ）
 */
function drawParticles(ctx, particles) {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const alpha = Math.max(0, (p.life / p.maxLife) * 0.72);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/**
 * 控えめな獲得ラベル（同時最大2個まで・小さく上品に）
 */
function drawPopups(ctx, popups) {
  for (let i = 0; i < popups.length; i++) {
    const pop = popups[i];
    const alpha = Math.min(0.92, (pop.life / pop.maxLife) * 1.4);
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = `800 ${pop.size || 12}px "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.68)';
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}
